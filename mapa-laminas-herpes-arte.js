// Los números y las leyendas se generan desde los datos de la misma lámina.
// Cada agrupación se puede seleccionar tanto por la figura como por el rótulo.
import {icono} from './mapa-laminas-iconos.js';

const serie=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const en=(x,y,svg,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${svg}</g>`;
const linea=(d,c='#92b9d6',w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const punto=(x,y,r,f,c='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
const texto=(x,y,t,tam=18)=>`<text x="${x}" y="${y}" font-weight="600" font-size="${tam}" fill="#dcf9fb" text-anchor="middle">${t}</text>`;
const virus=punto(0,0,21,'#185165','#89eaea',3)+serie(10,i=>`<g transform="rotate(${i*36})">${linea('M0-21V-27','#93ece6',3)}${punto(0,-28,3,'#8cecd2')}</g>`)+
 '<path d="M-12-7 0-14 12-7 12 7 0 14-12 7Z" fill="#635287" stroke="#c3aff8" stroke-width="2"/>'+punto(0,0,5,'#f7c590');
const linfocito=(ok,t=false)=>punto(0,0,48,t?'#323761':'#16465e',t?'#c5a7f7':'#87e7df',3)+
 punto(3,3,34,t?'#65548b':'#33577d',t?'#9f90d5':'#649fcc',2)+
 serie(8,i=>punto(4+22*Math.sin(i*2),3+20*Math.cos(i*2),3,t?'#a18aca':'#81a8d4'))+
 (ok?linea('M-49 1H-62l-6-7m6 7-6 7','#ffcf87',4):'');
const anillo=punto(0,0,14,'none','#f9d983',3)+punto(0,0,9,'none','#f9d983');
const nene=`<path d="M-16-19Q-36-18-40 6L-43 29Q-44 40-35 38L-24 12-21 43H21L24 12 35 38Q44 40 43 29L40 6Q36-18 16-19Z"
 fill="#5a4a69" stroke="#efbfac" stroke-width="2.5"/>${punto(0,-35,20,'#a67175','#efbfac',2.5)}`;
const erupcion=serie(13,i=>punto(15*Math.cos(i*2.6),12+20*Math.sin(i*1.8),i%2?3.5:3,'#f78691','#ffcca7',1.3));

function borde(x,y,w,h,{activa,color}){
 return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="21" fill="${color}" fill-opacity="${activa?.08:.018}" stroke="${color}" stroke-opacity="${activa?.9:.22}" stroke-width="${activa?2:1}"/>`;
}
function fila(z,arte){
 const y=74+126*z.i;
 return z.grupo(42,y,164,y+6,borde(9,y-57,502,114,z)+en(387,y,arte));
}

// Los linfocitos activados y el reservorio de larga duración se distinguen
// del blanco inicial. GP pp. 198 y 207, PMC9529843 y PMC5742800.
function celulas(z){
 const {i,ok}=z;
 if(i===0)return z.grupo(41,40,145,171,
  borde(9,10,248,182,z)+en(181,86,linfocito(ok))+en(84,86,virus)+
  (ok?linea('M113 86h10','#ffcf87',3):''));
 if(i===1)return z.grupo(297,40,388,171,
  borde(265,10,246,182,z)+en(408,86,linfocito(false,true))+
  (ok?serie(8,j=>punto(316+j*6,86+12*Math.sin(j*2),3.5,'#f5b294')):'')+
  linea('M304 108l-24-22 24-22','#f5b294',3));
 return z.grupo(41,236,141,368,
  borde(9,204,502,184,z)+en(142,282,linfocito(false))+
  linea('M170 264 322 230M170 300 322 342','#80a5ca')+
  punto(361,286,69,'#243b60','#8ab3d9',2.5)+
  linea('M327 244q-23 26 10 43t-11 34M344 234q-23 26 10 43t-11 56','#bc9bdf',4)+
  (ok?en(141,283,anillo,.76)+en(388,284,anillo,1.52):''));
}

