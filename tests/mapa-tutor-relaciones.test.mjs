import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode as agregar} from '../dist/mapa-modelo.js';
import {proporEdicaoTutor,aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {indicioRelacion,relacionLocal} from '../dist/mapa-tutor-relaciones.js';

const fonte={titulo:'Apunte de práctica',pagina:6,
 snippet:'Necator americanus tiene placas cortantes. Los dos pares de dientes son de Ancylostoma duodenale. Al fijarse al intestino, ambos pueden causar pérdida crónica de sangre y anemia ferropénica.'};
const intento='Compará la morfología. Creo que *Necator americanus* tiene dientes y el otro tiene la…';
function confirmar(p,propuesta){
 const plan=proporEdicaoTutor(p,propuesta.acciones);
 assert.equal(plan.error,undefined);
 aplicarEdicaoTutor(p,plan);
}

test('las pistas admiten frases a medio escribir en castellano y portugués sin exigir palabras de comando',()=>{
 for(const frase of [intento,'Y la otra tiene el','E o outro tem','¿Cómo se relaciona con la clínica?',
  'Não me lembro qual é','Corrigí lo que puse','Quiero comparar los dos','El daño se debe a',
  'Qual é a diferença entre ambas','Cómo se vincula con la anemia','Necator tiene dientes'])
  assert.equal(indicioRelacion(frase),true,frase);
 for(const frase of ['','Clínica','Necator americanus','Anemia ferropénica','No lo conectes con anemia','Não quero relacionar isso','Esta es mi nota'])
  assert.equal(indicioRelacion(frase),false,frase);
});

test('la propuesta local exige que el PDF fundamente tanto el contraste como la relación clínica',()=>{
 const p=mapaLibre('Uncinarias'),foco=agregar(p,p.nodes[0],'Anemia ferropénica');
 for(const doc of [undefined,{}, {...fonte,pagina:0}, {...fonte,snippet:'Anemia y morfología.'},
  {...fonte,snippet:fonte.snippet.split(' Al fijarse')[0]}, {...fonte,snippet:fonte.snippet.replace('tiene','no tiene')}]){
  assert.equal(relacionLocal(p,foco.id,intento,doc),null);
 }
 const r=relacionLocal(p,foco.id,intento,{...fonte,snippet:'Introducción',complementos:[fonte]});
 assert.match(r.mensaje,/Apunte de práctica · p\. 6/);
});

test('la comparación corrige los rasgos, conserva la clínica y une ambas especies al mecanismo de anemia',()=>{
 const p=mapaLibre('Uncinarias'),root=p.nodes[0];
 const morfo=agregar(p,root,'Estructura'),clinica=agregar(p,root,'Clínica');
 const foco=agregar(p,clinica,'Anemia ferropénica');
 const antes=structuredClone(p);
 const propuesta=relacionLocal(p,foco.id,intento,fonte);
 assert.match(propuesta.mensaje,/Necator americanus tiene placas cortantes/);
 assert.match(propuesta.mensaje,/dos pares de dientes son de Ancylostoma duodenale/);
 assert.match(propuesta.mensaje,/pérdida crónica de sangre/);
 assert.deepEqual(relacionLocal(p,foco.id,'¿Cómo se relaciona con morfología?',fonte),propuesta);
 assert.equal(relacionLocal(p,foco.id,'El gato tiene dientes…',fonte),null);
 assert.deepEqual(p,antes);
 confirmar(p,propuesta);
 const hijos=p.nodes.filter(n=>n.parent===morfo.id);
 assert.deepEqual(hijos.map(h=>h.title),['Necator americanus · placas cortantes','Ancylostoma duodenale · dos pares de dientes']);
 const puente=p.nodes.find(n=>n.parent===foco.id);
 assert.match(puente.title,/Fijación.*pérdida de sangre/);
 assert.deepEqual(p.links,hijos.map(h=>({a:h.id,b:puente.id,arrow:true})));
 assert.equal(relacionLocal(p,foco.id,intento,fonte),null);
 assert.equal(p.nodes.some(n=>n.title.includes('el otro')),false);
});

test('en un mapa de varios temas se aprovecha la rama local, las especies y un sangrado ya guardado',()=>{
 const p=mapaLibre('Repaso'),root=p.nodes[0],uncinarias=agregar(p,root,'Uncinarias');
 agregar(p,agregar(p,root,'Otro tema'),'Morfología');
 const morfo=agregar(p,uncinarias,'Morfología'),capsula=agregar(p,morfo,'Cápsula bucal');
 const n=agregar(p,capsula,'N. americanus'),a=agregar(p,capsula,'A. duodenale');
 const placas=agregar(p,n,'Láminas cortantes'),foco=agregar(p,uncinarias,'Anemia ferropriva');
 const sangrado=agregar(p,foco,'Sangrado persistente');
 p.links.push({a:placas.id,b:sangrado.id,arrow:true});
 const propuesta=relacionLocal(p,foco.id,'Um tem dentes e o outro tem o',fonte);
 assert.deepEqual(propuesta.acciones,[
  {op:'criar',pai:a.id,titulo:'Dos pares de dientes',ref:'$1'},
  {op:'conectar',de:'$1',para:sangrado.id}
 ]);
 confirmar(p,propuesta);
 assert.equal(relacionLocal(p,foco.id,intento,fonte),null);
});

test('las ramas faltantes son referencias temporales y se evita la ambigüedad',()=>{
 const p=mapaLibre('Estudio'),r=p.nodes[0],foco=agregar(p,r,'Anemia ferropénica');
 const propuesta=relacionLocal(p,foco.id,intento,fonte);
 assert.equal(propuesta.acciones[0].titulo,'Morfología');
 confirmar(p,propuesta);
 agregar(p,r,'Estructura');
 assert.equal(relacionLocal(p,foco.id,intento,fonte),null);
 assert.equal(relacionLocal(p,'nodo perdido',intento),null);
 assert.equal(relacionLocal(p,foco.id,'Uno tiene dientes y el otro tiene el',fonte),null);
});

test('el vínculo general respeta el sentido pedido, el foco y los términos exactos en mapas libres',()=>{
 const p=mapaLibre('Geografía'),r=p.nodes[0],x=agregar(p,r,'Temperatura'),y=agregar(p,r,'Altitud');
 const esperado=[{op:'conectar',de:x.id,para:y.id}];
 for(const frase of ['Conectá la temperatura con la altitud','Esto se relaciona con altitud','Relación entre temperatura y altitud','¿Cuál es la relación entre temperatura y altitud?','Temperatura se relaciona com altitud'])
  assert.deepEqual(relacionLocal(p,x.id,frase)?.acciones,esperado,frase);
 for(const frase of ['No se relaciona con altitud','Temperatura y altitud','Temperatura causa altitud','Vinculá presión con altitud','Cómo se relaciona con temperatura'])
  assert.equal(relacionLocal(p,x.id,frase),null,frase);
 confirmar(p,relacionLocal(p,x.id,'Se relaciona con la altitud'));
 assert.equal(relacionLocal(p,x.id,'Conectá altitud con temperatura'),null);
 p.links=[];
 agregar(p,r,'Altitud');
 assert.equal(relacionLocal(p,x.id,'Se relaciona con altitud'),null);
});
