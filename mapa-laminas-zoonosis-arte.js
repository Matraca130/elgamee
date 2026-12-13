// Esquemas cualitativos y originales. Sólo se muestran los nombres de las
// partes ya resueltas. Fuente y léxico en mapa-laminas-artropodos.js.
const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function zona(i,nombre,dibujo,done,active,labels,x,y){
 const foco=i===active,ver=done[i]&&labels;
 const c=foco?'#ffd39a':done[i]?'#73f0cf':'#a4c8e5';
 return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?', '+nombre:''}" stroke-linejoin="round" stroke-linecap="round">
  ${dibujo}
  <g transform="translate(${x} ${y})">
   <circle r="30" fill="transparent"/>
   ${foco?`<circle r="25" stroke="${c}" stroke-width="2" fill="none"/>`:''}
   <circle r="19" fill="${foco||done[i]?c:'#14243d'}" stroke="${c}" stroke-width="2"/>
   <text y="7" text-anchor="middle" font-weight="700" font-size="20" fill="${foco||done[i]?'#0c2539':'#f3fcff'}">${i+1}</text>
   ${done[i]?'<path d="M12 15L17 20L26 9" stroke="#092438" stroke-width="7" fill="none"/><path d="M12 15L17 20L26 9" stroke="#73f0cf" stroke-width="3.5" fill="none"/>':''}
  </g>
 </g>`;
}
function filas(done,active,labels,partes){
 return partes.map(([nombre,arte],i)=>{
  const y=68+132*i,ver=done[i]&&labels;
  const dibujo=`<g transform="translate(0 ${y})">
   <rect x="11" y="-60" width="498" height="120" rx="19" stroke-width="${i===active?2.6:1.5}" stroke="${i===active?'#f6ce94':done[i]?'#70d9c0':'#385674'}" fill="${i===active?'#183451':'#10233a'}"/>
   <g transform="translate(206 0)" opacity="${i===active||done[i]?1:.78}">${arte}</g>
   ${ver?`<text x="412" y="7" fill="#dbfff7" text-anchor="middle" font-size="${nombre.length>14?17:20}" font-weight="650">${nombre}</text>`:''}
  </g>`;
  return zona(i,nombre,dibujo,done,active,labels,46,y);
 }).join('');
}

// GP 215–217. Formas y colores codifican serotipos, sin representar títulos.
const antigeno=(x,otro)=>`<g transform="translate(${x} 0)">
 <circle r="25" fill="${otro?'#70507c':'#225b81'}" stroke="${otro?'#dfa1f7':'#8ad6f5'}" stroke-width="2.5"/>
 ${serie(8,i=>`<g transform="rotate(${45*i})">${otro?'<path d="M-7 -21L0 -33L7 -21Z" fill="#e5b6fc"/>':'<circle cy="-25" r="6.5" fill="#89d9f8"/>'}</g>`)}
 <path d="M-12-2Q-7-20 0-2T12-2" stroke="#e3efff" stroke-width="3.5" fill="none"/>
 </g>`;
const escudo=(corto)=>`<g transform="translate(79 0)" stroke="#7fefce" stroke-width="4">
  <path d="M0-36Q11-26 30-25V-6Q30 22 0 38Q-30 22-30-6V-25Q-11-26 0-36Z" fill="#1e5359" ${corto?'stroke-dasharray="5 7"':''}/>
  ${corto?'<circle r="16" fill="none"/><path d="M0-10V0L9 5" fill="none"/>':'<path d="M-13 0L-3 11L15-11" fill="none" stroke-width="6"/>'}
 </g>`;
const par=otro=>antigeno(-95,false)+'<path d="M-55 0H-40L-45-6M-40 0L-45 6" stroke="#c0cde4" stroke-width="3" fill="none"/>'+antigeno(-3,otro)+escudo(otro);
const vaso=`<path d="M-61-22H61V21H-61Z" fill="#592e4e"/>
 ${[-1,1].map(s=>serie(3,i=>`<g transform="translate(${(i-1)*45} ${s*22})">
   <rect x="-19" y="-7" width="38" height="14" rx="7" fill="#cc7182" stroke="#ffbdac" stroke-width="2"/>
   <ellipse rx="7" ry="4" fill="#823f64"/>
  </g>`)).join('')}
 ${[-27,22].map((x,i)=>`<g transform="translate(${x} 0)">
  <ellipse rx="14" ry="8" fill="#e8617c" stroke="#ffafb3" stroke-width="2.5"/>
  <path d="M0 ${i?-31:33}q-13 17 0 18q13-1 0-18Z" transform="${i?'translate(0 -18)':'translate(0 0)'}" fill="#8dddfc"/>
 </g>`).join('')}`;
export function dengueInmunidad(done,active,labels){
 const anticuerpo='<path d="M-62-18L-41 0L-62 18M-41 0H-23" fill="none" stroke="#ffcf8a" stroke-width="7"/>';
 return filas(done,active,labels,[
  ['Homotípica',par(false)],['Heterotípica',par(true)],
  ['ADE',antigeno(-91,true)+anticuerpo+`<g transform="translate(54 0) scale(.92)">${vaso}</g>`]
 ]);
}

// OMS, fiebre amarilla. Curva cualitativa en el caso con reaparición de
// fiebre. El trazo discontinuo indica una posibilidad y no un curso obligado.
export function amarilla(done,active,labels){
 const fases=[
  ['Fase febril','M38 253C56 241 66 100 104 92S136 110 186 121','#ffa487'],
  ['Remisión','M186 121C218 149 196 264 258 264H334','#87ebcf'],
  ['Intoxicación','M334 264C381 263 357 74 415 73S468 108 482 120','#ffcc72']
 ];
 const base=`<path d="M34 36V298H490M27 45L34 36L41 45M480 291L490 298L480 305" fill="none" stroke="#7faccf" stroke-width="3"/>
  <path d="M34 99H484M34 182H484M34 264H484" fill="none" stroke="#426688" stroke-dasharray="3 6" stroke-width="2"/>
  ${labels?'<text x="54" y="30" fill="#c7ddef" font-size="18">Temperatura</text><text x="502" y="323" text-anchor="end" fill="#c7ddef" font-size="16">Tiempo</text>':''}`;
 return base+fases.map(([nombre,d,c],i)=>{
  const x=110+150*i,ver=done[i]&&labels;
  const tramo=`<rect x="${x-74}" y="48" width="148" height="241" rx="15" fill="${c}" opacity="${active===i?.14:.045}"/>
   <path d="${d}" stroke="${c}" stroke-width="${done[i]?8:5}" fill="none" ${i===2?'stroke-dasharray="11 9"':''}/>
   <path d="M${x} 316V${[93,264,75][i]}" stroke="${c}" fill="none" stroke-width="2" stroke-dasharray="4 5"/>
   <circle cx="${x}" cy="${[93,264,75][i]}" r="7" fill="${c}" stroke="#182c40" stroke-width="2"/>
   ${ver?`<text x="${x}" y="382" font-weight="650" text-anchor="middle" font-size="19" fill="#defff9">${nombre}</text>`:''}`;
  return zona(i,nombre,tramo,done,active,labels,x,333);
 }).join('');
}

const persona=(x,c)=>`<g transform="translate(${x} 0)" stroke="${c}" stroke-width="3" fill="#2b485e">
 <circle cy="-22" r="18"/><path d="M-32 36Q-32 1 0 2Q32 1 32 36Z"/>
