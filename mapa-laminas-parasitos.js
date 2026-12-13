import {icono} from './mapa-laminas-iconos.js';

// Los números de GP son páginas del PDF. En Study.Orimed se usa el pie impreso.
// Cada ilustración usa los mismos índices y rótulos que su formulario de recuerdo.
function rotulos(id,done,active,labels){
 const {partes}=laminas.find(l=>l.id===id);
 return (i,x,y,w,figura='',linea='')=>{
  const color=active===i?'#ffe2a2':done[i]?'#69e9c4':'#8db5d6';
  const ver=done[i]&&labels,nombre=partes[i][0].split('|')[0];
  // El número permanece en la esquina al ganar el rótulo. La línea
  // central queda libre incluso en los nombres de especie más largos.
  const ancho=w-13,tam=nombre.length>22?16:nombre.length*10.9>ancho?17:19;
  const ajustar=nombre.length*tam*.57>ancho;
  const fondo=active===i?'#463428':done[i]?'#0e3939':'#142a43';
  return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?' · '+nombre:''}">
   ${figura}
   ${linea?`<path d="${linea}" fill="none" stroke="#091423" stroke-width="5"/><path d="${linea}" fill="none" stroke="${color}" stroke-width="2"/>`:''}
   <rect x="${x}" y="${y-24}" width="${w}" height="48" rx="15" fill="${fondo}" stroke="${color}" stroke-width="${active===i?3:1.5}" stroke-dasharray="${done[i]||active===i?'none':'5 4'}"/>
   ${ver?`<circle cx="${x+16}" cy="${y-19}" r="12" fill="${color}" stroke="#0e2036" stroke-width="2"/>
    <text x="${x+16}" y="${y-14}" text-anchor="middle" fill="#102437" font-size="15" font-weight="700">${i+1}</text>`:''}
   <text x="${x+w/2}" y="${y+(ver?9:7)}" fill="${color}" text-anchor="middle" font-size="${ver?tam:21}" ${ver&&ajustar?`textLength="${ancho}" lengthAdjust="spacingAndGlyphs"`:''} font-weight="600">${ver?nombre:i+1}</text>
  </g>`;
 };
}

// El anillo externo representa la reacción del hospedador. Solo los dos
// siguientes pertenecen a la pared de la hidátide.
function hidatide(done,active,labels){
 const zona=rotulos('hidatide-corte',done,active,labels);
 const capa=(r,relleno,borde)=>`<circle cx="169" cy="200" r="${r}" fill="${relleno}" stroke="${borde}" stroke-width="2"/>`;
 const proto=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})">
  <ellipse rx="14" ry="18" fill="#f9b3a9" stroke="#ffe1bf" stroke-width="2"/>
  <path d="M-5 -17Q-8 8 0 10Q8 8 5 -17M-7 6L0 1L7 6" fill="#723f66" stroke="#954967" stroke-width="2"/>
  <circle cx="-8" cy="-4" r="3" fill="#793b59"/><circle cx="8" cy="-4" r="3" fill="#793b59"/>
 </g>`;
 return zona(0,337,48,173,capa(154,'#85575e','#ecac99')+capa(147,'none','#d48f8a'),'M217 59L273 30H313L337 48')
 +zona(1,337,124,173,capa(136,'#bf9554','#ffdaa0')+capa(130,'none','#ebbe73')+capa(124,'none','#edc78b'),'M272 125L316 124H337')
 +zona(2,337,200,173,capa(114,'#57bdaa','#a8f2dd')+capa(104,'#123753','#98dfcf'),'M277 200H337')
 +zona(3,337,276,173,`<path d="M77 151Q119 177 134 150C194 123 239 195 193 241C146 281 81 228 104 187Q104 177 74 166Z" fill="#255978" stroke="#8ef3d8" stroke-width="4"/>
 <path d="M95 273Q129 237 138 299" fill="#255978" stroke="#8ef3d8" stroke-width="4"/>`,'M208 214L262 276H337')
 +zona(4,337,352,173,proto(144,177,28)+proto(180,192,129)+proto(142,219,203),'M142 237L142 252L242 352H337');
}

function cruzi(done,active,labels){
 const zona=rotulos('cruzi-formas',done,active,labels);
 const nucleo=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="14" ry="11" fill="#71518e" stroke="#eac0ff" stroke-width="3"/>`;
 const cinetoplasto=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="9" fill="#ffd999" stroke="#663b45" stroke-width="2" transform="rotate(30 ${x} ${y})"/>`;
 const campo=y=>`<rect x="10" y="${y}" width="500" height="118" rx="22" fill="#10233a" stroke="#234562" stroke-width="1.5"/>`;
 return zona(0,325,70,173,campo(11)+`<circle cx="148" cy="70" r="42" fill="#367986" stroke="#92e7d6" stroke-width="3"/>
 <path d="M167 75Q183 62 186 78" fill="none" stroke="#85e4e2" stroke-width="4"/>`+nucleo(136,62)+cinetoplasto(164,84))
 +zona(1,325,200,173,campo(141)+`<path d="M47 165C76 305 195 143 256 230C226 114 101 245 47 165Z" fill="#397d95" stroke="#93e0da" stroke-width="3"/>
 <path d="M68 197C97 164 107 216 134 190S176 196 204 186Q231 175 255 213Q266 237 304 188" fill="none" stroke="#8ce7f5" stroke-width="4"/>`+nucleo(148,202)+cinetoplasto(72,201))
 +zona(2,325,330,173,campo(271)+`<path d="M32 355Q93 340 122 318Q164 296 228 337Q198 331 151 351Q106 368 32 355Z" fill="#397d95" stroke="#93e0da" stroke-width="3"/>
 <path d="M173 323Q193 352 206 328Q213 313 227 332T265 322Q282 305 304 322" fill="none" stroke="#8ce7f5" stroke-width="4"/>`+nucleo(134,337)+cinetoplasto(173,324));
}

function giardia(done,active,labels){
 const zona=rotulos('giardia-formas',done,active,labels);
 const nucleo=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#4d4479" stroke="#c8d6fd" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${r*.41}" fill="#f2beda"/>`;
 const fibras=`<path fill="none" stroke="#91d9db" stroke-linecap="round" stroke-width="3.5"
 d="M140 144C122 164 64 106 42 159Q35 179 20 160M139 162C108 194 84 163 55 210Q41 238 25 222M136 172Q105 213 99 251T61 290M145 173Q143 300 128 313T103 305"/>`;
 return zona(0,9,34,178,`<path d="M150 282C121 231 66 194 78 121C90 49 210 49 222 121C234 194 179 231 150 282Z" fill="#2a707c" stroke="#8ee1c8" stroke-width="3"/>
 <path d="M132 192Q143 184 174 183M133 202Q155 198 165 194" fill="none" stroke="#ffc9a1" stroke-width="4" stroke-linecap="round"/>`+nucleo(123,130,15)+nucleo(177,130,15),'M108 95L81 58')
 +zona(1,213,34,161,'<ellipse cx="150" cy="132" rx="63" ry="50" stroke="#ffe2ae" stroke-width="4" fill="#ffce7f" fill-opacity=".11"/>','M203 105L251 58')
 +zona(2,69,359,162,fibras+`<g transform="translate(300 0) scale(-1 1)">${fibras}</g>`,'M109 309L119 335')
 +zona(3,332,359,155,`<ellipse cx="407" cy="189" rx="75" ry="108" fill="#417198" stroke="#afdbff" stroke-width="3"/>
 <ellipse cx="407" cy="189" rx="66" ry="99" fill="#19496b" stroke="#81bbda" stroke-width="2"/>
 <path d="M408 106Q455 166 394 212Q365 237 410 272M390 105Q435 137 381 203Q346 244 399 278M375 218L421 244M392 211L431 230" fill="none" stroke="#8ecddd" stroke-width="4"/>`+nucleo(390,127,13)+nucleo(429,135,13)+nucleo(377,167,13)+nucleo(415,172,13),'M407 297V335');
}

// Vistas esquemáticas sin escala. El color marca la selección y el trazo
// discontinuo distingue una estructura aún pendiente sin depender del color.
const serie=(n,pieza)=>Array.from({length:n},(_,i)=>pieza(i)).join('');
const trazo=(d,color,g=2,relleno='none')=>`<path d="${d}" fill="${relleno}" stroke="${color}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ovalo=(x,y,a,b,f,c='none',g=2)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${c}" stroke-width="${g}"/>`;
const escala=(x,y,k,contenido)=>`<g transform="translate(${x} ${y}) scale(${k})">${contenido}</g>`;
const velar=(listo,figura)=>`<g opacity="${listo?1:.62}">${figura}</g>`;

