import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {memoriaMapa} from '../dist/mapa-tutor-memoria.js';

function almacen(){
 const datos=new Map();
 return {getItem:k=>datos.get(k),setItem:(k,v)=>datos.set(k,v),removeItem:k=>datos.delete(k),
  leer:()=>[...datos.values()][0]};
}
function ejemplo(){
 const p=mapaLibre('Astronomía'),raiz=p.nodes[0];
 const a=makeNode(p,raiz,'Luna','Anotación privada'),b=makeNode(p,raiz,'Marte');
 const q='¿Dónde está la Luna?';
 const t={pagina:p.id,no:a,titulo:a.title,perguntaVisivel:q,acao:'inicio',
  pergunta:'Enunciado original',falas:[],fonte:{snippet:'Pasaje de mi libro'},token:'Carga privada'};
 const r={...t,acao:'resposta',respondido:true,rotulo:'ChatGPT',
  falas:[{de:'ChatGPT',texto:q},{de:'Vos',texto:'Cerca de la Tierra'},{de:'ChatGPT',texto:'Es un satélite terrestre.'}]};
 return {p,a,b,q,t,r};
}

test('recuerda el mapa entre visitas sin persistir los textos ni modificar el libro',()=>{
 const {p,a,b,q,t,r}=ejemplo(),antes=structuredClone(p),local=almacen(),tab=almacen();
 const m=memoriaMapa(local,tab);
 m.registrar(p,t);m.registrar(p,t);
 assert.deepEqual(m.vistos(p),new Set([a.id]));
 assert.deepEqual(m.respondidos(p),new Set());
 assert.equal(m.contexto(p,b),undefined);
 m.registrar(p,r);
 assert.deepEqual(m.respondidos(p),new Set([a.id]));
 assert.deepEqual(p,antes);
 assert.ok(local.leer());
 for(const s of [p.id,a.id,a.title,b.title,q,'Cerca','satélite','Anotación','Enunciado','Pasaje','Carga privada'])
  assert.ok(!local.leer().includes(s));
 assert.doesNotMatch(tab.leer(),/Anotación|Enunciado|Pasaje|Carga privada/);
 const otra=memoriaMapa(local,almacen());
 assert.equal(otra.contexto(p,b),undefined);
 assert.deepEqual(otra.recentes(p),[]);
 assert.ok(otra.repetida(p,b,' DONDE está la luna! '));
 assert.ok(otra.repetida(p,a,'¿En qué lugar se encuentra la Luna?'));
 assert.equal(otra.repetida(p,b,'¿Dónde está Marte?'),false);
 assert.deepEqual(otra.respondidos(p),new Set([a.id]));
 const copia={...p,id:'otra-hoja'};
 assert.equal(otra.repetida(copia,b,q),false);
 assert.equal(m.contexto(copia,b),undefined);
 assert.deepEqual(otra.vistos(copia),new Set());
});

test('separa tareas distintas del mismo tema y reconoce la sigla de otro nodo',()=>{
 const {p,a}=ejemplo(),m=memoriaMapa(null,null);
 const n=makeNode(p,a,'NA'),alias=makeNode(p,a,'Neuraminidasa'),otro=makeNode(p,a,'HA');
 m.registrar(p,{no:n,pergunta:'¿Qué función cumple la NA?'});
 const repetida=m.filtro(p,alias);
 assert.ok(repetida('¿Qué papel cumple la neuraminidasa?'));
 assert.equal(repetida('¿En qué lugar se encuentra?'),false);
 assert.equal(m.repetida(p,otro,'¿Qué función cumple la HA?'),false);
 assert.equal(m.repetida(p,alias,'¿Qué función cumple la neuraminidasa?',false),false);
 assert.deepEqual(m.recentes(p,alias),[{pergunta:'¿Qué función cumple la NA?',objetivo:'función'}]);
 assert.deepEqual(m.recentes(p,otro),[]);
});

