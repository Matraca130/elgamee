import test from 'node:test';
import assert from 'node:assert/strict';
import {planDeEstudio} from '../dist/mapa-cursada.js';
import {fichaNueva,personajes} from '../dist/mapa-estudio.js';
import {page,rootOf} from '../dist/mapa-modelo.js';
import {tarjetaDeClase,filtrarNivel} from '../dist/mapa-personajes.js';
import {buscarEnIndice,indiceDeMapas} from '../dist/mapa-seletor.js';
import {selectorRapido} from '../dist/mapa-seletor-vista.js';

const clases=planDeEstudio([]).clases.filter(c=>c.formas.length>1&&c.grupo!=='Virus');
const imagen=(html,f)=>assert.ok(html.includes('src="./'+f.imagen+'"'),f.id);

test('Los estadios de cada parásito enlazan su propio retrato en Cursada y en foco',()=>{
 const indice=indiceDeMapas([]);
 for(const c of clases){
  for(const f of c.formas){
   const termino=c.nombre+' · '+f.forma;
   const html=tarjetaDeClase(c,termino);
   imagen(html,f);
   assert.ok(html.includes('data-ficha="'+f.id+'"'));
   assert.ok(html.includes('<span>'+f.forma+'</span>'));
   assert.equal(html.split('data-marca="'+c.id+'"').length-1,3);
   assert.deepEqual(buscarEnIndice(indice,termino).map(x=>x.ficha),[f.id]);
  }
 }
});

test('Las tres etapas usan una sola marca por nombre y el filtro de pendientes incluye los niveles 1 y 2',()=>{
 const {clases}=planDeEstudio([],{'ascaris-lumbricoides-adulto':1,'trichuris-trichiura-adulto':2,'ancylostoma-duodenale':true});
 const intestinales=clases.filter(x=>['226–239','240–246'].includes(x.paginas));
 const temas=f=>filtrarNivel(intestinales,f);
 assert.equal(temas('').length,7);
 assert.equal(temas('pendiente').length,6);
 assert.equal(temas('sin-empezar').length,4);
 assert.doesNotMatch(tarjetaDeClase(temas('sin-empezar')[0]),/aria-pressed="true"/);
 for(const [i,filtro,nombre] of [[1,'inicial','Ascaris lumbricoides'],[2,'repetido','Trichuris trichiura'],[3,'completo','Ancylostoma duodenale']]){
  const resultado=temas(filtro);
  assert.deepEqual(resultado.map(x=>x.nombre),[nombre]);
  const html=tarjetaDeClase(resultado[0]);
  assert.equal(html.match(/aria-pressed="true"/g).length,1);
  assert.ok(html.includes('data-etapa="'+i+'" aria-pressed="true"'));
  assert.match(html,/Comprensión inicial/);
  assert.match(html,/Repetición sin mirar/);
  assert.match(html,/Comprensión completa/);
  assert.doesNotMatch(html,/Lo sé/);
 }
});

test('Las búsquedas por forma, enfermedad y alias ES/PT no confunden estadios',()=>{
 const indice=indiceDeMapas([]);
 for(const [texto,id] of [
  ['huevo de Trichuris','trichuris-trichiura-huevo'],
  ['Ascaris ovo','ascaris-lumbricoides-huevo'],
  ['amastigote','trypanosoma-cruzi-amastigota'],
  ['epimastigota','trypanosoma-cruzi-epimastigota'],
  ['ooquiste','toxoplasma-gondii-ooquiste-esporulado'],
  ['quiste de Toxoplasma','toxoplasma-gondii-quiste-con-bradizoitos'],
  ['bradizoítos','toxoplasma-gondii-quiste-con-bradizoitos'],
  ['hidatidosis','echinococcus-granulosus-quiste-hidatidico'],
  ['cisticercosis','taenia-solium-cisticerco'],
  ['cisticercose','taenia-solium-cisticerco'],
  ['teniasis','taenia-solium-adulto']
 ]){
  const c=clases.find(c=>c.formas.some(f=>f.id===id));
  assert.deepEqual(buscarEnIndice(indice,texto).map(x=>x.ficha),[id],texto);
  imagen(tarjetaDeClase(c,texto),personajes.get(id));
 }
});

test('Sin un estadio explícito se conserva la ficha abierta y no se agregan copias',()=>{
 for(const c of clases){
  const f=c.formas.at(-1),p=fichaNueva(f.id),paginas=[p],antes=structuredClone(paginas);
  const clase=planDeEstudio(paginas).clases.find(x=>x.id===c.id);
  for(const texto of ['',c.nombre])imagen(tarjetaDeClase(clase,texto),f);
  const indice=indiceDeMapas(paginas);
  const principal=buscarEnIndice(indice,c.nombre);
  assert.equal(principal.length,1);
  assert.deepEqual(principal[0].paginas,[p]);
  assert.deepEqual(buscarEnIndice(indice,c.nombre+' '+c.formas[0].forma)[0].paginas,[]);
  assert.deepEqual(buscarEnIndice(indice,c.nombre+' '+f.forma)[0].paginas,[p]);
  assert.deepEqual(paginas,antes);
 }
 const huevo=fichaNueva('trichuris-trichiura-huevo');
 const clase=planDeEstudio([huevo]).clases.find(c=>c.ficha===huevo.personaje);
 imagen(tarjetaDeClase(clase,'Tricocéfalo'),personajes.get(huevo.personaje));
 assert.deepEqual(buscarEnIndice(indiceDeMapas([huevo]),'Tricocéfalo')[0].paginas,[huevo]);
});

test('Foco enlaza al estadio pedido, ofrece crearlo sólo si falta y mantiene sus apuntes',()=>{
 const adulto=fichaNueva('taenia-solium-adulto'),f=personajes.get('taenia-solium-cisticerco');
 const paginas=[adulto],grid={dataset:{},setAttribute(){},querySelector:()=>null,querySelectorAll:()=>[]},busca={parentElement:{}};
 const ruta={querySelector:()=>({focus(){}})};
 const picker={querySelector:s=>s==='#map-grid'?grid:s==='#map-find'?busca:ruta};
 const selector=selectorRapido(picker,{paginas:()=>paginas,actual:()=>adulto.id,
  retrato:p=>p.personaje?'<img src="./'+personajes.get(p.personaje).imagen+'">':''});
 function buscar(){
  selector.abrir();busca.value='cisticercosis';busca.oninput();
  imagen(grid.innerHTML,f);
 }
 buscar();
 assert.ok(grid.innerHTML.includes('data-new-ficha="'+f.id+'"'));
 const cisticerco=fichaNueva(f.id);
 rootOf(cisticerco).title='Mi resumen';
 paginas.push(cisticerco);
 buscar();
 assert.ok(grid.innerHTML.includes('data-page-id="'+cisticerco.id+'"'));
 assert.doesNotMatch(grid.innerHTML,/data-new-ficha/);
 const apunte=page('Cisticercosis');
 paginas.push(apunte);
 const [resultado]=buscarEnIndice(indiceDeMapas(paginas),'cisticercosis');
 assert.deepEqual(resultado.paginas,[cisticerco,apunte]);
 buscar();
 selector.navegar({dataset:{copies:resultado.id}});
 assert.ok(grid.innerHTML.includes(apunte.id)&&grid.innerHTML.includes(cisticerco.id));
 assert.ok(!grid.innerHTML.includes(adulto.id));
 assert.deepEqual(buscarEnIndice(indiceDeMapas(paginas),'Taenia solium')[0].paginas,paginas);
});