// Taenia. El mismo extremo anterior en vista frontal con el ápice de
// T. solium destacado. La cinta continúa fuera del fragmento representado.
function taenia(done,active,labels){
 const zona=rotulos('taenia-anatomia',done,active,labels);
 const cinta=trazo('M-26 41C-13 82 -46 132 -41 174L-21 181L-5 175L16 181L41 175C46 132 13 82 26 41','#ecb6cc',2,'#995b89')
  +serie(9,i=>{
   const y=85+i*6+i*i*.55,w=23+(y-85)*.21;
   return trazo(`M-${w} ${y}q${w} 6 ${2*w} 0`,'#ffd3d8',2);
  });
 const cabeza=trazo('M-25 50C-79 25 -69 -52 -21 -57Q0 -60 21 -57C69 -52 79 25 25 50Q0 59 -25 50Z','#ffd1d3',2.5,'#c27d9a')
  +[[-28,-16],[28,-16],[-23,20],[23,20]].map(([x,y])=>
   ovalo(x,y,19,17,'#855380','#ffcaac')+ovalo(x,y,12,10,'#482d5d','#f3a796')
   +trazo(`M${x-8} ${y+8}q8 5 16 -1`,'#c984ae',2)).join('');
 const armado=ovalo(0,-55,27,16,'#865070','#ffc0ab')+serie(2,j=>serie(9,i=>{
  const x=i*5.6-22.4,y=-61+j*10+(i-4)**2*.3;
  return trazo(`M${x} ${y}q${i<4?-6:6} -9 0 ${j?-9:-12}`,'#ffe298',2.2);
 }));
 return zona(3,174,358,172,velar(done[3],escala(120,167,1,cinta)+escala(400,167,1,cinta)),
             'M153 298H187L217 334M367 298H333L303 334')
  +zona(0,175,38,170,velar(done[0],escala(120,167,1,cabeza)+escala(400,167,1,cabeza)),
             'M176 148L221 103V62M344 148L299 103V62')
  +zona(1,10,38,150,velar(done[1],escala(120,167,1,armado)),'M118 98L85 62')
  +zona(2,360,38,150,done[2]?ovalo(400,109,4,4,'#81ecd0'):'','M400 109L435 62');
}

// En el ooquiste esporulado hay dos esporoquistes con cuatro esporozoítos
// cada uno. El número de bradizoítos del dibujo es ilustrativo.
function toxoplasma(done,active,labels){
 const zona=rotulos('toxo-estadios',done,active,labels);
 const mediaLuna=(tono,borde)=>trazo('M-15 4C-8 -13 13 -9 15 2C16 6 11 8 9 6Q1 0 -15 4Z',borde,.8,tono)
   +ovalo(4,-1,2.9,2.7,'#533669','#ffeee0',.45);
 const tejido=ovalo(0,0,75,69,'#30516e','#e1c0ef',3)+ovalo(0,0,69,63,'#202e50','#a395ca',1.6)
   +serie(7,j=>{
     const n=[2,3,4,4,4,3,2][j];
     return serie(n,i=>`<g transform="translate(${(i-(n-1)/2)*31} ${(j-3)*16}) rotate(${(i*51+j*23)%30-15})">${mediaLuna('#b780cd','#efc5fd')}</g>`);
   });
 const esporoquiste=ovalo(0,0,43,23,'#2c6976','#a0f0dd',2)
  +[-1,1].map(j=>[-1,1].map(i=>escala(17*i,7*j,1,mediaLuna('#dd9968','#ffe5a7'))).join('')).join('');
 const ooquiste=ovalo(0,0,84,75,'#27516a','#90e3ea',3)+ovalo(0,0,77,68,'#102a45','#60b8cb')
   +`<g transform="rotate(-23)">${escala(0,-27,1,esporoquiste)+escala(0,27,1,esporoquiste)}</g>`;
 return zona(0,30,189,170,velar(done[0],`<g transform="translate(116 82) rotate(-25) scale(5)">${mediaLuna('#379aa6','#b4f4de')}</g>`),'M114 97V165')
  +zona(1,320,189,170,velar(done[1],escala(405,82,1,tejido)),'M405 151V165')
  +zona(2,348,311,156,velar(done[2],escala(216,311,1,ooquiste)),'M300 311H348');
}

// Vista anterior. La sangre portal lleva al hígado, luego el corazón
// derecho bombea hacia los pulmones. El retorno digestivo se dibuja aparte.
function ascaris(done,active,labels){
 const zona=rotulos('ascaris-migracion',done,active,labels);
 const torso=trazo('M228 16V40C228 62 151 58 142 96C130 148 173 223 153 356Q259 391 364 356C344 223 387 148 375 96C366 58 289 62 289 40V16','#405f81',2,'#142c44');
 const tubo=trazo('M272 26C302 51 289 167 306 192C352 172 345 256 302 249Q250 241 241 267','#e0a5aa',13)
   +trazo('M272 26C302 51 289 167 306 192C352 172 345 256 302 249Q250 241 241 267','#995774',8);
 const asas='M247 268H309C334 268 333 287 313 287H214C197 287 196 305 214 305H309C330 305 330 324 309 324H232Q213 324 213 337';
 const higado=trazo('M172 257C147 200 175 187 211 190Q263 197 285 194Q274 222 231 229C208 234 189 265 172 257Z','#ffc1a7',2,'#af545e')
   +trazo('M248 197Q231 218 243 225M174 212Q180 195 205 197','#f9a28f');
 const corazon=trazo('M246 137V113M266 135C258 108 286 110 290 125','#f7a0a1',7)
   +trazo('M250 133C221 132 230 175 284 187Q311 130 269 133Z','#ffb6a9',2.5,'#ad4566')
   +trazo('M250 133Q240 161 275 180L264 136Z','#98d1ef',2,'#337393');
 const pulmon=trazo('M234 76C193 60 166 131 168 169C210 173 232 160 234 126ZM279 76C320 60 347 131 345 169C303 173 281 160 279 126Z','#fba4b3',2,'#853f5a')
   +trazo('M256 26V85L204 122M256 85L308 122M220 111L207 145M219 110L192 110M293 111L308 145M293 111L319 109','#83ddd8',5);
 const flecha=(i,d,p,c='#86deed')=>trazo(d,'#091b32',6)+trazo(d,done[i]?c:'#819bb6',3)
   +trazo(p,done[i]?c:'#819bb6',3);
 const huevo=ovalo(176,34,28,22,'#9a6849','#ffdaa6',3)+ovalo(176,34,21,16,'#463349','#ffbd8e')
   +trazo('M162 34C161 16 198 31 189 40S173 32 167 41','#f4d39d',3);
 return torso+tubo
  +zona(4,318,365,194,velar(done[4],trazo(asas,'#ffc1a4',15)+trazo(asas,'#b85f75',10))
    +flecha(4,'M265 41Q284 35 291 112L303 190Q311 214 302 243L271 247','M280 240L271 247L282 251','#ffdb8f'),'M293 326L320 350')
  +zona(0,5,34,172,velar(done[0],escala(33,0,1,huevo))+flecha(0,'M239 27Q249 14 265 24','M258 15L265 24L254 27','#ffdb8f'),'M177 34H181')
  +zona(1,10,224,136,velar(done[1],higado)+flecha(1,'M214 286Q184 252 215 223','M205 224L215 223L214 233'),'M146 224H166')
  +zona(3,375,94,133,velar(done[3],pulmon)+flecha(3,'M202 121Q238 104 256 83V48','M250 57L256 48L262 57','#ffdb8f'),'M320 94H375')
  +zona(2,6,152,158,velar(done[2],corazon)
   +flecha(2,'M228 210Q248 196 247 157','M241 166L247 157L253 166')
   +flecha(3,'M251 147Q238 129 210 132','M218 126L210 132L218 138'),'M236 151L164 152');
}

