import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalogo,fichaLamina,validar} from '../dist/mapa-laminas-datos.js';
import {corregir,nuevaPractica} from '../dist/mapa-laminas-practica.js';

const grupo=(id,i,campo=0)=>fichaLamina(id).partes[i][campo];
function casos(variantes,si,no){
 for(const v of si)assert.equal(validar(v,variantes),true,v);
 for(const v of no)assert.equal(validar(v,variantes),false,v);
}

test('el dictado acepta frases de cantidad sin omitir la unidad ni confundir ordinales',()=>{
 casos(fichaLamina('eg-adulto').inicial[0],
  ['Son tres.','Dibujaría tres proglótides','Hay 3 en total','Tiene en total 3 proglótides','“tres proglótides”'],
  ['No son tres.','Hay 3 o 4','Dibujaría tres ventosas','3º','3ª','3/4','3,5','3.5','−3','~3','tres?','tres y cuatro']);
 casos(grupo('eg-adulto',1,1),
  ['Posee dos pares','Son cuatro ventosas','Tiene cuatro ventosas en total','Presenta 4'],
  ['Tiene cuatro pares','Presenta 3 pares','No tiene cuatro ventosas','Tiene unas cuatro']);
 casos('1 2',['1 2'],['1/2','1.2','1,2']);
});
test('los enunciados breves conservan negaciones y no cambian un rasgo ausente por uno presente',()=>{
 casos(grupo('eg-adulto',0),['Se llama escólex.','Es el escólex','Se trata del escólex','Se trata de un escólex','Se denomina escólex'],
  ['No se llama escólex','Sirve para escólex','Escólex y cuello','Es cuello o escólex','¿Escólex?']);
 casos(grupo('eg-adulto',0,1),['Su función es la fijación','Sirve para adherirse'],['Su función no es la fijación','Sin fijación']);
 casos(grupo('taenia-anatomia',2,1),['No tiene ganchos','Sin ganchos','Ganchos'],['Tiene ganchos','Con ganchos','Con o sin ganchos']);
 casos(grupo('eg-adulto',7,1),['El útero contiene huevos.'],['El útero no contiene huevos','No tiene huevos']);
});
test('el signo, la clase de anticuerpo y el blanco se respetan con espacio o guion tipográfico',()=>{
 casos(grupo('vhb-matriz',3,1),['antiHBs','anti HBs+','Anti‑HBs (+)','antiHBs sin antiHBc'],
  ['antiHBc','anti-HBs (-)','antiHBc sin antiHBs','antiHBs o antiHBc','anti-HBs++']);
 casos(grupo('vhb-matriz',0,1),['Ig M antiHBc','IgM anti‑HBc+'],['Ig G antiHBc','Ig M antiHBs','Ig M sin antiHBc']);
 casos(grupo('vhb-matriz',1,1),['HBs Ag','HBsAg (+)'],['HBs Ac','HBc Ag','HBs Ag −']);
 casos(grupo('vih-virion',0),['GP‑120','gp 120'],['gp 41','gp/120','GP−120','gp 120 y gp 41','gp.120']);
 casos(grupo('vih-virion',4),['ARN (+)','ARN +'],['ARN (-)','ARN−','ARN+ o ARN−','ADN (+)']);
 casos(grupo('resp-gripe-corte',4),['ARN (−)','ARN-'],['ARN+','ARN (+)','ADN-']);
 casos('H+',['H (+)','H +'],['H','H−','H++']);
});
test('el texto original del intento se conserva y la búsqueda flexible no concede puntos',()=>{
 const l=fichaLamina('eg-adulto'),estado=nuevaPractica(l);
 const texto='Dibujaría tres proglótides.';
 assert.equal(corregir(l,estado,texto).correcto,true);
 const nombre='Se llama escólecs',rasgo='Su función es la fijación';
 const resultado=corregir(l,estado,nombre,rasgo);
 assert.equal(resultado.correcto,false);
 assert.equal(resultado.rasgo,true);
 assert.deepEqual(estado.escritos[0],[nombre,rasgo]);
 assert.equal(corregir(l,estado,'Es el escólex',rasgo).correcto,true);
 for(const f of catalogo)for(const [n,r] of f.partes)for(const lista of [n,r]){
  const respuesta=lista.split('|')[0];
  for(const resto of [' o no',' y otra opción','?',' ≠',' (falso)'])assert.equal(validar(respuesta+resto,lista),false,f.id);
 }
});
