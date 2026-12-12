import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash, randomBytes} from 'node:crypto';
import {mkdtemp, readFile, readdir, rm, stat, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {crearVinculo} from '../vinculo.mjs';

const sitio = 'https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
const api = sitio + '/api/mapas';
const generar = () => randomBytes(32).toString('hex');
const sinCuenta = {conectado:false, email:'', expira:0};
async function preparar(t) {
  const dir = await mkdtemp(join(tmpdir(), 'atlas-vinculo-'));
  t.after(() => rm(dir, {recursive:true, force:true}));
  const archivo = join(dir, 'sincronizacion.json');
  const ai = join(dir, 'sesion.json');
  await writeFile(ai, 'sesión de prueba');
  const llamadas = [];
  const cuenta = {token:generar(), email:'mapa@example.test', expira:Date.now() + 120000};
  const mock = {responder:() => Response.json({...cuenta, ignorar:'campo extra'})};
  const fetchImpl = async (url, init) => {
    llamadas.push({url, ...init});
    return mock.responder();
  };
  const abrir = () => crearVinculo({dir, fetchImpl});
  const v = await abrir();
  async function inicio() {
    const url = new URL(await v.iniciar());
    const params = new URLSearchParams({estado:url.searchParams.get('estado'), codigo:generar()});
    return {url, params};
  }
  const conectar = async () => v.terminar((await inicio()).params);
  return {v, dir, archivo, ai, cuenta, llamadas, mock, abrir, inicio, conectar};
}

test('desafío verificable, canje único y sesión privada independiente de ChatGPT', async t => {
  const {v, dir, archivo, ai, cuenta, llamadas, abrir, inicio} = await preparar(t);
  assert.deepEqual(await v.estado(), sinCuenta);
  assert.equal((await v.mapas({method:'GET'})).status, 401);
  assert.equal(llamadas.length, 0);
  const {url, params} = await inicio();
  assert.equal(url.origin + url.pathname, sitio + '/mapa-vincular.html');
  assert.deepEqual([...url.searchParams.keys()], ['validacion', 'estado']);
  assert.match(params.get('estado'), /^[0-9a-f]{64}$/);
  const estado = {conectado:true, email:cuenta.email, expira:cuenta.expira};
  const [primero, repetido] = await Promise.allSettled([v.terminar(params), v.terminar(params)]);
  assert.deepEqual(primero.value, estado);
  assert.equal(repetido.status, 'rejected');
  await assert.rejects(v.iniciar(), /Desvinculá/);
  assert.equal(llamadas.length, 1);
  const [post] = llamadas;
  assert.equal(post.url, api + '/vinculo/canjear');
  assert.equal(post.method, 'POST');
  assert.equal(post.redirect, 'error');
  assert.equal(post.credentials, 'omit');
  assert.ok(post.signal instanceof AbortSignal);
  assert.equal(post.headers['Content-Type'], 'application/json');
  assert.equal(post.headers['X-Atlas-Vinculo'], undefined);
  const {verificador} = JSON.parse(post.body);
  assert.deepEqual(JSON.parse(post.body), {codigo:params.get('codigo'), verificador});
  assert.match(verificador, /^[0-9a-f]{64}$/);
  assert.equal(url.href.includes(verificador), false);
  assert.equal(createHash('sha256').update(verificador, 'utf8').digest('hex'), url.searchParams.get('validacion'));
  assert.deepEqual(JSON.parse(await readFile(archivo, 'utf8')), cuenta);
  if (process.platform !== 'win32') assert.equal((await stat(archivo)).mode & 0o777, 0o600);
  assert.deepEqual((await readdir(dir)).sort(), ['sesion.json', 'sincronizacion.json']);
  assert.equal(await readFile(ai, 'utf8'), 'sesión de prueba');
  const reinicio = await abrir();
  assert.deepEqual(await reinicio.estado(), estado);
  await assert.rejects(reinicio.iniciar());
});

test('un intento se consume al recibir la devolución, incluso si es inválida o tardía', async t => {
  const {v, inicio, llamadas} = await preparar(t);
  for (const modificar of [
    p => p.set('estado', generar()), p => p.delete('estado'), p => p.append('estado', generar()),
    p => p.set('codigo', 'x'.repeat(64)), p => p.append('codigo', generar()), p => p.delete('codigo')
  ]) {
    const {params} = await inicio();
    const copia = new URLSearchParams(params);
    modificar(params);
    await assert.rejects(v.terminar(params));
    await assert.rejects(v.terminar(copia));
  }
  const {params} = await inicio();
  const ahora = Date.now();
  t.mock.method(Date, 'now', () => ahora + 600001);
  await assert.rejects(v.terminar(params));
  const intento = await inicio();
  await v.salir();
  await assert.rejects(v.terminar(intento.params));
  assert.equal(llamadas.length, 0);
  assert.deepEqual(await v.estado(), sinCuenta);
});

test('un fallo de canje no filtra el código ni la respuesta, y no permite reintentos', async t => {
  const {v, inicio, mock, cuenta, archivo, llamadas} = await preparar(t);
  for (const responder of [
    () => Response.json(cuenta, {status:403}),
    () => Response.json({...cuenta, token:'token inválido'}),
    () => Response.json({...cuenta, expira:Date.now() - 1}),
    () => new Response('respuesta inválida'),
    () => { throw Error(cuenta.token); }
  ]) {
    mock.responder = responder;
    const {params} = await inicio();
    await assert.rejects(v.terminar(params), e => !e.message.includes(cuenta.token) && !e.message.includes(params.get('codigo')));
    await assert.rejects(v.terminar(params));
    assert.deepEqual(await v.estado(), sinCuenta);
    await assert.rejects(stat(archivo), {code:'ENOENT'});
  }
  assert.equal(llamadas.length, 5);
});

test('el proxy usa solo mapas, transmite la revisión y conserva conflictos de edición', async t => {
  const {v, conectar, cuenta, llamadas, mock} = await preparar(t);
  await conectar();
  llamadas.length = 0;
  mock.responder = () => Response.json({revision:5});
  assert.equal((await v.mapas({method:'POST'})).status, 405);
  assert.equal(llamadas.length, 0);
  const ctrl = new AbortController();
  for (const [revision, sufijo] of [[0,'?revision=0'], ['4','?revision=4'], [null,''], [-3,''],
    ['6&codigo=otro',''], [1.2,''], [Number.MAX_SAFE_INTEGER + 1,'']]) {
    const res = await v.mapas({method:'GET', revision, signal:ctrl.signal, body:'ignorar'});
    assert.deepEqual(await res.json(), {revision:5});
    const req = llamadas.at(-1);
    assert.equal(req.url, api + sufijo);
    assert.equal(req.body, undefined);
    assert.equal(req.method, 'GET');
  }
  ctrl.abort();
  assert.equal(llamadas[0].signal.aborted, true);
  mock.responder = () => Response.json({error:'conflict'}, {status:409});
  const info = {revision:3, book:{v:1, pages:[{id:'1'}]}};
  for (const body of [info, JSON.stringify(info)]) {
    const res = await v.mapas({method:'PUT', revision:3, body});
    assert.equal(res.status, 409);
    assert.deepEqual(await res.json(), {error:'conflict'});
    const req = llamadas.at(-1);
    assert.equal(req.url, api);
    assert.equal(req.method, 'PUT');
    assert.equal(req.body, JSON.stringify(info));
  }
  for (const req of llamadas) {
    assert.equal(req.headers['X-Atlas-Vinculo'], cuenta.token);
    assert.equal(req.headers['Content-Type'], 'application/json');
    assert.equal(req.headers.Authorization, undefined);
    assert.equal(req.redirect, 'error');
    assert.equal(req.credentials, 'omit');
    assert.ok(req.signal instanceof AbortSignal);
  }
  assert.equal((await v.estado()).conectado, true);
});

test('se eliminan vínculos caducados y rechazados por el sitio', async t => {
  const {v, conectar, mock, cuenta, archivo, llamadas} = await preparar(t);
  for (const status of [401, 403]) {
    mock.responder = () => Response.json(cuenta);
    await conectar();
    mock.responder = () => Response.json({}, {status});
    assert.equal((await v.mapas({method:'GET'})).status, status);
    assert.deepEqual(await v.estado(), sinCuenta);
    await assert.rejects(stat(archivo), {code:'ENOENT'});
  }
  mock.responder = () => Response.json(cuenta);
  await conectar();
  const antes = llamadas.length;
  t.mock.method(Date, 'now', () => cuenta.expira);
  assert.equal((await v.mapas({method:'PUT', body:{}})).status, 401);
  assert.equal(llamadas.length, antes);
  assert.deepEqual(await v.estado(), sinCuenta);
  await assert.rejects(stat(archivo), {code:'ENOENT'});
});

test('desconecta localmente aun sin red y no toca la sesión de IA', async t => {
  const {v, conectar, mock, cuenta, llamadas, archivo, ai, abrir} = await preparar(t);
  for (const online of [true, false]) {
    mock.responder = () => Response.json(cuenta);
    await conectar();
    mock.responder = () => { if (!online) throw Error(cuenta.token); return Response.json({ok:true}); };
    assert.deepEqual(await v.salir(), {revocado:online});
    const req = llamadas.at(-1);
    assert.equal(req.url, api + '/vinculo/desconectar');
    assert.equal(req.headers['X-Atlas-Vinculo'], cuenta.token);
    assert.equal(req.method, 'POST');
    assert.equal(req.redirect, 'error');
    assert.equal(req.body, '{}');
    assert.deepEqual(await v.estado(), sinCuenta);
    await assert.rejects(stat(archivo), {code:'ENOENT'});
    assert.equal(await readFile(ai, 'utf8'), 'sesión de prueba');
    assert.deepEqual(await (await abrir()).estado(), sinCuenta);
  }
});

test('una respuesta tardía no desconecta la cuenta nueva ni entrega mapas de la anterior', async t => {
  const {v, conectar, mock, cuenta} = await preparar(t);
  for (const status of [200, 403]) {
    mock.responder = () => Response.json(cuenta);
    await conectar();
    let resolver, empezar;
    const iniciado = new Promise(resolve => { empezar = resolve; });
    mock.responder = () => new Promise(resolve => { resolver = resolve; empezar(); });
    const solicitud = v.mapas({method:'GET'});
    await iniciado;
    mock.responder = () => Response.json({ok:true});
    await v.salir();
    mock.responder = () => Response.json({...cuenta, token:generar(), email:'otra@example.test'});
    await conectar();
    resolver(Response.json({book:'anterior'}, {status}));
    const resultado = await solicitud;
    assert.equal(resultado.status, 401);
    assert.equal((await resultado.json()).book, undefined);
    assert.equal((await v.estado()).email, 'otra@example.test');
    await v.salir();
  }
});
