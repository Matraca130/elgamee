// Dibujos esquemáticos de la cursada. El SVG solo recibe estados, posiciones
// y claves del catálogo. Las respuestas del estudiante quedan en el panel.
import {icono} from './mapa-laminas-iconos.js';

const fondo='#0c1b2f',verde='#7ceacc',oro='#ffd19b',azul='#b0cae8';
const texto=(x,y,t,c='#eaf4ff',tam=20)=>`<text x="${x}" y="${y}" font-size="${tam}" fill="${c}">${t}</text>`;
const grupo=(x,y,figura,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${figura}</g>`;
const base=figura=>`<g font-family="system-ui,sans-serif" font-weight="650" stroke-linecap="round" stroke-linejoin="round" text-anchor="middle">${figura}</g>`;
const zona=(i,activa,nombre,interior)=>
 `<g data-part="${i}" role="button" tabindex="0" aria-pressed="${activa}" aria-label="Zona ${i+1}${nombre?'. '+nombre:''}">${interior}</g>`;
const marca=(i,c,activa,ver)=>
 (activa?`<circle r="25" fill="${fondo}" stroke="${c}" stroke-width="2"/>`:'')+
 `<circle r="19" fill="${c}"/>${texto(0,7,ver?'✓':i+1,fondo)}`;

// Tres situaciones. No representan tiempos de aparición exactos ni separan
// rígidamente las respuestas IgM e IgG. GP 147–149, CDC Pink Book, cap. 9.
export function broteVha(done,active,labels){
 const capsida='<path d="M0-9L8-4V5L0 9L-8 5V-4ZM0-9L-4 3H4ZM-8 5L-4 3L0 9L4 3L8 5" fill="#215668" stroke="#a0f2dd" stroke-width="1.6"/>';
 const vaso=`<path d="M-37-36H37L28 39H-28Z" stroke="#bae0fc" fill="#163a5c" stroke-width="3"/>
  <path d="M-30-9Q-17-16 0-9T30-9L24 34H-24Z" fill="#287585"/>
  <path d="M-27-6Q-11-11 0-6T27-6" stroke="#9bf1fa" fill="none" stroke-width="3"/>
  ${grupo(-20,-44,icono('agua'),.8)}${grupo(11,16,capsida)}${grupo(-12,13,capsida,.83)}`;
 const higado=grupo(-60,-47,icono('higado'),2)+grupo(18,-9,icono('sangre'),1.1);
 const proteccion=grupo(-51,-46,icono('escudo'),1.9)+grupo(8,-10,icono('anticuerpo'),1.2);
 const tabla=['Fecal-oral','IgM anti-VHA','IgG anti-VHA'].map((nombre,i)=>{
  const activa=i===active,ver=done[i]&&labels,c=activa?oro:done[i]?verde:azul;
  const y=70+130*i,escena=[vaso,higado,proteccion][i];
  const fila=`<rect x="14" y="-56" width="492" height="112" rx="20" stroke="${c}" stroke-width="${activa?2.8:1.4}" fill="${activa?'#21344c':'#11253c'}"/>
   ${grupo(95,0,escena)}<path d="M160 0H206" fill="none" stroke="${c}" stroke-width="2"/>
   ${grupo(221,0,marca(i,c,activa,ver))}
   ${texto(377,-10,['Brote','Síntomas','Seguimiento'][i],c,18)}
   ${ver?texto(377,24,nombre,verde,24):'<path d="M301 21H453" stroke="#67819a" stroke-width="2" stroke-dasharray="3 6"/>'}`;
  return zona(i,activa,ver&&nombre,grupo(0,y,fila));
 }).join('');
 return base('<path d="M221 77V328" stroke="#88aac8" stroke-width="3"/>'+tabla);
}

// La rama inferior derecha supone viremia previa y ausencia de reexposición.
// Son ejemplos de interpretación, no un algoritmo clínico. GP 162–163, CDC VHC.
export function evidenciaVhc(done,active,labels){
 const ramas=`<path d="M260 148V160Q260 173 246 173H146Q132 173 132 187V202 M260 160Q260 173 274 173H374Q388 173 388 187V202" fill="none" stroke="#93b3d3" stroke-width="3"/>
  <circle cx="260" cy="166" r="5" fill="${azul}"/>`;
 const muestra=`<circle r="41" fill="#442839" stroke="#f2b6ac" stroke-width="2"/>
  <ellipse cx="-19" cy="15" rx="9" ry="5" fill="#ac485d" stroke="#ff9a97" stroke-width="2"/>
  <ellipse cx="17" cy="-18" rx="10" ry="6" fill="#ac485d" stroke="#ff9a97" stroke-width="2"/>
  ${grupo(-29,-29,icono('anticuerpo'),.57)}${grupo(1,3,icono('anticuerpo'),.64)}`;
 const casos=['Anti-VHC','Infección actual','Infección resuelta'].map((nombre,i)=>{
  const activa=i===active,ver=labels&&done[i],c=activa?oro:done[i]?verde:azul;
  const panel=(w,h)=>`<rect x="${-w/2}" y="0" width="${w}" height="${h}" rx="19" stroke="${c}" stroke-width="${activa?2.8:1.4}" fill="${activa?'#22344b':'#11253c'}"/>`;
  const pendiente='<path d="M-64 0H64" fill="none" stroke="#7899b6" stroke-width="2" stroke-dasharray="3 6"/>';
  const ficha=marca(i,c,activa,ver);
  if(i===0)return zona(i,activa,ver&&nombre,grupo(260,18,panel(398,130)+
   grupo(-125,65,done[0]?muestra:grupo(-39,-39,icono('sangre'),1.62))+
   grupo(-37,65,ficha)+texto(82,53,'Tamizaje reactivo',c,18)+
   (ver?texto(82,88,nombre,verde,23):grupo(82,85,pendiente))));
  const viremia=i===1?`<path d="M-29 0q5 -11 10 0t10 0t10 0t10 0t10 0t10 0" stroke="#83efde" stroke-width="3.3" fill="none"/>`:'';
  const dibujo=done[i]?muestra+viremia:grupo(-38,-38,icono('prueba'),1.58);
  return zona(i,activa,ver&&nombre,grupo(i===1?132:388,202,panel(236,181)+
   grupo(-70,59,ficha)+grupo(29,59,dibujo)+
   texto(0,128,i===1?'Caso A':'Caso B',c,17)+
   (ver?texto(0,160,nombre,verde,20):grupo(0,157,pendiente))));
 }).join('');
 return base(ramas+casos);
}

export const tablaVhb=(perfiles,marcadores,patrones)=>construir=>(done,active,labels)=>{
 const xs=[198,282,373,464];
 const cabecera=marcadores.map((m,j)=>{
  const [a,b]=(labels?m:String(j+1)).split(' ');
  return `<text x="${xs[j]}" y="${b?27:39}">${a}${b?`<tspan x="${xs[j]}" dy="22">${b}</tspan>`:''}</text>`;
 }).join('');
 const filas=patrones.map((fila,i)=>{
  const foco=active===i,acierto=labels&&done[i];
  const borde=foco?'#ffdc97':acierto?'#69efc4':'#486689';
  const nombre=labels&&(construir||acierto)?perfiles[i][0].split('|')[0]:'Perfil '+(i+1);
  // La consigna da el nombre o los signos, nunca ambos antes de aprobar la
  // fila. En el repaso oculto tampoco quedan claves en la descripción oral.
  const verSignos=labels&&(!construir||acierto);
  const descripcion=verSignos?marcadores.map((m,j)=>m+(fila[j]==='+'?' positivo':' negativo')).join(', '):'';
  const signos=xs.map((x,j)=>{
   if(!verSignos)return `<circle cx="${x}" cy="33" r="20" fill="#0c1c30" stroke="#7998b8" stroke-dasharray="4 4" stroke-width="1.8"/>`;
   const pos=fila[j]==='+';
   return `<g transform="translate(${x} 33)">
    <circle r="20" fill="${pos?'#15504e':'#1c3046'}" stroke="${pos?'#6de9cc':'#7192af'}"/>
    <path d="M-8 0H8${pos?' M0 -8V8':''}" fill="none" stroke="${pos?'#a5ffe1':'#c7daf1'}" stroke-linecap="round" stroke-width="4"/>
   </g>`;
  }).join('');
  return `<g data-part="${i}" tabindex="0" role="button" aria-pressed="${foco}" aria-label="Zona ${i+1}. ${nombre}. ${descripcion}" transform="translate(0 ${65+i*75})">
   <rect x="8" width="504" height="66" rx="14" fill="${foco?'#26334a':'#101f32'}" stroke="${borde}" stroke-width="${foco?2.8:1.4}"/>
   <circle cx="32" cy="33" r="15" fill="${foco?borde:'#081424'}" stroke="${borde}"/>
   <text x="32" y="39" fill="${foco?'#122233':acierto?'#69efc4':'#e0edff'}">${acierto?'✓':i+1}</text>
   <text x="54" y="39" text-anchor="start" font-size="17" fill="${acierto?'#9bf6d8':'#e3eeff'}">${nombre}</text>
   ${signos}
  </g>`;
 }).join('');
 return `<g font-family="system-ui,sans-serif" font-size="18" font-weight="600" text-anchor="middle" fill="#e1efff">
  <text x="84" y="39">VHB</text>${cabecera}
  ${filas}
  ${labels?'<text x="260" y="387" fill="#c5d9ef" font-size="17">+ reactivo  ·  − no reactivo</text>':''}
 </g>`;
};

// GP Cursada 2025, pp. 152–155 y CDC, tabla de vigilancia 3-1.
// Curvas cualitativas en el caso con intervalo de ventana. La altura de
// una curva no se compara con la otra. La IgM se pregunta por separado.
export function ventanaVhb(done,active,labels){
 const curvas=['M29 248C57 245 51 90 110 90S152 215 186 248',
  'M186 138V123H334V138',
  'M334 248C389 233 357 101 487 102'];
 const zona=curvas.map((trazo,i)=>{
  const nombre=['HBsAg','Ventana serológica','Anti-HBs'][i];
  const foco=active===i,ver=done[i]&&labels,x=105+155*i;
  const tinta=foco?'#ffdb96':done[i]?'#83e9ce':'#b5cbe6';
  const paleta=['#ffb690','#b89af7','#6cdccf'];
  const lineas=nombre.split(' '),ancla=[90,123,123][i];
  return `<g data-part="${i}" tabindex="0" role="button" aria-pressed="${foco}" aria-label="Zona ${i+1}${ver?'. '+nombre:''}">
   <rect x="${x-75}" y="61" width="150" height="294" rx="16" fill="${tinta}" fill-opacity="${foco?.09:.025}"/>
   <path d="${trazo}" stroke="${paleta[i]}" stroke-linecap="round" stroke-width="${i===1?3:5}" fill="none"/>
   <path d="M${x} ${ancla}V273" stroke="${tinta}" stroke-width="2" stroke-dasharray="4 6"/>
   <circle cx="${x}" cy="${ancla}" r="5" fill="${paleta[i]}" stroke="#0c1928" stroke-width="2"/>
   ${foco?`<circle cx="${x}" cy="283" r="24" fill="none" stroke="${tinta}" stroke-width="2"/>`:''}
   <circle cx="${x}" cy="283" r="18" fill="${tinta}"/><text x="${x}" y="290" fill="#112338">${ver?'✓':i+1}</text>
   ${ver?lineas.map((t,j)=>`<text x="${x}" y="${327+j*21}" fill="#d5fff6">${t}</text>`).join(''):''}
  </g>`;
 }).join('');
 return `<g text-anchor="middle" font-family="system-ui,sans-serif" font-size="19" font-weight="650" fill="#dceeff">
  <text x="260" y="36">Recuperación típica · sin escala</text>
  <path d="M25 248H495l-10 -6m10 6-10 6" stroke="#8ea9c6" stroke-width="2" fill="none"/>
  ${zona}<text x="260" y="384" fill="#b9d0e8" font-size="17">Tiempo desde la infección</text>
 </g>`;
}
