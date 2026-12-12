import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync, sign, createHash} from 'node:crypto';
import {mkdtemp, rm, readFile, readdir, stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {crearSesion} from '../sesion.mjs';

// Solo datos generados por la prueba. Ninguna petición sale del proceso.
const issuer='https://auth.openai.com';
const redirectUri='http://127.0.0.1:1455/auth/callback';
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const jwk={...publicKey.export({format:'jwk'}),kid:'prueba',alg:'RS256',use:'sig'};
const b64=data=>Buffer.from(JSON.stringify(data)).toString('base64url');
function jwt(payload,header={}) {
  const input=b64({alg:'RS256',kid:'prueba',...header})+'.'+b64(payload);
  return input+'.'+sign('RSA-SHA256',Buffer.from(input),privateKey).toString('base64url');
}
async function fixture(t){
  const dir=await mkdtemp(join(tmpdir(),'atlas-test-'));
  t.after(()=>rm(dir,{force:true,recursive:true}));
  const mock={calls:[],client:'oaiapp_prueba',claims:{},header:{},expires:3600,
    scope:'resource.invoke openid profile email offline_access chatgpt.tokens.use.direct'};
  const fetchImpl=async(url,opts)=>{
    assert.equal(opts.redirect,'error');
    mock.calls.push({url,form:opts.body});
    if(url===issuer+'/.well-known/jwks.json')return Response.json({keys:mock.keys??[jwk]});
    if(url===issuer+'/.well-known/openid-configuration')
      return Response.json({issuer,revocation_endpoint:mock.revokeURL??issuer+'/revoke'});
    if(url===issuer+'/revoke')return new Response(null,{status:mock.revoke??200});
    assert.equal(url,issuer+'/api/accounts/oauth/token');
    assert.equal(opts.method,'POST');
    const form=opts.body;
    assert.equal(form.get('resource'),'https://api.openai.com/v1');
    assert.equal(form.get('client_id'),mock.client);
    assert.ok(!form.has('client_secret'));
    if(mock.error)return Response.json({error:mock.error,error_description:'datos privados'},{status:mock.status??400});
    if(form.get('grant_type')==='refresh_token'){
      assert.ok(!form.has('scope'));
      return Response.json({access_token:'renovado',refresh_token:'siguiente',expires_in:3600,token_type:'Bearer'});
    }
    assert.equal(form.get('redirect_uri'),redirectUri);
    assert.equal(form.get('grant_type'),'authorization_code');
    assert.equal(form.get('code'),'codigo-efimero');
    assert.equal(createHash('sha256').update(form.get('code_verifier')).digest('base64url'),mock.url.get('code_challenge'));
    const now=Math.floor(Date.now()/1000);
    return Response.json({
      access_token:'acceso-privado',refresh_token:'renovable',scope:mock.scope,
      token_type:'Bearer',expires_in:mock.expires,id_token:jwt({
        sub:'sujeto',iss:issuer,exp:now+1000,iat:now,aud:mock.client,
        nonce:mock.url.get('nonce'),email:'a@example.org',...mock.claims
      },mock.header)
    });
  };
  const open=()=>crearSesion({dir,redirectUri,fetchImpl});
  const sesion=await open();
  const start=async(id,s=sesion)=>{
    const url=new URL(await s.iniciar(id));
    assert.equal(url.origin+url.pathname,issuer+'/api/accounts/authorize');
    mock.url=url.searchParams;
    return new URLSearchParams({state:mock.url.get('state'),code:'codigo-efimero',client_id:mock.client});
  };
  return {dir,open,sesion,start,mock};
}

test('registro local con PKCE, identidad verificada, estado público sin credenciales y persistencia privada',async t=>{
  const {dir,sesion,start,mock,open}=await fixture(t);
  assert.deepEqual(sesion.estado(),{accounts:[],active:null,enabled:false,welcome:false});
  await assert.rejects(sesion.acceso(),/sesión/);
  const params=await start();
  assert.equal(mock.url.get('agent_name_hint'),'Atlas Viral');
  assert.equal(mock.url.get('client_id'),'dynamic_agent_client');
  assert.equal(mock.url.get('scope').split(' ').includes('chatgpt.tokens.use.direct'),true);
  assert.equal(mock.url.get('redirect_uri'),redirectUri);
  assert.equal(mock.url.get('code_challenge_method'),'S256');
  assert.match(mock.url.get('ext_agent_host_id'),/^urn:uuid:/);
  assert.ok(mock.url.get('nonce')!==mock.url.get('state'));
  const first=mock.url;
  const state=await sesion.terminar(params);
  assert.ok(state.enabled&&state.welcome&&state.active===state.accounts[0].id);
  assert.equal(await sesion.acceso(),'acceso-privado');
  assert.doesNotMatch(JSON.stringify(state),/acceso-privado|renovable|sujeto|oaiapp_prueba|idToken/);
  await sesion.aceptar();
  assert.deepEqual(await readdir(dir),['sesion.json']);
  if(process.platform!=='win32'){
    assert.equal((await stat(dir)).mode&0o777,0o700);
    assert.equal((await stat(join(dir,'sesion.json'))).mode&0o777,0o600);
  }
  const restored=await open();
  assert.equal(restored.estado().welcome,false);
  assert.equal(await restored.acceso(),'acceso-privado');
  const repeat=await start(state.active,restored);
  assert.equal(mock.url.get('client_id'),mock.client);
  assert.equal(mock.url.get('ext_agent_host_id'),first.get('ext_agent_host_id'));
  assert.ok(!mock.url.has('agent_name_hint')&&!mock.url.has('prompt'));
  for(const k of ['code_challenge','state','nonce'])assert.notEqual(mock.url.get(k),first.get(k));
  repeat.delete('client_id');
  assert.equal((await restored.terminar(repeat)).welcome,false);
  await assert.rejects(restored.terminar(repeat),/autorización/);
});

test('rechaza orígenes remotos, state inválido, rechazo de consentimiento y registro incompleto antes del intercambio',async t=>{
  const {dir,start,sesion,mock}=await fixture(t);
  for(const uri of ['http://localhost:1455/auth/callback','https://example.org/auth/callback',
      'http://127.0.0.1:1455/auth/callback?test']) {
    await assert.rejects(crearSesion({dir,redirectUri:uri}),/127.0.0.1/);
  }
  let params=await start();
  params.set('error','access_denied');
  const wrong=new URLSearchParams(params);wrong.set('state','ajeno');
  await assert.rejects(sesion.terminar(wrong),/corresponde/);
  await assert.rejects(sesion.terminar(params),/canceló/);
  params=await start();params.delete('client_id');
  await assert.rejects(sesion.terminar(params),/código/);
  params=await start();params.append('code','repetido');
  await assert.rejects(sesion.terminar(params),/código/);
  assert.deepEqual(mock.calls,[]);
});

test('un permiso indicado en la redirección no sustituye los permisos del canje validado',async t=>{
  const {start,sesion,mock}=await fixture(t);
  const params=await start();
  params.set('scope',mock.scope);
  mock.scope='openid email profile';
  const state=await sesion.terminar(params);
  assert.ok(state.active&&!state.enabled&&!state.welcome);
  await assert.rejects(sesion.acceso(),/Activá/);
  await start(state.active);
  assert.equal(mock.url.get('prompt'),'consent');
});

test('rechaza firmas, claves e identidades inválidas sin reemplazar la sesión activa',async t=>{
  const {start,sesion,mock}=await fixture(t);
  const saved=await sesion.terminar(await start());
  for(const claims of [{aud:'otro'},{azp:'otro'},{iss:'https://example.net'},{nonce:'ajeno'},
      {sub:''},{iat:Date.now()},{exp:1},{nbf:Date.now()}]){
    mock.claims=claims;
    await assert.rejects(sesion.terminar(await start(saved.active)),/identidad/);
  }
  mock.claims={sub:'otra'};
  await assert.rejects(sesion.terminar(await start(saved.active)),/no coincide/);
  mock.claims={};
  const other=generateKeyPairSync('rsa',{modulusLength:2048}).publicKey.export({format:'jwk'});
  for(const keys of [[],[jwk,jwk],[{...jwk,use:'enc'}],[{...jwk,alg:'HS256'}],[{...jwk,...other}]]) {
    mock.keys=keys;
    await assert.rejects(sesion.terminar(await start(saved.active)),/identidad/);
  }
  mock.keys=[jwk];
  mock.header={alg:'none'};
  await assert.rejects(sesion.terminar(await start(saved.active)),/identidad/);
  const mismatch=await start(saved.active);mismatch.set('client_id','oaiapp_otro');
  await assert.rejects(sesion.terminar(mismatch),/identificador/);
  assert.deepEqual(sesion.estado(),saved);
});

test('serializa renovaciones y revoca la credencial rotada al salir, conservando la identidad para reconectar',async t=>{
  const {dir,start,sesion,mock,open}=await fixture(t);
  mock.expires=5;
  const saved=await sesion.terminar(await start());
  assert.deepEqual(await Promise.all([sesion.acceso(),sesion.acceso()]),['renovado','renovado']);
  const refresh=mock.calls.filter(c=>c.form?.get('grant_type')==='refresh_token');
  assert.equal(refresh.length,1);
  assert.equal(refresh[0].form.get('refresh_token'),'renovable');
  assert.deepEqual(await sesion.salir(),{revoked:true});
  assert.equal(mock.calls.at(-1).form.get('token'),'siguiente');
  assert.equal(mock.calls.at(-1).form.get('token_type_hint'),'refresh_token');
  assert.doesNotMatch(await readFile(join(dir,'sesion.json'),'utf8'),/renovado|siguiente|renovable|idToken/);
  const restored=await open();
  assert.equal(restored.estado().active,null);
  await assert.rejects(restored.acceso(),/sesión/);
  await start(saved.active,restored);
  assert.equal(mock.url.get('client_id'),mock.client);
});

test('mantiene cuentas del mismo correo separadas y confirma fallos de revocación sin divulgar el token',async t=>{
  const {start,sesion,mock}=await fixture(t);
  const first=await sesion.terminar(await start());
  mock.client='oaiapp_otra';
  const second=await sesion.terminar(await start());
  assert.notEqual(second.active,first.active);
  assert.equal(second.accounts.length,2);
  assert.notEqual(second.accounts[0].label,second.accounts[1].label);
  mock.revokeURL='https://example.net/endpoint';
  assert.deepEqual(await sesion.salir(),{revoked:false});
  assert.equal(mock.calls.at(-1).url,issuer+'/.well-known/openid-configuration');
  assert.equal(sesion.estado().active,null);
  mock.client='oaiapp_prueba';
  const params=await start(first.active);
  assert.equal((await sesion.terminar(params)).active,first.active);
});

test('errores temporales conservan la sesión, una revocación confirmada la desactiva',async t=>{
  const {start,sesion,mock}=await fixture(t);
  mock.expires=2;
  await sesion.terminar(await start());
  mock.error='server_error';mock.status=503;
  await assert.rejects(sesion.acceso(),/conexión/);
  assert.ok(sesion.estado().enabled);
  mock.error='invalid_grant';mock.status=400;
  await assert.rejects(sesion.acceso(),/sesión/);
  assert.equal(sesion.estado().active,null);
});

test('un código vencido se descarta y solo un nuevo inicio de sesión reintenta con el cliente emitido',async t=>{
  const {start,sesion,mock}=await fixture(t);
  mock.error='invalid_grant';
  const expired=await start();
  await assert.rejects(sesion.terminar(expired),/venció/);
  await assert.rejects(sesion.terminar(expired),/corresponde/);
  assert.equal(mock.calls.length,1);
  assert.equal(sesion.estado().active,null);
  mock.error=null;
  const retry=await start();
  assert.equal(mock.url.get('client_id'),mock.client);
  assert.notEqual(retry.get('state'),expired.get('state'));
  retry.delete('client_id');
  assert.ok((await sesion.terminar(retry)).enabled);
});
