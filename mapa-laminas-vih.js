// Esquemas originales, sin escala. El eje espacial se conserva entre las dos
// vistas de la célula. El orden es conceptual, sin fijar el sitio exacto
// en que termina la retrotranscripción. Referencias de las zonas 1 a 5 en
// https://pmc.ncbi.nlm.nih.gov/articles/PMC8876946/ (figuras 1 y 2) y NIH.
const oro='#ffce95', menta='#72ebc9', azul='#93c3eb', lila='#baa1ef', coral='#ffa48c';
// La clase y las láminas comparten el léxico. El dibujo solo aporta posiciones.
export const clavesVIH=[
 {gen:'gag',grupo:'Estructura',productos:[['p17','Matriz'],['p24','Cápside']]},
 {gen:'pol',grupo:'Enzimas',productos:[['Transcriptasa inversa'],['Integrasa'],['Proteasa']]},
 {gen:'env',grupo:'Envoltura',productos:[['gp120','Unión a CD4'],['gp41','Fusión']]}
];
export const nombresVirion=[...clavesVIH[2].productos,...clavesVIH[0].productos].map(([nombre])=>nombre).concat('ARN');
const enumerar=i=>{
 const nombres=clavesVIH[i].productos.map(([nombre])=>nombre);
 return nombres.slice(0,-1).join(', ')+' y '+nombres.at(-1);
};

const repetir=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const linea=(d,tinta,ancho=2)=>`<path d="${d}" stroke="${tinta}" stroke-width="${ancho}" fill="none"/>`;
const grupo=(x,y,interior)=>`<g transform="translate(${x} ${y})">${interior}</g>`;
const capa=interior=>`<g stroke-linecap="round" stroke-linejoin="round" font-family="inherit">${interior}</g>`;
const rna=(x,y)=>grupo(x,y,linea('M0 0q6 -15 12 0t12 0t12 0t12 0',coral,3.6));
const dna=(x,y,n=2,color=azul)=>grupo(x,y,repetir(n,i=>grupo(36*i,0,
 linea('M0 0q9 -16 18 0t18 0 M0 0q9 16 18 0t18 0',color,3)+
 linea('M5 -5v10M10 -7v14M14 -4v8M22 -4v8M27 -7v14M31 -5v10',color,1.3))));
const cono=(x,y)=>grupo(x,y,`<g transform="rotate(-19)">
 <path d="M-6-15 Q0-21 6-15L13 11C14 20-14 20-13 11Z" fill="#3467a9" stroke="${azul}" stroke-width="2.5"/>
 ${linea('M-3 -7q7 4 0 8t1 9 M3 -7q7 4 1 8t1 9',coral,1.8)}</g>`);
const espicula=`<path d="M-3 -20L-4 -32H4L3 -20Z" fill="${oro}"/>
 <path d="M-2-37q-4 -4 -6 2q-1 6 8 5q10 1 8-5q-3-6-6-2Z" fill="${menta}"/>`;
const virion=(x,y)=>grupo(x,y,`<circle r="25" fill="#132c50" stroke="#74c7df" stroke-width="4"/>
 <circle r="20" fill="none" stroke="${lila}" stroke-dasharray="3 4" stroke-width="3"/>
 ${repetir(8,i=>`<g transform="rotate(${45*i})">${espicula}</g>`)}${cono(0,0)}`);
const complejo=(x,y,color)=>grupo(x,y,`<path d="M-19 -2Q-23 -17 -7 -13Q2 -25 12 -10Q26 -10 18 7Q10 19 0 12Q-15 19 -19 -2Z"
 stroke="${color}" stroke-width="1.7" fill="${color}" fill-opacity=".21"/>
 ${linea('M-8 2q4 -13 11 -3t8 0',color,3)}`);
const peptido=(x,y,n=8)=>grupo(x,y,repetir(n,i=>`<circle cx="${9*i}" cy="${Math.sin(i*1.4)*5}" r="5" fill="${[oro,coral,lila,menta][i%4]}" stroke="#192951"/>`));
const hebraCelular=(x,y)=>dna(x,y,1)+dna(x+36,y,2,menta)+dna(x+108,y,1);

