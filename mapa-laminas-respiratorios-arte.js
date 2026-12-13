// Esquemas originales para 520 × 400. Las consignas y sus equivalencias
// viven en mapa-laminas-respiratorios. No se interpolan respuestas escritas.
const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const azul='#a7c6e6',menta='#70efcc',oro='#ffd394';
const grupo=(i,titulo,ver,cuerpo)=>`<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?', '+titulo:''}">${cuerpo}</g>`;
function punto(i,x,y,foco,ok){
 const c=foco?oro:ok?menta:azul;
 return `<g transform="translate(${x} ${y})">
  <circle r="28" fill="transparent"/>
  ${foco?`<circle r="25" fill="none" stroke="${c}" stroke-width="2"/>`:''}
  <circle r="19" fill="${ok||foco?c:'#112743'}" stroke="${c}" stroke-width="2"/>
  <text y="7" text-anchor="middle" fill="${foco||ok?'#0e2033':'#f0fbff'}" font-size="20" font-weight="700">${i+1}</text>
  ${ok?'<path d="M12 15l5 5 9-11" fill="none" stroke="#0f2538" stroke-width="7"/><path d="M12 15l5 5 9-11" fill="none" stroke="#70efcc" stroke-width="3"/>':''}
 </g>`;
}
// Todos los trazos terminan en el centro de la estructura que señalan.
function guias(done,active,labels,puntos){
 return puntos.map(([nombre,x,y,ex,ey,codo,pieza],i)=>{
  const izq=x<260,ver=done[i]&&labels,foco=i===active;
  const c=foco?oro:done[i]?menta:azul,d=`M${x} ${y}H${codo}L${ex} ${ey}`;
  return grupo(i,nombre,ver,`${pieza}
   <path d="${d}" stroke="#08172a" stroke-width="6" fill="none"/>
   <path d="${d}" stroke="${c}" stroke-width="2.4" fill="none"/>
   <circle cx="${ex}" cy="${ey}" r="${foco?6:4}" fill="${c}" stroke="#071a2e" stroke-width="2"/>
   ${punto(i,x,y,foco,done[i])}
   ${ver?`<text x="${izq?12:508}" y="${y<200?y-31:y+43}" text-anchor="${izq?'start':'end'}" font-size="20" font-weight="600" fill="#e3fff7" stroke="#081729" stroke-width="5" paint-order="stroke">${nombre}</text>`:''}`);
 }).join('');
}

