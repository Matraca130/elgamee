// Solo para el proceso local. Esta credencial pertenece a los mapas del sitio.
import {createHash, randomBytes, timingSafeEqual} from 'node:crypto';
import {chmod, lstat, open, readFile, rename, rm} from 'node:fs/promises';
import {isAbsolute, join} from 'node:path';

const sitio = 'https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
const api = sitio + '/api/mapas';
const nuevo = () => randomBytes(32).toString('hex');
const hex = valor => typeof valor === 'string' && /^[0-9a-f]{64}$/.test(valor);
const valido = dato => hex(dato?.token) && typeof dato.email === 'string' &&
  Number.isSafeInteger(dato.expira) && dato.expira > Date.now();
const sinVinculo = () => Response.json({error:'sign_in_required'}, {status:401});
const almacenamiento = 'No se pudo acceder al vínculo privado de tus mapas. Revisá los permisos de la carpeta de Atlas.';
const fallo = 'No se pudo vincular la cuenta del sitio. Volvé a iniciar la vinculación.';
class Aviso extends Error {}

async function cargar(dir, archivo) {
  try {
    const carpeta = await lstat(dir);
    if (!isAbsolute(dir) || !carpeta.isDirectory() ||
        (process.getuid && carpeta.uid !== process.getuid())) throw Error();
    const info = await lstat(archivo).catch(e => { if (e.code !== 'ENOENT') throw e; });
    if (!info) return null;
    if (!info.isFile() || info.nlink !== 1 || (process.getuid && info.uid !== process.getuid())) throw Error();
    if (info.mode & 0o077) await chmod(archivo, 0o600);
    const dato = JSON.parse(await readFile(archivo, 'utf8'));
    if (valido(dato)) return dato;
    await rm(archivo, {force:true});
    return null;
  } catch { throw new Aviso(almacenamiento); }
}

async function guardar(archivo, dato) {
  const temporal = archivo + '.' + nuevo();
  try {
    const handle = await open(temporal, 'wx', 0o600);
    try {
      await handle.writeFile(JSON.stringify(dato));
      await handle.sync();
    } finally { await handle.close(); }
    await rename(temporal, archivo);
  } catch {
    await rm(temporal, {force:true}).catch(() => {});
    throw new Aviso(almacenamiento);
  }
}

export async function crearVinculo({dir, fetchImpl=fetch}) {
  const archivo = join(dir, 'sincronizacion.json');
  let activo = await cargar(dir, archivo), pendiente = null;
  let vencimiento;
  function cancelarIntento() {
    clearTimeout(vencimiento);
    pendiente = null;
  }
  // Serializar cambios de cuenta, sin bloquear lecturas de mapas durante la edición.
  let cola = Promise.resolve();
  function exclusivo(fn) {
    const resultado = cola.then(fn);
    cola = resultado.catch(() => {});
    return resultado;
  }
  async function borrar() {
    activo = null;
    try { await rm(archivo, {force:true}); }
    catch { throw new Aviso(almacenamiento); }
  }
  async function actual() {
    if (activo && !valido(activo)) await borrar();
    return activo;
  }
  async function estado() {
    const dato = await actual();
    return {conectado:!!dato, email:dato?.email ?? '', expira:dato?.expira ?? 0};
  }
  async function pedir(url, method, token, body, signal) {
    const tiempo = AbortSignal.timeout(20000);
    const headers = {'Accept':'application/json', 'Content-Type':'application/json'};
    if (token) headers['X-Atlas-Vinculo'] = token;
    try {
      return await fetchImpl(url, {
        method, headers, body, credentials:'omit', redirect:'error', cache:'no-store',
        signal:signal ? AbortSignal.any([signal, tiempo]) : tiempo
      });
    } catch {
      throw new Aviso('No se pudo contactar al sitio de Atlas. Revisá tu conexión e intentá de nuevo.');
    }
  }
  async function iniciar() {
    if (await actual()) throw new Aviso('Desvinculá la cuenta del sitio antes de conectar otra.');
    const verificador = nuevo(), estado = nuevo();
    cancelarIntento();
    pendiente = {verificador, estado, hasta:Date.now() + 600000};
    vencimiento = setTimeout(cancelarIntento, 600000).unref();
    const validacion = createHash('sha256').update(verificador, 'utf8').digest('hex');
    return sitio + '/mapa-vincular.html?' + new URLSearchParams({validacion, estado});
  }
  async function terminar(params) {
    const intento = pendiente;
    cancelarIntento();
    const estadoRecibido = params.get('estado'), codigo = params.get('codigo');
    if (await actual() || !intento || intento.hasta <= Date.now() ||
        params.getAll('estado').length !== 1 || params.getAll('codigo').length !== 1 ||
        !hex(estadoRecibido) || !hex(codigo) ||
        !timingSafeEqual(Buffer.from(estadoRecibido), Buffer.from(intento.estado))) throw new Aviso(fallo);
    const res = await pedir(api + '/vinculo/canjear', 'POST', null,
      JSON.stringify({codigo, verificador:intento.verificador}));
    const dato = res.ok ? await res.json().catch(() => null) : null;
    if (!valido(dato)) throw new Aviso(fallo);
    const cuenta = {token:dato.token, email:dato.email, expira:dato.expira};
    await guardar(archivo, cuenta);
    activo = cuenta;
    return estado();
  }
  async function salir() {
    cancelarIntento();
    const cuenta = await actual();
    if (!cuenta) return {revocado:false};
    await borrar();
    try {
      const res = await pedir(api + '/vinculo/desconectar', 'POST', cuenta.token, '{}');
      return {revocado:res.ok};
    } catch { return {revocado:false}; }
  }
  async function mapas({method, revision, body, signal}) {
    if (method !== 'GET' && method !== 'PUT') return Response.json({error:'method_not_allowed'}, {status:405});
    const cuenta = await exclusivo(actual);
    if (!cuenta) return sinVinculo();
    let url = api, contenido;
    if (method === 'GET') {
      const n = typeof revision === 'string' && /^\d+$/.test(revision) ? Number(revision) : revision;
      if (Number.isSafeInteger(n) && n >= 0) url += '?revision=' + n;
    } else {
      contenido = typeof body === 'string' ? body : JSON.stringify(body);
    }
    const res = await pedir(url, method, cuenta.token, contenido, signal);
    return exclusivo(async () => {
      // Una respuesta tardía de la cuenta anterior no debe afectar a la cuenta nueva.
      if (cuenta !== await actual()) return sinVinculo();
      if (res.status === 401 || res.status === 403) await borrar();
      return res;
    });
  }
  return {
    estado:() => exclusivo(estado), iniciar:() => exclusivo(iniciar),
    cancelar:() => exclusivo(()=>{pendiente=null}),
    terminar:params => exclusivo(() => terminar(params)), salir:() => exclusivo(salir), mapas
  };
}
