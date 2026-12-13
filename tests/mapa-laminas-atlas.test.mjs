import test from 'node:test';
import assert from 'node:assert/strict';
import {nuevaPractica,corregir,segunda} from '../dist/mapa-laminas-practica.js';
import {fichaLamina as ficha,rotulo,validar,sugerir} from '../dist/mapa-laminas-datos.js';
import aulas from '../dist/mapa-aula-hepatites.js';
import {figura} from '../dist/mapa-laminas-figura.js';

const lamina=(id,mostrar=true,n=Infinity,inicio=true)=>{
 const l=ficha(id);
 return figura(l,l.partes.map((_,i)=>i<n),-1,mostrar,inicio);
};
const resolver=(e,v)=>e.validar?e.validar(v):validar(v,e.respuesta);

test('01 · escólex y cuello quedan fuera del recuento, segmentos en orden y huevos solo tras acertar',()=>{
 const id='eg-adulto',l=ficha(id),p=l.partes;
 assert.doesNotMatch(lamina(id,true,0,false),/data-part|proglótide|grávida|inmadura|M226 166|M214 246/i);
 for(const a of ['3','tres','tres proglótides'])assert.ok(validar(a,l.inicial[0]));
 for(const a of ['4','tres o cuatro','no son tres'])assert.ok(!validar(a,l.inicial[0]));
 const casos=[
  ['scolex','anclaje a la pared intestinal','cuello','digestión'],
  ['acetábulos','cuatro','rostelo','cuatro pares'],
  ['róstelo','dos hileras de ganchos','cuello','sin ganchos'],
  ['cuello','corto','primer segmento','estrecho'],
  ['estróbilo','cuerpo formado por proglótides','quiste','huevos'],
  ['inmaduro','aparato reproductor en formación','madura','funcional'],
  ['madura','órganos reproductores funcionales','inmadura','grande'],
  ['grávido','tiene huevos','inmadura','sin huevos']
 ];
 casos.forEach(([nombre,rasgo,otro,contrario],i)=>{
  assert.ok(validar(nombre,p[i][0])&&validar(rasgo,p[i][1]),nombre);
  assert.ok(!validar(otro,p[i][0])&&!validar(contrario,p[i][1]),otro);
 });
 for(const a of ['no tiene huevos','con o sin huevos','no contiene huevos'])assert.ok(!validar(a,p[7][1]));
 assert.doesNotMatch(lamina(id,true,7),/#ffd693/);
 assert.match(lamina(id,true,8),/#ffd693/);
});
test('02 · cada producto pertenece a una zona y respeta gen, función y polaridad',()=>{
 const {partes,extra}=ficha('vih-virion');
 for(let i=0;i<4;i++){
  assert.ok(!validar(rotulo(partes[i^1][0]),partes[i][0]));
  assert.ok(!validar(rotulo(partes[i^1][1]),partes[i][1]));
 }
 assert.ok(!validar('ARN de doble cadena',partes[4][0]));
 assert.ok(!validar('ARN negativo',partes[4][0]));
 assert.ok(!validar('doble cadena',partes[4][1]));
 assert.ok(resolver(extra[0],'gp 41 y GP120'));
 assert.ok(resolver(extra[1],'p24, P17'));
 assert.ok(!resolver(extra[0],'gp120 o gp41'));
 assert.ok(!resolver(extra[0],'gp120, gp41, gp160'));
 assert.ok(!resolver(extra[1],'p17 y gp120'));
 assert.ok(resolver(extra[3],'+')&&!resolver(extra[3],'-'));
});
test('02 · Pol requiere tres enzimas distintas, en cualquiera de los seis órdenes',()=>{
 const enzimas=['transcriptasa inversa','integrasa','proteasa'];
 for(const e of [ficha('vih-virion').extra[2],ficha('vih1-genes').extra[0]]){
  for(const a of enzimas)for(const b of enzimas)for(const c of enzimas){
   const entradas=[a,b,c];
   assert.equal(resolver(e,entradas.join(', ')),new Set(entradas).size===3);
  }
  for(const v of ['Proteasa, integrasa y transcriptasa reversa.','IN / RT / PR','retrotranscriptasa proteasa integrasa','integrasa; proteasa; transcriptasa inversa'])assert.ok(resolver(e,v),v);
  for(const v of ['proteasa, integrasa','proteasa e integrasa y no transcriptasa inversa','proteasa, integrasa, transcriptasa inversa o helicasa','proteasa integrasa transcriptasa inversa y ADN','RT RT PR','PR IN integrasa','RT IN PR helicasa','gp41','RT, IN, PR, RT','RT, IN, PR-','RT, IN, PR o Tat',''])assert.ok(!resolver(e,v),v);
 }
});
test('03 · las dos vistas enlazan el ADN sin integrar, el provirus y la expresión',()=>{
 const l=ficha('vih1-entrada'),salida=ficha(l.siguiente);
 assert.equal(salida.id,'vih1-salida');
 assert.equal(l.tipo,'serie');
 assert.equal(salida.tipo,'serie');
 assert.ok(!validar('provirus',l.partes[3][0]));
 assert.ok(!validar('preintegración',l.partes[4][0]));
 assert.ok(!validar('integración',l.partes[4][1]));
 assert.ok(!validar('primoinfección',l.partes[0][0]));
 for(const nombre of ['CCR5','CXCR4'])assert.ok(resolver(l.extra[0],nombre));
 assert.ok(!resolver(l.extra[0],'CD4'));
 assert.ok(resolver(l.extra[1],'transcriptasa inversa'));
 assert.ok(resolver(l.extra[2],'ADN sin integrar')&&!resolver(l.extra[2],'integrado'));
 assert.ok(resolver(l.extra[3],'integración')&&!resolver(l.extra[3],'integrasa'));
 assert.ok(validar('proteasa',salida.partes[4][1]));
 for(const id of [l.id,salida.id])for(const ref of ['Membrana','Citoplasma','Núcleo'])assert.ok(lamina(id).includes(ref));
});
test('04 · la historia natural se dibuja por tramos, sin anticipar curvas ni la respuesta CD4',()=>{
 const id='vih-historia',l=ficha(id);
 assert.ok(!validar('Sida',l.partes[0][0]));
 assert.ok(validar('primoinfección',l.partes[0][0]));
 assert.ok(validar('pico inicial de viremia',l.partes[0][1]));
 for(let n=0;n<=3;n++){
  const svg=lamina(id,true,n);
  assert.equal((svg.match(/stroke-width="3.7"/g)||[]).length,2*n);
  assert.equal(svg.includes('CD4'),n===3);
 }
 for(const [j,si,no] of [[0,'seroconversión','latencia'],[1,'parcialmente','totalmente'],[2,'continúa','se detiene']]){
  assert.ok(resolver(l.extra[j],si)&&!resolver(l.extra[j],no));
 }
});
test('06 · dos casos educativos con jurisdicción y fuentes, sin invertir las ramas',()=>{
 const l=ficha('vih-edad'),[bebe,adulto]=l.partes;
 assert.match(l.fuente,/Argentina.*ETMI-PLUS.*2025.*19/);
 assert.ok(validar('prueba virológica molecular',bebe[0]));
 assert.ok(validar('persistencia de anticuerpos maternos',bebe[1]));
 assert.ok(validar('antígeno y anticuerpos',adulto[0]));
 assert.ok(validar('confirmación',adulto[1]));
 for(const a of ['tamizaje Ag/Ac','serología','ELISA cuarta generación'])assert.ok(!validar(a,bebe[0]));
 for(const a of ['PCR','prueba virológica','serología','prueba combinada'])assert.ok(!validar(a,adulto[0]));
 for(const a of ['ya es definitivo','Western blot obligatorio','no confirmar'])assert.ok(!validar(a,adulto[1]));
 assert.ok(!resolver(l.extra[0],'adulto')&&!resolver(l.extra[2],'lactante'));
});
test('todas las zonas son accesibles, sin nombres, rasgos ni indicios de las ramas al ocultar',()=>{
 const cantidades={'eg-adulto':8,'vih-virion':5,'vih-historia':3,'vih-edad':2,'vih1-entrada':5,'vih1-salida':5,'vih1-genes':3,'vih1-pol':3,'vih2-comparacion':3};
 for(const [id,n] of Object.entries(cantidades)){
  const l=ficha(id);
  assert.equal(l.partes.length,n);
  assert.ok(l.dibujar);
  const oculta=lamina(id,false);
  assert.equal((oculta.match(/data-part=/g)||[]).length,n);
  for(const [i,p] of l.partes.entries()){
   assert.ok(oculta.includes('aria-label="Zona '+(i+1)+'"'),id);
   assert.ok(!oculta.includes(rotulo(p[0])),id+' '+p[0]);
   assert.ok(lamina(id).includes(rotulo(p[0])),id+' '+p[0]);
  }
  for(const e of l.extra||[]){
   assert.ok(l.partes[e.zona]&&e.pregunta&&e.pista);
   for(const v of e.respuesta.split('|'))assert.ok(resolver(e,v),v);
   assert.ok(!resolver(e,rotulo(e.respuesta)+' o ninguna'));
  }
 }
 assert.doesNotMatch(lamina('vih-edad',false),/lactante|perinatal|adulto/i);
 assert.doesNotMatch(lamina('vih-historia',false),/aguda|CD4|crónica|sida/i);
 for(const [term,id] of [['integrasa','vih1-entrada'],['exposición perinatal','vih-edad'],['primoinfección','vih-historia']])assert.ok(sugerir(term).some(l=>l.id===id));
});

test('VIH-2 · distingue rango taxonómico y duración de la fase asintomática',()=>{
 const l=ficha('vih2-comparacion'),[genero,uno,dos]=l.partes;
 assert.match(l.fuente,/ICTV/);
 assert.ok(validar('Lentivirus',genero[0])&&!validar('Retroviridae',genero[0]));
 assert.ok(validar('Retroviridae',genero[1])&&!validar('Retrovirus',genero[1]));
 assert.match(genero[6],/Orthoretrovirinae/);
 assert.ok(!validar('VIH-2',uno[0])&&!validar('VIH-1',dos[0]));
 assert.ok(validar('más prolongada',dos[1])&&!validar('más breve',dos[1]));
});

test('el motor exige toda la segunda vuelta y conserva el progreso ante una lista incompatible',()=>{
 for(const id of ['vih-virion','vih1-genes','vih1-entrada','vih-historia','vih-edad']){
  const l=ficha(id),e=nuevaPractica(l);
  for(const p of l.partes){
   const r=corregir(l,e,rotulo(p[0]),rotulo(p[1]));
   assert.ok(r.correcto&&!r.fin,id);
  }
  for(const [i,p] of l.extra.entries()){
   assert.equal(segunda(l,e),p);
   assert.equal(e.zona,p.zona);
   if(p.validar){
    const falsa=rotulo(p.respuesta)+', helicasa';
    assert.ok(!corregir(l,e,falsa).correcto);
    assert.equal(segunda(l,e),p);
    assert.ok(e.hecho.every(Boolean));
   }
   const r=corregir(l,e,rotulo(p.respuesta));
   assert.ok(r.correcto&&r.extra,id);
   assert.equal(r.fin,i===l.extra.length-1);
  }
 }
});

test('genes-vih · los tres cortes usan las claves de las láminas y pueden omitirlas por completo',()=>{
 const a=aulas.find(a=>a.id==='genes-vih'),virion=ficha('vih-virion'),pol=ficha('vih1-pol');
 assert.deepEqual(a.passos.map(p=>p.nome),ficha('vih1-genes').partes.map(p=>rotulo(p[0])));
 const productos=[virion.partes.slice(2,4),pol.partes,virion.partes.slice(0,2)];
 for(const [i,items] of productos.entries()){
  const conTexto=a.desenho(i,1);
  for(const item of items)for(const palabra of rotulo(item[0]).split(' '))assert.ok(conTexto.includes('>'+palabra+'</text>'));
  for(const t of [0,.25,.5,1]){
   const oculto=a.desenho(i,t,false);
   assert.doesNotMatch(oculto,/gag|pol|env|VIH|p17|p24|gp41|gp120|transcriptasa|integrasa|proteasa|matriz|cápside|CD4|fusión/i);
   assert.equal((oculto.match(/data-passo=/g)||[]).length,3);
   assert.equal((oculto.match(/>\d<\/text>/g)||[]).length,items.length+3);
  }
 }
});