// La comparación representa el cambio de reconocimiento de un antígeno
// en una población, no un procedimiento experimental. CDC, 17/09/2024.
// https://www.cdc.gov/flu/php/viruses/change.html
function silueta(x,y,variacion){
 const mayor=variacion===3;
 const borde=mayor?'#ffaf9e':'#7bc8eb',fondo=mayor?'#854d68':'#255783';
 return `<g transform="translate(${x} ${y})" stroke-linejoin="round">
   <circle r="29" fill="${fondo}" stroke="${borde}" stroke-width="2"/>
   <circle r="23" stroke="${borde}" stroke-width="3" stroke-dasharray="1 5" fill="none"/>
   ${serie(10,i=>`<g transform="rotate(${i*36})">
     <path d="M0 -27V-37" stroke="${borde}" stroke-width="4"/>
     ${mayor?'<path d="M-8 -35L0 -46L8 -35Z" fill="#ffb495" stroke="#ffdbc9"/>':
       (variacion>=1&&i===2||variacion===2&&i===7)?
       '<rect x="-6" y="-45" width="12" height="12" rx="2" fill="#ffc57c" stroke="#ffefd8"/>':
       '<circle cy="-39" r="5.4" fill="#93daf4"/>'}
   </g>`)}
  </g>`;
}
const flecha=(x,y,w)=>`<path d="M${x} ${y}h${w}m-8 -7 8 7-8 7" fill="none" stroke="#aecde7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
export function variacion(done,active,labels){
 const par=(i,titulo,y,dibujo)=>{
  const foco=active===i,ok=done[i],ver=ok&&labels;
  return grupo(i,titulo,ver,`
   <rect x="10" y="${y-53}" width="500" height="122" rx="18" stroke="${foco?oro:ok?menta:'#355572'}" stroke-width="${foco?2:1}" fill="${foco?'#1d344d':'#102338'}"/>
   ${punto(i,51,y+7,foco,ok)}
   <g opacity="${ok||foco?1:0.78}">${dibujo}</g>
   ${ver?`<text x="287" y="${y+62}" font-weight="650" text-anchor="middle" font-size="19" fill="#defff9">${titulo}</text>`:''}`);
 };
 const superficie=(x,cabeza)=>`<g transform="translate(${x} 313)">
  <path d="M-44 18Q0 8 44 18V31Q0 21-44 31Z" fill="#437b9b" stroke="#85bdd7" stroke-width="2"/>
  <path d="M0 20V-13" stroke="#f7e0c1" stroke-width="7"/>${cabeza}</g>`;
 return par(0,'Deriva antigénica',60,silueta(135,58,0)+flecha(200,58,26)+silueta(287,58,1)+flecha(350,58,26)+silueta(437,58,2))
  +par(1,'Salto antigénico',192,silueta(135,190,0)+flecha(205,190,62)+flecha(304,190,62)+
   '<path d="M294 159l-20 35h14l-6 27 22-37h-15Z" fill="#ffce7e"/>'+silueta(437,190,3))
  +par(2,'Subtipo',324,superficie(154,'<path d="M-5-4C-25-29-8-40 0-40S25-29 5-4Z" fill="#ffc972"/>')
   +'<path d="M212 309h18m-9-9v18" stroke="#bad0ee" stroke-width="3"/>'
   +superficie(287,'<rect x="-20" y="-34" width="40" height="25" rx="5" fill="#c5a0fc"/><path d="M0-34V-9M-20-22H20" stroke="#714f9e" stroke-width="3"/>')
   +flecha(344,311,28)+(labels?'<text x="436" y="322" fill="#e9f7ff" font-size="28" font-weight="650" text-anchor="middle">H3N2</text>':'<path d="M395 322H478" stroke="#6a8ca9" stroke-width="3" stroke-dasharray="5 4"/>'));
}

// Se muestra un corte ampliado por el centro del virión. La ventana circular
// permite ver el genoma sin representar una envoltura. ICTV Adenoviridae, tabla 1.
export function adenovirus(done,active,labels){
 const c=i=>(done[i]?['#ffda98','#ffafe9','#8fdbf9','#ffdb86']:['#d2966a','#c984bd','#6daadd','#f1a66a'])[i];
 // Proyección desde un vértice. Se ven dos coronas de cinco vértices.
 const poligono=(n,r,ang=-90)=>Array.from({length:n},(_,i)=>{
  const a=(ang+i*360/n)*Math.PI/180;
  return [+(r*Math.cos(a)).toFixed(2),+(r*Math.sin(a)).toFixed(2)];
 });
 const vertices=poligono(10,122),caras=poligono(5,122);
 const desplazamiento='translate(260 200)';
 const carcasa=`<g transform="${desplazamiento}" stroke="#648bb5" stroke-width="2">
   <polygon points="${vertices.join(' ')}" fill="#1d3a61"/>
   ${caras.map(([x,y],i)=>{
    const [u,v]=caras[(i+1)%5];
    return `<path d="M0 0L${x} ${y} ${u} ${v}Z" fill="${['#284d7a','#233c60','#22486a','#32658a','#30598a'][i]}"/>`;
   }).join('')}
 </g>`;
 const fibra=`<g transform="${desplazamiento}">${serie(10,i=>`<g transform="rotate(${i*36})">
  <path d="M0 -122V-171" stroke="${c(0)}" stroke-width="7" stroke-linecap="round"/>
  <path d="M-2 -131V-164" stroke="#fff2dc" stroke-width="2"/>
  <path d="M-11-174Q-12-186 0-183Q12-186 11-174Q13-165 0-167Q-13-165-11-174Z" fill="${c(0)}" stroke="#ffdeae" stroke-width="1.6"/>
  <circle cx="-4" cy="-178" r="3.4" fill="#fff2d9"/>
 </g>`)}</g>`;
 const base=`<g transform="${desplazamiento}">${serie(10,i=>`<g transform="rotate(${i*36}) translate(0 -121)">
   <polygon points="${poligono(5,15).join(' ')}" fill="#723f75" stroke="${c(1)}" stroke-width="2.3"/>
   ${serie(5,j=>`<circle transform="rotate(${j*72})" cy="-7" r="4.2" fill="${c(1)}"/>`)}
 </g>`)}</g>`;
 const hex=`<g transform="${desplazamiento}">${serie(10,i=>`<g transform="rotate(${i*36})">
  ${[[0,-94],[-18,-79],[18,-79],[32,-99]].map(([x,y])=>`<g transform="translate(${x} ${y})">
   <polygon points="${poligono(6,11,0).join(' ')}" fill="#295483" stroke="${c(2)}" stroke-width="1.8"/>
   ${serie(3,j=>`<circle transform="rotate(${j*120})" cy="-5" r="3.5" fill="${c(2)}"/>`)}
  </g>`).join('')}
 </g>`)}</g>`;
 const genoma=`<g transform="${desplazamiento}">
  <circle r="64" fill="#0c1c36" stroke="#6398c2" stroke-width="3" stroke-dasharray="5 4"/>
  <g transform="rotate(-33)">
   ${serie(21,i=>`<path d="M${i*5-50} ${20*Math.sin(i*Math.PI/5)}V${-20*Math.sin(i*Math.PI/5)}" stroke="#ccbada" stroke-width="2.6"/>`)}
   ${[-1,1].map((d,j)=>`<path d="M-50 0q12.5 ${d*40} 25 0t25 0t25 0t25 0" fill="none" stroke="${j?c(3):'#be9bf0'}" stroke-width="5.5" stroke-linecap="round"/>`).join('')}
  </g>
 </g>`;
 return carcasa+guias(done,active,labels,[
  ['Fibra',49,62,157,58,118,fibra],['Base pentona',468,66,331,102,408,base],
  ['Hexona',49,288,171,229,110,hex],['ADN',467,325,273,212,390,genoma]
 ]);
}

// ICTV Coronaviridae, sección Proteins. Las tres proteínas de superficie
// se distinguen por forma, altura y abundancia. La cuarta acompaña al ARN.
export function coronavirus(done,active,labels){
 const c=i=>(done[i]?['#ffb2a6','#c8baff','#ffdb79','#83dcff']:['#de8390','#968fdc','#dca963','#5aacd7'])[i];
 const aro=(n,angulo,dibujo)=>`<g transform="translate(260 200)">${serie(n,i=>`<g transform="rotate(${i*360/n+angulo})">${dibujo(i)}</g>`)}</g>`;
 const bicapa=`<circle cx="260" cy="200" r="115" stroke="#347890" stroke-width="16" fill="#142c47"/>
  ${aro(100,0,()=>'<path d="M0 -121V-108" stroke="#22708a" stroke-width="3"/><circle cy="-122" r="3" fill="#80bdd3"/><circle cy="-108" r="3" fill="#80bdd3"/>')}`;
 const espiculas=aro(12,0,()=>`<path d="M-3 -108V-144C-21 -151-25 -169-11 -171Q0 -182 11 -171C25 -169 21 -151 3 -144V-108Z" fill="${c(0)}" stroke="#6d415b" stroke-width="2"/>
  <path d="M-10-167Q-16-159-4-150M0-172V-153M9-167Q14-161 6-154" fill="none" stroke="#fff3e6" stroke-width="2.2" stroke-linecap="round"/>`);
 const compactas=aro(24,7.5,i=>i===16||i===17?'':`<path d="M-7 -122v14q0 5 5 2v-16q0-5 5-2v19q0 5 6 5" stroke="${c(1)}" fill="none" stroke-width="4.5" stroke-linecap="round"/>`);
 const pequenas=aro(1,-105,()=>`<g fill="${c(2)}" stroke="#755240"><rect x="-9" y="-128" width="8" height="26" rx="4"/><rect x="1" y="-128" width="8" height="26" rx="4"/></g>`);
 const nucleocapside=`<g transform="translate(260 200)" fill="none">
  <path d="M-65-30C-74-83 29-99 38-52S-21 0-25-30S70-41 73 1C79 47-15 42-65 12S-65 56-12 66Q28 77 50 56" stroke="#e5baff" stroke-width="4" stroke-linecap="round"/>
  ${[[-64,-41,25],[-38,-69,72],[3,-72,110],[35,-55,-21],[20,-23,58],[-18,-19,-38],[-9,-39,60],[41,-29,106],[70,-7,160],[57,21,63],[18,32,82],[-22,29,104],[-61,15,105],[-64,39,-50],[-20,64,-75],[29,67,74]]
   .map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-7 -9Q-19 0-7 9H6Q17 0 6 -9Z" stroke="${c(3)}" fill="#28698d" stroke-width="2"/><path d="M-4-5V6M2-6V4" stroke="${c(3)}" stroke-width="4" stroke-linecap="round"/></g>`).join('')}
 </g>`;
 return bicapa+guias(done,active,labels,[
  ['Espícula S',49,64,179,59,122,espiculas],['Proteína M',467,74,351,130,394,compactas],
  ['Proteína E',49,302,149,230,82,pequenas],['Proteína N',467,328,317,221,380,nucleocapside]
 ]);
}

// ICTV Pneumoviridae, sección Biology, y GP 130–132. Viñetas independientes
// para separar función en la membrana, aspecto celular y vía aérea pequeña.
export function sincitio(done,active,labels){
 const c=i=>(done[i]?['#ffcf84','#d5c2ff','#63ebcd','#ffb595']:['#e6aa79','#b595e3','#79bada','#de917f'])[i];
 const nucleo=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="19" ry="24" fill="#8467a8" stroke="#d9c6ef" stroke-width="2"/>
  <ellipse cx="${x+4}" cy="${y-6}" rx="7" ry="8" fill="#553f81"/>`;
 const membranas=`<path d="M108 85Q260-34 412 85Q263 142 108 85Z" fill="#204469" stroke="#65aecf" stroke-width="3.5"/>
  <path d="M126 82Q260 128 394 82" fill="none" stroke="#86dcf1" stroke-width="5" stroke-dasharray="2 5"/>
  <path d="M104 176H245Q314 176 316 108Q321 176 376 176H416V192H104Z" fill="#286079" stroke="#97cde8" stroke-width="2"/>`;
 const g=`<path d="M199 188V164M190 155L199 164L208 155" fill="none" stroke="#98cfe2" stroke-width="6" stroke-linecap="round"/>
  <path d="M199 94Q183 113 199 126T199 154" fill="none" stroke="${c(0)}" stroke-width="9" stroke-linecap="round"/>
  ${serie(6,i=>`<circle cx="${i%2?209:187}" cy="${106+i*8}" r="6" fill="${c(0)}"/>`)}`;
 const f=`<path d="M306 91Q321 90 327 101L331 136L316 153L300 136Z" fill="${c(1)}" stroke="#624d82" stroke-width="2"/>
  <path d="M310 97V127M317 95V135M324 99V127" stroke="#efdeff" stroke-width="3" stroke-linecap="round"/>`;
 const union=`<path d="M51 267Q47 219 92 222Q115 214 132 230Q160 211 186 227Q228 205 246 248Q258 288 228 305Q202 319 182 304Q154 321 128 304Q94 318 71 301Z" fill="#235472" stroke="${c(2)}" stroke-width="3"/>
  ${nucleo(97,267)+nucleo(152,264)+nucleo(207,265)}`;
 const corte=`<g transform="translate(362 269)">
  <circle r="66" stroke="${c(3)}" stroke-width="3" fill="#723e5c"/>
  ${serie(14,i=>`<g transform="rotate(${i*360/14})"><ellipse cy="-45" rx="12" ry="18" fill="#c27381" stroke="#f5b8a8" stroke-width="2"/><ellipse cy="-47" rx="5" ry="7" fill="#714568"/></g>`)}
  <circle r="28" fill="#103049"/>
  <path d="M-22 -16Q-2 -38 23 -15Q12 -3 27 3Q21 35-11 24Q-32 15 -26 1Q-6 13 -6 1Q-3-15-22-16Z" fill="#f1d198" stroke="#fff0c6" stroke-width="2"/>
 </g>`;
 return membranas+guias(done,active,labels,[
  ['Proteína G',46,100,199,129,112,g],['Proteína F',474,100,316,124,411,f],
  ['Sincitio',49,342,121,278,83,union],['Bronquiolitis',471,342,374,282,439,corte]
 ]);
}

