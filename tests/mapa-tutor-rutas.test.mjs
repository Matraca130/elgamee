import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {pideNodosRespuesta} from '../dist/mapa-nodos-respuesta.js';
import {separarRetorno} from '../dist/mapa-tutor-resposta.js';
import {microSessao} from '../dist/mapa-tutor-sessao.js';
import {sugerirEstudio,nodosDeRespuesta} from '../dist/mapa-tutor-sugerir.js';
import {seleccionNodos} from '../dist/mapa-tutor-previa.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';

function ejemplo(){
 const p=mapaLibre('Mi taller'),no=p.nodes[0],base=makeNode(p,no,'Materiales');
 const a=makeNode(p,base,'Óleo','Nota personal'),b=makeNode(p,base,'Acuarela');
 const t={no,titulo:no.title,pagina:p.id,tema:'otros',acao:'explicar',rotulo:'ChatGPT',respondido:true,
  pergunta:'¿Qué usás en el taller?',exibido:'Óleo: lino. Acuarela: papel y agua.',proximaPregunta:''};
 return {p,no,a,b,base,t};
}
const aplicar=(p,acciones)=>aplicarEdicaoTutor(p,seleccionNodos(()=>p,acciones).confirmar());

test('mismo criterio en mapas libres, con una lista del alumno confirmada o datos del Tutor sin metadatos',()=>{
 for(const voz of [false,true]){
  const {p,a,b,t}=ejemplo();
  if(voz)Object.assign(t,{acao:'resposta',falas:[{de:'Vos',texto:t.exibido},{de:'ChatGPT',texto:'Exacto.'}],exibido:'Exacto.'});
  a.collapsed=b.collapsed=true;
  const {acoes}=sugerirEstudio(p,t);
  assert.deepEqual(acoes.map(n=>[n.pai,n.titulo]),[[a.id,'lino'],[b.id,'papel'],[b.id,'agua']]);
  assert.ok(!acoes[0].nota.includes('papel'));
  aplicar(p,acoes);
  assert.equal(sugerirEstudio(p,t),null);
  assert.equal(p.nodes.find(n=>n.id===a.id).note,'Nota personal');
  assert.ok(p.nodes.every(n=>!n.collapsed));
 }
});

test('construye una estructura desde cero, conserva las dependencias al elegir y después completa sólo lo que falta',()=>{
 const p=mapaLibre('Mi novela'),no=p.nodes[0];
 const t={no,respondido:true,acao:'explicar',rotulo:'ChatGPT',exibido:'Ana y Lea trabajan en el puerto.',
  rutas:['Personajes › Familia › Ana','Personajes › Familia › Lea','Lugares › Puerto']};
 const {acoes}=sugerirEstudio(p,t);
 assert.deepEqual(acoes.map(a=>a.titulo),['Personajes','Familia','Ana','Lea','Lugares','Puerto']);
 const seleccion=seleccionNodos(()=>p,acoes);
 seleccion.alternar(0);seleccion.alternar(3);
 aplicarEdicaoTutor(p,seleccion.confirmar());
 assert.deepEqual(p.nodes.map(n=>n.title),['Mi novela','Personajes','Familia','Lea','Lugares','Puerto']);
 const resto=sugerirEstudio(p,t).acoes;
 assert.deepEqual(resto.map(a=>a.titulo),['Ana']);
 assert.equal(resto[0].pai,p.nodes[2].id);
 aplicar(p,resto);
 assert.equal(sugerirEstudio(p,t),null);
});

test('una repregunta corta conserva el último tema concreto, al cambiar de tema prevalece el nuevo',()=>{
 const {p,a,b,t}=ejemplo();
 t.falas=[{de:'Vos',texto:'¿Qué necesito para acuarela?'},{de:'ChatGPT',texto:'Agua.'},{de:'Vos',texto:'¿Y qué más?'}];
 t.exibido='Papel de algodón.';t.sugestoes=['Papel de algodón'];
 assert.equal(sugerirEstudio(p,t).acoes[0].pai,b.id);
 t.falas.push({de:'Vos',texto:'¿Y para óleo?'});
 t.exibido='Un lienzo.';t.sugestoes=['Lienzo'];
 assert.equal(sugerirEstudio(p,t).acoes[0].pai,a.id);
});