function enterobius(done,active,labels){
 const zona=rotulos('enterobius-graham',done,active,labels);
 const colon='M54 146V53Q54 30 77 30H179Q200 30 200 52V126Q200 151 169 151Q134 151 134 166';
 const forma=trazo('M-27 -34Q-27 -54 -4 -49C40 -41 40 41 -4 49Q-27 54 -27 34Z','#ffe5a5',3,'#795b55')
  +trazo('M-14 28C-4 14 -17 1 -13 -28C-9 -50 23 -21 11 4Q-2 26 7 30','#ffc79b',5);
 const piel=trazo('M290 349V308Q309 289 327 308T365 308T403 308T441 308T479 308L495 308V349Z','#faaf96',2,'#9d495c')
  +trazo('M290 324Q309 305 327 324T365 324T403 324T441 324T479 324L495 324','#ffd9aa',3)
  +serie(4,i=>escala(315+i*47,281+(i%2)*8,.34,forma));
 const cinta=trazo('M90 294L190 251L231 273L130 319Z','#b0e6fa',2,'#4681a8')
  +trazo('M134 316L91 294Q90 265 69 250L111 272Q131 284 134 316Z','#b0e6fa',2,'#24506b')
  +serie(3,i=>escala(150+19*i,289-8*i,.17,forma));
 return zona(0,16,196,178,velar(done[0],trazo(colon,'#ffcbb0',29)+trazo(colon,'#b25a6c',23)
    +trazo('M54 156Q43 172 32 164M68 126Q88 126 97 107','#fec498',8)
    +trazo('M50 152C32 132 76 136 56 117','#fff6c9',3)),'M67 150L88 172')
  +zona(1,285,369,224,velar(done[1],piel),'M397 311V345')
  +zona(2,318,195,172,velar(done[2],escala(403,88,1.37,forma)),'M403 156V171')
  +zona(3,21,369,173,velar(done[3],cinta),'M130 319L108 345');
}

// Las flechas representan una sola relación cada una. En particular, la
// rama humana de Echinococcus termina sin volver al hospedador definitivo.
const marca=(x,y,k,tipo)=>escala(x-24*k,y-24*k,k,icono(tipo));
const enlace=(d,ok)=>trazo(d,ok?'#8ae9d3':'#7899bf',3);
const hexacanto=ovalo(0,0,26,26,'#75508d','#ffc3a2')+
 serie(3,i=>`<g transform="rotate(${120*i})">${trazo('M-4 -7V-17Q-4 -22 -10 -17M4 -7V-17Q4 -22 10 -17','#ffdb96',2.7)}</g>`);
const huevoDeCestodo=ovalo(0,0,44,44,'#67415a','#ffdaba',2.5)
 +serie(32,i=>`<g transform="rotate(${11.25*i})">${trazo('M0 -41V-32','#ecaa89',3)}</g>`)+hexacanto;

function estadios(done,active,labels){
 const zona=rotulos('equinococo-estadios',done,active,labels);
 const can=trazo('M-31 -17Q-26 -37 0 -36T31 -17L28 12Q18 37 0 36T-28 12Z','#ffdcb5',2,'#bc7759')
   +trazo('M-21 -32Q-52 -44 -46 6Q-38 26 -26 -2ZM21 -32Q52 -44 46 6Q38 26 26 -2Z','#fbc494',2,'#87495c')
   +ovalo(0,17,18,16,'#ffcc9e')+ovalo(0,10,9,6,'#192436')
   +[-1,1].map(d=>ovalo(14*d,-7,4,5,'#192436')).join('');
 const oveja=trazo('M-15 -18Q-41 -31 -41 -14Q-28 3 -19 -4L-15 15Q0 39 15 15L19 -4Q28 3 41 -14Q41 -31 15 -18Z','#b0c7df',2,'#41597b')
   +trazo('M-23 -16Q-32 -35 -13 -32Q0 -46 13 -32Q32 -35 23 -16Q15 -8 8 -14Q0 -9 -8 -14Q-15 -8 -23 -16Z','#c3dbfe',2,'#f2f7ff')
   +[-1,1].map(d=>ovalo(10*d,-3,3,3,'#e5fcf5')).join('')+trazo('M-4 12L0 15L4 12','#c3dbfe',2);
 const cesto=trazo('M-16 2Q-8 -4 -6 -18H6Q8 -4 16 2Q31 38 0 38Q-31 38 -16 2Z','#f3abce',2,'#985d85')
    +trazo('M-10 -6H10M-18 6H18','#ffe2d0')+ovalo(0,-28,14,13,'#db8bab','#ffe2d0')
    +[-1,1].map(d=>ovalo(d*6,-32,3.6,3.6,'#634365')+ovalo(d*5,-23,3,3,'#634365')).join('');
 const quiste=ovalo(0,0,30,30,'#286681','#98efdc',5)+ovalo(-4,3,17,16,'#183a50','#a4e7f6')
   +ovalo(-10,7,5,5,'#e7adc0')+ovalo(0,-2,5,5,'#e7adc0');
 return zona(0,22,38,173,velar(done[0],escala(79,121,1,can)+escala(164,121,1,cesto)),'M137 62L153 88')
   +zona(1,315,38,173,velar(done[1],escala(401,122,1,huevoDeCestodo))+
    enlace('M210 121H334M324 113L334 121L324 129',done[1]),'M401 62V78')
   +zona(2,20,358,216,velar(done[2],escala(76,283,1.2,oveja)+escala(167,280,1,quiste)
     +marca(365,278,2,'persona')+escala(441,283,.82,quiste))+
    enlace('M368 165L204 250M216 251L204 250L210 239M401 180V222M393 212L401 222L409 212M76 223V176M68 186L76 176L84 186',done[2]),
    'M167 310V334M236 358H441V308');
}

function vias(done,active,labels){
 const zona=rotulos('taenia-vias',done,active,labels);
 const cisticerco=ovalo(0,0,51,32,'#336c80','#a3efdc',3)
   +trazo('M-2 -32Q-8 -18 -2 -8Q7 -2 3 13L18 15Q28 -9 12 -19L12 -31','#f2b0c9',3,'#b5789c')
   +ovalo(11,11,16,12,'#f5a6ba','#ffe2c0')+ovalo(4,12,4,4,'#63385c')+ovalo(16,12,4,4,'#63385c');
 const tejido=serie(4,i=>trazo(`M-49 ${i*19-30}l104 -9`,'#bd6a84',13))
   +escala(0,0,.6,cisticerco);
 return trazo('M251 22V378','#2e4968',2)
   +zona(0,24,354,196,velar(done[0],escala(120,74,1.35,cisticerco)+marca(120,252,3.1,'intestino'))
     +enlace('M120 132V173M112 164L120 173L128 164',done[0]),'M120 315V330')
   +zona(1,271,36,191,velar(done[1],escala(315,118,.85,huevoDeCestodo)),'M315 60V81')
   +zona(2,354,215,156,velar(done[2],escala(435,118,1.3,hexacanto))
     +enlace('M364 118H390M382 111L390 118L382 125',done[2]),'M435 152V191')
   +zona(3,272,355,193,velar(done[3],marca(306,280,1.6,'persona')+escala(421,286,.95,tejido))
     +enlace('M400 151Q302 162 306 232M298 223L306 232L314 223',done[3]),'M307 309V331');
}

function evidencia(done,active,labels){
 const zona=rotulos('cruzi-evidencia',done,active,labels);
 const sangre=ovalo(0,0,83,65,'#432a49','#9e6991',3)
   +[[-45,-23],[38,-32],[9,35],[-41,34],[53,14]].map(([x,y])=>ovalo(x,y,17,11,'#b65366','#f88f9a')+ovalo(x,y,8,5,'#923952')).join('')
   +trazo('M-61 5Q-21 33 0 3Q18 -19 57 -5Q17 -34 -8 -9Q-34 14 -61 5Z','#8aebd2',1.8,'#30888c')
   +trazo('M-48 12Q-38 1 -27 10T-9 7T11 -2T30 -9Q47 -5 55 -6T74 -18','#9ddcf2')
   +ovalo(-49,9,4,5,'#ffe0a5')+ovalo(-7,0,7,6,'#f3bfec');
 return enlace('M260 287V105H220M260 105H303M260 286H156M260 286H330',false)
   +ovalo(260,200,10,10,'#13233e','#96d7f9',3)
   +zona(0,23,212,184,velar(done[0],escala(115,103,1,sangre)),'M115 168V188')
   +zona(1,310,212,184,velar(done[1],marca(363,103,2.1,'anticuerpo')+marca(447,103,1.7,'prueba')),'M365 150L388 188')
   +zona(2,184,359,152,velar(done[2],marca(102,305,2.4,'placenta')+marca(391,305,2.3,'persona')
      +marca(260,285,1.7,'anticuerpo')),'M260 312V335');
}