// Viñetas para comparar estructura y manifestaciones. Cada ilustración
// corresponde a una consigna independiente y puede elegirse directamente.
function paneles(done,active,labels,filas){
 return filas.map(([nombre,dibujo],i)=>{
  const ok=done[i],ver=labels&&ok,foco=active===i,c=foco?oro:ok?menta:'#456688';
  return grupo(i,nombre,ver,`<g transform="translate(0 ${68+i*132})">
    <rect x="10" y="-60" width="500" height="120" rx="18" fill="${foco?'#1b334d':'#0e2239'}" stroke="${c}" stroke-width="${foco?2.5:1.5}"/>
    ${punto(i,45,0,foco,ok)}
    <g transform="translate(208 0)" stroke-linecap="round" stroke-linejoin="round" opacity="${foco||ok?1:.8}">${dibujo}</g>
    ${ver?`<text x="416" y="7" font-size="${nombre.length>14?16:19}" font-weight="600" text-anchor="middle" fill="#e4fff6">${nombre}</text>`:''}
  </g>`);
 }).join('');
}
const filamento='<path d="M-99 0q12-44 25 0t25 0t25 0t25 0t25 0t25 0t25 0t25 0" stroke="#ddb0ed" stroke-width="6" fill="none"/>';
const segmentos=n=>`<ellipse rx="110" ry="47" fill="#1a435c" stroke="#62bed7" stroke-width="5"/>
 ${serie(n,i=>{
  const x=(i-(n-1)/2)*22,h=65-32*(x/82)**2;
  return `<g transform="translate(${x} ${-h/2})">
   <rect x="-8" width="16" height="${h}" rx="8" fill="#152741" stroke="#7594b8"/>
   <path d="M0 5q-10 ${h/9} 0 ${(h-10)/4}t0 ${(h-10)/4}t0 ${(h-10)/4}t0 ${(h-10)/4}" stroke="#e5baff" stroke-width="4" fill="none"/>
  </g>`;
 })}`;
