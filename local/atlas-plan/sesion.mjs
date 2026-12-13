// Solo para el proceso local. El navegador recibe estado(), nunca acceso().
// Contrato de OpenAI: https://developers.openai.com/siwc/token-sharing-open-source/sign-in
import {randomBytes, randomUUID, createHash, createPublicKey, verify, timingSafeEqual} from 'node:crypto';
import {mkdir, lstat, chmod, readFile, open, rename, rm} from 'node:fs/promises';
import {isAbsolute, join} from 'node:path';
import {setTimeout as esperar} from 'node:timers/promises';

const issuer = 'https://auth.openai.com';
const resource = 'https://api.openai.com/v1';
const dynamic = 'dynamic_agent_client';
const direct = 'chatgpt.tokens.use.direct';
const scope = 'openid profile email offline_access resource.invoke ' + direct;
const tokenURL = issuer + '/api/accounts/oauth/token';
const invalidRefresh = new Set(['invalid_grant', 'invalid_refresh_token', 'token_expired',
  'refresh_token_expired', 'refresh_token_invalidated', 'refresh_token_reused']);
const random = () => randomBytes(32).toString('base64url');
const now = () => Math.floor(Date.now() / 1000);
const nonempty = x => typeof x === 'string' && x.trim().length > 0;
const validClient = id => nonempty(id) && id !== dynamic && /^[a-zA-Z0-9._~-]{1,512}$/.test(id);
const same = (a,b) => typeof a === 'string' && Buffer.byteLength(a) === Buffer.byteLength(b)
  && timingSafeEqual(Buffer.from(a), Buffer.from(b));

class Aviso extends Error {}
function fail(message) { throw new Aviso(message); }
const storageError = 'No se pudo guardar la sesión privada de Atlas en este equipo. Revisá los permisos de la carpeta.';
const networkError = 'No se pudo contactar a OpenAI. Revisá la conexión y volvé a intentarlo.';
const connect = 'Volvé a iniciar sesión con ChatGPT.';
const invalidIdentity = 'No se pudo verificar la identidad de ChatGPT. ' + connect;
const enabled = account => Boolean(account?.tokens?.scopes.includes(direct) &&
  account.tokens.scopes.includes('resource.invoke'));

// La aplicación debe iniciar una sola instancia por directorio. No se sirve este directorio por HTTP.
async function almacen(dir) {
  if (!isAbsolute(dir)) fail(storageError);
  const file = join(dir, 'sesion.json');
  async function write(data) {
    const tmp = file + '.' + randomUUID();
    try {
      const handle = await open(tmp, 'wx', 0o600);
      try {
        await handle.writeFile(JSON.stringify(data));
        await handle.sync();
      } finally { await handle.close(); }
      await rename(tmp, file);
    } catch {
      await rm(tmp, {force:true}).catch(()=>{});
      fail(storageError);
    }
  }
  try {
    await mkdir(dir, {recursive:true, mode:0o700});
    const folder = await lstat(dir);
    if (!folder.isDirectory() || (process.getuid && folder.uid !== process.getuid())) fail(storageError);
    if (folder.mode & 0o077) await chmod(dir, 0o700);
    const stat = await lstat(file).catch(e=>{if(e.code!=='ENOENT')throw e});
    if (!stat) {
      const data = {host:'urn:uuid:'+randomUUID(), accounts:[], active:null};
      await write(data);
      return {data,write};
    }
    if (!stat.isFile() || stat.nlink !== 1 || (process.getuid && stat.uid !== process.getuid())) fail(storageError);
    if (stat.mode & 0o077) await chmod(file, 0o600);
    const data = JSON.parse(await readFile(file,'utf8'));
    if (!/^urn:uuid:[0-9a-f-]{36}$/.test(data.host) || !Array.isArray(data.accounts) ||
        data.accounts.some(a=>!validClient(a.client) || !nonempty(a.id) || !nonempty(a.subject) ||
          (a.tokens && (!Array.isArray(a.tokens.scopes) || !nonempty(a.tokens.access) ||
            !Number.isFinite(a.tokens.expires))))) fail(storageError);
    return {data,write};
  } catch { fail(storageError); }
}

async function request(fetchImpl, url, form) {
  try {
    return await fetchImpl(url, {
      redirect:'error', signal:AbortSignal.timeout(15000),
      ...(form ? {method:'POST', body:new URLSearchParams(form),
        headers:{'Content-Type':'application/x-www-form-urlencoded'}} : {})
    });
  } catch { fail(networkError); }
}

