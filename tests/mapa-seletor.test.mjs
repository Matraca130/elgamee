import test from 'node:test';
import assert from 'node:assert/strict';
import {portadaMapas} from "../dist/mapa-seletor-vista.js";
import {indiceDeMapas,buscarEnIndice,gruposDelIndice} from '../dist/mapa-seletor.js';
import {cursada} from '../dist/mapa-cursada.js';
import {bloquesDeCursada} from '../dist/mapa-bloques.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {initial} from '../dist/mapa-exemplos.js';
import {page,rootOf} from '../dist/mapa-modelo.js';

const unidad=(indice,id)=>indice.areas.flatMap(a=>a.unidades).find(u=>u.id===id);
const ids=paginas=>paginas.map(p=>p.id).sort();
const contiene=(items,p)=>items.some(item=>item.paginas.includes(p));

test('El selector sigue el orden de la guía dentro de cada área y ofrece una ficha por nombre',()=>{
 const indice=indiceDeMapas([]);
 const orden=area=>indice.areas.find(a=>a.id===area).unidades.map(u=>[u.numero,u.id]);
 assert.deepEqual(orden('virus'),[
  ['07','respiratorios'],['08','hepatitis'],['09','vih'],['10','herpesvirus'],['11','arbovirus']
 ]);
 assert.deepEqual(orden('parasitos'),[
  ['12','intestinales'],['13','tisulares'],['14','zoonoticos'],['15','ectoparasitos']
 ]);
 for(const bloque of bloquesDeCursada(cursada)){
  assert.deepEqual(unidad(indice,bloque.id).items.map(item=>item.ficha).sort(),ids(bloque.clases));
 }
 assert.equal(indice.items.length,cursada.length);
 assert.ok(indice.items.every(item=>item.paginas.length===0));
});

test('En foco los ejemplos, apuntes libres y copias quedan accesibles sin modificar el libro',()=>{
 const {pages}=initial(),[cruzi,toxo,influenzaA]=pages;
 const uncinarias=page('UNCINARIAS'),influenza=page('influenza');
 const apunte=page('toxoplasma'),copia=page('toxoplasma (cópia deste dispositivo)');
 const personal=page('Pendientes del lunes'),otra=page('Pendientes del lunes');
 pages.push(uncinarias,influenza,apunte,copia,personal,otra);
 const antes=structuredClone(pages),indice=indiceDeMapas(pages);
 const intestinales=unidad(indice,'intestinales').items,zoonoticos=unidad(indice,'zoonoticos').items;
 const respiratorios=unidad(indice,'respiratorios').items;
 assert.ok(contiene(intestinales,uncinarias));
 assert.ok(contiene(respiratorios,influenzaA)&&contiene(respiratorios,influenza));
 assert.ok(contiene(zoonoticos,cruzi));
 const gondii=zoonoticos.find(item=>item.nombre==='Toxoplasma gondii');
 assert.deepEqual(ids(gondii.paginas),ids([toxo,apunte,copia]));
 assert.deepEqual(ids(indice.otros.flatMap(item=>item.paginas)),ids([personal,otra]));
 const visibles=[...indice.areas.flatMap(a=>a.unidades.flatMap(u=>u.items)),...indice.otros];
 assert.deepEqual(ids(visibles.flatMap(item=>item.paginas)),ids(pages));
 assert.deepEqual(pages,antes);
});

test('El personaje conserva su unidad aunque se cambie el título y cada forma mantiene su página',()=>{
 const adulto=fichaNueva('ascaris-lumbricoides-adulto'),huevo=fichaNueva('ascaris-lumbricoides-huevo');
 rootOf(huevo).title='Hepatitis B';
 const dos=fichaNueva('dengue-2'),cuatro=fichaNueva('dengue-4');
 const indice=indiceDeMapas([adulto,huevo,dos,cuatro]);
 for(const [grupo,nombre,paginas] of [
  ['intestinales','Ascaris lumbricoides',[adulto,huevo]],['arbovirus','Dengue',[dos,cuatro]]
 ]){
  const fichas=unidad(indice,grupo).items.filter(item=>item.nombre===nombre);
  assert.equal(fichas.length,1);
  assert.deepEqual(ids(fichas[0].paginas),ids(paginas));
 }
 assert.equal(contiene(unidad(indice,'hepatitis').items,huevo),false);
});

