import test from 'node:test';
import assert from 'node:assert/strict';
import {makeNode,mapaLibre} from '../dist/mapa-modelo.js';
import {microSessao} from '../dist/mapa-tutor-sessao.js';

function memoria(){
 const dados=new Map();
 return {getItem:k=>dados.get(k),setItem:(k,v)=>dados.set(k,v),removeItem:k=>dados.delete(k),
  ler:()=>[...dados.values()][0]};
}
function caderno(){
 const p=mapaLibre('Astronomía'),ramo=makeNode(p,p.nodes[0],'Planetas');
 const no=makeNode(p,ramo,'Marte','Anotación privada');
 const outro=makeNode(p,p.nodes[0],'Galaxias');
 const tema='astronomia',perguntaVisivel='¿Qué satélites tiene?';
 const t={pagina:p.id,no,titulo:no.title,tema,pergunta:'Mencioná los satélites de Marte.',perguntaVisivel,
  q:{id:'banco-1',respuesta:'Solución del banco'},vez:1,pistas:2,respondido:true,
  falas:[{de:'ChatGPT',texto:perguntaVisivel},{de:'Vos',texto:'Creo que Fobos. Explica em uma frase.'},
   {de:'ChatGPT',texto:'Fobos y Deimos.'}],
  rotulo:'ChatGPT',exibido:'Fobos y Deimos.',acao:'resposta',sugestoes:['Fobos','Deimos'],repaso:'¿Cómo son las órbitas de los satélites de Marte?',
  fonte:{snippet:'Extracto privado'},panorama:{puntos:['Mapa entero']},token:'Cuenta del plan'};
 return {p,ramo,no,outro,tema,t};
}

test('retoma el intercambio y sus propuestas en la misma pestaña sin guardar el mapa, la fuente ni el plan',()=>{
 const {p,no,tema,t}=caderno(),storage=memoria(),antes=structuredClone(p);
 microSessao(storage).guardar(p,t);
 const sesion=microSessao(storage);
 const copia=sesion.retomar(p,no,tema);
 assert.equal(copia.qid,t.q.id);
 assert.equal(copia.pendenteIA,null);
 for(const k of ['pergunta','perguntaVisivel','falas','pistas','respondido','exibido','rotulo','sugestoes','repaso','vez','acao'])
  assert.deepEqual(copia[k],t[k]);
 copia.falas[1].texto='Otro mensaje';copia.sugestoes.pop();
 assert.deepEqual(sesion.retomar(p,no,tema).falas,t.falas);
 assert.deepEqual(sesion.retomar(p,no,tema).sugestoes,t.sugestoes);
 assert.doesNotMatch(storage.ler(),/Anotación privada|Extracto privado|Mapa entero|Galaxias|Cuenta del plan|Solución del banco/);
 assert.deepEqual(p,antes);
 assert.equal(microSessao(memoria()).retomar(p,no,tema),null);
});

test('la rama recuerda el método y el último intercambio, sin mezclar temas ni conversaciones de otra página',()=>{
 const {p,ramo,no,outro,tema,t}=caderno(),sesion=microSessao(null);
 const vecino=makeNode(p,ramo,'Júpiter');
 sesion.guardar(p,t);
 const datos=sesion.contexto(p,vecino,tema);
 assert.deepEqual(datos,{nodo:'Marte',actividad:'corrección de un intento',pregunta:t.perguntaVisivel,
  intercambio:t.falas.slice(-2).map(f=>[f.de,f.texto]),preferencias:['respuestas breves']});
 assert.ok(!JSON.stringify(datos).includes(no.id));
 assert.equal(sesion.retomar(p,vecino,tema),null);
 assert.equal(sesion.contexto(p,outro,tema),undefined);
 assert.equal(sesion.contexto(p,no,'otro'),undefined);
 assert.equal(sesion.contexto({...p,id:'otro-mapa'},no,tema),undefined);
 const nuevos=[{de:'Vos',texto:'Quiero intentar de memoria, com palavras-chave.'},{de:'ChatGPT',texto:'Con un ejemplo.'}];
 sesion.guardar(p,{...t,no:vecino,titulo:vecino.title,falas:nuevos,acao:'pista'});
 assert.equal(sesion.contexto(p,no,tema).actividad,'pista');
 assert.deepEqual(sesion.contexto(p,no,tema).preferencias,['respuestas breves','palabras clave o iniciales','recordar antes de ver la respuesta']);
 sesion.guardar(p,{...t,no:vecino,titulo:vecino.title,falas:Array(8).fill({de:'Vos',texto:'Lo intento.'})});
 assert.ok(sesion.contexto(p,no,tema).preferencias.includes('palabras clave o iniciales'));
});

test('valida el camino y el contenido de origen aunque se mantengan los identificadores',()=>{
 const {p,ramo,no,outro,tema,t}=caderno(),sesion=microSessao(null);
 sesion.guardar(p,t);
 no.dx=45;ramo.collapsed=true;
 assert.ok(sesion.retomar(p,no,tema));
 for(const [item,key,value] of [[ramo,'title','Otro título'],[no,'parent',outro.id],[no,'title','Otra palabra'],[no,'note','Otra nota']]){
  const before=item[key];item[key]=value;
  assert.equal(sesion.retomar(p,no,tema),null);
  assert.equal(sesion.contexto(p,no,tema),undefined);
  item[key]=before;
 }
 p.nodes.splice(p.nodes.indexOf(no),1);
 assert.equal(sesion.retomar(p,no,tema),null);
});

