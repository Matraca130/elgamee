import test from 'node:test';
import assert from 'node:assert/strict';
import {hiloGuia,resumenGuia,tieneHilo,ultimaGuia} from '../dist/mapa-guia-hilo.js';
import {createMapSync} from '../dist/mapa-sync.js';

const p={id:'mi-mapa',nodes:[{id:'raiz'},{id:'rama',parent:'raiz'}]};
const datos={temas:['Esquemas'],parcial:{cursor:{ref:'97',tema:'',modo:'pregunta'}}};
const reto={pendiente:'Parcial 2025 · 97',duda:'Orden de las figuras'};
const abrir=(perfil='local',page=structuredClone(p))=>hiloGuia(page,'pc','branch','rama',perfil);

function entorno(t){
 function instalar(nombre){
  const valores=new Map(),antes=Object.getOwnPropertyDescriptor(globalThis,nombre);
  const almacen={get length(){return valores.size},key:i=>[...valores.keys()][i],
   getItem:k=>valores.get(k)??null,setItem:(k,v)=>valores.set(k,v),removeItem:k=>valores.delete(k),clear:()=>valores.clear()};
  Object.defineProperty(globalThis,nombre,{configurable:true,value:almacen});
  t.after(()=>antes?Object.defineProperty(globalThis,nombre,antes):delete globalThis[nombre]);
  return almacen;
 }
 return {local:instalar('localStorage'),sesion:instalar('sessionStorage')};
}

test('la memoria de una pestaña anterior se migra saneada una sola vez y puede olvidarse',t=>{
 const {local,sesion}=entorno(t);
 const vieja='atlas-guia-hilo-1-'+JSON.stringify([p.id,'pc','branch','rama']);
 sesion.setItem(vieja,JSON.stringify({foco:'Esquemas',objetivo:'Entender',dudas:[{dato:'Distinguir'}],
  texto:'Respuesta personal',pasajes:['Texto del PDF'],cursor:{...datos.parcial.cursor,clave:'No guardar'}}));
 const guia=abrir();
 assert.equal(guia.modo(),'local');
 assert.equal(sesion.length,0);
 assert.doesNotMatch(local.getItem(guia.key),/personal|Texto del PDF|No guardar/);
 assert.equal(tieneHilo(p.id),true);
 assert.equal(abrir().leer().dudas[0].dato,'Distinguir');
 assert.deepEqual(ultimaGuia(p,'local'),{canal:'pc',alcance:'branch',id:'rama'});
 const otra=abrir();
 assert.equal(otra.olvidar(),true);
 assert.equal(resumenGuia(guia.leer()),'');
 assert.equal(local.length,0);
 assert.equal(tieneHilo(p.id),false);
});

test('la rama, el cursor y las dificultades sobreviven días y quedan separados por perfil y alcance',t=>{
 const {sesion}=entorno(t);
 t.mock.timers.enable({apis:['Date'],now:Date.UTC(2026,11,14)});
 const a=abrir('sitio/a');
 a.recordar(datos,reto);
 sesion.clear();
 t.mock.timers.tick(14*86400000);
 const b=abrir('sitio/b');
 assert.equal(ultimaGuia(p,'sitio/b'),undefined);
 assert.equal(ultimaGuia({...p,nodes:[p.nodes[0]]},'sitio/a'),undefined);
 for(const g of [b,abrir(),hiloGuia(p,'pc','page','raiz','sitio/a'),hiloGuia(p,'browser','branch','rama','sitio/a')])
  assert.equal(resumenGuia(g.leer()),'');
 b.recordar({temas:['Tema B']},{duda:'Otra duda'});
 const vuelta=abrir('sitio/a');
 assert.equal(vuelta.leer().cursor.ref,'97');
 assert.match(resumenGuia(vuelta.leer()),/Orden de las figuras/);
 vuelta.recordar(datos,{resuelta:reto.duda});
 assert.equal(a.leer().dudas.length,0);
 a.olvidar();
 assert.equal(abrir('sitio/b').leer().dudas[0].dato,'Otra duda');
 assert.equal(ultimaGuia(p,'sitio/a'),undefined);
});

test('si el almacenamiento está lleno o bloqueado, conserva lo posible y avisa el alcance real',t=>{
 const {local,sesion}=entorno(t);
 const original=local.setItem;
 local.setItem=()=>{throw new DOMException('lleno','QuotaExceededError')};
 const guia=abrir();
 guia.recordar(datos,reto);
 assert.equal(guia.modo(),'sesion');
 assert.equal(abrir().leer().pendiente,reto.pendiente);
 local.setItem=original;
 assert.equal(abrir().modo(),'local');
 assert.equal(sesion.length,0);
 assert.equal(abrir().leer().pendiente,reto.pendiente);
 guia.olvidar();
 for(const nombre of ['localStorage','sessionStorage'])
  Object.defineProperty(globalThis,nombre,{configurable:true,get(){throw Error('privado')}});
 const privado=abrir();
 privado.recordar(datos,reto);
 assert.equal(privado.modo(),'memoria');
 assert.equal(privado.leer().pendiente,reto.pendiente);
 assert.equal(resumenGuia(abrir().leer()),'');
 privado.olvidar();
 assert.equal(resumenGuia(privado.leer()),'');
});

test('la sincronización anuncia la cuenta verificada y suspende el acceso ante un cambio de identidad',async t=>{
 const {local}=entorno(t);
 local.setItem('meta',JSON.stringify({userId:'a',revision:1}));
 let siguiente={userId:'a',revision:1,book:null};
 const libro={v:1,current:p.id,pages:[p]},cuentas=[];
 const sync=createMapSync({localKey:'meta',getBook:()=>libro,setBook(){},readBook:b=>b,uid:()=>crypto.randomUUID(),
  hadLocal:false,initialBook:JSON.stringify(libro),status(){},notice(){},
  fetchImpl:async()=>siguiente?Response.json(siguiente):new Response(null,{status:401})});
 const control=new AbortController();
 sync.observarCuenta(c=>cuentas.push(c),control.signal);
 assert.deepEqual(cuentas,[null]);
 await sync.syncNow();
 siguiente=null;await sync.syncNow();
 siguiente={userId:'b',revision:2,book:null};await sync.syncNow();
 assert.deepEqual(cuentas,[null,'sitio/a','local',null]);
 control.abort();
});
