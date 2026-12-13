// GP Cursada, p. 213 y CDC, ciclo de Aedes.
// https://www.cdc.gov/mosquitoes/about/life-cycle-of-aedes-mosquitoes.html
// La secuencia comparte una línea de agua. Las formas están ampliadas
// de manera independiente, para que se distingan en el panel del teléfono.
const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');

function zona(done,active,labels){
 return (i,nombre,x,y,d,pieza)=>{
  const foco=active===i,ok=done[i],ver=ok&&labels;
  const c=foco?'#ffd19b':ok?'#74efcf':'#abc6e8';
  return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?', '+nombre:''}">
    <g opacity="${ok||foco?1:.78}" stroke-linecap="round" stroke-linejoin="round">${pieza}</g>
    <path d="M${x} ${y} ${d}" stroke="#09192e" stroke-width="6" fill="none"/>
    <path d="M${x} ${y} ${d}" stroke="${c}" stroke-width="2.5" fill="none"/>
    <g transform="translate(${x} ${y})">
     <circle r="29" fill="transparent"/>
     ${foco?`<circle r="24" fill="none" stroke="${c}" stroke-width="2"/>`:''}
     <circle r="18" stroke="${c}" stroke-width="2" fill="${ok||foco?c:'#11253a'}"/>
     <text y="7" text-anchor="middle" font-size="20" font-weight="700" fill="${ok||foco?'#0d2039':'#f1f4ff'}">${i+1}</text>
     ${ok?'<path d="M12 15l6 6 8-12" stroke="#0b1f39" stroke-width="7" fill="none"/><path d="M12 15l6 6 8-12" fill="none" stroke="#74efcf" stroke-width="3"/>':''}
     ${ver?`<text y="${y<160?-32:46}" text-anchor="middle" font-size="20" font-weight="650" stroke="#0d2039" stroke-width="5" paint-order="stroke" fill="#e5fff9">${nombre}</text>`:''}
    </g></g>`;
 };
}

export function aedes(done,active,labels){
 const pin=zona(done,active,labels);
 const borde=`<path d="M101 24L121 321Q121 353 155 353H367Q400 353 400 321L419 24" stroke="#69859e" stroke-width="11" stroke-linecap="round" fill="#142b45"/>
  <path d="M116 165Q140 155 164 165T212 165T260 165T308 165T356 165T405 165L395 320Q395 346 366 346H155Q127 346 126 320Z" fill="#144360" stroke="#3685a3" stroke-width="2.5"/>
  <path d="M116 165Q140 155 164 165T212 165T260 165T308 165T356 165T405 165" fill="none" stroke="#72cfde" stroke-width="4"/>
  <g fill="none" stroke="#8bd4df" opacity=".6" stroke-width="2">
   <circle cx="157" cy="249" r="4"/><circle cx="145" cy="226" r="7"/><circle cx="258" cy="269" r="5"/><circle cx="270" cy="246" r="3"/>
   <circle cx="349" cy="301" r="5"/><circle cx="363" cy="285" r="3"/>
  </g>`;
 const huevos=serie(3,i=>`<g transform="translate(${115+2*i} ${74+29*i}) rotate(12)">
  <ellipse rx="6" ry="12" fill="#37273c" stroke="#f2b282" stroke-width="2"/>
  <path d="M-2-7Q-5 1-1 7" stroke="#ce946d" stroke-width="2" fill="none"/>
 </g>`);
 const larva=`<g fill="#eab17f" stroke="#6c493d" stroke-width="2">
   <path d="M177 168L169 151L176 149L188 168Z"/>
   <path d="M176 165l-11 10m15-8-11 16" stroke="#f0d4a5" fill="none"/>
   ${[[183,172,-32],[191,182,-40],[202,191,-50],[213,200,-35],[220,212,-12],[221,226,8],[216,240,25],[208,252,40]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})">
    <path d="M-6 0l-9-5M6 0l8-5" stroke="#e6c291" stroke-width="1.5"/>
    <rect x="-7" y="-7" width="14" height="14" rx="5"/><path d="M-3-4V2" stroke="#ffe2b6"/>
   </g>`).join('')}
   <ellipse cx="194" cy="267" rx="19" ry="16" transform="rotate(44 194 267)"/>
   <circle cx="175" cy="285" r="13" fill="#965c4e" stroke="#edb08e"/>
   <circle cx="168" cy="281" r="3.5" fill="#251e30" stroke="#f4bc8a"/>
   <path d="M164 292l-14 3m17 1-10 10m19-7-5 15" stroke="#e9bc88" fill="none"/>
 </g>`;
 const pupa=`<g stroke="#f5bb8b" stroke-width="2" fill="#aa675b">
  <path d="M319 184L309 162L316 159L328 183M333 180L337 159L346 160L341 187"/>
  <path d="M297 203C297 162 363 164 363 205Q364 229 333 231C319 229 292 244 309 260Q324 272 342 255L350 263C302 312 256 237 297 203Z"/>
  <path d="M298 204Q307 225 333 231M286 218l17 10m-22 5 20 5m-22 13 22-2m-14 18 18-10m-5 20 9-16m5 19 2-16m18 9-6-10" fill="none" stroke="#764340" stroke-width="3"/>
  <circle cx="340" cy="196" r="7" fill="#1f2136"/>
  <path d="M314 191Q309 211 326 219Q339 223 344 216M346 260q8-26 20-18q4 6-20 18q18-9 23 0q0 11-23 0" fill="#dfa375"/>
 </g>`;
 const adulto=`<g transform="translate(286 84)">
   ${['M-16 4L-65 12L-104 53','M-10 12L-49 33L-61 62','M-10 14L-25 47L-11 63','M0 13L18 53L46 62','M9 10L59 31L88 58','M7 7L76 8L108 29'].map(d=>`<path d="${d}" fill="none" stroke="#162032" stroke-width="6"/><path d="${d}" fill="none" stroke="#d9e4ed" stroke-width="3.6" stroke-dasharray="9 8"/>`).join('')}
   <g fill="#79afc7" stroke="#bee6ee" stroke-width="2">
    <path d="M-7-5Q17-77 62-66Q72-58-7-5Z"/><path d="M0-4Q55-58 97-49Q106-36 0-4Z"/>
    <path d="M2-9L45-54M14-11L79-44" fill="none"/>
   </g>
   <path d="M8-6Q67-10 92-1Q60 13 9 8Z" fill="#202839" stroke="#e9ddb8" stroke-width="2"/>
   ${serie(5,i=>`<path d="M${18+i*13}-6v${14-i*2}" stroke="#f1eadb" stroke-width="4"/>`)}
   <ellipse rx="21" ry="15" fill="#293648" stroke="#f7e5c3" stroke-width="2"/>
   <path d="M-13-5Q-4-15 12-5M-13 0Q-4 10 14 1" fill="none" stroke="#f6ede2" stroke-width="3"/>
   <circle cx="-27" cy="3" r="10" fill="#27253a" stroke="#f6d6a4" stroke-width="2"/>
   <path d="M-35 7L-82 36M-32-4L-61-18M-33-2L-68-4" fill="none" stroke="#e8c9a8" stroke-width="2.6"/>
 </g>`;
 return borde+pin(0,'Huevo',53,100,'H111',huevos)+pin(1,'Larva',53,292,'H129L176 285',larva)
  +pin(2,'Pupa',467,292,'H403L350 215',pupa)+pin(3,'Adulto',467,65,'H411L354 85',adulto);
}

