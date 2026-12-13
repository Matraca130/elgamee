import test from 'node:test';
import assert from 'node:assert/strict';
import {fichaLamina,rotulo,sugerir,validar} from '../dist/mapa-laminas-datos.js';
import {nuevaPractica,corregir,claveIntento,segunda} from '../dist/mapa-laminas-practica.js';
import {figura} from '../dist/mapa-laminas-figura.js';

const interpretar=fichaLamina('vhb-matriz');
const construir={...interpretar,...interpretar.construir};
const signos=['+-++','+-+-','-++-','-+--'];
const perfiles=['Aguda','Crónica','Resuelta','Vacunación'];
const marcadores=['HBsAg','anti-HBs','anti-HBc total','IgM anti-HBc'];
const rasgos=[3,0,2,1];
const sinResolver=[false,false,false,false],completas=sinResolver.map(()=>true);

test('VHB conserva el perfil, su fundamento y el orden CDC de los cuatro marcadores',()=>{
 for(const palabra of ['VHB','HBV','HBsAg','anti-HBc']){
  assert.ok(sugerir(palabra).includes(interpretar),palabra);
 }
 for(const l of [interpretar,construir]){
  assert.equal(l.partes.length,4);
  assert.match(l.partes[1][2],/séptimo mes/);
  assert.match(l.partes[1][3],/al menos seis meses/);
  l.partes.forEach((p,i)=>{
   assert.equal(rotulo(p[1]).toLowerCase(),marcadores[rasgos[i]].toLowerCase());
   assert.match(p[3],/Justificá/);
   assert.ok(p[6]);
   for(const [j,m] of marcadores.entries())assert.equal(validar(m,p[1]),j===rasgos[i]);
  });
 }
 const svg=figura(interpretar,sinResolver,0,true);
 for(const fila of signos){
  const datos=marcadores.map((m,j)=>m+(fila[j]==='+'?' positivo':' negativo')).join(', ');
  assert.ok(svg.includes(datos),datos);
 }
 assert.deepEqual(interpretar.partes.map(p=>rotulo(p[0])),perfiles);
 assert.equal(validar('Anti-HBc',interpretar.partes[3][1]),false);
 assert.equal(validar('Anti-HBs sin anti-HBc',interpretar.partes[3][1]),true);
 assert.equal(validar('Anti-HBc sin anti-HBs',interpretar.partes[3][1]),false);
 assert.equal(validar('IgG anti-HBc',interpretar.partes[0][1]),false);
});

test('Construir exige el patrón entero y admite los cuatro signos escritos o dictados',()=>{
 const decidir=construir.validarSignos;
 for(const [i,correcto] of signos.entries()){
  for(let n=0;n<16;n++){
   const intento=n.toString(2).padStart(4,'0').replaceAll('0','-').replaceAll('1','+');
   assert.equal(decidir(intento,i),intento===correcto,intento+' perfil '+perfiles[i]);
  }
  for(const v of construir.partes[i][0].split('|'))assert.ok(decidir(v,i));
  const opciones=[...correcto];
  assert.ok(decidir(opciones.map(s=>s==='+'?'más':'menos').join(' '),i));
  assert.ok(decidir(opciones.map(s=>s==='+'?'POSITIVO':'negativo').join(', '),i));
  for(const mala of [correcto+'−','no '+correcto,correcto+' o -+--',correcto.slice(0,3),'',null]){
   assert.equal(decidir(mala,i),false);
  }
 }
 assert.ok(decidir('− ＋ − −',3));
 assert.equal(decidir('− − + −',3),false,'permutación anti-HBs y anti-HBc total');
 assert.equal(decidir('− + − −',-1),false);
});

test('VHB construye una fila por vez y no delata las pendientes por gráficos, texto ni voz',()=>{
 const a=figura(interpretar,sinResolver,0,true),b=figura(construir,sinResolver,0,true);
 assert.doesNotMatch(a,/Aguda|Crónica|Resuelta|Vacunación/);
 for(const nombre of perfiles)assert.ok(b.includes(nombre));
 for(const svg of [a,b])assert.match(svg,/>HBsAg<[\s\S]*>anti-HBs<[\s\S]*>anti-HBc<[\s\S]*>total<[\s\S]*>IgM<[\s\S]*>anti-HBc</);
 assert.doesNotMatch(b,/positivo|negativo|M-8 0H8/);
 for(let i=0;i<4;i++){
  const parcial=figura(construir,completas.map((_,j)=>i===j),i,true);
  assert.equal((parcial.match(/positivo|negativo/g)||[]).length,4);
  assert.equal((parcial.match(/M-8 0H8/g)||[]).length,4);
  assert.equal((parcial.match(/M0 -8V8/g)||[]).length,signos[i].split('+').length-1);
 }
 for(const l of [interpretar,construir]){
  const oculto=figura(l,completas,-1,false);
  assert.doesNotMatch(oculto,/Aguda|Crónica|Resuelta|Vacunación|HBsAg|anti-HB|IgM|positivo|negativo|M-8 0H8|✓/i);
  assert.equal((oculto.match(/data-part=/g)||[]).length,4);
 }
 assert.equal(figura(interpretar,completas,-1,true),figura(construir,completas,-1,true));
});