// Corte de piel y terminación sensitiva. Los dos trayectos corresponden
// a momentos distintos de la infección genital típica. GP pp. 197, 199–200.
function recurrencia(z){
 const {i,ok}=z;
 if(i===0)return z.grupo(44,41,150,47,
  '<path d="M37 116H242V204H37Z" fill="#8d5465" stroke="#e29d95" stroke-width="2"/>'+
  linea('M37 138H242','#fac0a4',8)+linea('M37 115H242','#f5b9b5',5)+
  serie(8,j=>en(51+j*25,171,'<ellipse rx="9" ry="17" fill="#bd717b" stroke="#dc8890"/>'+punto(0,0,4,'#8c536d')))+
  (ok?[[86,16],[121,19],[166,25],[202,12]].map(([x,r])=>
   `<path d="M${x-r} 114a${r} ${r} 0 0 1 ${2*r} 0Z" fill="#77cae2" stroke="#bee9fa" stroke-width="2"/>${punto(x-4,110-r/2,3,'#ebf8ff')}`).join(''):
   '<path d="M67 102Q122 45 213 102" stroke="#ffbf9f" stroke-dasharray="3 6" stroke-width="2" fill="none"/>'));
 if(i===1)return z.grupo(316,41,419,47,
  linea('M145 209Q158 244 232 231L365 193','#ad7c58',8)+
  linea('M154 222Q180 242 232 231L365 193','#ffd492',2)+
  linea('M243 212L318 191l-11-4m11 4-6 9','#f3c590',3)+
  `<ellipse cx="403" cy="177" rx="81" ry="93" fill="#433245" stroke="#bd8a7d" stroke-width="3"/>`+
  serie(8,j=>punto(402+61*Math.cos(j*Math.PI/4),177+71*Math.sin(j*Math.PI/4),9,'#936477','#d99689'))+
  punto(401,171,42,'#a66262','#f5bc91',3)+punto(401,171,25,'#4a385e','#c7a1da')+
  (ok?en(401,171,anillo):''));
 return z.grupo(44,351,174,357,
  linea('M388 217C357 287 241 314 156 273S141 218 107 157M108 157 81 149M108 157 132 142','#aa825e',8)+
  linea('M388 217C357 287 241 314 156 273S141 218 107 157M108 157 81 149M108 157 132 142','#ffd5a3',3)+
  linea('M346 282Q278 321 200 302l8-5m-8 5 5 9','#7edbc4',3)+
  (ok?en(274,280,virus,.56)+en(182,284,virus,.45)+en(128,200,virus,.4):''));
}

function infancia(z){
 const {ok,i}=z;
 if(i===0)return z.grupo(42,42,144,48,
  linea('M55 91V213H471')+texto(51,86,'°C')+
  linea('M60 199H88C100 199 96 116 116 116Q139 97 160 116T198 116T232 116Q249 109 254 160T283 199H465',ok?'#ffae8f':'#94a8c3',4)+
  (ok?serie(4,j=>punto(116+j*39,116,4.5,'#ffcc9c')):''));
 if(i===1)return z.grupo(300,42,405,48,
  en(384,131,nene+(ok?erupcion:''),.98)+
  linea('M384 176V194M376 189l8 8 8-8','#b9ddf4',2));
 return z.grupo(42,309,176,315,
  borde(9,245,502,129,z)+en(334,309,virus)+
  linea('M375 309H400l-7-6m7 6-7 6')+
  en(452,314,nene+(ok?erupcion:''),.88));
}

function tropismo(z){
 const {i,ok}=z;
 if(i===0)return fila(z,
  '<path d="M-102 34Q-80 13-82-17Q-76-53-38-40Q-19-32-16-20L-2-4L-15-1L-12 17Q-13 29-39 27L-43 43" fill="#35405b" stroke="#b2d0e3" stroke-width="2.5"/>'+
  linea('M-13 8H-59Q-67 8-62 32','#e3989a',5)+
  serie(6,j=>punto(-68+j%3*8,-9+Math.floor(j/3)*9,7,'#b98754','#ffd18f',1.4))+
  linea('M-58-5Q-40-2-44 7','#f4c076',3)+
  (ok?en(17,2,icono('agua'),.84):'')+en(74,2,virus,.8));
 if(i===1)return fila(z,en(28,0,linfocito(ok))+en(-69,0,virus));
 return fila(z,en(-55,6,nene+(ok?erupcion:''),.92)+
  linea('M7 36H105M10 30Q24 31 22-17H54Q56 30 78 30H105','#f2b281',3)+
  (ok?serie(6,k=>punto(67+k*6,7+5*Math.sin(k*2),3,'#faa49c')):''));
}

function citomegalovirus(z){
 const {i,ok}=z;
 if(i===0)return fila(z,
  [-1,1].map(k=>en(k*69,0,`<path d="M-20-38V21a20 20 0 0 0 40 0V-38M-26-38H26" fill="#13374b" stroke="#afd5eb" stroke-width="3"/>
   <path d="M-15 3V20a15 15 0 0 0 30 0V3Z" fill="#df985b"/>${texto(0,-11,'IgG',16)}
   ${linea('M-9 17H9'+(k===1?'M0 8V26':''),'#143552',3.5)}`)).join('')+
  linea('M-32 0H32l-7-6m7 6-7 6',ok?'#81ebcc':'#9ab8d6',3));
 if(i===1)return fila(z,en(-108,-38,icono('placenta'),1.58)+
  linea('M-23 0H-9l-6-6m6 6-6 6')+
  en(62,0,linea('M-25-7Q-35-37 1-38Q37-36 28-4Q10 13 9 28Q-1 44-14 32Q-23 20-9 11Q-1 0-10-9Q-16-24 2-25Q22-21 11-9','#fac199',6)+
   (ok?linea('M-53-16Q-42-5-53 6M-66-26Q-47-5-66 16','#9ddaf0',3):'')));
 return fila(z,punto(-16,0,49,'#863b51','#f4af96',2.5)+
  linea('M-36 0Q-17-29 12-31M-22-16Q-6-20 19-10M-36 0Q-13 24 7 30M-24 13Q-12 10 13 19','#e19072',3)+
  punto(-36,0,8,'#f6bd95')+
  (ok?serie(9,j=>punto(-10+j*4,-8+13*Math.sin(j*1.7),4+j%3,j%3?'#ffe4bb':'#ce5359')):''));
}