// Piojos del cuero cabelludo. El tamaño relativo separa ninfa y adulto.
// https://www.cdc.gov/dpdx/pediculosis/index.html
const espejo=fn=>[-1,1].map(s=>`<g transform="scale(${s} 1)">${fn}</g>`).join('');
function piojo(x,y,t){
 return `<g transform="translate(${x} ${y}) scale(${t})" stroke="#fed28d" fill="#ba7158" stroke-width="2.5">
  ${espejo(`<path d="M10-51L22-63L33-66" fill="none" stroke-width="3"/>
    ${[-34,-16,2].map((v,i)=>`<g transform="translate(20 ${v}) rotate(${i*31-30})">
      <path d="M-4-5L19-11L37-3L38 6L19-2L0 4Z"/>
      <path d="M38 5q16-2 9-14q0 10-11 8" fill="#8c4d3f"/>
    </g>`).join('')}`)}
  <path d="M-22-4C-56 19-31 85 0 77C32 85 56 19 22-4Z"/>
  <path d="M-5-2Q-22 34 0 66Q24 34 5-2" fill="#8c493e" stroke="none"/>
  ${[31,34,35,32,27,18].map((w,j)=>`<path d="M${-w} ${j*11+4}q${w} 8 ${w*2} 0" fill="none"/>`).join('')}
  <path d="M-16-41L-24-25L-22-1Q0 7 22-1L24-25L16-41Z"/>
  <path d="M-12-38Q-25-67 0-67Q25-67 12-38Z"/>
  <path d="M-11-50H-9M9-50H11" stroke="#431e2a" stroke-width="5"/>
 </g>`;
}
export function pediculus(done,active,labels){
 const pin=zona(done,active,labels);
 const pelo=`<path d="M215 17Q193 161 215 383" fill="none" stroke="#875841" stroke-width="21"/>
  <path d="M210 16Q189 167 210 384" fill="none" stroke="#f6b87c" stroke-width="4"/>`;
 const huevo=`<g transform="translate(238 65) rotate(25)">
  <ellipse rx="20" ry="37" fill="#c3ac77" stroke="#fff2cb" stroke-width="4"/>
  <path d="M-11 20Q-17-7 3-25Q23 13-11 20Z" fill="#957150"/>
  <ellipse cy="-30" rx="15" ry="6" fill="#fbf0c6" stroke="#ffcd8a" stroke-width="2"/>
  <path d="M-9 31L-15 45L5 40L9 32" fill="#efd6a4"/>
 </g>`;
 const conexion=`<path d="M264 102L264 119M258 113L264 119L270 113M285 211V227M279 221L285 227L291 221" stroke="#8cbbd9" stroke-width="3" fill="none"/>`;
 return pelo+conexion+pin(0,'Liendre',92,78,'H164L223 62',huevo)
  +pin(1,'Ninfa',436,140,'H339L271 165',piojo(255,166,.57))
  +pin(2,'Adulto',91,285,'H142L264 303',piojo(289,301,1.08));
}

