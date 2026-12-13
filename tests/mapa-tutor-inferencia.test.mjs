import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {inferirRelacion} from '../dist/mapa-tutor-inferencia.js';

const snippet='Pasaje de la página';
const fonte={snippet,pagina:9,titulo:'Guía',id:'ruta-privada'};
function ejemplo(){
 const p=mapaLibre('Tema');
 const a=makeNode(p,p.nodes[0],'Sección A');
 const foco=makeNode(p,a,'Concepto inicial','Nota de contexto');
 const cercano=makeNode(p,a,'Hermano');
 const hijo=makeNode(p,foco,'Hijo');
 const b=makeNode(p,p.nodes[0],'Sección B');
 const otro=makeNode(p,b,'Otra idea','Nota distante');
 const privado=makeNode(p,b,'Rama privada');
 const args={p,focoId:foco.id,turno:{fonte},texto:'Este concepto se relaciona con OTRA IDEA porque…'};
 return {p,foco,a,cercano,hijo,b,otro,privado,args};
}
const resultado=(operacoes,mensagem='Un concepto permite explicar el otro.',citas=[snippet])=>JSON.stringify({operacoes,mensagem,citas});

test('la inferencia reutiliza la rama y el término mencionado, sin enviar otras ramas, marcas ni identificadores',async()=>{
 const {p,foco,a,cercano,hijo,b,otro,privado,args}=ejemplo();
 const antes=structuredClone(p);
 const turno={no:foco,falas:[{de:'Vos',texto:'¿Qué cambia?'}],perguntaVisivel:'¿Cómo se conectan?',
  fonte,
  panorama:{puntos:[privado]},micro:{id:foco.id}};
 const propuesta=await inferirRelacion({...args,turno,consultar:async x=>{
  assert.ok(x.tutor&&x.acao==='editar'&&x.signal&&!x.signal.aborted);
  assert.ok(x.pergunta.length<=2000&&x.contexto.length<=64000);
  const d=JSON.parse(x.contexto);
  assert.equal(d.borrador,args.texto);
  assert.match(d.pedido,/atributos invertidos/);
  assert.match(d.pedido,/mecanismo/);
  assert.match(d.pedido,/exclusivamente.*PDF.*citas literales/);
  assert.ok(d.parcial);
  assert.deepEqual(d.estudo.dialogo,[['Vos','¿Qué cambia?']]);
  assert.equal(d.estudo.extracto,'Pasaje de la página');
  assert.equal(d.estudo.nota,foco.note);
  assert.deepEqual(d.nos.map(n=>n[2]).sort(),[p.nodes[0],a,foco,cercano,hijo,otro].map(n=>n.title).sort());
  for(const secreto of [p.id,...p.nodes.map(n=>n.id),privado.title,b.title,otro.note,turno.fonte.id])
   assert.equal(x.contexto.includes(secreto),false);
  const destino=d.nos.find(n=>n[2]===otro.title)[0];
  x.parcial('{"m');
  return resultado([{op:'criar',pai:d.foco,titulo:'Relación',ref:'$1'},{op:'conectar',de:'$1',para:destino}]);
 }});
 assert.match(propuesta.mensaje,/Guía · p. 9/);
 assert.deepEqual(propuesta.acciones,[{op:'criar',pai:foco.id,titulo:'Relación',ref:'$1'},{op:'conectar',de:'$1',para:otro.id}]);
 assert.deepEqual(p,antes);
});

test('el ajuste vuelve a codificar las referencias de la previa y conserva solo el contexto autorizado',async()=>{
 const {p,foco,privado,args}=ejemplo();
 const anterior={mensaje:'Falta precisar el punto.',acciones:[{op:'criar',pai:foco.id,ref:'$1',titulo:'Dato'},{op:'conectar',de:'$1',para:privado.id}]};
 const ajuste='Usá el otro mecanismo';
 for(const completo of [true,false]){
  const respuesta=await inferirRelacion({...args,completo,anterior,ajuste,consultar:async({contexto})=>{
   const d=JSON.parse(contexto);
   assert.equal(d.ajuste,ajuste);
   assert.equal(contexto.includes(privado.title),completo);
   for(const n of p.nodes)assert.ok(!contexto.includes(n.id));
   if(completo){
    assert.equal(d.anterior.operacoes[0].pai,d.foco);
    assert.equal(d.anterior.operacoes[1].para,d.nos.find(n=>n[2]===privado.title)[0]);
    assert.equal(d.anterior.operacoes[1].de,'$1');
   }else assert.equal(d.anterior,undefined);
   return resultado([],'¿Qué mecanismo querés comparar?');
  }});
  assert.deepEqual(respuesta,{acciones:[],mensaje:'¿Qué mecanismo querés comparar? · Guía · p. 9'});
 }
});