function asociados(z){
 const {i,ok}=z;
 if(i===0)return fila(z,`<path d="M-100-18H100V35H-100Z" fill="#81576a" stroke="#e59996" stroke-width="2"/>
   <path d="M-100-18Q-54-12-27-27Q0-51 28-27Q60-15 100-18" stroke="#e59996" stroke-width="5" fill="#8a477f"/>`+
   linea('M-98 24H98M-30 24L-55-5M22 24L49-9','#ff9b91',4)+
   (ok?linea('M-31 24L-21-7L-37-15M-21-7L-8-27M13 24V-19L24-24M13-10L1-22','#fc9dad',3):''));
 if(i===1)return fila(z,linea('M-92 0H82M-68 0L-84-26M-68 0L-79 28M64 0L75-26M64 0L80 25M0 0V-36','#78e8d1',3)+
   [[-83,-28],[-80,29],[0,-31],[0,0],[74,-27],[81,27]].map(([x,y],j)=>punto(x,y,j===3||ok?13:7,'#386e68','#8adac5')).join(''));
 return fila(z,
  '<path d="M-8-27Q-20-54-44-23T-76 33Q-79 49-38 36L-5 16ZM8-27Q20-54 44-23T76 33Q79 49 38 36L5 16Z" fill="#90495b" stroke="#ffc09e" stroke-width="3"/>'+
  linea('M0-45V-16L-34 11M0-16L31 10','#c0e7f0',7)+
  (ok?'<path d="M36 20Q62 4 63-8Q95 47 70 47Q43 46 10 25Z" fill="#67b7e1" stroke="#afeaf2" stroke-width="2"/>':''));
}

function familias(z){
 const {i,ok,labels}=z;
 const ramas=[['VHS-1','VHS-2','VVZ'],['VHH-6','VHH-7','CMV'],['VHH-8','VEB']][i];
 const y=74+i*126,a=ramas.length===3?256:307,tinta=ok?'#81edce':'#718eab';
 return z.grupo(85,y,161,y+6,
  linea(`M38 ${y}H67M104 ${y}H114M206 ${y}H${a-40}v-40H${a+105*(ramas.length-1)}`,tinta,2.5)+
  ramas.map((miembro,j)=>{
   const mostrar=labels&&(ok||j<ramas.length-1),x=a+j*105;
   return linea(`M${x} ${y-40}v18`,tinta)+
    `<rect x="${x-41}" y="${y-22}" width="82" height="44" rx="14" fill="#163651" stroke="${mostrar?'#84c6d5':'#6383a1'}" stroke-width="2" ${mostrar?'':'stroke-dasharray="4 5"'}/>`+
    (mostrar?texto(x,y+6,miembro,17):'');
  }).join(''));
}

const escenas={
 'vhs2-recurrencia':recurrencia,'veb-celulas':celulas,'vhh6-infancia':infancia,
 'vhh7-vinculos':tropismo,'cmv-vinculos':citomegalovirus,
 'vhh8-asociaciones':asociados,'herpes-subfamilias':familias
};
export function figuraHerpes({id,partes}){
 const dibujar=escenas[id];
 if(!dibujar)return;
 return (done,active,labels)=>`<g font-family="system-ui,sans-serif" stroke-linecap="round" stroke-linejoin="round">
  ${id==='herpes-subfamilias'?linea('M38 74V326','#6588aa',3):''}
  ${partes.map(([n],i)=>{
   const ok=done[i],activa=active===i,ver=ok&&labels,nombre=n.split('|')[0],color=activa?'#ffd399':ok?'#70e8ce':'#a5beda';
   const grupo=(x,y,tx,ty,arte)=>`<g data-part="${i}" role="button" tabindex="0" aria-label="Zona ${i+1}${ver?', '+nombre:''}">
     ${arte}
     ${punto(x,y,27,'transparent')}
     ${activa?`<circle cx="${x}" cy="${y}" r="25" fill="none" stroke="${color}" stroke-dasharray="3 4" stroke-width="1.5"/>`:''}
     ${punto(x,y,18,'#13213a',color)}
     ${texto(x,y+6,i+1)}
     ${ver?texto(tx,ty,nombre,nombre.length>17?16:18):''}
    </g>`;
   return dibujar({i,ok,activa,labels,color,grupo});
  }).join('')}</g>`;
}