const union=`<path d="M-106-27Q-18-49 0-16Q19-49 106-27M-106 23Q-18 1 0 30Q19 1 106 23" fill="none" stroke="#8acbe1" stroke-width="9"/>
 <path d="M-15-27L0-17L15-27L11 19L0 29L-11 19Z" fill="#c399e9" stroke="#f4daf9" stroke-width="2"/>
 <path d="M-59-13V-2M-65-8L-59-2L-53-8M59-13V-2M53-8L59-2L65-8" stroke="#ffd19a" stroke-width="4" fill="none"/>`;
function molecula(x,forma){
 return `<g transform="translate(${x} 0)"><path d="M-47 27H47" stroke="#68bad6" stroke-width="10"/><path d="M0 27V-6" stroke="#ffd18a" stroke-width="8"/>${forma}</g>`;
}
export function influenzaB(done,active,labels){
 const rama=`<path d="M-100 0H-42V-25H25M-42 0V25H25" fill="none" stroke="#b6cff1" stroke-width="3.5"/>
  <circle cx="-100" r="12" fill="#71c4d6"/><circle cx="-42" r="6" fill="#e1c6f2"/>
  ${labels?`<text x="35" y="-18" fill="#ffcf8b" font-size="19" font-weight="600">Victoria</text>
  <text x="35" y="32" fill="#96ddee" font-weight="650" font-size="18">${done[1]?'Yamagata':'?'}</text>`:
  '<path d="M36-25H110M36 25H110" stroke="#7a9bb8" stroke-dasharray="4 5" stroke-width="3"/>'}`;
 return paneles(done,active,labels,[
  ['Orthomyxoviridae',segmentos(8)],['Linaje',rama],
  ['Deriva antigénica',`<g transform="scale(.74)">${silueta(-112,0,0)+flecha(-58,0,13)+silueta(0,0,1)+flecha(52,0,13)+silueta(112,0,2)}</g>`]
 ]);
}
export function influenzaC(done,active,labels){
 const espicula=molecula(0,'<path d="M0-2Q-43-18-20-37Q0-50 20-37Q43-18 0-2Z" fill="#ffbc89" stroke="#ffe0b9" stroke-width="2"/><path d="M0-3V-35M-13-31L-6-10M13-31L6-10" stroke="#994568" stroke-width="3" fill="none"/>');
 const receptor=`<path d="M-94 34H-32M36 34H98M-64 33V0M66 33V0" stroke="#74b3cc" stroke-width="8" fill="none"/>
  <g fill="#d2aaf6" stroke="#e8ddff" stroke-width="2"><circle cx="-64" cy="-4" r="16"/><circle cx="66" cy="-4" r="16"/></g>
  <g fill="#ffce85"><rect x="-74" y="-36" width="20" height="16" rx="5"/><rect x="82" y="-44" width="20" height="16" rx="5" transform="rotate(17 92 -36)"/></g>
  ${flecha(-23,-3,46)}`;
 return paneles(done,active,labels,[
  ['ARN',segmentos(7)],['HEF',`<g transform="translate(-60 0)">${espicula}</g><g transform="translate(65 0) scale(.53 .94)">${union}</g>`],['Esterasa',receptor]
 ]);
}