test('descarta toda la propuesta ante notas, borrados, enlaces inválidos, títulos duplicados o un lote excesivo',async()=>{
 const {p,args,foco}=ejemplo();
 const antes=structuredClone(p);
 for(const crear of [id=>[{op:'apagar',id}],id=>[{op:'criar',pai:id,titulo:'Dato',nota:''}],
  id=>[{op:'criar',pai:id,titulo:'Hijo'}],id=>[{op:'conectar',de:id,para:id}],
  id=>[{op:'conectar',de:id,para:'$1'}],id=>[{op:'conectar',de:id,para:foco.id}],
  id=>[{op:'criar',pai:id,titulo:'Dato\u0000extra'}],
  id=>Array.from({length:9},(_,i)=>({op:'criar',pai:id,titulo:'Dato '+i}))]){
  await assert.rejects(inferirRelacion({...args,consultar:async({contexto})=>resultado(crear(JSON.parse(contexto).foco))}));
 }
 await assert.rejects(inferirRelacion({...args,consultar:async()=>'{'}),/propuesta/);
 assert.deepEqual(p,antes);
});

test('al cambiar el texto se corta el pedido y si cambia la rama se descarta la respuesta tardía',async()=>{
 const {args,foco}=ejemplo();
 const control=new AbortController();
 let signal;
 const enCurso=inferirRelacion({...args,signal:control.signal,consultar:x=>{signal=x.signal;return new Promise(()=>{})}});
 control.abort();
 await assert.rejects(enCurso,{name:'AbortError'});
 assert.equal(signal.aborted,true);
 await assert.rejects(inferirRelacion({...args,consultar:async({contexto})=>{
  foco.title='Reescrito';
  return resultado([{op:'criar',pai:JSON.parse(contexto).foco,titulo:'Dato'}]);
 }}),/cambió/);
});

test('en un mapa grande el borrador y el ajuste tienen prioridad sobre los títulos del resto de la página',async()=>{
 const {p,args,foco}=ejemplo();
 for(let i=0;i<3000;i++)p.nodes.push({id:'distante-'+i,title:'Otra sección extensa '+i,parent:p.nodes[0].id});
 const ajuste='cambiá la relación '.repeat(35).trim();
 const anterior={mensaje:'Comparación',acciones:[{op:'criar',pai:foco.id,titulo:'Mecanismo'}]};
 await inferirRelacion({...args,ajuste,anterior,completo:true,consultar:async({contexto})=>{
  const d=JSON.parse(contexto);
  assert.ok(d.parcial&&contexto.length<=64000);
  assert.ok(!contexto.includes(foco.id)&&!contexto.includes('distante-'));
  assert.equal(d.ajuste,ajuste);
  assert.equal(d.anterior.operacoes[0].pai,d.foco);
  return resultado([],'¿Qué parte?');
 }});
});

test('sin PDF, o con otro mapa en el turno, no se manda el borrador a la IA',async()=>{
 const {args}=ejemplo();
 for(const turno of [undefined,{}, {fonte,pagina:'otro mapa'}, {fonte:{...fonte,snippet:'  '}}]){
  const r=await inferirRelacion({...args,turno,consultar:()=>assert.fail('Sin PDF no hay consulta')});
  assert.deepEqual(r.acciones,[]);
  assert.match(r.mensaje,/PDF/);
 }
});

test('las sugerencias sin citas verificables no exponen correcciones ni operaciones',async()=>{
 const {args}=ejemplo();
 for(const citas of [null,[],['Pasaje'],['Una frase que no menciona el documento.'],[snippet,'Otra frase ajena al documento.']]){
  const r=await inferirRelacion({...args,consultar:async({contexto})=>resultado(
   [{op:'criar',pai:JSON.parse(contexto).foco,titulo:'Dato ajeno'}],'Un dato sin respaldo.',citas)});
  assert.deepEqual(r.acciones,[]);
  assert.doesNotMatch(r.mensaje,/dato sin respaldo/);
  assert.match(r.mensaje,/PDF/);
 }
});

test('las referencias de una propuesta salen de la página citada, aunque sea complementaria',async()=>{
 const {args}=ejemplo();
 const complemento={titulo:'Anexo de ejemplos',pagina:33,snippet:'Dos conceptos comparten un criterio importante.'};
 const turno={fonte:{...fonte,complementos:[complemento]}};
 const r=await inferirRelacion({...args,turno,consultar:async({contexto})=>resultado(
  [{op:'criar',pai:JSON.parse(contexto).foco,titulo:'Criterio compartido'}],'Comparten un criterio.',[complemento.snippet])});
 assert.match(r.mensaje,/Anexo de ejemplos · p. 33/);
 assert.doesNotMatch(r.mensaje,/Guía/);
 assert.equal(r.acciones.length,1);
});

test('una cita válida no permite que el modelo se invente páginas ni enlaces en la propuesta',async()=>{
 const {args}=ejemplo();
 for(const [mensaje,titulo] of [['Lo indica la página 23.','Ejemplo'],['Un ejemplo.','Ver p. 8'],['https://example.invalid','Ejemplo']]){
  const r=await inferirRelacion({...args,consultar:async({contexto})=>resultado(
   [{op:'criar',pai:JSON.parse(contexto).foco,titulo}],mensaje)});
  assert.deepEqual(r.acciones,[]);
  assert.doesNotMatch(r.mensaje,/23|p\. 8|example/);
  assert.match(r.mensaje,/PDF/);
 }
});