// Recortes comparativos, sin escala común entre los estadios. El extremo de
// fijación del tricocéfalo es la porción más fina del adulto, no la gruesa.
function trichuris(done,active,labels){
 const zona=rotulos('trichuris-rasgos',done,active,labels);
 const huevo=trazo('M149 63Q203 11 303 39Q319 47 331 63V89Q278 143 178 116L149 89Z','#ffd192',4,'#955737')
   +ovalo(240,76,78,37,'#673b3b','#db9261',3)
   +serie(10,i=>ovalo(185+i*12,70+7*Math.sin(i*2),5,8,'#aa674f'))
   +[143,337].map(x=>ovalo(x,76,13,13,'#fff0c6','#f5be7b')).join('');
 const colon=trazo('M369 257V178Q369 164 384 164H463Q482 164 482 181V241Q482 254 461 254Q417 254 417 274','#f1a799',26)
   +trazo('M369 270Q374 291 391 285M369 231H401','#f1a799',8)
   +ovalo(369,249,16,20,'#9d4260','#ffc191',3);
 const gusano=trazo('M41 284C110 366 53 194 145 240','#db8d92',23)
   +trazo('M41 284C110 366 53 194 145 240','#ffccb4',10)
   +trazo('M144 240C218 283 222 150 288 220T371 248','#ffcdb1',5);
 return zona(0,14,158,202,velar(done[0],huevo),'M143 89L113 134M337 89L299 133L216 158')
   +zona(2,331,356,163,velar(done[2],colon),'M369 263L401 332')
   +zona(1,19,356,177,velar(done[1],gusano),'M79 298L107 332');
}

const fibrasMusculares=serie(5,i=>trazo(`M-75 ${i*19-31}l150 -14`,'#a95073',16))
 +serie(16,i=>trazo(`M${i*9-68} ${-38-i*.8}v89`,'#c47086',2));
const larvaFina=trazo('M-64 16C-13 -61 5 65 65 -24','#ffe0a7',6)
 +trazo('M-65 17Q-52 1 -39 -4','#dc955c',2);
const larvaCorta=trazo('M-51 22C-32 -40 -6 -24 13 2Q34 26 50 6','#e9c9f5',8)
 +ovalo(-28,-14,6,7,'#a374ae','#d6abf5',1.5);
const boca=armada=>ovalo(0,0,70,53,'#9e566e','#f8b7a4',3)+ovalo(0,-3,56,39,'#402941','#ffcead',3)
 +[-1,1].map(s=>`<g transform="scale(${s} 1)">`+
  trazo(armada?'M5 35L12 0L24 32L42 -6L42 22Q28 34 5 35Z':'M6 35Q21 2 52 -16Q41 4 43 21Q32 32 6 35Z','#fff2c7',2,'#e2aa75')+'</g>').join('');
const huevoUncinaria=ovalo(0,0,66,41,'#285573','#b5e8f1',3)
 +serie(4,i=>ovalo(32*Math.cos(i*Math.PI/2),17*Math.sin(i*Math.PI/2),18,14,'#a36f88','#fcc7ae'));

function ancylostoma(done,active,labels){
 const zona=rotulos('ancylostoma-boca',done,active,labels);
 const descanso=ovalo(296,278,88,37,'#633755','#ffbbbc')+escala(296,278,1,larvaFina)
   +marca(435,260,1.7,'tiempo');
 return zona(0,26,36,183,velar(done[0],escala(117,142,1.27,boca(true))),'M117 60L98 148')
   +zona(1,274,36,225,velar(done[1],escala(385,129,1.35,larvaFina)
      +trazo('M315 178Q338 168 361 178T407 178T453 178','#ffa39c',9)),'M386 60V128')
   +zona(2,24,352,185,velar(done[2],escala(296,278,1.18,fibrasMusculares)+descanso),'M209 352L252 300');
}

// Un único juego de posiciones permite contrastar especies. El trayecto
// varía por ficha. Strongyloides vuelve al huésped desde la larva intestinal.
function cuatro(id,done,active,labels,artes,cierre=''){
 const zona=rotulos(id,done,active,labels);
 const posiciones=[[126,125],[394,125],[394,274],[126,274]];
 const guias={
  'necator-ciclo':['M126 60V84','M394 60L367 111','M394 339V274','M126 339L147 280'],
  'strongyloides-autoinfeccion':['M126 60L94 108','M394 60L391 123','M394 339L420 287','M126 339V283'],
  'triquina-ciclo':['M126 60L117 105','M394 60V89','M394 339V274','M126 339L165 298']
 };
 const conectores=['M220 125H301M292 117L301 125L292 133','M394 188V209M386 201L394 209L402 201',
  'M301 274H220M228 266L220 274L228 282',cierre];
 return posiciones.map(([x,y],i)=>zona(i,x-114,i<2?36:363,228,
   velar(done[i],escala(x,y,1,artes[i]))+(conectores[i]?enlace(conectores[i],done[i]):''),
   guias[id][i])).join('');
}
function necator(done,active,labels){
 return cuatro('necator-ciclo',done,active,labels,[
  huevoUncinaria,larvaCorta,larvaFina+trazo('M-72 36Q-50 26 -28 36T16 36T60 36','#f2ad97',11),boca(false)
 ],'M126 209V188M118 196L126 188L134 196');
}
function strongyloides(done,active,labels){
 const mucosa=trazo('M-70 15Q-58 -40 -46 15T-22 15T2 15T26 15T50 15T74 15','#bc637c',11);
 const hembra=trazo('M-60 -35Q-48 38 -24 0T28 3T66 -15','#ffe6c2',7);
 return cuatro('strongyloides-autoinfeccion',done,active,labels,[
   marca(31,9,1.7,'piel')+escala(-23,-10,.87,larvaFina),
   mucosa+hembra,larvaCorta,mucosa+escala(0,-14,.92,larvaFina)
 ],'M176 243C201 185 235 204 258 194Q305 189 329 161M318 164L329 161L329 172');
}
function triquina(done,active,labels){
 const espiral=trazo('M-45 4C-42 -46 56 -39 45 5C35 45 -42 30 -27 -4C-16 -27 35 -17 23 4Q13 19 -7 2','#ffdaa3',6);
 const capsula=ovalo(0,0,62,39,'#512b4e','#dcaad3',6)+espiral;
 const vasos=trazo('M-79 -27H79M-79 27H79','#e1939d',7)+ovalo(-58,6,16,9,'#bd455c')+ovalo(61,-8,16,9,'#bd455c');
 return cuatro('triquina-ciclo',done,active,labels,[
   fibrasMusculares+capsula,
   marca(0,0,2.3,'intestino')+trazo('M-28 17C-6 55 33 9 0 -4S-17 -27 17 -26','#f9f7e7',5),
   vasos+escala(0,0,.7,larvaFina),fibrasMusculares+capsula+ovalo(-50,-10,9,6,'#f7baff')
 ]);
}
function loffler(done,active,labels){
 const zona=rotulos('loffler-helmintos',done,active,labels);
 const figuras=[
   ovalo(0,0,52,34,'#996452','#ffcf9a',4)+ovalo(0,0,43,26,'#523449','#e49386',2)+escala(0,0,.56,larvaFina),
   boca(true),boca(false),larvaCorta
 ];
 return marca(260,200,2.6,'pulmon')+[[126,120],[394,120],[394,280],[126,280]].map(([x,y],i)=>
  zona(i,x-116,i<2?36:364,232,velar(done[i],escala(x,y,.9,figuras[i]))
   +enlace(`M${x<260?172:348} ${y<200?149:251}L${x<260?211:309} ${y<200?182:218}`,done[i]),
   ['M126 60V90','M394 60L381 127','M394 340L417 288','M126 340L149 292'][i])).join('');
}

