import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,find,readBook} from '../dist/mapa-modelo.js';
import {agregarEtapas,conectarEtapas,cicloCerrado} from '../dist/mapa-ciclo-modelo.js';
import {guardarSecuencia} from '../dist/mapa-secuencias-libres.js';
import {pedidoCiclo,planCiclo,aplicarCiclo} from '../dist/mapa-estructura-ciclo.js';

function mapa(){
 const p=page('Tema');
 return {p,ancla:makeNode(p,rootOf(p),'Ciclo biológico')};
}

test('El asistente interpreta solo órdenes de ciclo con pasos expresos en portugués o español',()=>{
 const titulos=['A','B','C'];
 for(const comando of ['Crie um ciclo: A → B → C','¿Podés crear el ciclo biológico con las etapas A -> B -> C?',
  'Por favor, monte o ciclo de vida:\n1. A\n2. B\n3. C','Creá un ciclo de replicación: A ⇒ B ⇒ C']){
  assert.deepEqual(pedidoCiclo(comando),{titulos,cerrado:false},comando);
 }
 for(const comando of ['Creá el ciclo cerrado: A -> B -> C','Faça um ciclo fechado: A → B → C','Cria ciclo A → B → C → a']){
  assert.deepEqual(pedidoCiclo(comando),{titulos,cerrado:true},comando);
 }
 for(const consulta of [null,'¿Cómo funciona el ciclo A → B?','Explica como criar o ciclo: A → B',
  'Creá una rama «Ciclo»','A → B','Crie o ciclo biológico de Chagas','Crie ciclo para explicar A → B']){
  assert.equal(pedidoCiclo(consulta),null,consulta);
 }
 for(const error of ['Creá ciclo A -> B -> B','Crie ciclo aberto: A → B → A','Crie ciclo A → → C',
  'Creá ciclo: A | lugar → B','Creá ciclo: A → '+'x'.repeat(121)]){
  assert.ok(pedidoCiclo(error).error,error);
 }
});

test('Un ciclo nuevo espera la confirmación y se conserva con etapas hijas del ramo elegido',()=>{
 const p=page('Tema'),antes=structuredClone(p);
 const plan=planCiclo(p,null,['A','B','C'],true);
 assert.deepEqual(p,antes);
 assert.ok(Object.isFrozen(plan)&&Object.isFrozen(plan.filas)&&Object.isFrozen(plan.items));
 assert.ok(plan.filas.every(Object.isFrozen));
 assert.match(plan.items.at(-1),/A → B → C → A/);
 const ancla=makeNode(p,rootOf(p),'Ciclo');
 const id=aplicarCiclo(p,ancla,plan);
 assert.equal(find(p,id).title,'A');
 assert.ok(cicloCerrado(ancla));
 assert.ok(ancla.ciclo.etapas.every(e=>find(p,e.id).parent===ancla.id));
 const libro=readBook({v:1,pages:[p]});
 assert.deepEqual(find(libro.pages[0],ancla.id).ciclo,ancla.ciclo);
});

test('La propuesta usa hijos directos sin mover palabras de otras ramas ni duplicar notas',()=>{
 const {p,ancla}=mapa();
 const anterior=makeNode(p,ancla,'Entrada','Mi nota',{dx:18,forgot:true});
 makeNode(p,anterior,'Detalle');
 const otra=makeNode(p,rootOf(p),'Salida');
 const antes=structuredClone(p);
 const plan=planCiclo(p,ancla,['entrada','Salida']);
 assert.deepEqual(plan.filas,[{id:anterior.id},{titulo:'Salida'}]);
 assert.deepEqual(p,antes);
 const copia=structuredClone(p),c=find(copia,ancla.id);
 assert.equal(aplicarCiclo(copia,c,plan),anterior.id);
 assert.deepEqual(find(copia,anterior.id),anterior);
 assert.deepEqual(find(copia,otra.id),otra);
 assert.equal(copia.nodes.length,p.nodes.length+1);
 assert.equal(cicloCerrado(c),false);
 assert.ok(planCiclo(copia,c,['Entrada','Salida']).error);
 assert.deepEqual(p,antes);
});