test('desempata por el camino, no por el orden, y conserva las otras ramas',()=>{
 const {p,a,b,t}=ejemplo();
 const uno=makeNode(p,a,'Paleta'),dos=makeNode(p,b,'Paleta');
 t.exibido='Azul.';t.rutas=['Paleta › Azul'];
 assert.equal(sugerirEstudio(p,t),null);
 t.falas=[{de:'Vos',texto:'¿Qué uso en acuarela?'}];
 assert.equal(sugerirEstudio(p,t).acoes[0].pai,dos.id);
 t.rutas=['Mi taller › Materiales › Óleo › Paleta › Azul'];
 assert.equal(sugerirEstudio(p,{...t,no:a,titulo:a.title}).acoes[0].pai,uno.id);
 t.rutas=['Materiales › Acuarela › Paleta › Azul'];
 assert.equal(sugerirEstudio(p,{...t,no:a,titulo:a.title}),null);
});

test('rutas acotadas, ocultas y recuperables sin guardar instrucciones ni elementos de correcciones equivocadas',()=>{
 const {p,a,t}=ejemplo();
 const rutas=['Óleo › Lino','Acuarela › Yeso'],q='¿Qué más usarías?';
 const texto='No. Es lino.';
 const linea=texto+'\nNODOS='+JSON.stringify([...rutas,q]);
 assert.deepEqual(separarRetorno(linea,'explicar'),{fala:texto,rutas,titulos:[q]});
 for(const ruta of ['A › $1','A › › B','A › <b>','A › B\nC','A › B › C › D › E › F','A › '+'z'.repeat(81)]){
  assert.deepEqual(separarRetorno(texto+'\nNODOS='+JSON.stringify([ruta]),'resposta'),{fala:texto,titulos:[]});
 }
 Object.assign(t,{rutas,exibido:texto,acao:'resposta',ultimaTentativa:'Yeso',omitida:true});
 const sesion=microSessao(null);
 sesion.guardar(p,t);
 const copia={...t,...sesion.retomar(p,t.no,t.tema)};
 assert.deepEqual(copia.rutas,rutas);
 assert.equal(sugerirEstudio(p,copia),null);
 for(const s of ['Adiciona os nós dessa resposta','Adiciona a resposta no mapa','Sumalo al mapa','Agregá los nodos de la respuesta']){
  assert.ok(pideNodosRespuesta(s),s);
  assert.deepEqual(nodosDeRespuesta(p,copia).acoes.map(x=>[x.pai,x.titulo]),[[a.id,'Lino']]);
 }
 for(const s of ['No agregues la respuesta','Agregá una rama llamada Estudio','¿Cuál es la respuesta?']){
  assert.equal(pideNodosRespuesta(s),false);
 }
});

test('un mes faltante se inserta entre los existentes sin alterar los otros nodos',()=>{
 const p=mapaLibre('Vacunas'),meses=makeNode(p,p.nodes[0],'Meses');
 makeNode(p,meses,'2 meses');makeNode(p,meses,'6 meses','Texto original');
 aplicar(p,[{op:'criar',pai:meses.id,titulo:'3 meses',ref:'$1'},{op:'criar',pai:'$1',titulo:'Nuevo dato'}]);
 assert.deepEqual(p.nodes.filter(n=>n.parent===meses.id).map(n=>n.title),['2 meses','3 meses','6 meses']);
 assert.equal(p.nodes.find(n=>n.title==='6 meses').note,'Texto original');
});

test('dos conceptos sin rutas explícitas se distribuyen según cada frase de una comparación',()=>{
 const {p,a,b,t}=ejemplo();
 t.exibido='El óleo funciona sobre lino. La acuarela se aplica sobre papel.';
 t.falas=[{de:'Vos',texto:'¿En qué se diferencian los soportes para óleo y acuarela?'}];
 t.sugestoes=['Lino','Papel'];
 for(const propuesta of [sugerirEstudio(p,t),nodosDeRespuesta(p,t)]){
  assert.deepEqual(propuesta.acoes.map(n=>[n.pai,n.titulo]),[[a.id,'Lino'],[b.id,'Papel']]);
 }
});

test('la entrada, la sesión y el planificador cargan la misma edición del lector de rutas en Pages',async()=>{
 const {readFile}=await import('node:fs/promises');
 const importar=async(origen,nombre)=>{
  const texto=await readFile(new URL('../dist/mapa-'+origen+'.js',import.meta.url),'utf8');
  const ruta=texto.split("'").find(k=>k.startsWith('./mapa-'+nombre+'.js'));
  assert.ok(ruta?.includes('?v='),origen+' → '+nombre);
  return ruta;
 };
 const fuentes=await Promise.all(['tutor','tutor-sessao','tutor-rutas','tutor-sugerir'].map(m=>importar(m,'tutor-resposta')));
 assert.equal(new Set(fuentes).size,1);
 assert.equal(await importar('tutor-rutas','estructura'),await importar('tutor-sugerir','estructura'));
 await importar('tutor-sugerir','tutor-rutas');
});