// Forma compacta y segundo y tercer pares adaptados al agarre.
// GP Cursada 293–294. Sin escala.
export function pthirus(done,active,labels){
 const pin=zona(done,active,labels);
 const vello=`<path d="M134 49V351M386 49V351" stroke="#91634c" stroke-width="21"/>
  <path d="M130 49V351M382 49V351" stroke="#f7bf82" stroke-width="4"/>`;
 const patas=`<g transform="translate(260 185)" stroke="#f3bc82" fill="#ad6351" stroke-width="3">
  ${espejo(`<path d="M26-45L58-92L88-94L94-87L65-82L31-30Z"/>
   <path d="M88-94Q109-105 105-85L94-87Z"/>
   ${[-10,46].map((y,i)=>`<g transform="translate(0 ${y}) rotate(${i?18:-15})">
    <path d="M40-12Q64-36 88-12L110-24Q127-19 118 4L86 17Q65 23 40 10Z"/>
    <path d="M117-14C141-53 165 1 132 6Q146-26 116 4Z" fill="#8d4d41"/>
    <path d="M87-10L86 15" fill="none"/>
   </g>`).join('')}`)}
 </g>`;
 const cuerpo=`<g transform="translate(260 185)" stroke="#f7d190" stroke-width="3" fill="#bd7959">
  <path d="M-51-48Q-36-77 0-55Q36-77 51-48L66-16L55 13L61 46L44 44L45 64L32 61L31 80Q0 97-31 80L-32 61L-45 64L-44 44L-61 46L-55 13L-66-16Z"/>
  ${espejo('<path d="M11-78L24-91L39-100M35-35L14-16L30-6M30 22L14 33L25 54" fill="none"/>')}
  <path d="M-16-55Q-31-88 0-91Q31-88 16-55Z"/>
  <path d="M-13-73H-10M10-73H13" stroke="#421d2d" stroke-width="6"/>
 </g>`;
 const ingesta=`<path d="M260 150C223 204 228 251 260 251C292 251 297 204 260 150Z" fill="#9f3d58" stroke="#ffacaa" stroke-width="3"/>
  <path d="M253 186Q240 213 251 229" fill="none" stroke="#ffbbb7" stroke-width="4"/>`;
 return vello+pin(0,'Insecto',59,113,'H148L246 116',cuerpo)+pin(1,'Uñas prensiles',438,317,'V278L404 265',patas)
  +pin(2,'Hematofagia',102,316,'H155L255 220',ingesta);
}