test('el calendario recuerda la pregunta literal y permite preguntar por otra edad',()=>{
 const {p,a}=ejemplo(),m=memoriaMapa(null,null);
 m.registrar(p,{no:a,vacunas:{},pergunta:'¿A qué edad se da la primera dosis?'});
 assert.ok(m.repetida(p,a,'¿A qué edad se da la primera dosis?'));
 assert.equal(m.repetida(p,a,'¿A qué edad se da el refuerzo?'),false);
});

test('guarda la última conversación en la pestaña y diferencia el intento de la corrección',()=>{
 const {p,a,b,q,t,r}=ejemplo(),local=almacen(),tab=almacen();
 const m=memoriaMapa(local,tab);
 m.registrar(p,t);m.registrar(p,r);m.registrar(p,t);
 m.registrar(p,{no:b,pergunta:'¿Qué color tiene Marte?'});
 const vuelta=memoriaMapa(local,tab);
 assert.deepEqual(vuelta.contexto(p,b),{nodo:'Luna',pregunta:q,autorPregunta:'ChatGPT',respuesta:'Cerca de la Tierra',autorRespuesta:'Vos',correccion:'Es un satélite terrestre.'});
 assert.deepEqual(vuelta.recentes(p).map(x=>x.pergunta),[q,'¿Qué color tiene Marte?']);
 assert.equal(vuelta.contexto(p,a),undefined);
 vuelta.limparSessao();
 assert.equal(tab.leer(),undefined);
 assert.equal(vuelta.contexto(p,b),undefined);
 assert.deepEqual(vuelta.respondidos(p),new Set([a.id]));
 assert.ok(memoriaMapa(local,tab).repetida(p,a,q));
});

test('una duda resuelta cuenta aunque se haya escrito en modo manual',()=>{
 const {p,a,b,t}=ejemplo(),m=memoriaMapa(null,null);
 m.registrar(p,{...t,manual:true});
 assert.deepEqual(m.vistos(p),new Set());
 const falas=[{de:'Vos',texto:'¿Qué es un satélite?'},{de:'ChatGPT',texto:'Un objeto que orbita a otro.'}];
 m.registrar(p,{...t,manual:true,respondido:true,acao:'explicar',falas});
 assert.deepEqual(m.contexto(p,b),{nodo:'Luna',pregunta:falas[0].texto,autorPregunta:'Vos',respuesta:falas[1].texto,autorRespuesta:'ChatGPT'});
 assert.deepEqual(m.respondidos(p),new Set([a.id]));
});

test('una pista, el aviso de conexión o una consulta pendiente no completan el punto',()=>{
 const {p,a,b,t,q,r}=ejemplo(),m=memoriaMapa(null,null);
 m.registrar(p,{...r,esgotado:true});
 m.registrar(p,{...r,rotulo:'Conexión'});
 m.registrar(p,{...r,pagina:'otro'});
 m.registrar(p,{...r,titulo:'Nombre anterior'});
 assert.deepEqual(m.vistos(p),new Set());
 m.registrar(p,{...r,acao:'pista'});
 m.registrar(p,{...r,pendenteIA:'resposta'});
 assert.deepEqual(m.vistos(p),new Set([a.id]));
 assert.deepEqual(m.respondidos(p),new Set());
 assert.equal(m.contexto(p,b),undefined);
 m.registrar(p,{...t,respondido:true,acao:'explicar',falas:[{de:'Vos',texto:'No me acuerdo.'},{de:'ChatGPT',texto:'Explicación.'}]});
 assert.deepEqual(m.contexto(p,b),{nodo:'Luna',pregunta:q,autorPregunta:'Atlas',respuesta:'Explicación.',autorRespuesta:'ChatGPT'});
});