async function identity(fetchImpl, jwt, client, nonce) {
  try {
    if (!nonempty(jwt) || jwt.length > 65536) fail(invalidIdentity);
    const pieces = jwt.split('.');
    if (pieces.length !== 3 || !pieces.every(p=>/^[A-Za-z0-9_-]+$/.test(p))) fail(invalidIdentity);
    const [header,payload,signature] = pieces;
    const parse = value => JSON.parse(Buffer.from(value,'base64url').toString('utf8'));
    const h = parse(header);
    if (h.alg !== 'RS256' || !nonempty(h.kid) || h.crit !== undefined) fail(invalidIdentity);
    // Nunca elegir el servidor de claves a partir de un campo del JWT.
    const res = await request(fetchImpl, issuer+'/.well-known/jwks.json');
    if (!res.ok) fail(networkError);
    const keys = (await res.json()).keys.filter(k=>k.kid===h.kid);
    const [key] = keys;
    if (keys.length !== 1 || key.kty !== 'RSA' || (key.use!==undefined && key.use !== 'sig') ||
        (key.alg!==undefined && key.alg !== 'RS256') ||
        (key.key_ops!==undefined && (!Array.isArray(key.key_ops) || !key.key_ops.includes('verify')))) fail(invalidIdentity);
    const publicKey = createPublicKey({key,format:'jwk'});
    if (!verify('RSA-SHA256', Buffer.from(header+'.'+payload), publicKey,
        Buffer.from(signature,'base64url'))) fail(invalidIdentity);
    const claims = parse(payload);
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (claims.iss !== issuer || !audiences.includes(client) ||
        ((audiences.length>1 || claims.azp!==undefined) && claims.azp!==client) ||
        !nonempty(claims.sub) || !Number.isFinite(claims.exp) || claims.exp<=now() ||
        !Number.isFinite(claims.iat) || claims.iat>now()+5 ||
        (claims.nbf!==undefined && (!Number.isFinite(claims.nbf) || claims.nbf>now()+5)) ||
        !same(claims.nonce,nonce)) fail(invalidIdentity);
    return {subject:claims.sub, email:nonempty(claims.email)?claims.email:''};
  } catch (error) {
    if (error instanceof Aviso) throw error;
    fail(invalidIdentity);
  }
}

async function exchange(fetchImpl, params) {
  const response = await request(fetchImpl,tokenURL,{resource,...params});
  const body = await response.json().catch(()=>null);
  if (response.status!==200) {
    const code = typeof body?.error === 'string' ? body.error : body?.error?.code;
    if (response.status < 500 && invalidRefresh.has(code)) return null;
    if (response.status>=500) fail(networkError);
    fail('OpenAI no pudo autorizar la sesión de Atlas. Revisá tu cuenta y los permisos de tu plan.');
  }
  if (!nonempty(body?.access_token) || !/^Bearer$/i.test(body.token_type) ||
      !Number.isFinite(body.expires_in) || body.expires_in<=0) fail('La sesión devuelta está incompleta. '+connect);
  return body;
}

function credentials(body, previous) {
  // Si el refresh omite scope, conserva la concesión previa. El primer intercambio requiere permiso explícito.
  const scopes = typeof body.scope === 'string' ? body.scope.split(/\s+/).filter(Boolean) : previous?.scopes ?? [];
  const earliest = body.earliest_refresh_at;
  const seconds = typeof earliest==='string' ? Date.parse(earliest)/1000 : earliest;
  return {
    access:body.access_token, refresh:nonempty(body.refresh_token)?body.refresh_token:previous?.refresh,
    idToken:previous?.idToken ?? body.id_token, scopes, expires:now()+body.expires_in,
    renewAt:Number.isFinite(seconds) ? (seconds>1e12 ? seconds/1000 : seconds) : 0
  };
}

async function revoke(fetchImpl, account) {
  const token = account.tokens?.refresh;
  if (!token) return true;
  for (let attempt=0; attempt<2; attempt++) {
    if (attempt) await esperar(350);
    try {
      const metadata = await request(fetchImpl,issuer+'/.well-known/openid-configuration');
      if (metadata.status>=500) continue;
      if (!metadata.ok) return false;
      const config = await metadata.json();
      const endpoint = new URL(config.revocation_endpoint);
      if (config.issuer!==issuer || endpoint.origin!==issuer || endpoint.username || endpoint.password) return false;
      const res = await request(fetchImpl,endpoint.href,{
        token,token_type_hint:'refresh_token',client_id:account.client
      });
      if (res.status<500) return res.status===200;
    } catch { /* Un fallo de red admite un solo reintento antes de desconectar localmente. */ }
  }
  return false;
}