// HPIV. HN y F aparecen separadas de la viñeta clínica.
// https://pmc.ncbi.nlm.nih.gov/articles/PMC1159152/
export function parainfluenza(done,active,labels){
 const hn=molecula(-25,'<g fill="#ffd28d" stroke="#a86252" stroke-width="2"><circle cx="-12" cy="-24" r="15"/><circle cx="12" cy="-24" r="15"/><circle cx="-10" cy="-7" r="14"/><circle cx="10" cy="-7" r="14"/></g>');
 const contacto=`<path d="M49-25H105M79-24V-4L66 6M79-4L92 6" fill="none" stroke="#84cded" stroke-width="6"/>
  <circle cx="66" cy="9" r="8" fill="#daafe4"/><circle cx="92" cy="9" r="8" fill="#daafe4"/>`;
 const crup=`<path d="M-93-37Q-80-21-82 6V42M-34 42V6Q-36-21-23-37" fill="#0a182a" stroke="#9fcade" stroke-width="8"/>
  ${flecha(-12,0,28)}
  <path d="M23-37Q36-21 34 6V42M82 42V6Q80-21 93-37" fill="#0a182a" stroke="#9fcade" stroke-width="8"/>
  <path d="M30-32Q74-17 38 26Q38-12 30-32M86-32Q42-17 78 26Q78-12 86-32" fill="#ee998e" stroke="#ffc498" stroke-width="2"/>`;
 return paneles(done,active,labels,[['HN',hn+contacto],['Proteína F',union],['Crup',crup]]);
}
// Distinguir genes y segmentos. El ICTV registra ocho genes en una única
// molécula (https://ictv.global/report/chapter/pneumoviridae/pneumoviridae/metapneumovirus).
export function metapneumovirus(done,active,labels){
 const familia=`<path d="M-70 3V-31H70V3" stroke="#c6d8ef" stroke-width="3.5" fill="none"/>
  <circle cy="-31" r="12" fill="#d8b8ef"/>
  ${[-1,1].map(d=>`<g transform="translate(${70*d} 17)">
   <circle r="26" fill="${d<0?'#326381':'#5e437d'}" stroke="${d<0?'#81cdea':'#e6b1fa'}" stroke-width="3"/>
   <path d="M-16 0Q-9-20 0 0T16 0" stroke="#e6bbfa" fill="none" stroke-width="3"/>
  </g>`).join('')}`;
 const genes=`<path d="M-122 0H122" stroke="#e6cfeb" stroke-width="5"/>
  ${serie(8,i=>`<rect x="${-113+24*i}" y="-19" width="${i===7?58:19}" height="38" rx="5" fill="${i%2?'#276083':'#684a83'}" stroke="${i%2?'#79c9ee':'#ddaaf1'}" stroke-width="2"/>`)}`;
 return paneles(done,active,labels,[['Pneumoviridae',familia],['ARN',filamento],['Ocho genes',genes]]);
}
export function rinovirus(done,active,labels){
 const particula=`<g fill="#215779" stroke="#8dd4f1" stroke-width="2.5">
   <path d="M-47 0L-24-42H24L47 0L24 42H-24Z"/>
   <path d="M-47 0L-24-3L-24-42L0-22L24-42L24-3L47 0L0 27L24 42M-24 42L0 27L-24-3L0-22L24-3L0 27" fill="#436794"/>
 </g>`;
 const perfil=`<path d="M-25 46L-26 24L-46 22L-50 5L-63 0L-50-19Q-45-50-6-48Q55-39 38-1Q33 14 17 24L17 46" fill="#475575" stroke="#8db9dc" stroke-width="3"/>
  <path d="M-51-2Q-18-18-11-9L-7 9L-22 11L-7 17V42" fill="none" stroke="#ffb18d" stroke-width="8"/>
  <path d="M-80 2q-13 21 0 22q13-1 0-22Z" fill="#7ed4ee"/>
  <circle cx="-33" cy="-22" r="3.8" fill="#c9e2ef"/>`;
 return paneles(done,active,labels,[['Picornaviridae',particula],['ARN',filamento],['Resfrío común',perfil]]);
}