test('el hijo que responde y los conceptos incorporados no generan preguntas ficticias',()=>{
 const {p,a,b,q,r}=ejemplo(),m=memoriaMapa(null,null);
 const hijo=makeNode(p,a,'Tierra'),nuevo=makeNode(p,a,'Satélite');
 m.registrar(p,{...r,no:hijo,titulo:hijo.title,noDaPergunta:a.id});
 assert.deepEqual(m.respondidos(p),new Set([a.id]));
 const contexto=m.contexto(p,b);
 assert.equal(contexto.nodo,a.title);
 m.concluir(p,[hijo.id,nuevo.id,nuevo.id,'eliminado']);
 assert.deepEqual(m.respondidos(p),new Set([a.id,hijo.id,nuevo.id]));
 assert.deepEqual(m.contexto(p,b),contexto);
 assert.deepEqual(m.recentes(p).map(x=>x.pergunta),[q]);
 assert.deepEqual(m.recentes(p,hijo),[]);
});

test('el cambio de contenido o de ruta invalida marcas y contexto, pero el zoom y los hijos no',()=>{
 const {p,a,b,r,q}=ejemplo(),m=memoriaMapa(null,null);
 m.registrar(p,r);
 p.zoom=1.5;a.collapsed=true;a.dx=89;makeNode(p,a,'Otro');
 assert.ok(m.repetida(p,a,q));
 for(const [n,k,v] of [[p.nodes[0],'title','Otro mapa'],[a,'title','Otra palabra'],[a,'parent',b.id],[a,'note','Otro texto']]){
  const antes=n[k];n[k]=v;
  assert.equal(m.repetida(p,b,q),false);
  assert.equal(m.contexto(p,b),undefined);
  assert.deepEqual(m.respondidos(p),new Set());
  n[k]=antes;
 }
 p.nodes.splice(p.nodes.indexOf(a),1);
 assert.deepEqual(m.recentes(p),[]);
 assert.equal(m.contexto(p,b),undefined);
});

test('puede volver a practicar un nodo, el mapa completo o limpiar todo',()=>{
 const {p,a,b,t,r}=ejemplo(),local=almacen(),tab=almacen(),m=memoriaMapa(local,tab);
 const otra={...p,id:'segunda'};
 m.registrar(p,r);
 m.registrar(p,{...t,no:b,titulo:b.title,perguntaVisivel:'¿Cuántos satélites tiene?'});
 m.registrar(otra,{...r,pagina:otra.id});
 m.limpar(p,a);
 assert.deepEqual(m.vistos(p),new Set([b.id]));
 assert.equal(m.contexto(p,b),undefined);
 m.limpar(p);
 assert.deepEqual(memoriaMapa(local,tab).vistos(p),new Set());
 assert.deepEqual(m.respondidos(otra),new Set([a.id]));
 m.limpar();
 assert.equal(local.leer(),undefined);
 assert.equal(tab.leer(),undefined);
});

test('purga el texto a los 30 minutos y conserva exclusivamente el avance local',ctx=>{
 ctx.mock.timers.enable({apis:['Date','setTimeout'],now:12000});
 const {p,a,b,r}=ejemplo(),local=almacen(),tab=almacen(),m=memoriaMapa(local,tab);
 m.registrar(p,r);
 ctx.mock.timers.tick(29*60000);
 assert.ok(m.contexto(p,b));
 ctx.mock.timers.tick(60000);
 assert.equal(tab.leer(),undefined);
 assert.equal(m.contexto(p,b),undefined);
 assert.deepEqual(m.respondidos(p),new Set([a.id]));
});

test('historial acotado con almacenamiento bloqueado, corrupto o lleno',()=>{
 const {p,a,t}=ejemplo(),negar=()=>{throw Error('Sin espacio')};
 for(const storage of [null,almacen(),{getItem:negar,setItem:negar,removeItem:negar},{getItem:()=>'{',setItem:negar},{getItem:()=>'[null,{},1]'}]){
  const m=memoriaMapa(storage,storage);
  for(let i=1;i<=38;i++)m.registrar(p,{...t,perguntaVisivel:'Pregunta '+i});
  assert.equal(m.repetida(p,a,'Pregunta 1'),false);
  assert.ok(m.repetida(p,a,'Pregunta 38'));
  assert.equal(m.recentes(p).length,16);
 }
});