// Un área amplia recibe el toque. El texto y la descripción accesible se
// crean únicamente para respuestas ya acreditadas y con rótulos visibles.
function zona(done,active,labels,i,y,objetivo,nombre,arte){
 const hot=active===i,ok=done[i],ver=ok&&labels,tinta=hot?oro:ok?menta:azul;
 const texto=nombre.split(' ');
 return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?' · '+nombre:''}">
   <rect x="18" y="${y-35}" width="490" height="70" rx="14" fill="${tinta}" fill-opacity="${hot?.07:0}"/>
   <g opacity="${hot||ok?1:.69}">${arte}</g>
   <path d="M${objetivo} ${y}H316" fill="none" stroke="${tinta}" stroke-width="${hot?2.7:1.8}" stroke-dasharray="${ok?'none':'3 5'}"/>
   <circle cx="334" cy="${y}" r="18" fill="${ok||hot?tinta:'#112743'}" stroke="${tinta}" stroke-width="2"/>
   ${hot?`<circle cx="334" cy="${y}" r="23" fill="none" stroke="${oro}" stroke-width="1.5"/>`:''}
   <text x="334" y="${y+6}" text-anchor="middle" fill="${ok||hot?'#0c2333':'#e5f6ff'}" font-size="18" font-weight="700">${i+1}</text>
   ${ver?texto.map((t,j)=>`<text x="365" y="${y+6+(j-(texto.length-1)/2)*20}" fill="#d5fcf3" font-size="${t.length>14?15:17}" ${t.length>14?'textLength="144" lengthAdjust="spacingAndGlyphs"':''} font-weight="600">${t}</text>`).join(''):linea(`M370 ${y+5}h106`,'#405a78')}
  </g>`;
}

function celula(saliendo,done,labels){
 const membrana=saliendo?'M15 160H91C43 75 171 75 123 160H291':'M15 83H92C61 34 151 34 120 83H291';
 const limite=saliendo?306:245;
 const borde=`M25 ${limite+32}q1-32 50-32H244q37 0 37 30V376H25Z`;
 const local=(x,y,t)=>`<text x="${x}" y="${y}" font-size="16" font-weight="550" fill="#c7d9f0">${t}</text>`;
 return `<path d="${membrana}V368Q291 389 270 389H36Q15 389 15 368Z" fill="#113453" fill-opacity=".75"/>
 ${linea(membrana,'#287596',10)}${linea(membrana,'#89dfd7',2)}
 <path d="${borde}" stroke="#926ec1" stroke-width="7" fill="#322d5c"/>
 <path d="${borde}" stroke="#d5bef7" stroke-width="2" fill="none"/>
 ${repetir(3,i=>`<rect x="${86+72*i}" y="${limite-7}" width="22" height="14" rx="6" fill="#1a3154" stroke="#bca2ea" stroke-width="1.6"/>`)}
 ${labels?(!saliendo||done[3]?local(20,saliendo?186:111,'Membrana'):'')+local(25,saliendo?246:164,'Citoplasma')+(saliendo||done[3]?local(35,saliendo?359:306,'Núcleo'):''):''}
 <path d="${saliendo?'M8 370V30m-5 7 5-7 5 7':'M8 30V370m-5-7 5 7 5-7'}" fill="none" stroke="#86a6c9" stroke-width="1.7"/>`;
}
export function entrada(done,active,labels){
 const etapa=(i,x,nombre,arte)=>zona(done,active,labels,i,44+i*78,x,nombre,arte);
 return capa(celula(false,done,labels)+
 etapa(0,261,'Unión',virion(220,42)+linea('M199 90V67l-8-6M199 67l8-7 M236 90V73l-8-6M236 73l8-7',oro,4))+
 etapa(1,154,'Fusión',cono(134,119)+linea('M105 62l17 31m-8-4 8 4 2-8',menta,2.6))+
 etapa(2,248,'Retrotranscripción',rna(69,200)+linea('M126 200h38m-7-6 7 6-7 6',menta,2.6)+dna(171,200,2,menta))+
 etapa(3,240,'Preintegración',complejo(156,280,lila)+complejo(210,280,oro)+dna(146,278,2,menta))+
 etapa(4,250,'Provirus',hebraCelular(98,356)+linea('M134 337v-6h72v6',menta)));
}
export function salida(done,active,labels){
 const etapa=(i,x,nombre,arte)=>zona(done,active,labels,i,356-i*78,x,nombre,arte);
 return capa(celula(true,done,labels)+
 etapa(0,250,'Transcripción',hebraCelular(98,356)+complejo(157,344,lila)+rna(164,325))+
 etapa(1,235,'Traducción',rna(122,286)+rna(170,286)+complejo(175,276,azul)+peptido(176,255,6))+
 etapa(2,256,'Ensamblaje',rna(180,200)+rna(180,215)+linea('M169 206q39 -59 80 0',lila,6))+
 etapa(3,140,'Gemación',grupo(107,125,`<g transform="scale(.6)">${rna(-22,-4)}${rna(-22,10)}</g>`)+linea('M86 126q21 -29 42 0',lila,4))+
 etapa(4,261,'Maduración',virion(220,42)));
}
const fila=(done,active,labels)=>(i,nombre,arte)=>zona(done,active,labels,i,76+i*124,282,nombre,
 `<g transform="translate(0 ${76+i*124})"><rect x="15" y="-53" width="255" height="106" rx="23" fill="#112946" stroke="#385676"/>${arte}</g>`);
export function genes(done,active,labels){
 const etapa=fila(done,active,labels);
 const matriz=`<path d="M52 -4Q88 -65 126 -4" stroke="#5f9bc6" stroke-width="9" fill="none"/>
 ${linea('M55 2Q88 -49 123 2',lila,8)}`;
 return capa(
 etapa(0,clavesVIH[0].gen,matriz+`<g transform="translate(168 1) scale(1.85)">${cono(0,0)}</g>`)+
 etapa(1,clavesVIH[1].gen,complejo(78,0,menta)+complejo(143,0,lila)+complejo(208,0,oro))+
 etapa(2,clavesVIH[2].gen,linea('M43 16H241','#529bbc',14)+repetir(3,i=>`<g transform="translate(${86+i*55} 79) scale(2.5)">${espicula}</g>`)));
}
export function pol(done,active,labels){
 const etapa=fila(done,active,labels);
 return capa(
 etapa(0,clavesVIH[1].productos[0][0],rna(43,0)+complejo(121,0,menta)+dna(161,0))+
 etapa(1,clavesVIH[1].productos[1][0],dna(107,-26,2,menta)+complejo(143,1,lila)+hebraCelular(71,26))+
 etapa(2,clavesVIH[1].productos[2][0],peptido(47,0,7)+complejo(143,0,oro)+peptido(177,-15,5)+peptido(177,15,5)));
}

// Los productos se consumen una sola vez. No se borran términos desconocidos,
// negaciones, signos de polaridad ni caracteres que puedan cambiar un código.
const productos={
 env:[/^gp\s*120/,/^gp\s*41/],
 gag:[/^p\s*17/,/^p\s*24/],
 pol:[/^(?:transcriptasa (?:inversa|reversa)|retrotranscriptasa|adn polimerasa dependiente de arn|rt|ti|tr)/,
      /^(?:integrasa(?: viral| del vih)?|in)/,/^(?:proteasa(?: viral| del vih)?|pr)/]
};
const separador=/^(?:\s*[,;+/]\s*(?:[ye]\s+)?|\s+[ye]\s+|\s+)/;
function listaExacta(gen,valor){
 let resto=String(valor??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/\s+/g,' ').trim().replace(/\.$/,'').trimEnd();
 if(!resto||resto.length>180)return false;
 const faltan=productos[gen].slice();
 while(faltan.length){
  const i=faltan.findIndex(re=>re.test(resto));
  if(i<0)return false;
  resto=resto.replace(faltan.splice(i,1)[0],'');
  if(!faltan.length)return !resto;
  if(!separador.test(resto))return false;
  resto=resto.replace(separador,'');
 }
 return false;
}
export const repasoGenes=[
 {zona:0,pregunta:'¿Qué dos glucoproteínas provienen de Env? Escribí ambos códigos.',respuesta:enumerar(2),
  pista:'Una se une al receptor y la otra interviene en la fusión.',validar:v=>listaExacta('env',v)},
 {zona:2,pregunta:'¿Qué productos de Gag forman la matriz y la cápside? Escribí ambos códigos.',respuesta:enumerar(0),
  pista:'Buscá las dos capas proteicas que rodean el genoma.',validar:v=>listaExacta('gag',v)},
 {zona:3,pregunta:'¿Qué tres enzimas aporta Pol? Separalas con comas, en cualquier orden.',respuesta:enumerar(1),
  pista:'Pensá en la copia del genoma, su inserción y la maduración.',validar:v=>listaExacta('pol',v)}
];
export const repasoEntrada=[
 {zona:0,pregunta:'Tras el contacto con CD4, ¿qué correceptor puede participar? Nombrá uno.',
  respuesta:'CCR5|CXCR4|CCR 5|CXCR 4|CCR5 o CXCR4|CXCR4 o CCR5',pista:'Estos receptores celulares reconocen quimiocinas.'},
 {zona:2,pregunta:'¿Qué enzima copia el ARN del VIH en ADN?',
  respuesta:'Transcriptasa inversa|transcriptasa reversa|retrotranscriptasa|RT|TI|TR|ADN polimerasa dependiente de ARN',
  pista:'Nombrá la enzima que invierte el flujo habitual de información.'},
 {zona:3,pregunta:'En el complejo de preintegración, ¿en qué estado está el ADN viral respecto del cromosoma?',
  respuesta:'Sin integrar|sin integrarse|no integrado|aún no integrado|todavía no integrado|no está integrado|ADN viral no integrado|ADN no integrado|ADN sin integrar|ADN viral sin integrar|aún sin integrar|no se integró|no se ha integrado|todavía no está integrado|aún no está integrado|sin insertar|no insertado|sin incorporarse|no incorporado|extracromosómico',
  pista:'Distinguí el complejo unido a proteínas del producto que queda en el cromosoma.'},
 {zona:4,pregunta:'¿Cómo se llama el proceso por el que se forma el provirus?',
  respuesta:'Integración|integración viral|integración del ADN|integración del ADN viral|integración cromosómica|inserción|inserción del ADN viral|inserción cromosómica',
  pista:'Nombrá el proceso que cataliza la enzima que ya identificaste.'}
];

// Dos ramas del mismo género. Los pictogramas representan el alcance
// geográfico de las preguntas, sin asignar prevalencias ni límites precisos.
export function comparacion(done,active,labels){
 const nombres=['Lentivirus','VIH-1','VIH-2'];
 const globo=`<circle r="54" fill="#164265" stroke="${azul}" stroke-width="2"/>
 <ellipse rx="26" ry="54" fill="none" stroke="${azul}" stroke-width="1.6"/>
 ${linea('M-53 0H53 M0 -54V54 M-47 -26Q0 -14 47 -26 M-47 26Q0 14 47 26',azul,1.6)}
 ${[[-33,-14],[27,-32],[38,17],[-6,37],[5,-13],[-29,16]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" stroke="#0c2740" fill="${menta}"/>`).join('')}`;
 const region=`<circle r="61" fill="#164265" stroke="#5585ad" stroke-width="1" stroke-dasharray="3 6"/>
 <path d="M-33 -44L-12 -49L-6 -44L7 -42L9 -39L22 -39L30 -20L39 -10L51 -13L47 -4L31 9L30 20L22 26L21 35L9 52L-2 53L-12 24L-8 10L-18 -3L-35 -1L-46 -7L-52 -22L-40 -35Z M44 22L39 31L38 42L44 36L49 21Z" fill="#4783a0" stroke="#bcdbfa" stroke-width="2"/>
 <path d="M-46 -30L-28 -31L-20 -23L-8 -23L-7 -11L-18 -4L-35 -2L-45 -8L-50 -22Z" fill="${oro}" fill-opacity=".95"/>`;
 function rama(i,x,y,arte){
  const titulo=nombres[i],hot=active===i,ok=done[i],ver=ok&&labels,ink=hot?oro:ok?menta:azul;
  const dy=i===0?54:79;
  return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?' · '+titulo:''}" transform="translate(${x} ${y})">
   <rect x="-101" y="${i===0?-48:-66}" width="202" height="${dy+(i===0?74:94)}" rx="18" fill="${ink}" fill-opacity="${hot?.08:0}"/>
   <g opacity="${ok||hot?1:.72}">${arte}</g>
   <g transform="translate(${ver?-51:0} ${dy})">
    ${hot?`<circle r="23" fill="none" stroke="${oro}" stroke-width="1.8"/>`:''}
    <circle r="17" fill="${hot||ok?ink:'#132743'}" stroke="${ink}" stroke-width="1.6"/>
    <text y="6" text-anchor="middle" fill="${hot||ok?'#0c2238':'#e4f3ff'}" font-size="18" font-weight="700">${i+1}</text>
    ${ver?`<text x="28" y="6" fill="#d6faf2" font-size="18" font-weight="600">${titulo}</text>`:''}
   </g>
  </g>`;
 }
 const conector=(i,x)=>linea(`M260 135V144Q260 154 ${260+x*.12} 154H${260+x*.9}Q${260+x} 154 ${260+x} 166V179`,done[i]?menta:'#7e9ec1',2.5);
 return capa(conector(1,-121)+conector(2,121)+rama(0,260,55,virion(0,-4))+rama(1,139,245,globo)+rama(2,381,245,region));
}
