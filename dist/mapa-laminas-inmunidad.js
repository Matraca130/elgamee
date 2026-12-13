// Tres fuentes de protección. CDC Pink Book, cap. 1, «Types of Immunity».
// El camino superior se inicia con un antígeno. En los demás se transfiere
// un anticuerpo ya formado. Las formas y el color se conservan de punta a punta.
import {icono} from './mapa-laminas-iconos.js';

const anticuerpo=(x,y,k=1,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">
 <path d="M-9 -10L0 0V12M0 0L9 -10" stroke="#96ecf2" stroke-width="4" fill="none"/>
 <path d="M-9 -10l3 3M9 -10l-3 3" stroke="#ffd587" stroke-width="4"/></g>`;
const antigeno=(x,y)=>`<path d="M${x} ${y-9}l9 15h-18z" fill="#ec8d7e" stroke="#ffd2a3" stroke-width="1.7"/>`;
const frasco=contenido=>`<path d="M96 -27v8l-10 7v38q0 7 7 7h38q7 0 7-7v-38l-10-7v-8Z" fill="#234560" stroke="#c3e8f6" stroke-width="2.4"/>
 <rect x="92" y="-37" width="40" height="11" rx="3" fill="#789abe" stroke="#c9dff3" stroke-width="2"/>
 <path d="M89 -3q14 -5 24 0t22 0v29q0 4-5 4H94q-5 0-5-4Z" fill="#247387"/>${contenido}`;

export function inmunizacion(done,active,labels){
 const vias=[
  ['Activa artificial',frasco(antigeno(103,8)+antigeno(122,19)),
   antigeno(201,0),`<g transform="translate(249 -27) scale(1.2)">${icono('celula')}</g>
   <g transform="translate(284 -39) scale(.66)">${icono('tiempo')}</g>`],
  ['Pasiva artificial',frasco(anticuerpo(103,9,.74,-16)+anticuerpo(123,17,.82,33)),
   anticuerpo(201,0),`<g transform="translate(249 -27) scale(1.2)">${icono('persona')}</g>`],
  ['Pasiva natural',`<g transform="translate(70 -40) scale(1.72)">${icono('placenta')}</g>`,
   anticuerpo(201,0),`<circle cx="278" cy="0" r="37" fill="#183852" stroke="#87b9de" stroke-width="2"/>
    <circle cx="276" cy="-13" r="14" fill="#df999d" stroke="#ffd4ae" stroke-width="2.5"/>
    <path d="M265 -7Q248 12 268 24Q281 34 296 16L284 10L276 14L273 2L292 4"
     stroke="#ffd4ae" stroke-width="6" fill="#df999d"/>`]
 ];
 return `<g stroke-linecap="round" stroke-linejoin="round" font-family="system-ui,sans-serif">
  ${vias.map(([nombre,origen,transferencia,destino],i)=>{
    const ver=labels&&done[i],color=i===active?'#ffd198':done[i]?'#69e8ce':'#a2bdda';
    return `<g transform="translate(0 ${74+126*i})" data-part="${i}" role="button" tabindex="0" aria-label="Zona ${i+1}${ver?' · '+nombre:''}">
     <rect x="9" y="-55" width="502" height="110" rx="20" stroke="${color}" stroke-opacity="${i===active?1:.32}" fill="${i===active?'#1c344b':'#102039'}"/>
     <circle cx="43" r="19" fill="#0d1c2b" stroke="${color}" stroke-width="2"/>
     ${i===active?'<circle cx="43" r="25" stroke="#ffd198" stroke-dasharray="3 5" fill="none"/>':''}
     <text x="43" y="7" font-size="20" font-weight="700" fill="${color}" text-anchor="middle">${i+1}</text>
     ${origen}
     <path d="M154 0H182M220 0H240l-6-6m6 6-6 6" stroke="${color}" stroke-width="2.5" fill="none"/>
     ${transferencia}${destino}
     <path d="M332 -34v68" stroke="#415b74" stroke-dasharray="2 5"/>
     ${ver?`<text x="421" y="6" text-anchor="middle" font-size="18" font-weight="600" fill="#e7fffa">${nombre}</text>`:
       '<path d="M360 6H484" stroke="#5e7d9a" stroke-width="2" stroke-dasharray="4 6"/>'}
    </g>`;
  }).join('')}</g>`;
}
