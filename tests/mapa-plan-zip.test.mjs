import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {zipPlan} from '../dist/mapa-plan-zip.js';

const text=s=>new TextEncoder().encode(s);
const scripts=[
 ['Atlas-Plan/Iniciar.command',text('#!/bin/sh\necho hola\n')],
 ['Atlas-Plan/scripts/prueba.sh',text('exit 0\n')],
 ['Atlas-Plan/guía/Leer primero.txt',text('¡Fértil!')],
 ['Atlas-Plan/empty',new Uint8Array()]
];
const maps=['Atlas-Plan/mis-mapas.json',text('{"nombre":"Ciclo"}')];

test('el paquete se puede ampliar en un navegador y en un Worker sin dependencias',()=>{
 const embedded=Function('return ('+zipPlan.toString()+')')();
 const original=embedded(scripts);
 const bytes=original.slice();
 const padded=new Uint8Array(original.length+12);
 padded.set(original,7);
 const result=embedded([maps],padded.subarray(7,7+original.length));
 assert.ok(result instanceof Uint8Array);
 assert.deepEqual(result,zipPlan([...scripts,maps]));
 assert.deepEqual(embedded([],original),bytes);
 assert.deepEqual(original,bytes);
 assert.deepEqual(embedded([maps],embedded([])),zipPlan([maps]));
 assert.deepEqual(embedded([],result),result);
});

test('Python abre el ZIP ampliado y verifica nombres, contenido, CRC y permisos Unix',t=>{
 const result=spawnSync('python3',['-c',String.raw`
import io, stat, sys, zipfile
with zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as archive:
    assert archive.testzip() is None
    assert len(archive.infolist()) == 5
    assert archive.read('Atlas-Plan/Iniciar.command') == b'#!/bin/sh\necho hola\n'
    assert archive.read('Atlas-Plan/scripts/prueba.sh') == b'exit 0\n'
    assert archive.read('Atlas-Plan/guía/Leer primero.txt').decode() == '¡Fértil!'
    assert archive.read('Atlas-Plan/empty') == b''
    assert archive.read('Atlas-Plan/mis-mapas.json') == b'{"nombre":"Ciclo"}'
    for info in archive.infolist():
        assert info.create_system == 3
        assert info.flag_bits == 0x800
        assert info.compress_type == zipfile.ZIP_STORED
        expected = 0o100755 if info.filename.endswith(('.command','.sh')) else 0o100644
        assert info.external_attr >> 16 == expected
`],{input:zipPlan([maps],zipPlan(scripts)),encoding:'utf8'});
 if(result.error?.code==='ENOENT')return t.skip('Falta python3 para comprobar el ZIP externamente.');
 assert.equal(result.status,0,result.stderr);
});

test('rechaza rutas fuera de Atlas-Plan, incompatibles o repetidas entre paquetes',()=>{
 for(const path of ['','a.txt','/Atlas-Plan/a','../mapa','Atlas-Plan/','Atlas-Plan//a','Atlas-Plan/a/../abc',
  'Atlas-Plan/./b','Atlas-Plan/nul.txt','Atlas-Plan/a\\b','Atlas-Plan/C:/a','Atlas-Plan/a\0b','Atlas-Plan/\udc00']){
  assert.throws(()=>zipPlan([[path,new Uint8Array()]]));
 }
 const base=zipPlan(scripts);
 for(const path of ['iniciar.command','GUI\u0301A/leer primero.txt','scripts','empty/file']){
  assert.throws(()=>zipPlan([['Atlas-Plan/'+path,text('')]],base));
 }
 assert.throws(()=>zipPlan([maps,maps]));
 assert.throws(()=>zipPlan([['Atlas-Plan/empty','texto']]));
 assert.throws(()=>zipPlan([['Atlas-Plan/'+'é'.repeat(32768),text('')]]),RangeError);
 assert.throws(()=>zipPlan(new Array(65535)),RangeError);
 assert.throws(()=>zipPlan(new Array(65531),base),RangeError);
});

test('rechaza bases truncadas, datos dañados, entradas inconsistentes o permisos manipulados',()=>{
 const base=zipPlan(scripts);
 const central=new DataView(base.buffer).getUint32(base.length-6,true);
 for(const index of [0,8,30,30+scripts[0][0].length,central,central+41,central+46,base.length-1,base.length-6]){
  const changed=base.slice();
  changed[index]^=1;
  assert.throws(()=>zipPlan([maps],changed));
 }
 assert.throws(()=>zipPlan([maps],base.subarray(0,base.length-1)));
 assert.throws(()=>zipPlan([maps],new Uint8Array(21)));
});
