import test from 'node:test';
import assert from 'node:assert/strict';
import {entradas} from '../dist/mapa-curso-indice.js';
import {camino,construirMapa,distribuir,filtros} from '../dist/mapa-comun-modelo.js';

const titulos=['Diagnóstico','Vacunación','Ciclo','Genomas'];
const grupos={
 Todos:null,
 Virus:['Virus'],
 Parásitos:['Helmintos','Protozoos','Ectoparásitos'],
 Vectores:['Vectores']
};
const padron=filtro=>new Set([...entradas.keys()].filter(id=>
 !grupos[filtro]||grupos[filtro].includes(entradas.get(id).grupo)));
const rama=(n,label)=>{
 const hijo=n.hijos.find(h=>h.label===label);
 assert.ok(hijo,n.label+' / '+label);
 return hijo;
};

test('los cuatro ejes cubren el padrón de cada filtro y cuentan fichas únicas',()=>{
 assert.deepEqual(filtros,Object.keys(grupos));
 for(const filtro of filtros){
  const {centro,indice,temas}=construirMapa(filtro);
  const esperados=padron(filtro);
  assert.deepEqual(centro.hijos.map(n=>n.label),titulos);
  assert.deepEqual(new Set(temas.keys()),esperados,filtro);
  for(const n of [centro,...centro.hijos])assert.deepEqual(n.temas,esperados,filtro+' / '+n.label);
  const visitados=new Set();
  function recorrer(n){
   assert.ok(!visitados.has(n.id),n.id);
   visitados.add(n.id);
   assert.equal(indice.get(n.id),n);
   if(n.tema){
    assert.equal(n.entrada,entradas.get(n.tema));
    assert.ok(temas.get(n.tema).includes(n));
    assert.equal(n.hijos.length,0);
   }else{
    assert.ok(n.hijos.length,n.label);
    for(const h of n.hijos)assert.equal(h.padre,n);
   }
   const hojas=n.tema?[n.tema]:n.hijos.flatMap(recorrer);
   assert.deepEqual(n.temas,new Set(hojas),n.label);
   return hojas;
  }
  const hojas=recorrer(centro);
  assert.equal(visitados.size,indice.size);
  assert.equal(hojas.length,[...temas.values()].flat().length);
  assert.ok(hojas.length>esperados.size);
 }
});

test('las ramas tienen contenido, identificadores válidos y fuentes en el recorrido',()=>{
 const {indice}=construirMapa();
 for(const n of indice.values()){
  assert.ok(n.label.trim());
  if(n.nivel)assert.ok(n.note.trim(),n.label);
  if(n.nivel&&!n.tema){
   assert.equal(n.hijos.length,(n.children?.length||0)+(n.members?.length||0),n.label);
  }
  assert.equal(new Set(n.hijos.map(h=>h.label)).size,n.hijos.length,n.label);
  for(const [titulo,url] of n.sources||[]){
   assert.ok(titulo.trim());
   assert.equal(new URL(url).protocol,'https:',url);
  }
  if(n.tema)assert.ok(camino(n).some(p=>p.sources?.length),n.label);
 }
});

test('la búsqueda agrupa los alias de Chagas y VHB y conserva todos los recorridos',()=>{
 const {centro,temas,buscar}=construirMapa();
 const dx=rama(centro,'Diagnóstico');
 assert.equal(buscar(' DIAGNOSTICO ')[0],dx);
 assert.equal(buscar('vacunacion')[0],rama(centro,'Vacunación'));
 assert.equal(buscar('ARN+')[0].label,'ARN positivo (+)');
 assert.equal(buscar('ARN-')[0].label,'ARN negativo (−)');
 assert.deepEqual(buscar('  '),[]);
 for(const [q,id] of [['Chagas','chagas'],['VHB','hepatitis-b']]){
  const resultados=buscar(q),rutas=temas.get(id);
  assert.equal(resultados[0].tema,id);
  assert.equal(resultados.filter(n=>n.tema===id).length,1);
  assert.deepEqual(new Set(rutas.map(n=>camino(n)[1].label)),new Set(titulos));
  for(const tipo of ['Directo','Indirecto']){
   const grupo=rama(dx,tipo);
   assert.equal(buscar(tipo.toLowerCase())[0],grupo);
   assert.ok(grupo.temas.has(id));
   assert.ok(rutas.some(n=>camino(n).includes(grupo)));
  }
 }
 assert.ok(!construirMapa('Virus').buscar('Chagas').some(n=>n.tema==='chagas'));
 assert.ok(!construirMapa('Parásitos').buscar('VHB').some(n=>n.tema==='hepatitis-b'));
});

test('Genomas separa ARN, ADN viral y ADN celular, incluso con retrotranscripción',()=>{
 const g=rama(construirMapa().centro,'Genomas');
 const arn=rama(g,'ARN viral'),adn=rama(g,'ADN viral'),celular=rama(g,'ADN celular');
 assert.deepEqual(new Set([...arn.temas,...adn.temas]),padron('Virus'));
 assert.equal(arn.temas.size+adn.temas.size,padron('Virus').size);
 assert.deepEqual(celular.temas,new Set([...padron('Parásitos'),...padron('Vectores')]));
 assert.ok(celular.temas.has('chagas'));
 assert.ok(adn.temas.has('hepatitis-b'));
 assert.ok(arn.temas.has('vih-1')&&arn.temas.has('vih-2'));
 assert.ok(arn.hijos.some(n=>n.label.includes('positivo')&&n.temas.has('dengue-1')));
 assert.ok(arn.hijos.some(n=>n.label.includes('negativo')&&n.temas.has('influenza-a')));
});

test('el plano inicial y el expandido conservan los vínculos sin superponer nodos',()=>{
 for(const filtro of filtros){
  const {centro,indice}=construirMapa(filtro);
  const todos=[...indice.values()];
  for(const modo of ['inicio','expandido','inicio vertical']){
   const vertical=modo==='inicio vertical';
   const gruposVisibles=modo==='expandido'?todos.filter(n=>n.hijos.length):centro.hijos;
   const abiertos=new Set(vertical?[]:gruposVisibles.map(n=>n.id));
   const {cajas,lineas}=distribuir(centro,abiertos,s=>s.length*8,vertical);
   const visibles=todos.filter(n=>modo==='expandido'||n.nivel<=(vertical?1:2));
   assert.deepEqual(new Set(cajas.keys()),new Set(visibles.map(n=>n.id)));
   assert.equal(lineas.length,cajas.size-1);
   for(const {c,padre} of lineas)assert.equal(c.n.padre,padre.n);
   const lista=[...cajas.values()];
   for(const [i,a] of lista.entries()){
    assert.ok([a.x,a.y,a.w,a.h].every(Number.isFinite)&&a.w>0&&a.h>0);
    for(let j=0;j<i;j++){
     const b=lista[j];
     if(Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2){
      assert.fail([filtro,modo,a.n.label,b.n.label].join(' / '));
     }
    }
   }
  }
 }
});
