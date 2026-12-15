import test from 'node:test';
import assert from 'node:assert/strict';
import {identificar,vincular} from '../dist/mapa-fontes-curso.js';
import {consultaGuiaPDF} from '../dist/mapa-guia-acervo.js';
import {temasPDF} from '../dist/mapa-temas-pdf.js';
import {consignaGuia} from '../dist/mapa-guia-parciales.js';
import {PRIVATE,paginaPrivada} from '../dist/mapa-revisao.js';

function libro(id,title,n,contenido){
 const pages=Array.from({length:n},(_,i)=>contenido[i+1]||'');
 return {id,title,pages,pdf:'privado'};
}
const resp=libro('apunte-respiratorio','Apunte · Virus respiratorios',26,{
 1:'Virus respiratorios. Se presenta la introducción del curso.',
 7:'Influenza. La etiqueta toseca está en la ficha naranja. • El Virus Sincitial aparece en la ficha verde.',
 13:'Parainfluenza tiene la ficha violeta. • Los coronavirus tienen la ficha azul con tos.',
 21:'Adenovirus tiene una ficha gris. • El Metapneumovirus tiene una ficha amarilla. • Los Rinovirus tienen la ficha roja.'
});
const gp=libro('gp-cursada','Guía de la cursada',299,{
 125:'Virus respiratorios. Se ordenan en grupos para este repaso.',
 129:'Influenza. En el ejemplo se destaca la tos del recuadro azul.',
 142:'Adenovirus. En esta ficha se menciona la tos. Metapneumovirus 10',
 229:'Ascaris. La primera sección incluye la tos. Trichuris trichiura tiene otra ficha.'
});
const intestinal=libro('study-intestinales','StudyOrimed · Parásitos intestinales',26,{
 1:'Parásitos intestinales. La consigna está en la ficha número uno.',
 3:'Ciclo de Ascaris. La palabra tos aparece en un recuadro.'
});
const tisular=libro('study-tisulares','StudyOrimed · Parásitos tisulares',15,{4:'El ciclo destacado en parásitos tisulares lleva la marca de tos.'});
const zoo=libro('study-zoonoticos','StudyOrimed · Parásitos zoonóticos',24,{2:'Ciclo de los parásitos zoonóticos anotado en el margen.'});
const modulo=libro('modulo-8-parasitologia','Módulo 8 · Parasitología',68,{1:'Parásitos. Una referencia a trofozoítos con acento.'});
const herpes=libro('apunte-herpes','Apunte · Herpesvirus',8,{1:'Herpesvirus. Página del tema anterior. Otros virus y elementos.'});
const indice=[herpes,resp,gp,modulo,intestinal,tisular,zoo];
function guia(actual,anterior='Herpesvirus',docs=indice){
 return consultaGuiaPDF({base:'Herpesvirus',actual,anterior,acervo:{docs,manual:docs.length===1},
  docs:t=>vincular(docs,t).fontes});
}

test('el dictado cambia de unidad y el agente concreto tiene prioridad',()=>{
 for(const q of ['respiratorio virus','Virus respiratorio','ahora hablemos de respiratorios','vírus respiratórios']){
  const r=guia(q);
  assert.deepEqual(r.temas,['Virus respiratorios'],q);
  assert.deepEqual(new Set(r.pasajes.map(p=>p.id)),new Set([resp.id,gp.id]));
 }
 for(const d of [intestinal,tisular,zoo]){
  const t=d.title.split(' · ')[1];
  const r=guia('Ahora '+t);
  assert.deepEqual(r.temas,[t]);
  assert.ok(r.pasajes.some(p=>p.id===d.id));
  assert.ok(r.pasajes.every(p=>[d.id,gp.id].includes(p.id)));
 }
 assert.deepEqual(temasPDF({actual:'El metaneumovirus de los virus respiratorios'}),['Metapneumovirus humano']);
 assert.deepEqual(temasPDF({actual:'Parásitos intestinales, Ascaris y Giardia'}),['Ascaris lumbricoides','Giardia intestinalis']);
 assert.deepEqual(temasPDF({actual:'síntomas respiratorios del herpes'}),['Herpesvirus']);
 assert.deepEqual(temasPDF({actual:'virus intestinales'}),[]);
 assert.equal(identificar('Zoonóticos'),undefined);
});

test('el informe de vínculos es local, muestra los capítulos y respeta el alcance manual',()=>{
 const r=guia('Estoy hablando y no encuentro los PDF anexados de respiratorio virus, los de parásitos y los de tos');
 assert.ok(r.soloInventario);
 assert.equal(r.texto,'');
 assert.deepEqual(r.temas,['Herpesvirus']);
 assert.match(r.inventario,/Virus respiratorios · 2 PDF vinculados/);
 assert.match(r.inventario,/125–144/);
 assert.match(r.inventario,/Parásitos · 5 PDF vinculados/);
 assert.match(r.inventario,/226–299/);
 assert.match(r.inventario,/Tos · 4 PDF con coincidencias/);
 assert.match(r.inventario,/Virus respiratorios · pág. 7, 13/);
 assert.doesNotMatch(r.inventario,/privado|Herpesvirus|trofozoítos|naranja/);
 const restringida=guia('¿Qué PDF de parásitos tengo vinculados?','',[resp]);
 assert.match(restringida.inventario,/Selección manual/);
 assert.match(restringida.inventario,/0 PDF/);
 assert.doesNotMatch(restringida.inventario,/StudyOrimed/);
 assert.equal(guia('¿Qué dicen los PDF de parásitos sobre la tos?').soloInventario,false);
});

test('la tos conserva el contexto, la grafía y la página sin usar sufijos o el tema vecino',()=>{
 const r=guia('¿Y la tos?','Parásitos');
 assert.deepEqual(r.temas,['Parásitos']);
 assert.deepEqual(new Set(r.pasajes.map(p=>p.id)),new Set([intestinal.id,tisular.id,gp.id]));
 const seca=guia('Tos seca en influenza');
 assert.equal(seca.pasajes[0].pagina,7);
 assert.match(seca.texto,/toseca/);
 assert.doesNotMatch(seca.texto,/Sincitial/);
 for(const tema of ['Trichuris','Metapneumovirus','VSR','Parainfluenza']){
  assert.equal(guia('tos en '+tema).texto,'',tema);
 }
 assert.match(guia('Ahora tos').texto,/Apunte · Virus respiratorios/);
 assert.match(guia('¿En qué PDF aparece la tos en Ascaris?').inventario,/pág. 229/);
 assert.equal(guia('tos en parásitos','',[resp]).texto,'');
 assert.doesNotMatch(guia('Metapneumovirus').texto,/Adenovirus|Rinovirus/);
 assert.ok(resp.pages[20].includes('Rinovirus'));
});

test('los filtros de parcial por unidad conservan la consigna y la referencia',async()=>{
 for(const tema of ['respiratorio virus','parásitos','parásitos zoonóticos','parásitos tisulares','parásitos intestinales']){
  const r=await consignaGuia('Tomame las preguntas de '+tema+' del parcial de 2025');
  assert.match(r.referencia,/Parcial 2025/);
  assert.ok(r.consigna.length>20);
 }
});

test('el índice previo de parasitología usa el lector por partes sin aceptar otro origen',()=>{
 const id='modulo-8-parasitologia';
 assert.equal(paginaPrivada('/abcdef123456.pdf',id),PRIVATE+'/ler.html?id='+id);
 assert.equal(paginaPrivada('https://example.org/abcdef123456.pdf',id),'');
});
