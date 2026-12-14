import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode,readBook} from '../dist/mapa-modelo.js';
import {querEditarMapa,lerProposta,pedidoEdicao} from '../dist/mapa-tutor-pedido.js';
import {comandoTutor,ubicarAltas} from '../dist/mapa-tutor-comandos.js';
import {aplicarEdicaoTutor,proporEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {seleccionNodos} from '../dist/mapa-tutor-previa.js';
import {previaProativa} from '../dist/mapa-tutor-visual.js';

test('distingue pedidos explícitos de ciclo, preguntas y repasos, incluso sin nombrar la herramienta',()=>{
 for(const s of ['Armame el ciclo del agua','¿Me podés dibujar el ciclo?','Creá un ciclo','Quiero que crees el ciclo','Monte os ciclos','Pode gerar um ciclo?','Desenvolva o ciclo da água'])
  assert.equal(querEditarMapa(s),true,s);
 for(const s of ['Quiero estudiar los ciclos de todos los temas','¿Cómo se forma el ciclo?','Haceme preguntas sobre el ciclo','Não faça o ciclo','Generá ejercicios sobre los ciclos','Definí ciclo'])
  assert.equal(querEditarMapa(s),false,s);
 const p=mapaLibre('Estaciones');
 assert.equal(comandoTutor(p,p.nodes[0].id,'Creá el ciclo de las estaciones'),null);
 const acciones=comandoTutor(p,p.nodes[0].id,'Creá un ciclo: Primavera → Verano → Otoño → Invierno → Primavera');
 const vista=proporEdicaoTutor(p,acciones);
 assert.equal(p.nodes.length,1);
 assert.match(vista.items.at(-1),/ruta «Ciclo».*vuelve al inicio/);
 aplicarEdicaoTutor(p,vista);
 assert.equal(p.secuencias[0].ids.length,4);
 assert.equal(p.secuencias[0].cerrado,true);
 assert.equal(p.nodes.filter(n=>n.title==='Primavera').length,1);
});

test('el Tutor usa un paso existente y un paso compartido de la propia propuesta, y conserva las rutas al reabrir',()=>{
 const p=mapaLibre('Ruta'),raiz=p.nodes[0],inicio=makeNode(p,raiz,'Inicio','Mi nota');
 const turno={no:raiz,falas:[],titulo:raiz.title},antes=structuredClone(p);
 const {nomes}=pedidoEdicao(p,turno,'Creá el ciclo');
 const lectura=lerProposta(JSON.stringify({operacoes:[
  ...['Inicio','Medio','Fin','Desvío','Medio'].map((titulo,i)=>({op:'criar',titulo,pai:'n1',ref:'$'+(i+1)})),
  {op:'sequencia',nombre:'Principal',ids:['$1','$2','$3'],cerrado:true},
  {op:'sequencia',nombre:'Alternativa',ids:['$1','$5','$4','$3'],cerrado:true}
 ]}),nomes);
 const acciones=ubicarAltas(p,lectura.operacoes,'Creá el ciclo');
 const propuesta=seleccionNodos(()=>p,acciones);
 assert.deepEqual(p,antes);
 aplicarEdicaoTutor(p,propuesta.confirmar());
 const copia=readBook({v:1,pages:[p]}).pages[0];
 assert.equal(copia.nodes.length,5);
 assert.equal(copia.nodes[1].note,'Mi nota');
 assert.deepEqual(copia.secuencias.map(r=>[r.nombre,r.cerrado]),[['Principal',true],['Alternativa',true]]);
 const [a,b]=copia.secuencias;
 assert.equal(a.ids[0],inicio.id);
 assert.deepEqual(a.ids.slice(0,2),b.ids.slice(0,2));
 const {contexto}=pedidoEdicao(copia,{...turno,no:copia.nodes[0]},'Quiero ajustar la alternativa');
 assert.ok(!contexto.includes(inicio.id));
 assert.deepEqual(JSON.parse(contexto).sequencias[0],{ids:['n2','n3','n4'],nombre:'Principal',cerrado:true});
});

function ruta(n){
 const altas=Array.from({length:n},(_,i)=>({op:'criar',titulo:'Paso '+(i+1),ref:'$'+(i+1),pai:'n1'}));
 return [...altas,{op:'sequencia',nombre:'Larga',ids:altas.map(o=>o.ref),cerrado:false}];
}
test('120 pasos con autorización única, selección parcial y límites intactos fuera de los ciclos aditivos',()=>{
 const p=mapaLibre('Lote'),id=p.nodes[0].id;
 const leer=operacoes=>lerProposta(JSON.stringify({mensagem:'Propuesta',operacoes}),new Map([['n1',id]])).operacoes;
 const acciones=leer(ruta(120));
 const eleccion=seleccionNodos(()=>p,acciones);
 eleccion.alternar(119);
 assert.equal(eleccion.marcada(120),false);
 const parcial=eleccion.confirmar();
 assert.equal(parcial.items.length,119);
 eleccion.alternar(120);
 assert.throws(()=>aplicarEdicaoTutor(p,parcial));
 aplicarEdicaoTutor(p,eleccion.confirmar());
 assert.equal(p.secuencias[0].ids.length,120);
 assert.equal(p.secuencias[0].cerrado,false);
 assert.throws(()=>leer([...ruta(40),{op:'apagar',id:'n1'}]));
 assert.throws(()=>leer(ruta(40).slice(0,-1)));
 assert.throws(()=>leer(ruta(160)));
 for(const erronea of [{nombre:'x'.repeat(81)},{nombre:''},{nombre:'<a>'},{cerrado:'true'},{foo:'ajeno'}])
  assert.ok(proporEdicaoTutor(p,[{...acciones.at(-1),ids:p.secuencias[0].ids,...erronea}]).error);
});

test('la vista compacta conserva el recorrido completo y los controles individuales bajo el resumen',t=>{
 class Part{
  style={};children=[];partes=new Map();
  querySelector(k){if(!this.partes.has(k))this.partes.set(k,new Part());return this.partes.get(k)}
  setAttribute(k,v){this[k]=v}
  append(...a){this.children.push(...a)}
  replaceChildren(...a){this.children=a}
  after(){}
 }
 globalThis.document={createElement:()=>new Part(),createElementNS:()=>new Part()};
 t.after(()=>delete globalThis.document);
 const p=mapaLibre('Trayecto'),caixa=new Part(),idea=caixa.querySelector('.tu-idea');
 const acoes=lerProposta(JSON.stringify({operacoes:ruta(12)}),new Map([['n1',p.nodes[0].id]])).operacoes;
 const ui=previaProativa({caixa,page:()=>p,aceitar:(_,plan)=>aplicarEdicaoTutor(p,plan)});
 assert.equal(ui.mostrar({},{acoes,titulo:'Ciclo'}),true);
 const [vista,rotulo,detalle]=idea.querySelector('.tu-arbol').children;
 assert.match(vista.textContent,/Paso 1 → .* → Paso 12/);
 assert.equal(idea.querySelector('.tu-incorporar').textContent,'Crear ciclo');
 assert.match(rotulo.textContent,/Larga · 12 etapas/);
 assert.match(detalle.children[0].textContent,/Revisar 13 cambios/);
 const opciones=detalle.children.filter(el=>el.onclick);
 assert.equal(opciones.length,13);
 assert.match(opciones.at(-1).textContent,/Paso 1 → .* → Paso 12/);
 opciones[5].onclick();
 assert.equal(idea.querySelector('.tu-incorporar').textContent,'Aplicar selección');
 assert.equal(opciones.at(-1)['aria-pressed'],'false');
 opciones.at(-1).onclick();
 assert.equal(idea.querySelector('.tu-incorporar').textContent,'Crear ciclo');
 assert.equal(p.nodes.length,1);
 idea.querySelector('.tu-incorporar').onclick();
 assert.equal(p.secuencias[0].ids.length,12);
});

test('el pedido de ramas solas o de un ciclo abierto tiene prioridad sobre el formato devuelto',()=>{
 const p=mapaLibre('Trabajo'),{nomes}=pedidoEdicao(p,{no:p.nodes[0],falas:[]},'Creá el ciclo');
 const {operacoes}=lerProposta(JSON.stringify({operacoes:ruta(4)}),nomes);
 operacoes.at(-1).cerrado=true;
 assert.equal(ubicarAltas(p,operacoes,'Quiero el ciclo abierto').at(-1).cerrado,false);
 assert.ok(ubicarAltas(p,operacoes,'Ciclo só com ramos, sem sequências').every(o=>o.op==='criar'));
});
