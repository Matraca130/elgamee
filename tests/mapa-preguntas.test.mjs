import assert from 'node:assert/strict';
import test from 'node:test';
import {consignas} from '../dist/mapa-preguntas-fuentes.js';
import {entradas} from '../dist/mapa-curso-indice.js';
import {personajes} from '../dist/mapa-estudio.js';
import {parciales} from '../dist/mapa-cursada.js';
import {cargarPreguntas,filtrarPreguntas,normalizar,secciones,temaSolicitado,temaValido} from '../dist/mapa-preguntas-indice.js';
import {botonPreguntas} from '../dist/mapa-preguntas.js';
import {registroPreguntas} from '../dist/mapa-preguntas-progreso.js';

const banco=await cargarPreguntas();
const buscar=(tema,origen='',texto='')=>filtrarPreguntas(banco,{tema,origen,texto});
const numeros=n=>Array.from({length:n},(_,i)=>String(i+1));
const referencias=k=>banco.flatMap(q=>q.refs[k]?.split(', ')||[]);

test('Cada número de los parciales y cada inciso conserva su origen después de fusionar las coincidencias',()=>{
 assert.equal(consignas.length,488);
 assert.equal(banco.length,1070);
 assert.equal(new Set(banco.map(q=>q.id)).size,banco.length);
 assert.equal(new Set(banco.map(q=>normalizar(q.pregunta))).size,banco.length);
 assert.equal(buscar('','parcial').length,309);
 assert.equal(banco.filter(q=>q.pregunta.endsWith('[incompleta]')).length,23);
 for(const [k,refs] of [['p24',numeros(153)],['banco100',numeros(100)],
  ['p25',numeros(100).flatMap(n=>['9','12','76'].includes(n)?[n+'a',n+'b']:[n])]]){
  assert.deepEqual(referencias(k).sort(),refs.sort(),k);
 }
 for(const [k,n] of Object.entries({testimonios:124,memoria:10,anteriores:59,simulacro:69,repaso:40})){
  assert.equal(referencias(k).length,n,k);
 }
 for(const [tipo,n] of Object.entries({Caso:414,Oral:184,Simulacro:20,Aula:95,Agrupación:15})){
  assert.equal(buscar('',tipo).length,n,tipo);
 }
 assert.equal(banco.filter(q=>q.respuesta).length,596);
});

test('Cada personaje accede a consignas y los 46 temas de cursada conservan sus parciales y sus nueve casos',()=>{
 const ids=new Set(secciones.flatMap(s=>s[1]));
 for(const q of banco){
  assert.ok(q.temas.length);
  for(const k of q.temas)assert.ok(temaValido(k)&&ids.has(k),q.id+' '+k);
 }
 for(const t of entradas.keys()){
  assert.ok(buscar(t,'parcial').length,t);
  assert.ok(buscar(t,'Caso').length>=9,t);
  assert.ok(buscar(t,'Oral').length>=4,t);
 }
 for(const id of personajes.keys()){
  const tema=temaSolicitado(id);
  assert.ok(tema&&buscar(tema).length,id);
  assert.ok(botonPreguntas(id).includes('data-preguntas="'+tema+'"'));
 }
 assert.equal(temaSolicitado('1'),'');
 for(const id of ['','constructor','__proto__','<img src=x>'])assert.equal(botonPreguntas(id),'');
 assert.ok(buscar('virus-laguna-negra').every(q=>q.afines.includes('virus-laguna-negra')));
});

test('Las consignas de agrupación y serología no se vuelven a pedir por cada especie ni por cada fuente',()=>{
 for(const g of parciales)assert.equal(banco.filter(q=>q.id==='grupo-'+g.id).length,1);
 const unica=banco.find(q=>q.id==='grupo-cestodos');
 assert.equal(unica.refs.p24,'3');
 assert.match(unica.respuesta,/cuentan como un solo género/);
 for(const t of ['taenia-solium-adulto','hidatidosis','taenia-saginata','dipylidium-caninum','cestodos']){
  assert.deepEqual(buscar(t,'parcial','cuatro generos cestodes').filter(q=>q.id===unica.id),[unica]);
 }
 assert.equal(buscar('trichinella-spiralis').includes(unica),false);
 const p=banco.find(q=>q.refs.banco100==='38');
 assert.ok(p.refs.memoria&&p.refs.p24&&p.refs.p25&&p.refs.testimonios&&p.refs.repaso);
 assert.ok(buscar('hepatitis-b','parcial').includes(p));
 assert.ok(!buscar('hepatitis-a').includes(p));
 assert.ok(buscar('ascaris-lumbricoides-adulto','parcial','Loeffler').length);
 assert.equal(buscar('','p25','avidez').filter(q=>/20 %|70 %/.test(q.pregunta)).length,2);
});

test('El progreso se comparte por consigna y no modifica el mapa ni pierde la respuesta al cambiar de filtro',()=>{
 const datos=new Map([['mapa','original']]);
 const almacen={getItem:k=>datos.get(k),setItem:(k,v)=>datos.set(k,v),removeItem:k=>datos.delete(k)};
 const reg=registroPreguntas(almacen),id='grupo-cestodos';
 const pendiente=()=>filtrarPreguntas(banco,{tema:'hidatidosis',estado:'pendiente'},reg.marca).some(q=>q.id===id);
 assert.ok(pendiente());
 reg.guardar(id,{texto:'Intento incompleto'});
 assert.ok(pendiente());
 reg.guardar(id,{estado:'repasar'});
 assert.ok(!pendiente());
 const otra=registroPreguntas(almacen);
 assert.equal(otra.leer(id).texto,'Intento incompleto');
 assert.ok(filtrarPreguntas(banco,{tema:'taenia-solium-adulto',estado:'repasar'},otra.marca).some(q=>q.id===id));
 otra.guardar(id,{estado:'hecha'});
 assert.equal(registroPreguntas(almacen).marca(id),'hecha');
 assert.equal(datos.get('mapa'),'original');
 assert.equal(datos.size,2);
 let aviso=false;
 const sinEspacio=registroPreguntas(null,()=>{aviso=true});
 sinEspacio.guardar('prueba-local',{estado:'repasar'});
 assert.equal(sinEspacio.marca('prueba-local'),'repasar');
 assert.ok(aviso);
});
