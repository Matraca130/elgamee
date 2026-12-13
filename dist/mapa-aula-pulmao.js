// Esquemas sin escala. Los recorridos usan el reloj de la tarjeta, también al retroceder.
const menta='#79edd0', oro='#ffca72', azul='#8cbeff', coral='#ff8993', nieve='#eff8ff';
const dpdx=tema=>'https://www.cdc.gov/dpdx/'+tema+'/index.html';
const trazo=(d,c,w=3,f='none',extra='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${f}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const oval=(x,y,rx,ry,f,c='none',w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
const texto=(x,y,s,c=nieve)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="17" font-weight="600" fill="${c}">${s}</text>`;
const mover=(x,y,f,k=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${f}</g>`;
const zona=(n,s)=>`<g data-passo="${n}">${s}</g>`;
const repetir=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function fase(t,a=0,b=1){
 const x=Math.min(1,Math.max(0,(t-a)/(b-a)));
 return x*x*(3-2*x);
}
function arco(d,t,c=menta,w=5){
 return trazo(d,'#557392',1.8,'none','stroke-dasharray="3 6"')+
 trazo(d,c,w,'none',`pathLength="100" stroke-dasharray="100 120" stroke-dashoffset="${100*(1-t)}"`);
}
const ventanilla=(x,y,r,c)=>oval(x,y,r,r,'#193452',c,2)+oval(x,y,r-7,r-7,'#122844','#34506c',1);
function verme(t){
 const a=24*Math.sin(t*5),b=21*Math.sin(t*5-1.5);
 const d=`M-48 19 C-34 ${-38+a} -10 ${-22+b} 0 0 S31 ${39+b} 47 -22`;
 return trazo(d,'#047872',11)+trazo(d,menta,7)+oval(47,-22,5,5,menta)+oval(48,-23,2,2,nieve);
}
function eosinofilo(){
 return oval(0,0,24,24,'#feab90',coral)+trazo('M-12 -5L11 5','#8d478d',4)+
 oval(-9,-3,8,12,'#904481')+oval(9,3,8,12,'#904481')+
 trazo('M0 -19A19 19 0 1 1 0 19A19 19 0 1 1 0 -19','#cc404e',3.5,'none','stroke-dasharray="0 8.53"');
}
// La vía de ida y la de regreso convergen en el mismo pulmón.
function pulmon(i,t){
 const u=fase(t,.04,.93);
 const mitad=trazo('M-9 -20C-17 -44 -36 -33 -46 -11Q-72 54 -38 43L-18 36Q-6 33 -7 17Z',coral,2,'#a84663')+
 trazo('M-40 -10Q-47 5 -46 24','#f98497',5)+
 trazo('M0 0L-26 14L-37 29M-27 14L-34 -4M-17 9L-19 23M-33 24H-42',nieve,3);
 const vias='M73 175C36 142 31 105 83 83';
 const vuelta='M83 83L113 66V18Q128 8 130 25V106Q130 122 156 127Q195 151 143 167';
 const pul=zona(1,mover(113,66,mitad+'<g transform="scale(-1 1)">'+mitad+'</g>')+
 trazo('M113 21V66',azul,14)+trazo('M113 21V66',nieve,7)+repetir(5,j=>trazo('M107 '+(27+j*8)+'h12','#638fac',2)));
 const intestino='M86 145H142Q156 145 156 157Q156 167 143 167H94Q79 167 79 179Q79 191 94 191H152';
 const tubo=zona(0,trazo(intestino,'#953e58',23)+trazo(intestino,coral,16)+trazo(intestino,'#ffbdac',4)+
 oval(72,174,15,11,'#b3713c',oro,3)+oval(72,174,10,7,'#ffd698')+texto(115,227,'Intestino delgado',i===0?menta:nieve));
 const retorno=zona(2,trazo('M113 60V18Q128 8 130 25V106Q130 122 156 127Q195 151 143 167','transparent',18)+arco(vuelta,i===2?u:0,oro));
 const foco=ventanilla(347,103,86,azul);
 let detalle;
 if(i===0){
  detalle=mover(322,101,trazo('M15 -37C-36 -50 -45 35 14 38L7 25L17 13L8 1L16 -14Z',oro,5,'#945531')+
   mover(25*u,0,trazo('M15 -37C54 -28 49 25 14 38L7 25L17 13L8 1L16 -14Z',oro,5,'#865337')),1,-22)+
   mover(333+32*u,103-15*u,verme(u),.43+.55*u,-15);
 }else if(i===1){
  detalle=mover(347,105,verme(u),.88,-22)+
   mover(305+18*u,103-36*u,eosinofilo(),.79)+mover(391-22*u,102+36*u,eosinofilo(),.90)+
   mover(319+56*u,42+10*u,eosinofilo(),.49);
 }else{
  detalle=trazo('M330 158V68Q330 43 357 43Q381 43 381 68V158','#5a8fba',17)+
   arco('M330 158V68Q330 43 357 43Q381 43 381 68V158',u,oro,6)+
   trazo('M323 91L330 80L337 91M374 139L381 150L388 139',nieve,3);
 }
 return pul+tubo+zona(0,arco(vias,i===0?u:1))+retorno+
  zona(1,oval(80,74,23,30,'transparent')+oval(148,74,20,30,'transparent'))+
  (i===1?zona(1,mover(86,81,eosinofilo(),.33+.22*u)+mover(146,79,eosinofilo(),.32+.16*u)):'')+
  zona(i,foco+detalle+texto(347,216,['Eclosión','Eosinófilos','Ascenso y deglución'][i],oro));
}
function comparar(nombres,i,arte,pie){
 const alto=216/nombres.length;
 return nombres.map((s,j)=>{
  const y=10+j*alto,c=i===j?menta:'#4c6a8b';
  return zona(j,`<rect x="10" y="${y}" rx="13" width="214" height="${alto-7}" fill="${i===j?'#173e45':'#152b45'}" stroke="${c}" stroke-width="1.6"/>`+
   texto(117,y+alto/2+2,s,i===j?menta:nieve));
 }).join('')+zona(i,ventanilla(350,103,87,menta)+mover(350,103,arte)+texto(350,219,pie,oro));
}
function geo(i,t){
 const u=fase(t),p=fase(t,.3,.89);
 let arte;
 if(i===0){
  const tapa=trazo('M41 -13L55 -9Q65 0 55 9L41 13Z','#ffecbd',3,'#ffe599');
  arte=mover(0,0,trazo('M-43 -12C-31 -46 31 -46 43 -12V12C31 46 -31 46 -43 12Z',oro,6,'#8f5334')+
    oval(0,0,33,24,'#de9150')+trazo('M-23 -8Q0 -24 18 -12','#ffdd95',5)+tapa+
    '<g transform="scale(-1 1)">'+tapa+'</g>'+
    repetir(2,j=>oval((j?1:-1)*52,0,13+7*p,16+7*p,'none',menta,3*p)),.78+.22*u,42-61*u);
 }else if(i===1||i===2){
  const lado=i===1?trazo('M-48 -13L-11 6L-39 9L-14 29L-42 25Z','#faaf7c',2,'#fff1ca'):
   trazo('M-47 -19Q-5 4 -31 35Q-24 10 -49 -3Z','#ffcf99',3,'#fff1ca');
  arte=oval(0,0,59,66,'#bd5f66',coral,4)+oval(0,0,48,52,'#4f2847','#eb8e82',4)+
    trazo('M-25 -33Q0 -54 25 -33','#ee9d81',4)+
    mover(-10+10*u,0,lado)+`<g transform="translate(${10-10*u} 0) scale(-1 1)">${lado}</g>`+
    (i===1?arco('M-11 6L-39 9L-14 29',p,menta,3):arco('M-47 -19Q-5 4 -31 35',p,menta,3));
 }else{
  arte=trazo('M-58 30C-36 56 31 56 58 30','#a34a68',23)+
   trazo('M-58 27C-36 53 31 53 58 27',coral,12)+mover(0,22-44*u,verme(u),.95,-9-12*u);
 }
 return comparar(['Trichuris trichiura','A. duodenale','N. americanus','S. stercoralis'],i,arte,
 ['Tapones polares','Dos pares de dientes','Placas cortantes','Larva rabditoide'][i]);
}
function oxiuro(i,t){
 const u=fase(t);
 const colon='M58 149V56Q58 36 77 36H169Q188 36 188 55V115Q188 136 160 136H142Q121 136 121 161V185';
 const huevo=trazo('M-40 15H39C43 -32 -39 -32 -40 15Z','#dbf8ff',4,'#71b5c1')+
 trazo('M-26 8Q-10 -11 2 2T23 2',oro,5);
 const luna=trazo('M-10 -16Q-10 9 15 5A18 18 0 1 1-10 -16Z',oro,2,oro);
 const d='M55 154V50Q55 36 77 36H169Q188 36 188 55V115Q188 136 160 136H142Q121 136 121 161V189';
 const recorrido=trazo(d,menta,6,'none',`pathLength="100" stroke-dasharray="10 130" stroke-dashoffset="${-90*(i===0?.06*u:i===1?u:1)}"`);
 const borde=trazo('M79 200Q98 184 111 201M131 201Q145 184 164 200',coral,9);
 const base=zona(0,trazo(colon,'#8b445e',39)+trazo(colon,coral,31)+trazo(colon,'#ad495f',29,'none','stroke-dasharray="1 17"')+
  trazo('M56 157Q63 174 42 174',coral,7)+trazo('M55 138Q64 120 94 124','#ffb384',13))+
  zona(1,mover(120,82,luna,1.24)+oval(120,82,39,23,'transparent')+texto(120,117,'Noche',nieve))+
  zona(2,borde+texto(119,228,'Región perianal',i===2?menta:nieve))+
  '<g pointer-events="none">'+recorrido+
  repetir(4,j=>mover(97+15*j,202-4*(j%2),huevo,.13*(i===0?0:i===1?fase(t,.76+j*.04,.88+j*.04):1),-23+j*12))+'</g>';
 const art=i===0?mover(348,109,verme(u),1.25,-12):
  i===1?mover(346,88,luna,1.65)+repetir(3,j=>mover(308+37*j,110+27*fase(t,j*.16,.68+j*.16),huevo,.39,-24+j*18)):
  mover(346,104,huevo,.79+u*.74,-32+32*u)+arco('M285 146H406',fase(t,.52,1),oro,4);
 return base+zona(i,ventanilla(347,103,86,azul)+art+texto(347,218,['Ciego','Puesta de huevos','Una cara plana'][i],oro));
}
function giardia(i,t){
 const u=fase(t);
 const nucleo=oval(0,0,9,10,'#3b6292',azul)+oval(-1,0,3,3,oro);
 const pared=oval(0,0,41,55,'#277676',menta,5)+oval(0,0,34,48,'#14525f','#88cdb8');
 let arte;
 if(i===0){
  arte=mover(0,0,pared+trazo('M-8 37Q18 -5 4 -36M11 37Q-11 9 -4 -36','#5bb2a0',3)+
   repetir(4,j=>mover(j%2?14:-14,j<2?-22:5,nucleo,.72+.23*fase(t,.15*j,.48+.15*j))),.8+.36*u,-28+20*u);
 }else{
  const a=6*Math.sin(4*Math.PI*u)*(1-u);
  const flagelos=trazo(`M-20 -17Q-48 -9 -49 ${11+a}M-19 -3Q-31 2 -32 ${46+a}M-9 9Q-17 36 -13 ${55-a}M-3 12Q-6 36 ${-5+a} 62`,azul,2.6);
  const cuerpo=trazo('M0 43C-9 15 -34 -3 -29 -26C-23 -58 23 -58 29 -26C34 -3 9 15 0 43Z',menta,3,'#217273')+
   oval(0,-17,23,21,'#1b536a',i===2?oro:'#65c4bb',3)+mover(-10,-21,nucleo,.81)+mover(10,-21,nucleo,.81)+
   trazo('M-7 -3Q1 -10 8 -5M-4 1L-1 23M4 1L1 23','#93d5cb',2.3);
  const trofo=flagelos+'<g transform="scale(-1 1)">'+flagelos+'</g>'+cuerpo;
  if(i===1)arte=mover(-14+14*u,5-11*u,trofo,1.12,17-24*u);
  else{
   // Vista lateral del disco sobre el borde en cepillo.
   const mucosa=repetir(7,j=>mover(-48+j*16,38,oval(0,0,8,13,'#ca657c',coral,1.8)+oval(0,2,4,5,'#763f65')+
    trazo('M-5 -11V-17M0 -11V-17M5 -11V-17','#ffb5a2',2)));
   const perfil=trazo('M-44 1Q-50 -21 -27 -30Q-3 -40 12 -18L47 -4Q20 0 -44 1Z',menta,3,'#1b6572')+
     mover(-24,-16,nucleo,.86)+trazo('M-40 2Q-17 -8 7 2',oro,5)+trazo(`M30 -8L61 ${-4+a}M28 -4L57 ${2-a}`,azul,2);
   arte=mucosa+mover(-5,16-42*(1-u),perfil,1,-13*(1-u))+arco('M-45 19H1',fase(t,.7,1),oro,3);
  }
 }
 return comparar(['Quiste maduro','Trofozoíto','Adhesión'],i,arte,['Cuatro núcleos','Dos núcleos','Disco ventral'][i]);
}
const base='GP Cursada, pp. 226–239 · Study.Orimed 2025, pp. ';
const otros='GP Cursada, pp. 240–246 · Study.Orimed 2025, pp. ';
export default [
 {
  id:'loffler',titulo:'Löffler y migración larvaria',tipos:['pulmoes'],
  termos:['Löffler','Loeffler','Lofler','Loafer','Ascaris','ascariasis','ascaridiasis','eosinofilia','ciclo de Loos','migración pulmonar','migração pulmonar'],
  fichas:['ascaris-lumbricoides-adulto'],prova:['loffler','eosinofilia','geohelmintos'],
  fonte:base+'1–3 y 8–9 · 2.º parcial 2025, pp. 5–6 y 11, n.º 45, 55 y 91',
  urls:[dpdx('ascariasis'),'https://www.msdmanuals.com/es/professional/trastornos-pulmonares/enfermedades-pulmonares-intersticiales/s%C3%ADndrome-de-l%C3%B6ffler'],
  passos:[
   {nome:'Ida',texto:'Tras la ingesta del huevo embrionado de Ascaris lumbricoides, la larva eclosiona en el intestino y viaja por la circulación hasta el pulmón.',
    pergunta:'Tras ingerir huevos de Ascaris, un chico tiene tos e infiltrados fugaces. ¿Qué estadio abandonó el intestino y cómo llegó al pulmón?',opcoes:['Huevo embrionado por la porta','Larva por vía circulatoria','Adulto por ascenso bronquial'],correta:1,
    porque:'El huevo llega por vía oral. La larva liberada atraviesa la mucosa y migra por la circulación.'},
   {nome:'Pulmón',texto:'El paso larvario puede causar infiltrados pulmonares transitorios con eosinofilia. Es el síndrome de Löffler.',
    pergunta:'En un parcial te piden tres especies capaces de explicar infiltrados migratorios con eosinofilia. ¿Qué terna defendés por su ciclo?',opcoes:['Ascaris lumbricoides, Trichuris trichiura y Enterobius vermicularis','Trichuris trichiura, Ancylostoma duodenale y Necator americanus','Ascaris lumbricoides, Ancylostoma duodenale y Necator americanus'],correta:2,
    porque:'Las tres tienen migración pulmonar en el ciclo clásico. Strongyloides stercoralis también puede asociarse con Löffler.'},
   {nome:'Regreso',texto:'En la ascariasis, las larvas ascienden por el árbol bronquial hasta la faringe. Tras la deglución vuelven al intestino delgado y maduran.',
    pergunta:'Hay tos, eosinofilia y coproparasitológico negativo poco después de la exposición a Ascaris. ¿Cómo conciliás los tres datos?',opcoes:['Las larvas migran antes de la puesta intestinal','La eosinofilia demuestra que ya hay adultos fértiles','El negativo excluye la fase pulmonar'],correta:0,
    porque:'En la migración larvaria puede haber eosinofilia. Todavía no hay hembras maduras que eliminen huevos de esa infección.'}
  ],desenho:pulmon
 },
 {
  id:'geohelmintos',titulo:'Geohelmintos al detalle',tipos:['ovo'],
  termos:['geohelmintos','geohelmintiasis','Trichuris','tricuriasis','tricocefalo','uncinarias','uncinariasis','Ancylostoma','Necator','Strongyloides','estrongiloidiasis','rabditoide','monoxenos'],
  fichas:['trichuris-trichiura-adulto','ancylostoma-duodenale','necator-americanus','strongyloides-stercoralis'],prova:['geohelmintos','monoxenos'],
  fonte:base+'3–9 · 2.º parcial 2025, pp. 2 y 11, n.º 12 y 91',
  urls:[dpdx('trichuriasis'),dpdx('hookworm'),dpdx('strongyloidiasis')],
  passos:[
   {nome:'Trichuris',texto:'Trichuris trichiura tiene huevos en forma de barril con dos tapones polares. El adulto se fija en el ciego y el colon ascendente.',
    pergunta:'Dos nematodos ingresan como huevos embrionados. Uno pasa por pulmón y el otro se fija en el ciego sin ese recorrido. ¿Qué par es compatible?',opcoes:['Trichuris trichiura y Ascaris lumbricoides','Trichuris trichiura y Necator americanus','Ascaris lumbricoides y Ancylostoma duodenale'],correta:0,
    porque:'Ambos son monoxenos. Ascaris migra por pulmón y Trichuris permanece en el tubo digestivo. En las uncinarias ingresa la larva.'},
   {nome:'Ancylostoma',texto:'El adulto de Ancylostoma duodenale se fija a la mucosa del intestino delgado con dos pares de dientes.',
    pergunta:'Un paciente con uncinarias tuvo prurito en los pies y otro con Ascaris ingirió huevos. ¿Qué etapa puede explicar la tos en ambos?',opcoes:['Eclosión del huevo en la mucosa intestinal','Paso larvario por el pulmón','Fijación del adulto al intestino delgado'],correta:1,
    porque:'En la vía cutánea clásica, las larvas de las uncinarias llegan al pulmón antes de alcanzar el intestino.'},
   {nome:'Necator',texto:'Necator americanus tiene placas cortantes en la cápsula bucal. Sus huevos se parecen a los de Ancylostoma duodenale.',
    pergunta:'Un informe atribuye huevos de uncinaria a Necator americanus. ¿Qué dato morfológico sí permitiría diferenciarlo de A. duodenale?',opcoes:['Número de blastómeros del huevo','Dientes en la cápsula bucal','Placas cortantes en la cápsula bucal'],correta:2,
    porque:'Compará las cápsulas bucales de los adultos. La forma del huevo no distingue estas dos uncinarias.'},
   {nome:'Strongyloides',texto:'La hembra parásita de Strongyloides stercoralis vive en la mucosa del intestino delgado. La larva rabditoide pasa a la luz intestinal.',
    pergunta:'Se sospecha Strongyloides y el informe solo dice «sin huevos». ¿Qué forma se elimina habitualmente y por qué?',opcoes:['Larva rabditoide por eclosión en la mucosa','Larva filariforme porque toda larva se vuelve infectante antes de salir','Huevo embrionado porque eclosiona en el suelo'],correta:0,
    porque:'Los huevos eclosionan en la mucosa. La larva rabditoide es la forma que típicamente se elimina con la materia fecal.'}
  ],desenho:geo
 },
 {
  id:'enterobius',titulo:'Enterobius y test de Graham',tipos:['microscopio'],
  termos:['Enterobius','Graham','oxiuro','oxiuriasis','oxiuros','enterobiasis','prurito anal','cinta adhesiva','fita adesiva'],
  fichas:['enterobius-vermicularis'],prova:['monoxenos'],fonte:otros+'12–14 · 2.º parcial 2025, p. 2, n.º 12',
  urls:[dpdx('enterobiasis')],passos:[
   {nome:'Adulto',texto:'En Enterobius vermicularis, las larvas eclosionan en el intestino delgado y los adultos suelen establecerse en el ciego.',
    pergunta:'En un chico con prurito anal se informan huevos con dos tapones polares. ¿Qué otro nematodo cecal explica ese hallazgo?',opcoes:['Necator americanus','Ascaris lumbricoides','Trichuris trichiura'],correta:2,
    porque:'Trichuris se fija al ciego y al colon ascendente. Necator y Ascaris viven como adultos en el intestino delgado.'},
   {nome:'Noche',texto:'La hembra grávida migra de noche hacia la región perianal, donde deposita los huevos. Puede aparecer prurito nocturno.',
    pergunta:'Dos hermanos se rascan de noche y el examen de heces es negativo. ¿Qué fenómeno explica tanto el horario como el bajo rendimiento de esa muestra?',opcoes:['La hembra grávida sale y deposita huevos en piel perianal','La hembra libera los huevos en la luz del ciego al dormir','Las larvas migran desde el colon por vía sanguínea'],correta:0,
    porque:'La actividad nocturna de la hembra y la puesta de huevos irritan la región perianal.'},
   {nome:'Graham',texto:'El test de Graham busca huevos en la región perianal. El huevo es asimétrico, con una cara plana y otra convexa.',
    pergunta:'Si sospechás oxiuriasis a pesar de un coproparasitológico negativo, ¿qué hallazgo y muestra se corresponden con su ciclo?',opcoes:['Huevos con dos tapones en la cinta perianal','Huevos planoconvexos en la cinta perianal','Larvas rabditoides en la materia fecal'],correta:1,
    porque:'Graham explora la zona de puesta de Enterobius. Los tapones sugieren Trichuris y las larvas rabditoides orientan a Strongyloides.'}
  ],desenho:oxiuro
 },
 {
  id:'giardia',titulo:'Giardia y el disco ventral',tipos:['intestino'],
  termos:['Giardia','giardiasis','giardíase','lamblia','disco ventral'],
  fichas:['giardia-intestinalis-trofozoito'],prova:[],fonte:otros+'9–12',
  urls:[dpdx('giardiasis')],passos:[
   {nome:'Quiste',texto:'El quiste maduro de Giardia intestinalis es ovalado y tiene cuatro núcleos. Es la forma resistente que transmite la infección por vía fecal-oral.',
    pergunta:'En heces formadas se ven dos estructuras de Giardia con pared, una con dos núcleos y otra con cuatro. ¿Cuál es el quiste maduro y cuál la otra forma?',opcoes:['El de dos núcleos es maduro y el otro es un trofozoíto','El de cuatro es maduro y el de dos es un quiste inmaduro','Ambos son trofozoítos en distintas etapas de división'],correta:1,
    porque:'El quiste maduro tiene cuatro núcleos. El inmaduro puede tener dos, igual que el trofozoíto.'},
   {nome:'Trofozoíto',texto:'En el intestino delgado se liberan dos trofozoítos por quiste. Cada uno tiene forma de pera, dos núcleos y cuatro pares de flagelos.',
    pergunta:'En un cuadro de malabsorción, una forma binucleada móvil de Giardia carece de pared. ¿Qué combinación explica el desplazamiento y el anclaje, en ese orden?',opcoes:['Flagelos y disco ventral','Disco ventral y flagelos','Flagelos y pared del quiste'],correta:0,
    porque:'Los ocho flagelos participan en el movimiento. El disco ventral se especializa en la adhesión.'},
   {nome:'Disco ventral',texto:'El disco ventral permite que el trofozoíto se adhiera al epitelio del intestino delgado. En la vista lateral se ve el punto de contacto.',
    pergunta:'Hay diarrea grasa sin sangre tras consumir agua no tratada. ¿Qué secuencia explica mejor la llegada y el daño de Giardia?',opcoes:['Ingesta del trofozoíto y fijación del quiste al colon','Ingesta del quiste e invasión profunda por el trofozoíto','Ingesta del quiste y adhesión del trofozoíto al intestino delgado'],correta:2,
    porque:'El trofozoíto se fija con el disco ventral. La alteración del borde en cepillo favorece la malabsorción sin requerir invasión profunda.'}
  ],desenho:giardia
 }
];
