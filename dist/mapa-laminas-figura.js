import {icono} from './mapa-laminas-iconos.js';
import {rotulo} from './mapa-laminas-datos.js';
const letras=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const iris='#79ebd0',oro='#ffd29a',hielo='#92b6dc';
function puntos(n,tipo){
 if(tipo==='ciclo'||tipo==='red'){
  if(n===2)return [[126,194],[394,194]];
  if(n===3)return [[260,71],[397,279],[123,279]];
  if(n===4)return [[120,82],[400,82],[400,298],[120,298]];
  return [[260,58],[414,183],[363,325],[157,325],[106,183]];
 }
 return Array.from({length:n},(_,i)=>[i%2?386:134,44+300*i/(n-1)]);
}
const linea=(d,ok,punta=false)=>`<path d="${d}" fill="none" stroke="${ok?iris:'#48638a'}" stroke-width="2" ${ok?'':'stroke-dasharray="4 5"'} ${punta?'marker-end="url(#lm-next)"':''}/>`;
function pasos(l,done,active,labels){
 const n=l.partes.length,t=l.tipo,ps=puntos(n,t);
 const circular=t==='ciclo'||t==='red',hub=t==='arbol'||t==='red';
 let raiz=`<defs><marker id="lm-next" orient="auto" markerWidth="6" markerHeight="7" refX="5" refY="3"><path d="M0 0L6 3 0 6" fill="#91b6df"/></marker></defs>`;
 if(circular)raiz+='<ellipse cx="260" cy="191" rx="183" ry="154" fill="none" stroke="#4c6887" stroke-opacity=".48" stroke-dasharray="1 8"/>';
 if(!circular)raiz+=linea('M260 44V344',false);
 const tramos=ps.map(([x,y],i)=>{
  const ok=done[i];
  if(t==='red')return linea(`M260 190L${x} ${y}`,ok);
  if(t==='ciclo'){
   const [a,b]=ps[(i+1)%n],r=Math.atan2(b-y,a-x);
   return linea(`M${x} ${y}L${a-Math.cos(r)*43} ${b-Math.sin(r)*43}`,ok,true);
  }
  return linea(`M260 ${y}H${x+(i%2?-40:40)}`,ok,hub)+`<circle cx="260" cy="${y}" r="5" fill="${ok?iris:hielo}"/>`;
 }).join('');
 const centro=circular&&n>2?`<g><circle cx="260" cy="190" r="37" fill="#0f1f33" stroke="#345478"/><circle cx="260" cy="190" r="30" stroke="#5480af" fill="none" stroke-dasharray="2 5"/>
 ${l.imagen?`<image href="${l.imagen}" x="234" y="164" width="52" height="52"/>`:`<g transform="translate(236 166)">${icono('nucleo')}</g>`}</g>`:'';
 const nodos=ps.map(([x,y],i)=>{
  const hot=i===active,ok=done[i],c=hot?oro:ok?iris:hielo,name=letras(rotulo(l.partes[i][0])),ver=labels&&ok;
  const lado=x>260?-1:1;
  return `<g data-part="${i}" tabindex="0" role="button" aria-label="Zona ${i+1}${ver?' · '+name:''}" transform="translate(${x} ${y})">
   <circle r="39" fill="${c}" opacity="${hot?.19:.065}"/><circle r="32" fill="#0d2037" stroke="${c}" stroke-width="${hot?2.8:1.4}"/>
   <g transform="translate(-22 -22) scale(.9167)">${icono(l.partes[i][5])}</g>
   <circle cx="${lado*29}" cy="-24" r="14" fill="${c}"/><text x="${lado*29}" y="-19" font-size="15" text-anchor="middle" fill="#071a28" font-weight="750">${ok&&labels?'✓':i+1}</text>
   ${ver?`<text x="0" y="${y>340?46:54}" text-anchor="middle" font-size="${Math.max(12,Math.min(18,310/name.length))}" fill="#ecf8ff" stroke="#0a1426" stroke-width="5" paint-order="stroke" font-weight="650">${name}</text>`:''}
  </g>`;
 }).join('');
 return raiz+tramos+centro+nodos;
}
export function figura(l,done,active,labels,inicio=true){
 const obra=l.dibujar?l.dibujar(done,active,labels,inicio):pasos(l,done,active,labels);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 400" role="group" aria-label="Lámina interactiva" class="lm-dibujo">${obra}</svg>`;
}