export const laminas=[
 {
  id:'taenia-vias',tema:'taenia-solium-adulto',titulo:'Taenia solium · dos vías',
  fuente:'GP Cursada · pp. 261–263 · CDC DPDx, Cysticercosis',claves:['taenia solium','t solium','teniasis','cisticercosis','cisticerco','neurocisticercosis'],tipo:'arbol',dibujar:vias,
  extra:[
   {zona:0,pregunta:'¿Qué papel cumple la persona que alberga al adulto intestinal?',respuesta:'Definitivo|huésped definitivo|hospedador definitivo|hospedero definitivo|huésped definitivo humano',pista:'Clasificá al huésped según el estadio que alcanza la madurez sexual.'}
  ],
  partes:[
   ['Teniasis|teniasis intestinal|teniosis','Cisticerco|cisticercos|larva cisticerco|cisticerco porcino','¿Qué enfermedad produce la tenia adulta en el intestino?','¿Qué forma se ingiere en la carne porcina?','Pensá en una vesícula con un escólex invaginado.','intestino','Teniasis. El cisticerco ingerido con la carne porcina da origen al adulto intestinal.'],
   ['Cisticercosis|cisticercosis humana|cisticercosis tisular','Huevos|huevo|huevos de taenia solium|huevo de taenia solium|huevos de t solium|huevo de t solium|huevo embrionado|huevos embrionados','¿Qué enfermedad causan las larvas en tejidos humanos?','¿Qué forma se ingiere por vía fecal-oral?','El portador de la tenia adulta elimina esta forma.','huevo','Cisticercosis. Tras ingerir huevos, la persona puede alojar larvas en sus tejidos.'],
   ['Oncosfera|oncósfera|embrión hexacanto|hexacanto','Seis ganchos|6 ganchos|6|seis|tres pares|3 pares','¿Qué embrión atraviesa la pared intestinal tras la eclosión?','¿Cuántos ganchos lleva?','Su nombre alternativo empieza por un prefijo griego numérico.','larva','La oncosfera o embrión hexacanto tiene seis ganchos.'],
   ['Intermediario|hospedador intermediario|huésped intermediario|intermediario accidental|hospedador intermediario accidental|huésped intermediario accidental','Cerdo|porcino|cerdos|chancho','¿Qué rol cumple el humano que aloja la larva en sus tejidos?','¿Qué animal de cría cumple habitualmente ese mismo rol?','Compará el estadio que vive en los tejidos con el que madura en el intestino.','animal','El cerdo es intermediario habitual. En la cisticercosis, el humano es intermediario accidental.']
  ]
 },
 {
  id:'taenia-anatomia',tema:'taenia-solium-adulto',titulo:'Taenia · identificar al adulto',
  fuente:'GP Cursada · pp. 261–262 · CDC DPDx, Taeniasis',claves:['escólex de taenia','taenia saginata','escólex armado','proglótide de taenia','escólex inerme'],tipo:'red',dibujar:taenia,
  partes:[
   ['Escólex|scolex|escólices','Cuatro ventosas|4 ventosas|cuatro|4','¿Cómo se llama el extremo de fijación de ambas tenias?','¿Cuántas ventosas tiene en las dos especies?','Buscá la estructura que precede al cuello.','gusano','El escólex de ambas especies tiene cuatro ventosas.'],
   ['Taenia solium|t solium|solium','Doble corona|dos coronas|2 coronas|dos hileras|2 hileras|doble hilera|dos|2|doble corona de ganchos|dos hileras de ganchos|dos coronas de ganchos','¿Qué especie corresponde al ejemplar de la izquierda?','¿En cuántas hileras se organizan los ganchos?','El cerdo interviene en su ciclo.','animal','Taenia solium tiene un rostelo con una doble corona de ganchos.'],
   ['Taenia saginata|t saginata|saginata','Ganchos|gancho|corona de ganchos|doble corona de ganchos|ganchos del rostelo|sin ganchos|no tiene ganchos|carece de ganchos|rostelo y ganchos|ganchos y rostelo|rostelo|sin rostelo ni ganchos','¿Qué especie corresponde al ejemplar de la derecha?','¿Qué elementos de fijación faltan en su ápice?','Conserva sus ventosas aunque no esté armado.','gusano','Taenia saginata carece de rostelo y de ganchos. Se fija con las ventosas.'],
   ['Estróbila|estróbilo|estrobilo de taenia','Proglótides|proglótide|proglotis|proglótidos|proglotes|anillos','¿Qué parte segmentada sigue al cuello?','¿Cómo se llaman sus unidades repetidas?','Los segmentos se alargan al alejarse del cuello.','gusano','La estróbila es una cadena de proglótides. Se muestra solo un fragmento.']
  ]
 },
 {
  id:'equinococo-estadios',tema:'echinococcus-granulosus-adulto',titulo:'Echinococcus · tres estadios',
  fuente:'GP Cursada · pp. 252–255 · 2.º parcial 2025 · p. 1 · OMS, Equinococosis',claves:['estadios de echinococcus','ciclo de echinococcus','ciclo de hidatidosis','equinococosis','hidatidosis','echinococcus granulosus'],tipo:'ciclo',dibujar:estadios,
  extra:[
   {zona:2,pregunta:'¿Qué papel cumple el humano en este ciclo? Indicá el tipo de huésped y si es habitual o accidental.',respuesta:'Intermediario accidental|hospedador intermediario accidental|huésped intermediario accidental|hospedero intermediario accidental|intermediario accidental humano|intermediario ocasional',pista:'Aloja el estadio larvario y queda fuera de la vía habitual de retorno al perro.'}
  ],
  partes:[
   ['Adulto|gusano adulto|parásito adulto|cestodo adulto','Cánido|cánidos|perro|perros|canino|caninos','¿Qué estadio vive en el intestino del huésped definitivo?','Nombrá su familia de hospedadores o el ejemplo doméstico.','En esta forma aparecen segmentos con huevos.','gusano','El adulto ocupa el intestino de un cánido, como el perro, que es su huésped definitivo.'],
   ['Huevo|huevos|huevo embrionado|huevo larvado','Oncosfera|embrión hexacanto|hexacanto','¿Qué estadio llega al ambiente con las heces del huésped definitivo?','¿Qué embrión contiene?','Es la forma resistente que queda en el pasto contaminado.','huevo','El huevo pasa al ambiente con las heces y contiene una oncosfera.'],
   ['Larva hidatídica|hidátide|larva hidátide|larva|quiste hidatídico|metacestodo','Hígado|hepático|higado humano','¿Qué estadio parasitario aparece en las vísceras del intermediario?','¿Qué órgano se afecta con mayor frecuencia en el humano?','Es el primer filtro de la circulación portal.','higado','La larva hidatídica se desarrolla en el intermediario. En el humano predomina la localización hepática.']
  ]
 },
 {
  id:'hidatide-corte',tema:'echinococcus-granulosus-adulto',titulo:'Quiste hidatídico · corte',
  fuente:'GP Cursada · pp. 253–254 · figs. 4–5 · CDC DPDx, Echinococcosis',claves:['quiste hidatídico','hidátide','adventicia','prolígera','protoescólex','protoescólices','protoescolices','arenilla hidatídica','membrana germinativa'],tipo:'capas',dibujar:hidatide,
  partes:[
   ['Adventicia|membrana adventicia|periquiste|periquística','Hospedador|huésped|del hospedador|del huésped|hospedero|huésped intermediario','¿Cómo se llama la envoltura más externa del quiste?','¿Quién produce esta envoltura?','Es la reacción del tejido que rodea a la larva.','escudo','La adventicia se forma por reacción del hospedador.'],
   ['Cuticular|membrana cuticular|cutícula|laminada|membrana laminada|capa laminada','Acelular|sin células|no celular|carece de células','¿Cómo se llama la capa externa de la pared larvaria?','¿Cómo se clasifica según la presencia de células?','Deja pasar ciertas moléculas y carece de núcleos.','quiste','La capa cuticular o laminada es acelular.'],
   ['Germinativa|membrana germinativa|capa germinativa|germinal|membrana germinal|capa germinal|membrana prolígera','Gemación|por gemación|brotación','¿Qué capa celular limita con el líquido interno?','¿Por qué mecanismo origina vesículas?','Pensá en brotes que nacen hacia la luz.','celula','La capa germinativa es celular y forma vesículas por gemación.'],
   ['Vesícula prolígera|vesículas prolígeras|cápsula prolígera|cápsulas prolígeras','Germinativa|membrana germinativa|capa germinativa|germinal|membrana germinal|capa germinal','¿Qué bolsa unida a la membrana interna contiene las estructuras rosadas?','¿De qué capa se origina?','Se forma a partir de la pared celular de la hidátide.','quiste','Cada vesícula prolígera nace de la germinativa y puede contener varios protoescólices.'],
   ['Protoescólex|protoescólices|protoscolex|protoscolices|protoescolices','Invaginado|invaginados|invaginación|escólex invaginado|hacia adentro','¿Qué estructura rosada origina un adulto?','¿Cómo está plegado el escólex dentro de la vesícula?','En el huésped definitivo se evagina.','larva','Dentro de la vesícula, el protoescólex está invaginado.']
  ]
 },
 {
  id:'triquina-ciclo',tema:'trichinella-spiralis',titulo:'Trichinella · del intestino al músculo',
  fuente:'GP Cursada · pp. 248–249',claves:['trichinella','triquinosis','triquinelosis','trichinella spiralis','autoheteroxeno','célula nodriza','larva muscular'],tipo:'serie',dibujar:triquina,
  partes:[
   ['Larva muscular|larva muscular enquistada|larva enquistada|larva encapsulada|larva infectante|larva l1|l1','Músculo estriado esquelético|músculo esquelético|muscular estriado|tejido muscular estriado|músculo estriado|musculatura estriada|músculo','¿Qué forma infectante contiene la carne?','¿En qué tejido se encapsula normalmente?','Pensá en el diafragma o el masetero.','larva'],
   ['Adulto|adulto intestinal|gusano adulto|adultos','Cuatro mudas|4 mudas|cuatro|4','¿Qué estadio alcanza la madurez sexual en la mucosa intestinal?','¿Cuántas mudas lo preceden?','Son dos pares de cambios de cutícula.','intestino'],
   ['Larva recién nacida|larvas recién nacidas|larva migrante|larva migratoria|larva neonatal|larva neonata','Miocito|miocitos|fibra muscular|célula muscular|fibra muscular estriada|miocito esquelético','¿Qué estadio vivo libera la hembra para la migración?','¿En qué célula se instala para encapsularse?','Es una célula contráctil.','sangre'],
   ['Célula nodriza|nodriza|célula nutricia|célula enfermera','Colágeno|colágeno tipo iv|fibras de colágeno','¿Qué nombre recibe la célula transformada por la larva?','¿Qué proteína forma la cápsula que la rodea?','Es una proteína estructural abundante del tejido conectivo.','celula']
  ]
 },
 {
  id:'toxo-estadios',tema:'toxoplasma-gondii-taquizoito',titulo:'Toxoplasma · formas y contenido',
  fuente:'GP Cursada · pp. 278–281 · 2.º parcial 2025 · p. 5 · Shapiro et al., 2019, fig. 1',claves:['toxoplasmosis','toxoplasma','toxoplasma gondii','taquizoíto','bradizoíto','ooquiste','quiste tisular','esporozoíto'],tipo:'red',dibujar:toxoplasma,
  extra:[
   {zona:2,pregunta:'¿Qué grupo de animales es el hospedador definitivo de T. gondii?',respuesta:'Felinos|felino|félidos|félido|gato|gatos|gato doméstico|gatos domésticos|felidae|familia felidae',pista:'En su epitelio intestinal ocurre la fase sexual del ciclo.'}
  ],
  partes:[
   ['Taquizoíto|taquizoítos|trofozoíto|trofozoíto activo','Rápida|rápido|proliferación rápida|multiplicación rápida|veloz|acelerada|se multiplica rápidamente|se multiplica rápido|división rápida','¿Cómo se llama la forma en media luna de la fase activa?','¿Qué velocidad de multiplicación la distingue?','El prefijo coincide con el de un pulso acelerado.','celula','El taquizoíto es la forma de multiplicación rápida.'],
   ['Quiste tisular|quiste|quiste de tejido|quiste muscular|quiste cerebral','Bradizoítos|bradizoíto|contiene bradizoítos|bradizoítos de toxoplasma','¿Qué estructura persiste en encéfalo o músculo?','¿Qué formas de proliferación lenta contiene?','Diferenciá el envoltorio de las formas que se alojan dentro.','quiste','El quiste tisular contiene bradizoítos de multiplicación lenta.'],
   ['Ooquiste|ooquiste maduro|ooquiste esporulado|oocisto|oocisto maduro','Esporozoítos|esporozoíto|cuatro esporozoítos|4 esporozoítos|cuatro esporozoítos por esporoquiste','¿Qué estructura madura en el ambiente y encierra dos esporoquistes?','¿Qué células alargadas hay dentro de cada esporoquiste?','La forma del ambiente se origina en la fase sexuada.','agua','El ooquiste esporulado contiene dos esporoquistes con cuatro esporozoítos cada uno.']
  ]
 },
 {
  id:'cruzi-formas',tema:'trypanosoma-cruzi-tripomastigota',titulo:'T. cruzi · tres siluetas',
  fuente:'GP Cursada · pp. 267–268 · 2.º parcial 2025 · p. 6, n.º 61',claves:['trypanosoma cruzi','t cruzi','tripanosoma cruzi','chagas','formas de chagas','amastigote','tripomastigote','epimastigote','cinetoplasto','kinetoplasto'],tipo:'red',dibujar:cruzi,
  extra:[
   {zona:0,pregunta:'¿En qué clase de vertebrados se multiplica la forma redonda de este ciclo?',respuesta:'Mamíferos|mamífero|mamíferos como el humano|mamíferos incluido el humano',pista:'Incluye al humano, al perro y a los roedores.'},
   {zona:2,pregunta:'¿En qué insecto se multiplica la forma de la tercera zona?',respuesta:'Vinchuca|vinchucas|triatomino|triatominos|triatoma|triatoma infestans|triatomíneo|triatomíneos|chinche triatomina|insecto triatomino',pista:'Es un insecto hematófago de la subfamilia Triatominae.'}
  ],
  partes:[
   ['Amastigote|amastigota|amastigotes|amastigotas','Intracelular|intracelularmente|dentro de las células|interior de las células|citoplasma|citoplasma celular|intracitoplasmático','¿Qué forma redondeada se multiplica en los tejidos?','¿Cómo se clasifica su posición respecto de la célula huésped?','Pensá en los nidos dentro de las fibras musculares.','celula','El amastigote es una forma intracelular que se multiplica en tejidos.'],
   ['Tripomastigote|tripomastigota|tripomastigotes|tripomastigotas|tripomastigote sanguíneo','Posterior|posterior al núcleo|posteriormente al núcleo|posterior respecto del núcleo|detrás|detrás del núcleo|por detrás del núcleo|postnuclear','¿Qué forma alargada circula en sangre humana?','¿Dónde está el cinetoplasto dorado respecto del núcleo?','El extremo anterior está a la derecha, donde sobresale el flagelo.','sangre','El tripomastigote sanguíneo tiene el cinetoplasto por detrás del núcleo.'],
   ['Epimastigote|epimastigota|epimastigotes|epimastigotas','Anterior|anterior al núcleo|anteriormente al núcleo|anterior respecto del núcleo|delante|delante del núcleo|por delante del núcleo|prenuclear','¿Qué forma alargada se multiplica en el tubo digestivo del vector?','¿Dónde está el cinetoplasto dorado respecto del núcleo?','Ubicá primero el flagelo libre, a la derecha.','nucleo','El epimastigote tiene el cinetoplasto por delante del núcleo. Se multiplica en el intestino del vector.']
  ]
 },
 {
  id:'cruzi-evidencia',tema:'trypanosoma-cruzi-tripomastigota',titulo:'Chagas · interpretar la evidencia',
  fuente:'GP Cursada · pp. 273–275 · CDC DPDx, Chagas · CDC, Chagas congénito',claves:['diagnóstico de chagas','chagas crónico','chagas agudo','chagas congénito','parasitemia','chagas indeterminado','serología de chagas'],tipo:'arbol',dibujar:evidencia,
  extra:[
   {zona:0,pregunta:'En la fase aguda, ¿cómo se clasifican los métodos que buscan al parásito en sangre?',respuesta:'Directos|directo|métodos directos|método directo|parasitológicos directos|métodos parasitológicos directos|diagnóstico directo|pruebas directas|técnicas directas',pista:'Pensá en la diferencia entre ver el agente y medir la respuesta del huésped.'},
   {zona:2,pregunta:'Si la IgG al nacer no basta para confirmar infección, ¿de quién pueden provenir esos anticuerpos?',respuesta:'De la madre|madre|maternos|materna|origen materno|son maternos|pueden ser maternos|de origen materno|de su madre|de la mamá|mamá|anticuerpos maternos|igg materna',pista:'Identificá quién pudo producir esos anticuerpos antes del nacimiento.'}
  ],
  partes:[
   ['Fase aguda|aguda|agudo|período agudo|chagas agudo','Tripomastigote|tripomastigota|tripomastigotes|tripomastigotas|tripomastigote sanguíneo','¿Qué fase inicial suele tener mayor parasitemia?','¿Qué forma de T. cruzi se reconoce en sangre?','Es la forma alargada con cinetoplasto posterior.','sangre','En la fase aguda puede observarse el tripomastigote en la sangre.'],
   ['Serología|pruebas serológicas|métodos serológicos|diagnóstico serológico|serodiagnóstico|serologías','Dos|2|dos pruebas|dos técnicas|2 técnicas|2 pruebas|dos diferentes|dos técnicas distintas|dos pruebas diferentes|dos técnicas diferentes|dos métodos distintos|dos técnicas de distinto fundamento','¿Qué enfoque detecta anticuerpos en la fase crónica?','¿Cuántas pruebas diferentes concordantes se buscan como mínimo?','La guía pide combinar técnicas de distinto fundamento.','anticuerpo','En la fase crónica se busca concordancia entre al menos dos técnicas serológicas de distinto fundamento.'],
   ['IgG|inmunoglobulina g|igg materna|anticuerpos igg|igg maternas','Placenta|transplacentaria|vía transplacentaria|transplacentario|a través de la placenta','¿Qué inmunoglobulina puede persistir en el recién nacido por transferencia pasiva?','¿Qué órgano atraviesa durante la gestación?','Su presencia al nacer por sí sola no confirma infección congénita.','placenta','La IgG puede atravesar la placenta. Su detección al nacer, por sí sola, no confirma la infección.']
  ]
 },
 {
  id:'ascaris-migracion',tema:'ascaris-lumbricoides-adulto',titulo:'Ascaris · migración larvaria',tituloReto:'Ascaris · Recorrido por el organismo',
  fuente:'GP Cursada · pp. 227–229 · Study.Orimed · Intestinales · pp. 1–3',claves:['ascaris','ascaris lumbricoides','ascariasis','ciclo de looss','migración larvaria','ciclo hepatopulmonar'],tipo:'serie',dibujar:ascaris,
  extra:[
   {zona:3,pregunta:'¿En qué fase del desarrollo puede aparecer la neumonitis de Löffler?',respuesta:'Larvaria|larvario|larvas|larva|fase larvaria|estadio larvario|durante la migración larvaria|migración larvaria|fase de migración larvaria|migración de las larvas|larva migratoria|fase pulmonar larvaria|fase de migración de las larvas',pista:'Pensá si el parásito ya alcanzó la madurez sexual durante el paso pulmonar.'}
  ],
  partes:[
   ['Huevo embrionado|huevo larvado|huevo maduro|huevo infectante|huevos embrionados|huevos larvados','Suelo|tierra|en el suelo|en la tierra|medio ambiente','¿Qué forma se ingiere al inicio del ciclo?','¿Dónde madura después de salir del hospedador?','Es un geohelminto. El estadio que ingresa contiene una larva.','huevo','El huevo embrionado completa su maduración en el suelo.'],
   ['Hígado|higado humano','Vena porta|porta|circulación portal|sistema porta|sistema portal|vena porta hepática|vía portal','¿Cuál es la primera escala tras atravesar la pared intestinal?','¿Qué vaso conduce la sangre intestinal hasta allí?','Recordá el drenaje venoso del intestino.','higado','Desde el intestino, la vena porta lleva la larva al hígado.'],
   ['Corazón derecho|derecho|derecha|cavidades derechas|lado derecho del corazón|lado derecho','Ventrículo derecho|ventrículo derecho cardíaco|vd','¿Qué lado del corazón recibe al parásito antes del paso pulmonar?','¿Qué cavidad la impulsa a la circulación pulmonar?','Seguí el trayecto de la sangre venosa.','corazon','El ventrículo derecho impulsa la sangre hacia los pulmones.'],
   ['Pulmón|pulmones|alvéolos|alvéolo','Deglución|deglutir|deglutida|deglutiéndola|tragar|deglución de la larva','¿En qué órgano llega a la luz alveolar?','Tras el ascenso bronquial, ¿qué acto la devuelve al tubo digestivo?','Es el movimiento que también lleva el bolo al esófago.','pulmon','Tras atravesar los alvéolos, el parásito asciende por los bronquios y vuelve al tubo digestivo por deglución.'],
   ['Intestino delgado|delgado|yeyuno','Obstrucción intestinal|obstrucción|oclusión intestinal|obstrucción mecánica|oclusión','¿Dónde madura el adulto después del retorno digestivo?','¿Qué complicación mecánica causa un ovillo de adultos?','Pensá en una luz intestinal bloqueada.','intestino','En el intestino delgado un ovillo de adultos puede causar obstrucción intestinal.']
  ]
 },
 {
  id:'trichuris-rasgos',tema:'trichuris-trichiura-adulto',titulo:'Trichuris · huevo y fijación',
  fuente:'GP Cursada · pp. 229–230 · Study.Orimed · Intestinales · pp. 3–4',claves:['trichuris','trichuris trichiura','tricocefalo','tapones polares','tricuriasis','trichuriasis'],tipo:'red',dibujar:trichuris,
  partes:[
   ['Tapones polares|tapones bipolares|tapón polar|tapones|opérculos polares','Dos|2|dos tapones|2 tapones|uno en cada polo|uno por polo','¿Qué estructuras sobresalen en los extremos del huevo?','¿Cuántas hay por huevo típico?','Mirá las protrusiones en los polos opuestos.','huevo'],
   ['Látigo|forma de látigo|látigo de caballo','Anterior|extremo anterior|parte anterior|porción anterior|el anterior|tercio anterior','¿A qué objeto se parece el adulto?','¿Qué extremo fino se introduce en la mucosa?','El tercio grueso se distingue de la porción que se hilvana.','gusano'],
   ['Ciego|ceco|ciego y colon ascendente','Intestino grueso|grueso|colon','¿En qué fondo de saco se aloja habitualmente el adulto?','¿A qué división del intestino pertenece?','Allí desemboca el íleon terminal.','intestino']
  ]
 },
 {
  id:'ancylostoma-boca',tema:'ancylostoma-duodenale',titulo:'Ancylostoma · rasgos diferenciales',
  fuente:'GP Cursada · pp. 232–233 · Study.Orimed · Intestinales · pp. 4–6 · CDC DPDx, Hookworm',claves:['ancylostoma','ancylostoma duodenale','ancilostoma','uncinarias','cápsula bucal','hipobiosis'],tipo:'red',dibujar:ancylostoma,
  partes:[
   ['Dientes|dientes bucales|dientes de la cápsula bucal','Dos pares|2 pares|dos|2|dos pares de dientes|2 pares de dientes','¿Qué estructuras bucales distinguen al adulto de A. duodenale?','¿Cuántos pares presenta?','Pensá en piezas puntiagudas que permiten la fijación.','gusano'],
   ['Larva filariforme|larva filariforme l3|filariforme|l3|larva l3','Oral|vía oral|digestiva|vía digestiva|ingestión|ingesta|por ingestión|boca','¿Qué forma larvaria puede iniciar la infección?','Además de la piel, ¿qué otra vía admite A. duodenale?','La forma infectante también puede deglutirse.','larva'],
   ['Hipobiosis|latencia|latencia larvaria|hipobiosis larvaria|arresto larvario','Músculo|muscular|tejido muscular|músculo esquelético|músculo estriado|musculatura','¿Cómo se llama la pausa del desarrollo larvario que retrasa la puesta?','¿En qué tejido contráctil puede ocurrir?','Pensá en una demora antes de la maduración del adulto.','tiempo']
  ]
 },
 {
  id:'necator-ciclo',tema:'necator-americanus',titulo:'Necator · formas y entrada',
  fuente:'GP Cursada · pp. 232–233 · Study.Orimed · Intestinales · pp. 4–6, 8 · 2.º parcial 2025 · p. 6',claves:['necator','necator americanus','necatoriasis','placas cortantes','uncinaria'],tipo:'ciclo',dibujar:necator,
  partes:[
   ['Huevo|huevos|huevo de uncinaria|huevos de uncinaria','Uncinarias|uncinaria|uncináridos|ancilostomídeos','¿Qué forma sale habitualmente con las heces?','¿Qué grupo se reconoce si solo se observa esa forma?','Es el grupo que incluye también a Ancylostoma.','huevo'],
   ['Larva rabditiforme|larva rhabditiforme|rabditiforme|rhabditiforme|larva rabditoide|rabditoide','Suelo|en el suelo|tierra|en la tierra|medio ambiente|ambiente','¿Qué larva capaz de alimentarse eclosiona del huevo?','¿En qué ambiente externo se desarrolla normalmente?','Es la etapa previa a la larva infectante.','larva'],
   ['Larva filariforme|larva filariforme l3|filariforme|l3|larva l3','Piel|cutánea|vía cutánea|percutánea|transcutánea|vía percutánea','¿Qué larva inicia la infección humana?','¿Qué barrera corporal atraviesa?','Pensá en el contacto de un pie descalzo con el suelo.','piel'],
   ['Adulto|adulto intestinal|gusano adulto|adultos','Placas cortantes|placas|láminas cortantes|placas bucales|placas cortadoras','¿Qué estadio hematófago se fija en el intestino?','¿Qué estructuras cortantes tiene en la boca?','Compará el borde de la boca con los dientes de Ancylostoma.','intestino']
  ]
 },
 {
  id:'strongyloides-autoinfeccion',tema:'strongyloides-stercoralis',titulo:'Strongyloides · autoinfección',
  fuente:'GP Cursada · pp. 235–236 · Study.Orimed · Intestinales · pp. 6–8 · 2.º parcial 2025 · p. 5',claves:['strongyloides','strongyloides stercoralis','estrongiloidiasis','autoinfección','partenogénesis','larva currens'],tipo:'ciclo',dibujar:strongyloides,
  partes:[
   ['Larva filariforme|larva filariforme l3|filariforme|l3|larva l3','Piel|vía cutánea|cutánea|percutánea|vía percutánea|transcutánea','¿Qué forma infectante ingresa desde el suelo?','¿Qué barrera atraviesa al entrar por el pie?','La forma infectante ya alcanzó el tercer estadio larvario.','piel'],
   ['Hembra parásita|hembra|hembra partenogénica|hembra partenogenética|hembra parasitaria|hembra adulta','Partenogénesis|por partenogénesis','¿Qué adulto se aloja en la mucosa del delgado?','¿Cómo se llama su reproducción sin fecundación?','El macho no es necesario en la generación parasitaria.','gusano'],
   ['Larva rabditiforme|larva rhabditiforme|rabditiforme|rhabditiforme|larva rabditoide|rabditoide','Heces|materia fecal|heces humanas|deposiciones|muestra fecal','¿Qué larva suele salir del cuerpo en esta parasitosis?','¿En qué material se reconoce habitualmente?','Recordá qué estadio se observa en un coproparasitológico.','larva'],
   ['Autoinfección|autoinfección interna|endoinfección|autoinfestación','Larva filariforme|filariforme|larva l3|l3|larva filariforme l3','¿Qué proceso renueva el ciclo dentro del mismo individuo?','¿En qué forma invasiva se transforma la larva antes de reingresar?','La transformación puede ocurrir antes de salir del intestino.','intestino']
  ]
 },
 {
  id:'giardia-formas',tema:'giardia-intestinalis-trofozoito',titulo:'Giardia · dos formas',
  fuente:'GP Cursada · pp. 240–241 · Study.Orimed · Intestinales · p. 10',claves:['giardia','giardiasis','giardia intestinalis','giardia lamblia','giardia duodenalis','disco ventral','disco suctor','trofozoíto de giardia'],tipo:'red',dibujar:giardia,
  extra:[
   {zona:3,pregunta:'¿Qué forma de Giardia se ingiere e inicia la infección?',respuesta:'Quiste|quistes|quiste maduro|quistes maduros|quiste de giardia|quiste tetranucleado|quiste infectante',pista:'Pensá qué forma tolera el tránsito por el ambiente.'}
  ],
  partes:[
   ['Trofozoíto|trofozoíto de giardia|trofozoito piriforme','Dos núcleos|2 núcleos|dos|2|binucleado','¿Cómo se llama la forma móvil y piriforme?','¿Cuántos núcleos tiene?','Compará los centros violetas con los de la forma ovalada.','celula','El trofozoíto presenta dos núcleos y forma de pera.'],
   ['Disco ventral|disco suctor|disco adhesivo|disco de adhesión|disco suctor ventral|disco adhesivo ventral|disco de succión','Adhesión|fijación|adherencia|adherirse|fijarse|adhesión al epitelio|fijación a la mucosa|adherirse al epitelio','¿Qué estructura ventral indica el contorno dorado?','¿Cuál es su función sobre el epitelio?','Permite resistir el arrastre del contenido intestinal.','disco','El disco ventral permite la adhesión al epitelio intestinal.'],
   ['Flagelos|flagelo|flagelos del trofozoíto','Cuatro pares|4 pares|cuatro|4|4 pares de flagelos|cuatro pares de flagelos|ocho flagelos en cuatro pares','¿Qué apéndices finos intervienen en el movimiento?','¿Cuántos pares tiene el trofozoíto?','Contá los apéndices de un solo lado de la figura.','celula','El trofozoíto posee cuatro pares de flagelos, ocho en total.'],
   ['Quiste|quiste maduro|quiste de giardia','Cuatro núcleos|4 núcleos|cuatro|4|tetranucleado','¿Qué estructura ovalada presenta una pared resistente?','¿Cuántos núcleos tiene cuando está madura?','En la forma madura se duplica el número de núcleos de la móvil.','quiste','El quiste maduro contiene cuatro núcleos.']
  ]
 },
 {
  id:'enterobius-graham',tema:'enterobius-vermicularis',titulo:'Enterobius · de la puesta al hallazgo',
  fuente:'GP Cursada · pp. 243–246 · Study.Orimed · Intestinales · pp. 12–14 · CDC DPDx, Enterobiasis',claves:['enterobius','enterobius vermicularis','oxiuros','oxiuro','oxiuriasis','enterobiosis','graham','prurito anal','prurito perianal'],tipo:'serie',dibujar:enterobius,
  extra:[
   {zona:1,pregunta:'Un coproparasitológico negativo puede ser insuficiente. ¿Dónde se concentra la puesta que esa muestra puede pasar por alto?',respuesta:'Pliegues perianales|en los pliegues perianales|región perianal|en la región perianal|en la piel perianal|piel perianal|zona perianal|en la zona perianal|alrededor del ano|margen anal|pliegues del ano|perianal|pliegues anales|en los pliegues anales',pista:'Relacioná el sitio de la puesta con el tipo de muestra estudiada.'}
  ],
  partes:[
   ['Ciego|ceco','Intestino grueso|grueso|colon','¿En qué fondo de saco madura el adulto antes de la migración de la hembra?','¿A qué división intestinal pertenece?','Ubicá la zona vecina al apéndice.','intestino','Los adultos se alojan en el intestino grueso, con frecuencia en el ciego.'],
   ['Pliegues perianales|pliegues del ano|región perianal|perianal|piel perianal|zona perianal|margen anal|región anal|pliegues perianales del ano|pliegues anales','Noche|por la noche|durante la noche|nocturna|nocturno|de noche','¿En qué zona de la piel deposita la hembra los huevos?','¿En qué momento del día suele ocurrir?','El prurito interfiere con el sueño.','piel','La hembra deposita huevos durante la noche en los pliegues perianales.'],
   ['Huevo|huevos|huevo de enterobius|huevo de oxiuro','Planoconvexo|plano convexo|una cara plana y otra convexa|una cara plana y otra curva|una cara convexa y otra plana|en d|forma de d','¿Qué estructura microscópica deja la hembra en la piel?','¿Qué perfil muestran sus dos caras?','Observá la diferencia entre ambas caras.','huevo','El huevo es planoconvexo. Una de sus caras es plana y la otra convexa.'],
   ['Graham|test de graham|método de graham|prueba de graham|técnica de graham|test de la cinta adhesiva|test de cinta adhesiva','Cinta adhesiva|cinta|cinta de celofán|cinta transparente|cinta adhesiva transparente|cinta de celofán adhesiva|cinta scotch','¿Qué prueba perianal se representa? Escribí su nombre clásico.','¿Qué soporte adhesivo la caracteriza?','Es una prueba dirigida al lugar de la puesta.','prueba','El método de Graham emplea cinta adhesiva. Los huevos se encuentran con menor frecuencia en las heces.']
  ]
 },
 {
  id:'loffler-helmintos',tema:'ascaris-lumbricoides-adulto',titulo:'Löffler · cuatro asociaciones',
  fuente:'GP Cursada · pp. 229, 234 y 237 · 2.º parcial 2025 · p. 6, n.º 55 · Study.Orimed · Intestinales · pp. 1–8',claves:['löffler','loeffler','loffer','loefler','síndrome de löffler','síndrome de loeffler','síndrome de loafer','neumonitis eosinofílica'],tipo:'red',dibujar:loffler,
  partes:[
   ['Ascaris lumbricoides|a lumbricoides','Huevo embrionado|huevo larvado|huevo maduro|huevos embrionados|huevos larvados','Género y especie del geohelminto de boca trilabiada que migra por pulmón.','¿Qué forma se ingiere?','El adulto puede obstruir la luz intestinal.','huevo'],
   ['Ancylostoma duodenale|a duodenale|ancilostoma duodenale','Dientes|dos pares de dientes|2 pares de dientes','Género y especie de la uncinaria que también admite vía oral.','¿Qué piezas puntiagudas lleva en la cápsula bucal?','Puede presentar latencia en el músculo.','gusano'],
   ['Necator americanus|n americanus','Placas cortantes|placas|láminas cortantes|placas bucales','Género y especie de la uncinaria con epíteto geográfico.','¿Qué estructuras bucales la distinguen?','El epíteto alude a un continente.','sangre'],
   ['Strongyloides stercoralis|s stercoralis','Larva rabditiforme|rabditiforme|larva rhabditiforme|rhabditiforme|larva rabditoide|rabditoide','Género y especie del nematodo con hembra partenogénica y autoinfección.','¿Qué larva elimina habitualmente en las heces?','La forma que sale difiere de la que penetra la piel.','larva']
  ]
 }
];