test('un mismo encabezado y una misma técnica en dos enfermedades permiten tareas distintas',()=>{
 const p=mapaLibre('Repaso'),grupo=makeNode(p,p.nodes[0],'Parcial');
 const dengue=makeNode(p,grupo,'Dengue'),chagas=makeNode(p,grupo,'Chagas');
 const dxD=makeNode(p,dengue,'Diagnóstico'),dxC=makeNode(p,chagas,'Diagnóstico');
 const pcrD=makeNode(p,dxD,'PCR'),pcrC=makeNode(p,dxC,'PCR');
 const m=memoriaMapa(null,null);
 m.registrar(p,{no:dxD,pergunta:'¿Qué método usarías para el dengue?'});
 m.registrar(p,{no:pcrD,pergunta:'¿Cuándo se emplea la PCR en dengue?'});
 assert.ok(m.repetida(p,dxD,'¿Cómo se confirma el dengue?'));
 assert.equal(m.repetida(p,dxC,'¿Qué método usarías para Chagas?'),false);
 assert.equal(m.repetida(p,pcrC,'¿Cuándo usarías la PCR en Chagas?'),false);
 assert.deepEqual(m.recentes(p,dxC),[]);
 assert.deepEqual(m.recentes(p,pcrC),[]);
});

test('la rotación de preguntas no retrocede el recorrido por un mapa extenso',()=>{
 const {p,a,t,r}=ejemplo(),local=almacen(),m=memoriaMapa(local,null);
 m.registrar(p,r);
 const ids=Array.from({length:540},(_,i)=>makeNode(p,a,'Punto '+i).id);
 m.concluir(p,ids);
 for(let i=1;i<=40;i++)m.registrar(p,{...t,perguntaVisivel:'Otra '+i});
 assert.equal(m.respondidos(p).size,541);
 assert.deepEqual(memoriaMapa(local,null).respondidos(p),new Set([a.id,...ids]));
});

test('conserva la autoría de la siguiente pregunta generada antes de cambiar de nodo',()=>{
 const {p,b,r}=ejemplo(),m=memoriaMapa(null,null);
 m.registrar(p,{...r,origemPasso:'ChatGPT',falas:r.falas.slice(-2)});
 assert.equal(m.contexto(p,b).autorPregunta,'ChatGPT');
});

test('la consulta virtual y un pedido ajeno de vacunas no acreditan el nodo ni contaminan el diálogo del mapa',()=>{
 const {p,a,b,r}=ejemplo(),local=almacen(),tab=almacen(),m=memoriaMapa(local,tab);
 const solicitudes=[
  {pedidoFoco:{tema:'dengue-1',eje:'diagnostico',detalle:'PCR'},perguntaVisivel:'¿Qué muestra usarías?'},
  {pedidoVacunal:'Preguntame sobre vacunas',vacunas:{},perguntaVisivel:'¿A qué edad se da el refuerzo?'}
 ];
 for(const solicitud of solicitudes){
  m.registrar(p,{...r,...solicitud});
  assert.equal(m.repetida(p,a,solicitud.perguntaVisivel),false);
  assert.ok(memoriaMapa(local,tab).repetida(p,a,solicitud.perguntaVisivel,false));
 }
 assert.deepEqual(m.vistos(p),new Set());
 assert.deepEqual(m.respondidos(p),new Set());
 assert.equal(m.contexto(p,b),undefined);
 assert.deepEqual(m.recentes(p),[]);
 assert.equal(tab.leer(),undefined);
 assert.doesNotMatch(local.leer(),/vacunas|muestra|dengue|refuerzo/);
});

test('un pedido dirigido a una rama que sí existe permite continuar desde ella',()=>{
 const p=mapaLibre('Dengue'),no=makeNode(p,p.nodes[0],'Diagnóstico'),m=memoriaMapa(null,null);
 const {r}=ejemplo();
 m.registrar(p,{...r,no,titulo:no.title,pagina:p.id,pedidoFoco:{tema:'dengue-1',eje:'diagnostico',detalle:''}});
 assert.deepEqual(m.respondidos(p),new Set([no.id]));
 assert.equal(m.contexto(p,p.nodes[0]).nodo,no.title);
});