test('La búsqueda directa reconoce siglas, nombres del curso y títulos guardados',()=>{
 const uncinarias=page('UNCINARIAS'),libre=page('Repaso de Nicolás');
 const indice=indiceDeMapas([uncinarias,libre]);
 assert.ok(buscarEnIndice(indice,'VHB').some(item=>item.nombre==='Hepatitis B'));
 assert.ok(contiene(buscarEnIndice(indice,'uncinarias'),uncinarias));
 assert.ok(contiene(buscarEnIndice(indice,'nicolas'),libre));
 assert.deepEqual(buscarEnIndice(indice,'xyz999xyz'),[]);
});

test('Los nombres del catálogo no se pierden al añadir subtítulos y las páginas del PDF se conservan',()=>{
 const ejemplo=page('Ascaris • repaso'),otro=page('Ascaris • repaso · cópia');
 const tema=page('Uncinarias · ciclo'),sinTema=page('Dudas sobre Ascaris');
 const catalogo=indiceDeMapas([ejemplo,otro,tema,sinTema]);
 const unidad12=unidad(catalogo,'intestinales');
 assert.equal(unidad12.referencia,'GP Cursada · PDF 226–246');
 assert.deepEqual(unidad12.items.find(x=>x.nombre==='Ascaris lumbricoides').paginas,[ejemplo,otro]);
 assert.ok(contiene(unidad12.items,tema));
 assert.ok(contiene(catalogo.otros,sinTema));
 assert.equal(unidad(catalogo,'arbovirus').referencia,'GP Cursada · PDF 212–225');
});

test('Los vectores y apuntes de clase siguen su unidad y cada página se encuentra una sola vez',()=>{
 const paginas=['Triatoma infestans','Pulex irritans','Aedes aegypti','VHB','Hepatitis E','SARS-CoV-2','EBV','VIH'].map(t=>page(t));
 const grupos=['zoonoticos','ectoparasitos','arbovirus','hepatitis','hepatitis','respiratorios','herpesvirus','vih'];
 const indice=indiceDeMapas(paginas);
 for(const [i,p] of paginas.entries())assert.ok(contiene(unidad(indice,grupos[i]).items,p));
 assert.deepEqual(ids(indice.items.flatMap(x=>x.paginas)),ids(paginas));
});

test('El primer clic abre directamente Intestinales o Zoonóticos, sin una lista de mapas',()=>{
 const [cruzi,gondii,gripe]=initial().pages;
 const paginas=[cruzi,gondii,gripe,...['influenza','toxoplasma','toxoplasma (cópia deste dispositivo)',
  'toxoplasma (cópia deste dispositivo)','Triatoma infestans','Pulex irritans','Parasitos intestinais',
  'Giardíase','Ascaris','<b>Privado</b>'].map(x=>page(x))];
 const grupos=gruposDelIndice(indiceDeMapas(paginas)),vista=portadaMapas(grupos,gondii.id);
 assert.equal(vista.match(/data-bloque=/g).length,10);
 assert.equal(vista.match(/aria-current=/g).length,1);
 assert.match(vista,/Zoonóticos, 6 mapas" aria-current="true"/);
 assert.match(vista,/Intestinales, 3 mapas/);
 assert.match(vista,/Respiratorios, 2 mapas/);
 assert.match(vista,/Ectoparásitos, 1 mapa/);
 assert.match(vista,/Otros mapas, 1 mapa/);
 assert.doesNotMatch(vista,/Ascaris|Giardia|Chagas|Influenza|Privado|data-page-id|<img/);
 assert.deepEqual(ids(grupos.flatMap(g=>g.paginas)),ids(paginas));
 const guardados=portadaMapas(grupos.filter(g=>g.paginas.length),gondii.id);
 assert.equal(guardados.match(/data-bloque=/g).length,5);
 assert.doesNotMatch(guardados,/Hepatitis|Tisulares|Herpesvirus/);
});

test('Una página cambia de grupo al renombrar su tema sin modificar los datos guardados',()=>{
 const pagina=page('Intestinais');
 const grupo=()=>gruposDelIndice(indiceDeMapas([pagina])).find(g=>g.paginas.includes(pagina)).id;
 assert.equal(grupo(),'intestinales');
 rootOf(pagina).title='Zoonóticos';
 assert.equal(grupo(),'zoonoticos');
 rootOf(pagina).title='Resumen general';
 assert.equal(grupo(),'otros');
});
