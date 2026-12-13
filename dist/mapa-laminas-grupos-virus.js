// Dibujos esquemáticos originales para las cuatro consignas de virus.
// Las ubicaciones de la guía son orientativas, no mapas de prevalencia.
import {laminas} from './mapa-laminas-grupos.js';

const azul='#8acff7',rojo='#fd858a',oro='#ffce8b',verde='#77edd5';
const g=(x,y,obj)=>`<g transform="translate(${x} ${y})">${obj}</g>`;
const c=(x,y,r,f,b='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${b}" stroke-width="${w}"/>`;
const p=(d,t,w=3,f='none')=>`<path d="${d}" stroke="${t}" stroke-width="${w}" fill="${f}"/>`;
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const marco=arte=>`<g stroke-linecap="round" stroke-linejoin="round" text-anchor="middle" font-weight="650">${arte}</g>`;

function ejercicio(id,escena){
 const nombres=laminas.find(l=>l.id===id).partes.map(parte=>parte[0].split('|')[0]);
 return (done,active,labels)=>{
  function zona(i,x,y,arte){
   const hot=i===active,ok=done[i],nombre=nombres[i],mostrar=ok&&labels,t=hot?oro:ok?verde:azul;
   return `<g data-part="${i}" role="button" tabindex="0" aria-label="Zona ${i+1}${mostrar?' · '+nombre:''}">${arte(t,ok,hot)}
   ${g(x,y,c(0,0,26,'transparent',hot?oro:'none')+c(0,0,19,hot||ok?t:'#112a43',t)+
     `<text y="7" fill="${hot||ok?'#091b2a':'#e2f6ff'}" font-size="20">${i+1}</text>`+
     (mostrar?`<text y="51" font-size="${nombre.length>12?16:19}" fill="#ecfffe">${nombre}</text>`:p('M-42 46h84','#4c6b89',2)))}
   </g>`;
  }
  return marco(escena(zona,done));
 };
}

function columnas(artes){
 return zona=>artes.map((arte,i)=>{
  const x=260+(i-(artes.length-1)/2)*(500/artes.length);
  return zona(i,x,285,(t,ok,hot)=>g(x,0,
   `<rect x="-79" y="40" width="158" height="321" rx="30" fill="${hot?'#193851':'#10263c'}" stroke="${hot||ok?t:'#294663'}" stroke-width="${hot?2.5:1.5}"/>`+
   c(0,155,69,'#0c1c31','#37567a')+g(0,155,arte(ok))+
   p('M0 224v34',t,2)));
 }).join('');
}

const flavivirus=columnas([
 ok=>p('M-55-24Q0-16 55-24 M-55 14H-12 M11 14H55','#d9778e',8)+
  rep(3,i=>`<ellipse cx="${(i-1)*35}" cy="-4" rx="13" ry="7" fill="#a13354" stroke="${rojo}" stroke-width="4" transform="rotate(${i%2?22:-22} ${(i-1)*35} -4)"/>`)+
  p('M-8 38q0-6 8-15q8 9 8 15a8 8 0 1 1-16 0Z',azul,2,'#319ac5')+
  (ok?rep(4,i=>c(i*25-37,-41,7,[oro,azul,rojo,verde][i])):''),
 ok=>p('M-19-43Q0-30 19-43L49-25L41-5L33-8L33 49H-33V-8L-41-5L-49-25Z',azul,2,'#1f4560')+
  p('M-15 27Q-34 10-22-14L-14-24M15 27Q34 10 22-14L14-24','#547b92',2)+
  (ok?p('M-26 1Q-17-11 2-5L26-2Q28 11 9 13L-19 24Q-32 22-26 1Z',oro,2,'#b55a47')+p('M4-4L1 12',oro,2):c(-3,8,20,'#d5973f55',oro)),
 ok=>`<path d="M-39 9C-65-65 36-75 41-17" stroke="${azul}" stroke-width="2" stroke-dasharray="4 5" fill="none"/>`+
  p(`M-22 49L-21 30C-56 7-43 ${ok?'-37 1-31Q17-30 24-21':'-52 1-52Q27-50 31-33'}Q34-12 33-4L45 10L34 14Q37 40 12 33L9 49`,ok?oro:azul,3,'#5c4560')+
  p('M20 1l7-1M-7 7Q-19-4-20 10Q-17 21-9 17M25 24h9','#ffe0c6',2.5)
]);
function ojo(inflamado){
 return p('M-60 0Q-8-59 59 0Q6 62-60 0Z',inflamado?rojo:azul,2,inflamado?'#f0adaf':'#cfedee')+
  c(0,0,26,'#2b7791','#25455e')+c(0,0,14,'#0c1b31')+c(-8,-12,5,'#deffff');
}
const oculares=columnas([
 ok=>ojo(false)+p('M-13-19L-5-7L-9 3L4 10L10 20M-5-7L9-9L15-16M-9 3L-19 9M4 10L15 5',ok?verde:oro,3)+
  [[-13,-19],[10,20],[15,-16],[-19,9],[15,5]].map(([x,y])=>c(x,y,3,ok?verde:oro)).join(''),
 ok=>c(0,0,54,ok?'#bb5646':'#954d4c','#fda880',3)+
  p('M-21-4Q15-35 38-28M-20-4Q-24-31 -17-44M-20 2Q20 28 39 29M-20 2Q-31 18-28 39M6 17L12 39M10-22L11-40','#772a40',3)+
  c(-21,0,9,'#ffd18c','#ffc6a6')+p('M11-8Q19-26 32-8L28 6L14 7Z',ok?'#ffffca':'#ffd3b3',3,'#ffe9b1')+
  [[7,-14],[34,9],[23,16],[4,5]].map(([x,y])=>c(x,y,4,'#881936')).join(''),
 ok=>ojo(true)+p('M-54 0L-43 6L-29 4M-43 6L-39 15M-52-6L-40-3L-32-12M52 1L39 4L33 13M40 4L30-2M51-5L35-12','#b52948',2)+
 (ok?rep(8,i=>c(19*Math.cos(i*1.9),19*Math.sin(i*1.9),2.8,'#f8f8ff')):'')
]);
const lenti=columnas([
 ok=>c(0,0,52,'#19395d',azul,3)+rep(12,i=>`<g transform="rotate(${i*30})">${p('M0-47V-60',oro,4)}${c(0,-60,5,verde)}</g>`)+
  c(0,0,45,'none','#c2adff',3)+p('M-15-26Q-4-38 7-32L27 18Q21 36-17 30Z',ok?verde:azul,ok?5:3,'#255684')+
  p('M-8-20q-9 7 0 13t0 13t0 14 M1-20q-8 7 1 13t3 13t3 14','#ffa895',3),
 ok=>p('M-36-44L-12-50L-6-44L22-40L39-10L53-13L49-4L31 10L29 22L11 51L-3 53L-13 25L-9 9L-18-3L-35-1L-46-7L-52-22Z M44 22L39 31L38 42L44 36L49 21Z',azul,2,'#356382')+
 (ok?p('M-47-30L-28-31L-20-23L-8-23L-7-11L-18-4L-35-2L-45-8L-50-22Z',oro,2,'#bb774f'):'')
]);

function hanta(zona){
 const mapa=p('M106 21L127 30L140 22L184 45L198 66L221 76L239 61L242 80L208 112L203 142L229 159L213 180L184 186L169 201L136 202L141 222L127 239L137 248L124 271L115 282L128 300L111 321L119 343L103 354L70 346L73 317L63 299L69 268L60 248L64 217L52 191L66 165L59 142L67 108L85 91L84 66L101 55L98 38Z M107 361L144 378L103 378Z',azul,2.5,'#1e4463');
 const marcas=[[79,239,300,'M70 214L79 238L79 266'],[116,48,48,'M102 39L118 37L136 57L113 78L98 64Z'],[178,158,172,'M140 142L185 130L203 155L189 170L151 175Z']];
 return mapa+marcas.map(([x,y,fin,area],i)=>zona(i,381,fin,(t,ok,hot)=>
  `<rect x="263" y="${fin-35}" width="236" height="107" rx="19" fill="${hot?'#193851':'#10263c'}" stroke="${hot||ok?t:'#294663'}"/>`+
  (ok?p(area,t,i?2:10,i?'#3e9d94':'none'):'')+
  p(`M${x} ${y}L246 ${fin}H356`,'#101f36',6)+p(`M${x} ${y}L246 ${fin}H356`,t,2.5)+
  c(x,y,hot?10:7,t,'#0f2540',3))).join('');
}

export const dibujosVirus={
 'grupo-lenti':ejercicio('grupo-lenti',lenti),
 'grupo-flavivirus':ejercicio('grupo-flavivirus',flavivirus),
 'grupo-oculares':ejercicio('grupo-oculares',oculares),
 'grupo-hanta':ejercicio('grupo-hanta',hanta)
};