export async function crearSesion({dir,redirectUri,fetchImpl=fetch}) {
  const callback = new URL(redirectUri);
  if (callback.protocol!=='http:' || callback.hostname!=='127.0.0.1' || callback.username ||
      callback.password || callback.search || callback.hash || callback.href!==redirectUri)
    fail('La dirección de retorno debe estar en 127.0.0.1.');
  const storage = await almacen(dir);
  let data=storage.data, pending=null, retryClient=null, queue=Promise.resolve();
  const selected = () => data.accounts.find(a=>a.id===data.active);
  const run = fn => {
    const next=queue.then(fn);
    queue=next.catch(()=>{});
    return next;
  };
  async function save(account,active=account.id) {
    const accounts = data.accounts.slice();
    const index = accounts.findIndex(a=>a.id===account.id);
    if (index<0) accounts.push(account);
    else accounts[index]=account;
    const next={...data,accounts,active};
    await storage.write(next);
    data=next;
  }
  function estado() {
    const account=selected();
    return {
      accounts:data.accounts.map((a,i)=>({id:a.id,label:(a.email || 'Cuenta')+' · '+(i+1)})),
      active:account?.id ?? null, enabled:enabled(account), welcome:enabled(account) && !account.welcomed
    };
  }
  function iniciar(id='') {
    return run(()=>{
      const account=id ? data.accounts.find(a=>a.id===id) : null;
      if (id && !account) fail('Elegí una cuenta guardada o agregá una cuenta nueva.');
      const client=account?.client || retryClient || dynamic;
      retryClient=null;
      const state=random(), nonce=random(), verifier=random();
      pending={accountId:account?.id,client,state,nonce,verifier,deadline:now()+600};
      const url=new URL(issuer+'/api/accounts/authorize');
      url.search=new URLSearchParams({
        client_id:client,ext_agent_host_id:data.host,response_type:'code', redirect_uri:redirectUri,
        scope,resource,state,nonce,code_challenge_method:'S256',
        code_challenge:createHash('sha256').update(verifier).digest('base64url')
      });
      if (client===dynamic) url.searchParams.set('agent_name_hint','Atlas Viral');
      if (account?.email) url.searchParams.set('login_hint',account.email);
      if (account?.tokens && !enabled(account)) url.searchParams.set('prompt','consent');
      return url.href;
    });
  }
  function terminar(params) {
    return run(async()=>{
      if (!pending || pending.deadline<=now() || params.getAll('state').length!==1 ||
          !same(params.get('state'),pending.state)) fail('La autorización venció o no corresponde a este intento. '+connect);
      const attempt=pending;
      pending=null;
      if (params.has('error')) {
        if (params.get('error')==='access_denied') fail('Se canceló la autorización. No se activó una nueva sesión.');
        fail('ChatGPT no autorizó la conexión. Revisá tu cuenta e intentá otra vez.');
      }
      const current = data.accounts.find(a=>a.id===attempt.accountId);
      const client=params.get('client_id') ?? attempt.client;
      const code=params.get('code');
      if (!validClient(client) || (attempt.client!==dynamic && client!==attempt.client) ||
          !nonempty(code) || params.getAll('code').length!==1 || params.getAll('client_id').length>1)
        fail('Falta el código o el identificador de la aplicación no coincide. '+connect);
      const body = await exchange(fetchImpl,{
        client_id:client,grant_type:'authorization_code',code,
        code_verifier:attempt.verifier,redirect_uri:redirectUri
      });
      if (!body) {
        if (!current) retryClient=client;
        fail('El código de autorización venció. '+connect);
      }
      const info=await identity(fetchImpl,body.id_token,client,attempt.nonce);
      const prior=current || data.accounts.find(a=>a.client===client);
      if (prior && prior.subject!==info.subject) fail('La cuenta no coincide con la seleccionada. Elegí otra cuenta.');
      await save({id:prior?.id || randomUUID(),client,...info,welcomed:prior?.welcomed ?? false,tokens:credentials(body)});
      return estado();
    });
  }
  function aceptar() {
    const id=data.active;
    return run(async()=>{
      if (id!==data.active || !enabled(selected())) fail('Primero autorizá el uso de tu plan de ChatGPT.');
      await save({...selected(),welcomed:true});
      return estado();
    });
  }
  function salir() {
    const id=data.active;
    return run(async()=>{
      pending=retryClient=null;
      const account=selected();
      if (!account) return {revoked:true};
      if (account.id!==id) fail('Cambió la cuenta activa. Revisá la cuenta antes de cerrar sesión.');
      const revoked=await revoke(fetchImpl,account);
      await save({...account,tokens:null},null);
      return {revoked};
    });
  }
  function acceso() {
    const id=data.active;
    return run(async()=>{
      let account=selected();
      if (!account || account.id!==id) fail(connect);
      if (!enabled(account)) fail('Activá el uso de tu plan de ChatGPT para hacer esta consulta.');
      const old=account.tokens;
      if (old.expires<=now()+60 && old.refresh && old.renewAt<=now()) {
        const body=await exchange(fetchImpl,{
          grant_type:'refresh_token',client_id:account.client,refresh_token:old.refresh
        });
        if (!body) {
          await save({...account,tokens:null},null);
          fail('La sesión ya no está disponible. '+connect);
        }
        account={...account,tokens:credentials(body,old)};
        await save(account);
      }
      if (!enabled(account)) fail('La sesión no tiene permiso para usar tu plan de ChatGPT.');
      if (account.tokens.expires<=now()) fail(connect);
      return account.tokens.access;
    });
  }
  return {estado,iniciar,terminar,aceptar,salir,acceso};
}