test('Una continuación expresa conserva los textos, las marcas y el orden del ciclo anterior',()=>{
 const {p,ancla}=mapa();
 const [a,b]=agregarEtapas(p,ancla,[{titulo:'A',texto:'Paso original'},{titulo:'B',lugar:'Lugar'}]);
 const antes=structuredClone(ancla.ciclo);
 const plan=planCiclo(p,ancla,['A','B','C']);
 assert.deepEqual(plan.filas,[{titulo:'C'}]);
 const c=aplicarCiclo(p,ancla,plan);
 assert.deepEqual(ancla.ciclo.etapas.slice(0,2),antes.etapas);
 assert.deepEqual(ancla.ciclo.enlaces,[...antes.enlaces,{de:b,a:c,texto:''}]);
 const cerrar=planCiclo(p,ancla,['A','B','C','A']);
 assert.deepEqual(cerrar.filas,[]);
 assert.equal(aplicarCiclo(p,ancla,cerrar),a);
 assert.ok(cicloCerrado(ancla));
 assert.equal(ancla.ciclo.enlaces.at(-1).a,a);
 assert.ok(planCiclo(p,ancla,['A','B','C','D']).error);
});

test('No se reescriben ciclos con bifurcaciones, secuencias libres ni títulos ambiguos',()=>{
 const {p,ancla}=mapa();
 const a=makeNode(p,ancla,'A'),b=makeNode(p,ancla,'B');
 guardarSecuencia(p,null,[a.id,b.id]);
 assert.match(planCiclo(p,ancla,['A','B']).error,/En columna/);
 assert.ok(!ancla.ciclo);
 const [x,y,z]=agregarEtapas(p,ancla,[{titulo:'X'},{titulo:'Y'},{titulo:'Z'}]);
 conectarEtapas(ancla,x,z,'Ruta alternativa');
 makeNode(p,ancla,'a');
 const antes=structuredClone(p);
 for(const pasos of [['A','C'],['Y','X','Z'],['X','Y','Z','W'],['X','X'],['X'],[],null]){
  assert.ok(planCiclo(p,ancla,pasos).error);
 }
 assert.deepEqual(p,antes);
 assert.equal(ancla.ciclo.etapas[1].id,y);
});

test('La vista previa incluye solo notas nuevas y conserva las de pasos y ramas preexistentes',()=>{
 const {p,ancla}=mapa();
 const [a]=agregarEtapas(p,ancla,[{titulo:'A'}]);
 find(p,a).note='Paso original';
 const b=makeNode(p,ancla,'Ação','Mi propia nota');
 const antes=structuredClone(p);
 const notas=['Reemplazo A','Reemplazo B','Mi tercer paso'];
 const plan=planCiclo(p,ancla,['A','Acao','C'],false,notas);
 assert.deepEqual(p,antes);
 assert.deepEqual(plan.filas,[{id:b.id},{titulo:'C',nota:'Mi tercer paso'}]);
 assert.match(plan.items.join(' '),/Mi tercer paso/);
 assert.doesNotMatch(plan.items.join(' '),/Reemplazo/);
 notas[2]='Cambio posterior';
 aplicarCiclo(p,ancla,plan);
 assert.deepEqual(ancla.ciclo.etapas.map(e=>find(p,e.id).note),['Paso original','Mi propia nota','Mi tercer paso']);
 for(const malas of [null,{},['Una sola'],['',4],['','x'.repeat(16001)]]){
  assert.ok(planCiclo(p,null,['X','Y'],false,malas).error);
 }
});

test('Un paso nuevo sin ID entre dos puntos de una secuencia libre no duplica su conexión',()=>{
 const {p,ancla}=mapa();
 const a=makeNode(p,ancla,'A'),b=makeNode(p,ancla,'B');
 guardarSecuencia(p,null,[a.id,b.id]);
 const rutas=structuredClone(p.secuencias);
 const plan=planCiclo(p,ancla,['A','Nuevo','B'],false,['','Una nota','']);
 assert.ok(!plan.error);
 aplicarCiclo(p,ancla,plan);
 assert.deepEqual(p.secuencias,rutas);
 assert.equal(find(p,ancla.ciclo.etapas[1].id).note,'Una nota');
 assert.equal(ancla.ciclo.enlaces.length,2);
 assert.ok(!ancla.ciclo.enlaces.some(e=>e.de===a.id&&e.a===b.id));
});

test('Una vuelta explícita añade su anotación a la etapa nueva sin duplicarla',()=>{
 const {p,ancla}=mapa();
 const plan=planCiclo(p,ancla,['A','B','A'],false,['Primera','Segunda','Retorno']);
 const id=aplicarCiclo(p,ancla,plan);
 assert.ok(cicloCerrado(ancla));
 assert.equal(ancla.ciclo.etapas.length,2);
 assert.equal(find(p,id).note,'Primera\nRetorno');
});