// GP Cursada 294–295. El tercer par de patas destaca en la vista lateral.
export function pulex(done,active,labels){
 const pin=zona(done,active,labels);
 const huevo=`<g transform="translate(150 116) rotate(-18)">
   <ellipse rx="23" ry="39" fill="#dfcea6" stroke="#fff4d3" stroke-width="3"/>
   <path d="M-9-24Q-20-8-12 12" stroke="#fff5dc" stroke-width="6" fill="none"/>
 </g>`;
 const larva=`<g fill="#eab481" stroke="#764b4b" stroke-width="2">
   ${serie(11,i=>{
     const y=98+19*Math.sin(i*.6);
     return `<g transform="translate(${285+12*i} ${y})">
       <path d="M0 0L-6-25M0 0L5 23" stroke="#f4cba6"/>
       <ellipse rx="10" ry="15"/><path d="M-3-9L0-3" stroke="#f9d492" stroke-width="4"/>
     </g>`;
   })}
   <circle cx="419" cy="101" r="14" fill="#a46351" stroke="#efb379"/>
   <path d="M430 103l8 7M425 111l8 7" stroke="#e6a27b" stroke-width="4"/>
 </g>`;
 const pupa=`<g transform="translate(364 265) rotate(-42)">
  <ellipse rx="38" ry="59" fill="#936857" stroke="#f9d7a6" stroke-width="4"/>
  <path d="M8-29C-27-40-29 44 4 40Q32 35 18-3L28-19Z" stroke="#f4bf81" stroke-width="3" fill="#b37051"/>
  ${serie(8,i=>`<path d="M-32 ${i*11-37}Q0 ${i*10-16} 32 ${i*11-34}" fill="none" stroke="#ffdba5" stroke-width="2" opacity=".7"/>`)}
  <ellipse rx="43" ry="64" stroke="#dead86" stroke-width="3" stroke-dasharray="4 7" fill="none"/>
 </g>`;
 const pulga=`<g transform="translate(146 252)" stroke="#f9bc78" stroke-width="3" fill="#954d44">
  <path d="M-43-25C-3-76 67-53 66-9C66 27 12 30-31 16L-53 12Q-67-20-43-25Z"/>
  <path d="M-40-26Q-26-12-31 16M-17-41Q-4-17-11 20M2-46Q21-16 11 20M24-44Q44-16 31 20M-50 15L-46 30" fill="none"/>
  <path d="M-18 4L-33 40L-65 54M-3 19L9 54L-29 68" fill="none" stroke-width="6"/>
  <path d="M12 22Q8-8 29-7L63 33L86 47L81 57L43 47Z"/>
  <path d="M82 53L116 83L130 80" stroke-width="6" fill="none"/>
  <circle cx="-44" cy="-8" r="4" fill="#291e31" stroke="#ffc58d"/>
 </g>`;
 const flujo='<path d="M204 100H254l-8-8M254 100l-8 8M372 145V184l8-8M372 184l-8-8M291 241H246l8-8M246 241l8 8M112 195V156l8 8M112 156l-8 8" fill="none" stroke="#91c8ea" stroke-width="3"/>';
 return flujo+pin(0,'Huevo',51,76,'H93L133 102',huevo)+pin(1,'Larva',466,82,'L429 97',larva)
  +pin(2,'Pupa',463,327,'H433L395 295',pupa)+pin(3,'Adulto',64,324,'H80V260L111 254',pulga);
}

