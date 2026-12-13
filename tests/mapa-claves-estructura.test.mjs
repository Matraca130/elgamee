import test from 'node:test';
import assert from 'node:assert/strict';
import {makeNode,mapaLibre,readBook,rootOf} from '../dist/mapa-modelo.js';
import {organizarClaves} from '../dist/mapa-claves.js';
import {eje} from '../dist/mapa-estructura.js';

const insertar=(p,texto,contexto='',paginas=[p])=>organizarClaves(p,texto,contexto,null,paginas);
function unico(p,titulo){
 const nodos=p.nodes.filter(n=>n.title===titulo);
 assert.equal(nodos.length,1,titulo);
 return nodos[0];
}
const bajo=(p,titulo,padre)=>assert.equal(unico(p,titulo).parent,unico(p,padre).id,titulo);

test('el primer lote crea la estructura del grupo sin copiar apuntes ni contar títulos automáticos',()=>{
 const anterior=mapaLibre('Trichuris trichiura');
 for(const titulo of ['Clínica','Morfo','Hospedeiros','Mi pregunta'])makeNode(anterior,rootOf(anterior),titulo,'privado');
 const antes=structuredClone(anterior);
 const p=mapaLibre('Ascaris');
 const r=insertar(p,'fértil, huevo, descorticado, tos, PCR, eclosión del huevo, FÉRTIL','',[p,anterior]);
 assert.equal(r.error,undefined);
 assert.equal(r.added.length,6);
 assert.equal(r.duplicates,1);
 assert.deepEqual(p.nodes.filter(n=>n.parent===rootOf(p).id).map(eje),
  ['clinica','morfologia','hospedadores','patogenia','ciclo','diagnostico']);
 bajo(p,'huevo','Morfología');
 bajo(p,'fértil','huevo');
 bajo(p,'descorticado','huevo');
 bajo(p,'eclosión del huevo','Ciclo biológico');
 bajo(p,'tos','Clínica');
 bajo(p,'PCR','Diagnóstico');
 assert.equal(p.nodes.some(n=>n.note||n.title==='Mi pregunta'),false);
 assert.equal(p.libre,true);
 assert.deepEqual(anterior,antes);
});

test('al volver al mapa usa rótulos en otro idioma y conserva el ID de un eje renombrado',()=>{
 const p=mapaLibre('Tripa');
 const r=insertar(p,'Morfo, Amastigota, Aspecto clínico, Febre, Patogênese, Inflamação, Morfología');
 assert.equal(r.duplicates,1);
 assert.equal(r.added.length,6);
 bajo(p,'Amastigota','Morfo');
 bajo(p,'Febre','Aspecto clínico');
 bajo(p,'Inflamação','Patogênese');
 const morfo=unico(p,'Morfo');
 morfo.title='Cómo se ve';
 morfo.collapsed=true;
 const rec=readBook(JSON.parse(JSON.stringify({v:1,pages:[p],current:p.id}))).pages[0];
 const previa=unico(rec,'Cómo se ve');
 const r2=insertar(rec,'Trofozoíto, morfologia, Morfo, FEBRE');
 assert.equal(r2.duplicates,3);
 assert.equal(unico(rec,'Trofozoíto').parent,morfo.id);
 assert.equal(unico(rec,'Cómo se ve'),previa);
 assert.equal(previa.collapsed,false);
 assert.equal(rec.nodes.filter(n=>eje(n)==='morfologia').length,1);
});

test('el virus organiza sus términos sin inferir un orden biológico o confundir signos',()=>{
 const p=mapaLibre('HIV');
 const r=insertar(p,'ARN+, ARN−, ARN-, gp120, ensamblaje, integración, cápside, ejemplo X, ejemplo Y');
 assert.equal(r.duplicates,1);
 for(const t of ['ARN+','ARN−','gp120'])bajo(p,t,'Genoma y proteínas');
 for(const t of ['ensamblaje','integración'])bajo(p,t,'Replicación');
 assert.equal(unico(p,'Replicación').ciclo,undefined);
 bajo(p,'cápside','Morfología');
 for(const t of ['ejemplo X','ejemplo Y'])bajo(p,t,'Por organizar');
});

test('un destino manual, una referencia local y los mapas de otros temas se respetan',()=>{
 const p=mapaLibre('Ascaris');
 const propio=makeNode(p,rootOf(p),'Práctica');
 organizarClaves(p,'Tos, huevo','',propio.id,[p]);
 assert.equal(p.nodes.length,4);
 bajo(p,'Tos','Práctica');
 bajo(p,'huevo','Práctica');
 insertar(p,'detalle','En Práctica anoté este detalle.');
 bajo(p,'detalle','Práctica');
 const otro=mapaLibre('Plan de estudio');
 insertar(otro,'Tos, huevo');
 assert.equal(otro.nodes.length,3);
 bajo(otro,'Tos','Plan de estudio');
});

test('una ambigüedad, un límite de profundidad o un lote repetido no cambian ningún dato',()=>{
 const p=mapaLibre('Chagas');
 const uno=makeNode(p,rootOf(p),'Clínica');
 makeNode(p,rootOf(p),'Cuadro clínico');
 uno.collapsed=true;
 const antes=structuredClone(p);
 assert.ok(insertar(p,'PCR, fiebre').error);
 assert.deepEqual(p,antes);
 assert.equal(insertar(p,'Aspectos clínicos').duplicates,1);
 assert.deepEqual(p,antes);
 const q=mapaLibre('Chagas');
 let n=rootOf(q);
 for(let i=0;i<150;i++)n=makeNode(q,n,i===149?'Morfo':'Nivel '+i);
 const anterior=structuredClone(q);
 assert.ok(insertar(q,'PCR, Tripomastigota').error);
 assert.deepEqual(q,anterior);
});
