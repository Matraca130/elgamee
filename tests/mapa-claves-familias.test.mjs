import test from 'node:test';
import assert from 'node:assert/strict';
import {find,makeNode,mapaLibre,rootOf} from '../dist/mapa-modelo.js';
import {organizarClaves,sugerirClaves} from '../dist/mapa-claves.js';

function ruta(p,n){
 const titulos=[];
 for(;n.parent;n=find(p,n.parent))titulos.unshift(n.title);
 return titulos;
}
const insertar=(p,texto,contexto='')=>organizarClaves(p,texto,contexto,null,[p]);

test('los nombres equivalentes reutilizan el agente y una palabra puede figurar en dos ramas',()=>{
 const p=mapaLibre('Herpes');
 const {added,duplicates}=insertar(p,'VHS-1, Latencia, HSV-2, Latencia, VHH-2, LATENCIA');
 assert.deepEqual(added.map(n=>ruta(p,n)),[['VHS-1'],['VHS-1','Latencia'],['VHS-2'],['VHS-2','Latencia']]);
 assert.equal(duplicates,2);
 const antes=structuredClone(p);
 assert.deepEqual(insertar(p,'VHH-1 > Latencia, VHS-2 › Latencia'),{added:[],duplicates:2});
 assert.deepEqual(p,antes);
});

test('el dictado usa cada oración y cuenta sólo palabras, incluso si los ejes tienen títulos iguales',()=>{
 const p=mapaLibre('Herpesvirus');
 const cmv=makeNode(p,rootOf(p),'VHH-5 (Citomegalovirus)','Nota original');
 const dx=makeNode(p,cmv,'Lo que busco','',{ejeEstudio:'diagnostico',collapsed:true});
 const r=insertar(p,'PCR, IgG','CMV: PCR. VEB: IgG.');
 assert.deepEqual(r.added.map(n=>ruta(p,n)),[[cmv.title,dx.title,'PCR'],['Epstein-Barr','Diagnóstico','IgG']]);
 assert.equal(r.duplicates,0);
 assert.equal(dx.collapsed,false);
 assert.equal(cmv.note,'Nota original');
 assert.deepEqual(sugerirClaves(p,'Para EBV agrego PCR.').palabras,['PCR']);
 assert.deepEqual(sugerirClaves(p,'Para CMV agrego PCR.').palabras,[]);
 assert.equal(insertar(p,'PCR','En EBV agrego PCR.').added.length,1);
 assert.deepEqual(sugerirClaves(p,'En VHH-4 agrego PCR.').palabras,[]);
});

test('una clave conflictiva no altera el mapa y una rama manual prevalece sobre el texto',()=>{
 const p=mapaLibre('Herpes'),manual=makeNode(p,rootOf(p),'Mis dudas');
 const antes=structuredClone(p);
 const contexto='Para HSV-1 y HSV-2, latencia.';
 assert.match(insertar(p,'CMV > Transmisión, latencia',contexto).error,/Elegí/);
 assert.deepEqual(p,antes);
 assert.equal(organizarClaves(p,'latencia',contexto,manual.id,[p]).added[0].parent,manual.id);
 assert.deepEqual(p.nodes.map(n=>n.title),['Herpes','Mis dudas','latencia']);
});

test('las rutas por agente funcionan también en otros grupos y se conservan los límites',()=>{
 for(const [tema,entrada] of [['Uncinarias','Ancylostoma, Morfología, Necator, Morfología'],
   ['Hepatitis','VHB, Morfología, VHC, Morfología'],['VIH','VIH-1, Morfología, VIH-2, Morfología']]){
  const p=mapaLibre(tema),{added}=insertar(p,entrada);
  assert.equal(added.length,4);
  assert.equal(added[1].parent,added[0].id);
  assert.equal(added[3].parent,added[2].id);
  const antes=structuredClone(p);
  for(const texto of ['p'.repeat(121),'clave,'.repeat(101)]){
   assert.ok(insertar(p,texto).error);
   assert.deepEqual(p,antes);
  }
 }
});

test('el punto tras una hepatitis separa agentes y el de una abreviatura de género respeta la especie',()=>{
 for(const [tema,contexto,primero,segundo] of [
  ['Hepatitis','Sección uno en hepatitis B. Sección dos en hepatitis C.','Hepatitis B','Hepatitis C'],
  ['Uncinarias','Sección uno de A. duodenale. Sección dos de N. americanus.','Ancylostoma duodenale','Necator americanus']
 ]){
  const p=mapaLibre(tema);
  const r=insertar(p,'Sección uno, Sección dos',contexto);
  assert.deepEqual(r.added.map(n=>ruta(p,n)[0]),[primero,segundo]);
 }
});
