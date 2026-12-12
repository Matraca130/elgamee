import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';
import {mkdtemp, mkdir, readFile, readdir, rm, stat, symlink, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const ruta = fileURLToPath(new URL('../Abrir-Atlas.command', import.meta.url));
const fuente = await readFile(ruta, 'utf8');
const prueba = (nombre, fn) => test(nombre, {skip:process.platform === 'win32'}, fn);
const oficial = {
  arm64:'a729e07b7a04780eaf657544ab0a6d6c25a64a06f835cbc4caf50d9fe4126e14',
  x64:'584e8ea7a28ae61bd74d550c23883026b6febf7c0def35588a0ff62128875272'
};
const enlace = /https:\/\/nodejs\.org\/pt-br\/download/;
const comando = (ruta, contenido) => writeFile(ruta, '#!/bin/sh\n' + contenido + '\n', {mode:0o700});

prueba('macOS usa sh, rutas conocidas y las dos sumas de la versión oficial de Node', async () => {
  execFileSync('/bin/sh', ['-n', ruta]);
  assert.match(fuente, /^#!\/bin\/sh\n/);
  assert.ok((await stat(ruta)).mode & 0o100);
  assert.match(fuente, /versao=v24\.24\.0\n/);
  assert.match(fuente, /process\.versions\.node.*>= 22/);
  assert.match(fuente, /\/opt\/homebrew\/bin\/node .*\/usr\/local\/bin\/node/);
  assert.doesNotMatch(fuente, /\b(?:sudo|xattr|spctl|installer)\b|curl.*\|\s*(?:ba)?sh/);
  for (const [arch, digest] of Object.entries(oficial)) {
    assert.ok(fuente.includes('arquitetura=' + arch + '\n    sha=' + digest));
  }
});

async function entorno(t, arch='arm64') {
  const dir = await mkdtemp(join(tmpdir(), 'Atlas para Mac '));
  t.after(() => rm(dir, {recursive:true, force:true}));
  const sim = join(dir, 'herramientas simuladas');
  const carpeta = join(dir, "Mi mapa (copia de José's Atlas)");
  const home = join(dir, 'Usuario local');
  const cache = join(home, 'Library', 'Application Support', 'Atlas Viral', 'runtime');
  const paquete = 'node-v24.24.0-darwin-' + arch;
  const ejecutable = join(cache, paquete);
  const archivo = join(dir, 'prueba.tar.gz');
  const inicio = join(carpeta, 'Abrir-Atlas.command');
  const registro = join(dir, 'inicio.log');
  const descargas = join(dir, 'descargas.log');
  const leer = async ruta => readFile(ruta, 'utf8').catch(e => { if (e.code === 'ENOENT') return ''; throw e; });
  for (const path of [sim, carpeta, home, join(dir, paquete, 'bin')]) await mkdir(path, {recursive:true});
  await writeFile(join(carpeta, 'atlas.mjs'), 'archivo de prueba');
  await comando(join(carpeta, 'node'), 'echo inesperado >> "$REGISTRO"');
  const verificar = '[ "$1" = ./atlas.mjs ] && [ -f "$1" ] && [ -z "$NODE_OPTIONS" ] || exit 2\n';
  await comando(join(dir, paquete, 'bin', 'node'), verificar + 'echo local >> "$REGISTRO"');
  await comando(join(sim, 'instalado'), 'if [ "$1" = -e ]; then [ "$INSTALADO" -ge 22 ]; exit $?; fi\n' +
    verificar + 'echo preinstalado >> "$REGISTRO"');
  await comando(join(sim, 'uname'), 'if [ "$1" = -s ]; then echo Darwin; else echo "$MAQUINA"; fi');
  await comando(join(sim, 'sysctl'), 'echo "$ROSETTA"');
  await comando(join(sim, 'curl'), [
    '[ "$1" = -q ] || exit 2',
    'while [ "$#" -gt 0 ] && [ "$1" != --output ]; do shift; done',
    '[ "$#" = 3 ] || exit 3',
    'echo "$3" >> "$DESCARGAS"',
    'case "$RED" in',
    '  caida) exit 7 ;;',
    '  alterado) echo "descarga incompleta" > "$2" ;;',
    '  *) cp "$ARCHIVO" "$2" ;;',
    'esac'
  ].join('\n'));
  // Archivo diminuto de prueba y SHA-256 verdadero. Ninguna descarga ni instalación.
  execFileSync('/usr/bin/tar', ['-czf', archivo, '-C', dir, paquete]);
  const digest = createHash('sha256').update(await readFile(archivo)).digest('hex');
  const copia = fuente.replace('PATH=/usr/bin:', 'PATH="$SIM":/usr/bin:')
    .replace(/^for candidato in .*; do$/m, 'for candidato in "$SIM/instalado"; do')
    .replace(oficial[arch], digest);
  assert.ok(copia.includes('PATH="$SIM":') && copia.includes('in "$SIM/instalado"; do') && copia.includes(digest));
  await writeFile(inicio, copia, {mode:0o700});
  function abrir(opciones={}) {
    const env = {HOME:home, SIM:sim, PATH:carpeta, INSTALADO:'18', REGISTRO:registro,
      DESCARGAS:descargas, ARCHIVO:archivo, MAQUINA:arch === 'arm64' ? 'arm64' : 'x86_64',
      ROSETTA:'0', NODE_OPTIONS:'opciones ajenas al mapa', ...opciones};
    const res = spawnSync('/bin/sh', [inicio], {cwd:dir, env, encoding:'utf8', timeout:10000});
    assert.ifError(res.error);
    return res;
  }
  return {abrir, cache, ejecutable, paquete, carpeta, sim, home,
    usos:() => leer(registro), solicitudes:() => leer(descargas)};
}

prueba('una versión compatible ya instalada abre el mapa sin descargas', async t => {
  const e = await entorno(t);
  const r = e.abrir({INSTALADO:'22', RED:'caida'});
  assert.equal(r.status, 0, r.stderr);
  assert.equal(await e.usos(), 'preinstalado\n');
  assert.equal(await e.solicitudes(), '');
  await assert.rejects(stat(e.cache), {code:'ENOENT'});
});

for (const arch of ['arm64', 'x64']) {
  prueba('descarga y reutilización privada sin red en Mac ' + arch, async t => {
    const e = await entorno(t, arch);
    const primero = e.abrir();
    assert.equal(primero.status, 0, primero.stderr);
    assert.match(primero.stdout, /nodejs\.org/);
    assert.equal((await stat(e.cache)).mode & 0o777, 0o700);
    assert.equal((await stat(e.ejecutable)).mode & 0o777, 0o700);
    const antes = await stat(e.ejecutable);
    const siguiente = e.abrir({RED:'caida'});
    assert.equal(siguiente.status, 0, siguiente.stderr);
    assert.equal((await stat(e.ejecutable)).ino, antes.ino);
    assert.equal(await e.solicitudes(), 'https://nodejs.org/dist/v24.24.0/' + e.paquete + '.tar.gz\n');
    assert.equal(await e.usos(), 'local\nlocal\n');
    assert.deepEqual((await readdir(e.cache)).sort(), [e.paquete, e.paquete + '.tar.gz']);
  });
}

prueba('Rosetta usa el binario nativo y no ejecuta una copia alterada', async t => {
  const e = await entorno(t);
  const op = {MAQUINA:'x86_64', ROSETTA:'1'};
  assert.equal(e.abrir(op).status, 0);
  await comando(e.ejecutable, 'echo inesperado >> "$REGISTRO"');
  assert.equal(e.abrir({...op, RED:'caida'}).status, 0);
  assert.equal(await e.usos(), 'local\nlocal\n');
  await writeFile(e.ejecutable + '.tar.gz', 'archivo dañado');
  const r = e.abrir({...op, RED:'caida'});
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, enlace);
  assert.equal(await e.usos(), 'local\nlocal\n');
});

prueba('un fallo de red o de SHA-256 detiene la ejecución y limpia los temporales', async t => {
  const e = await entorno(t);
  for (const RED of ['caida', 'alterado']) {
    const r = e.abrir({RED});
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, RED === 'caida' ? /internet/ : /verificação/);
    assert.match(r.stderr, enlace);
    assert.equal(await e.usos(), '');
    assert.deepEqual(await readdir(e.cache), []);
  }
  await comando(join(e.sim, 'shasum'), 'exit 1');
  const r = e.abrir();
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, enlace);
  assert.equal(await e.usos(), '');
  assert.deepEqual(await readdir(e.cache), []);
});

prueba('ni un procesador desconocido ni un enlace simbólico activan la descarga', async t => {
  const e = await entorno(t);
  const r = e.abrir({MAQUINA:'desconocida'});
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, enlace);
  await mkdir(join(e.cache, '..'), {recursive:true});
  await symlink(e.home, e.cache);
  assert.notEqual(e.abrir().status, 0);
  await rm(join(e.carpeta, 'atlas.mjs'));
  assert.match(e.abrir({INSTALADO:'24'}).stderr, /ZIP/);
  assert.equal(await e.usos(), '');
  assert.equal(await e.solicitudes(), '');
});