</g>`;
export function zika(done,active,labels){
 const mosquito=`<g transform="translate(-24 -4) scale(.85)" stroke-width="3" stroke="#ffdcaa">
  <path d="M-29 4L-99 46M-30-5L-67-17M-30-5L-60-28M-8 5L-46 16L-60 45M-2 7L-21 47M8 8L47 37L76 41" fill="none"/>
  <path d="M-4-4Q19-61 60-49Q86-38-4-4ZM4-6Q45-41 82-27Q91-8 4-6Z" fill="#457491" stroke="#a7d6eb"/>
  <path d="M9-6L98 0L9 11Z" fill="#424557"/><path d="M27-5V9M43-4V7M59-3V5M75-2V4" stroke="#f6f4f1"/>
  <ellipse rx="16" ry="12" fill="#535268"/><circle cx="-24" r="9" fill="#65546a"/>
 </g><path d="M-116 41H-53" stroke="#e89491" stroke-width="7"/>`;
 const gestacion=`<g transform="translate(6 0)" stroke-width="3">
  <ellipse rx="55" ry="48" fill="#583950" stroke="#f2a4a0"/>
  <path d="M-35-35Q-63 0-35 35Q-16 13-35-35Z" fill="#de7e88" stroke="#feb9ac"/>
  <path d="M-32-4Q-4-23-11 10Q-16 29 9 14" stroke="#ffcf98" fill="none"/>
  <circle cx="9" cy="-17" r="17" fill="#efb293"/>
  <path d="M19-1Q45 21 14 30Q-6 36-6 21L14 16L5 5L-6 6" fill="#d3988b" stroke="#f9c5a2" stroke-width="7"/>
 </g>`;
 const parejas=persona(-61,'#9adeff')+persona(61,'#ccadff')+'<path d="M0 22C-52-7-14-32 0-14C14-32 52-7 0 22Z" fill="#ec8f9b" stroke="#ffd1c2" stroke-width="2"/>';
 return filas(done,active,labels,[['Vectorial',mosquito],['Transplacentaria',gestacion],['Sexual',parejas]]);
}

export function andes(done,active,labels){
 const raton=`<path d="M-46 12Q-101-34-115 0T-55 37Q6 40-22 16" fill="none" stroke="#dea497" stroke-width="5"/>
  <path d="M-48 8Q-38-36 10-25Q35-21 47-11L98 12Q58 34 1 24Q-55 32-48 8Z" fill="#a07c68" stroke="#f5c597" stroke-width="3"/>
  <circle cx="41" cy="-18" r="15" fill="#b87470" stroke="#f1bc94" stroke-width="3"/>
  <circle cx="67" r="5" fill="#0e1a2b"/><circle cx="98" cy="12" r="5" fill="#eca2a4"/>
  <path d="M-20 25L-15 33H-3M24 26L33 33H48M83 13L113 5M85 16L113 23" fill="none" stroke="#f3bfa4" stroke-width="3"/>`;
 const perfil=`<path d="M39 44L39 26L24 26L21 10L6 4L22-21Q34-54 79-39Q116-16 88 17L78 44" fill="#374b6b" stroke="#b9dafa" stroke-width="3"/>
  <circle cx="39" cy="-17" r="4" fill="#d9edff"/>
  ${serie(12,i=>`<circle cx="${-112+i*8}" cy="${Math.sin(i*2)*31}" r="${2+i%3}" fill="#ffcf83"/>`)}
  <path d="M-97 1H-6M-15-7L-6 1L-15 9" stroke="#90d9ea" fill="none" stroke-width="4"/>`;
 const pulmon=`<g transform="translate(-71 -1)" fill="#ac637c" stroke="#ffb49d" stroke-width="3">
   ${[-1,1].map(s=>`<path transform="scale(${s} 1)" d="M8-12Q24-49 39-8Q61 43 25 36L8 28Z"/>`).join('')}
   <path d="M0-42V-4L23 13M0-4L-23 13" stroke="#abdbed" stroke-width="6" fill="none"/>
  </g><g transform="translate(57 0) scale(.92)">${vaso}</g>`;
 return filas(done,active,labels,[['Oligoryzomys',raton],['Inhalación',perfil],['Endotelio',pulmon]]);
}