test('VHA, VHB y VHC distinguen fase, clase de anticuerpo y material circulante',()=>{
 const a=fichaLamina('vha-huellas'),b=fichaLamina('vhb-ventana'),c=fichaLamina('vhc-evidencia');
 assert.ok(validar('IgM',a.partes[1][0])&&!validar('IgG',a.partes[1][0]));
 assert.ok(validar('IgG',a.partes[2][0])&&!validar('IgM',a.partes[2][0]));
 assert.ok(validar('IgM anti-HBc',b.partes[1][1])&&!validar('IgM anti-HBs',b.partes[1][1]));
 assert.ok(validar('ARN del VHC',c.partes[0][1])&&!validar('ADN del VHC',c.partes[0][1]));
 assert.ok(!validar('Infección resuelta',c.partes[1][0])&&!validar('Infección actual',c.partes[2][0]));
 const full=[true,true,true];
 for(const l of [a,b,c]){
  assert.ok(l.dibujar);
  const oculta=figura(l,full,-1,false),inicio=figura(l,full.map(()=>false),0,true);
  const conNombres=figura(l,full,-1,true);
  for(const [grupo] of l.partes){
   assert.ok(!oculta.includes(rotulo(grupo)));
   assert.ok(!inicio.includes(rotulo(grupo)));
   assert.ok(conNombres.includes(rotulo(grupo)));
  }
 }
 assert.match(figura(b,full,-1,true),/HBsAg[\s\S]*Ventana serológica[\s\S]*Anti-HBs/);
 assert.doesNotMatch(figura(b,full,-1,false),/HBsAg|Ventana|Anti-HBs|IgM/i);
});

test('Dengue sigue la cronología de GP 2025 sin confundir el blanco de RT-PCR, NS1 o serología',()=>{
 const d=fichaLamina('dengue-cronologia');
 assert.ok(d.dibujar);
 assert.match(d.fuente,/2025.*218.*parcial/);
 const completa=[true,true,true];
 const vista=figura(d,completa,1,true);
 assert.match(vista,/Días 0–3[\s\S]*Días 4–6[\s\S]*Desde el día 7/);
 for(const svg of [figura(d,completa,0,false),figura(d,completa.map(()=>false),0,true)]){
  assert.doesNotMatch(svg,/directos|IgM|reactividad|NS1|ARN|✓/i);
  assert.equal((svg.match(/data-part=/g)||[]).length,3);
 }
 assert.equal(d.partes.length,3);
 for(const [i,p] of d.partes.entries()){
  for(const [j,m] of ['Directos','Directos e indirectos','Indirectos'].entries()){
   assert.equal(validar(m,p[0]),i===j);
  }
 }
 assert.ok(!validar('ambos',d.partes[1][0]));
 assert.ok(validar('antígeno NS1',d.partes[0][1])&&!validar('ARN',d.partes[0][1]));
 assert.ok(validar('IgM',d.partes[1][1])&&!validar('IgG',d.partes[1][1]));
 assert.ok(validar('reacción cruzada',d.partes[2][1]));
 const rt=d.extra.find(e=>e.pregunta.includes('RT-PCR'));
 assert.equal(rt.zona,0);
 assert.ok(validar('ARN viral',rt.respuesta));
 for(const x of ['ADN viral','NS1','IgM','ARN o ADN','No es ARN'])assert.ok(!validar(x,rt.respuesta));
});

test('La práctica conserva modos separados y exige resolver la segunda vuelta de dengue',()=>{
 const a=nuevaPractica(interpretar),b=nuevaPractica(construir);
 assert.notEqual(claveIntento('nodo',interpretar),claveIntento('nodo',construir));
 for(let i=0;i<4;i++){
  const rasgo=marcadores[rasgos[i]];
  const interpretarCaso=corregir(interpretar,a,perfiles[i],rasgo);
  assert.ok(interpretarCaso.correcto);
  assert.equal(interpretarCaso.fin,i===3);
  assert.equal(b.hecho[i],false);
  if(i===3){
   assert.equal(corregir(construir,b,'--+-',rasgo).correcto,false);
   assert.equal(corregir(construir,b,'-+--','anti-HBc').correcto,false);
   assert.equal(b.hecho[i],false);
  }
  const completarFila=corregir(construir,b,signos[i],rasgo);
  assert.equal(completarFila.fin,i===3);
 }
 const d=fichaLamina('dengue-cronologia'),e=nuevaPractica(d);
 for(const p of d.partes)assert.equal(corregir(d,e,rotulo(p[0]),rotulo(p[1])).fin,false);
 assert.match(segunda(d,e).pregunta,/RT-PCR/);
 assert.equal(corregir(d,e,'ADN').correcto,false);
 assert.equal(corregir(d,e,'ARN viral').fin,true);
});