// GP Cursada 267–269 y CDC DPDx, tripanosomiasis americana.
// Los recuadros separan la procedencia y el destino de cada forma.
export function vinchuca(done,active,labels){
 const nombres=['Tripomastigote','Epimastigote','Tripomastigote metacíclico'];
 const sangre=`<g fill="#ba5f72" stroke="#ffaf99" stroke-width="2.5">
   ${[[144,-30],[268,-29],[183,32],[305,31]].map(([x,y])=>`<g transform="translate(${x} ${y}) rotate(15)">
    <ellipse rx="21" ry="13"/><ellipse rx="10" ry="5" fill="#84405c" stroke-width="1"/>
   </g>`).join('')}
 </g>`;
 const intestino=`<path d="M107-30Q162-48 202-32T315-30M107 30Q162 48 202 32T315 30" fill="none" stroke="#9d605a" stroke-width="19"/>
  <path d="M107-30Q162-48 202-32T315-30M107 30Q162 48 202 32T315 30" fill="none" stroke="#f3b078" stroke-width="13" stroke-dasharray="2 6"/>`;
 const salida=`<path d="M122-10Q123-51 183-40T286-28Q335-15 297 27T201 39Q114 53 122-10Z" fill="#654d43" stroke="#c48d69" stroke-width="2"/>
  <circle cx="111" cy="30" r="7" fill="#b58158"/><circle cx="290" cy="-44" r="5" fill="#b58158"/>`;
 return nombres.map((nombre,i)=>{
  const foco=active===i,ok=done[i],ver=ok&&labels,c=foco?'#ffcf9c':ok?'#84ebd2':'#bad3ee';
  const epi=i===1;
  const kx=epi?233:144;
  return `<g transform="translate(0 ${68+i*132})" data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?', '+nombre:''}">
   <rect x="9" y="-60" width="502" height="120" rx="18" fill="#132740" stroke="${foco||ok?c:'#37566e'}" stroke-width="${foco?3:1.5}"/>
   <circle cx="47" r="21" stroke="${c}" stroke-width="2" fill="${ok||foco?c:'#193751'}"/>
   ${foco?`<circle cx="47" r="27" stroke="${c}" stroke-width="2" fill="none"/>`:''}
   <text x="47" y="7" text-anchor="middle" fill="${ok||foco?'#0d1d31':'#fff'}" font-size="20" font-weight="700">${i+1}</text>
   ${[sangre,intestino,salida][i]}
   <path d="M122 13C163 20 200-25 242-14Q272-11 287 10C246-10 204 21 161 20Q135 20 122 13Z" fill="${ok?'#2c9088':'#3d7caa'}" stroke="#87d9ed" stroke-width="2"/>
   <ellipse cx="202" rx="13" ry="9" fill="#78488a" stroke="#eca9fd" stroke-width="2"/>
   <path d="M${kx} ${epi?-6:12}${epi?'':'Q150-5 171 1T208-9L233-6'}Q244-23 257-10T288 3Q309 7 320-15" fill="none" stroke="#9be9ec" stroke-width="3"/>
   <ellipse cx="${kx}" cy="${epi?-6:12}" rx="4.5" ry="6" fill="#ffe496" stroke="#7a4b2f" stroke-width="1.5"/>
   ${ver?`<text x="416" y="${i===2?-5:7}" text-anchor="middle" font-size="18" font-weight="600" fill="#dbfff4">${i===2?'Tripomastigote<tspan x="416" dy="23">metacíclico</tspan>':nombre}</text>`:''}
  </g>`;
 }).join('');
}