test('si la conexión falla conserva el intento pendiente y nunca sugiere títulos de la respuesta anterior',()=>{
 const {p,no,t,tema}=caderno(),sesion=microSessao(null);
 sesion.guardar(p,t);
 const pendiente={...t,pendenteIA:'explicar',falas:[...t.falas,{de:'Vos',texto:'¿Por qué?'}]};
 sesion.guardar(p,pendiente);
 sesion.guardar(p,{...pendiente,rotulo:'Conexión',exibido:'Error de conexión.'});
 const copia=sesion.retomar(p,no,tema);
 assert.equal(copia.acao,'explicar');assert.equal(copia.pendenteIA,'explicar');
 assert.equal(copia.exibido,t.exibido);assert.equal(copia.falas.at(-1).texto,'¿Por qué?');
 assert.deepEqual(copia.sugestoes,[]);
});

test('caduca tras media hora sin actividad, permite vaciar una página o borrar toda la conversación',ctx=>{
 let ahora=1000;
 ctx.mock.method(Date,'now',()=>ahora);
 const {p,no,tema,t}=caderno(),storage=memoria(),sesion=microSessao(storage);
 sesion.guardar(p,t);
 ahora+=29*60*1000;
 assert.ok(sesion.retomar(p,no,tema));
 ahora+=29*60*1000;
 assert.ok(sesion.contexto(p,no,tema));
 ahora+=60*1000;
 assert.equal(sesion.retomar(p,no,tema),null);
 assert.equal(storage.ler(),undefined);
 const otro={...p,id:'pagina-2'};
 sesion.guardar(p,t);sesion.guardar(otro,{...t,pagina:otro.id});
 sesion.limpar(p);
 assert.equal(microSessao(storage).retomar(p,no,tema),null);
 assert.ok(microSessao(storage).retomar(otro,no,tema));
 sesion.limpar();
 assert.equal(storage.ler(),undefined);
});

test('limita a doce nodos y seis mensajes, incluso sin permiso de almacenamiento o con datos corruptos',()=>{
 const {p,no,tema,t}=caderno();
 const negar=()=>{throw Error('Almacenamiento bloqueado')};
 for(const storage of [memoria(),{getItem:negar,setItem:negar,removeItem:negar},{getItem:()=>'{',setItem:negar}]){
  const sesion=microSessao(storage);
  sesion.guardar(p,t);
  const nodos=Array.from({length:12},(_,i)=>makeNode(p,no,'Punto '+i));
  for(const n of nodos)sesion.guardar(p,{...t,no:n,titulo:n.title,falas:Array(9).fill({de:'Vos',texto:'x'.repeat(900)})});
  assert.equal(sesion.retomar(p,no,tema),null);
  for(const n of nodos){
   const {falas}=sesion.retomar(p,n,tema);
   assert.equal(falas.length,6);
   assert.ok(falas.every(f=>f.texto.length===650));
  }
 }
});

test('una pista o una pregunta nueva mantiene el método del ramo, incluso si se borra el nodo de origen',()=>{
 const {p,ramo,no,tema,t}=caderno(),storage=memoria(),sesion=microSessao(storage);
 const vecino=makeNode(p,ramo,'Saturno');
 const pedido={...t,no:vecino,titulo:vecino.title,acao:'pista',falas:[{de:'Vos',texto:'¿Me das una pista?'}]};
 sesion.guardar(p,pedido);
 sesion.guardar(p,t);
 sesion.retomar(p,vecino,tema);
 assert.deepEqual(sesion.contexto(p,vecino,tema).preferencias,['respuestas breves']);
 sesion.guardar(p,pedido);
 p.nodes.splice(p.nodes.indexOf(no),1);
 const copia=microSessao(storage).contexto(p,vecino,tema);
 assert.deepEqual(copia.preferencias,['respuestas breves']);
 assert.equal(copia.nodo,'Saturno');
 assert.deepEqual(copia.intercambio,[['Vos','¿Me das una pista?']]);
});

test('limpia automáticamente el registro vencido y conserva un tema de vacunación elegido por escrito',ctx=>{
 ctx.mock.timers.enable({apis:['Date','setTimeout'],now:4000});
 const {p,no,t}=caderno(),storage=memoria(),caducadas=[];
 const sesion=microSessao(storage,(...args)=>caducadas.push(args));
 const pedidoVacunal='Preguntame sobre vacunas';
 sesion.guardar(p,{...t,tema:'vacunas',pedidoVacunal});
 assert.deepEqual(sesion.ultimo(p),{id:no.id,tema:'vacunas',pedidoVacunal});
 assert.equal(sesion.retomar(p,no,'vacunas').pedidoVacunal,pedidoVacunal);
 ctx.mock.timers.tick(30*60*1000);
 assert.equal(storage.ler(),undefined);
 assert.deepEqual(caducadas,[[p.id,no.id,'vacunas']]);
});
