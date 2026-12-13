import {distribuirDisco} from './mapa-galaxias.js?v=cielos-2';
import {textura} from './mapa-texturas.js?v=cielos-2';
import {masasPorRama,nuevosEstallidos} from './mapa-ramas-galacticas.js';
import {bigBang} from './mapa-big-bang.js?v=cielos-2';
import {proyectarDisco} from './mapa-paralaje.js?v=cielos-2';

// Las hijas nacen en huecos del cielo, incluso al alejar o mover el mapa.
const nidos=[[.31,.135],[.51,.165],[.47,.83],[.69,.855]];
const perfiles=[
 ['#703b9c','#ffa2d2','#ffd8aa',3,1.94,-22],
 ['#365799','#72e7f1','#ffe4af',3,-3.6,21,'pareja'],
 ['#8d4f44','#ffb88f','#fff2dc',2,-4.2,38,'lente'],
 ['#4d47ab','#aea4ff','#ffcf9b',5,2.86,-39]
];
const ceros=()=>[0,0,0,0];

// Domina la rama más extensa de cada sector. Diez temas sueltos nunca
// equivalen a desarrollar una sola idea hasta el umbral.
export function reparto(ramas){
 const masa=ceros(),hijas=ceros(),extra=ceros();
 for(const rama of ramas){
  const s=rama.sector;
  masa[s]=Math.max(masa[s],rama.masa);
  if(rama.masa>=10){
   hijas[s]++;
   extra[s]+=rama.masa-10;
  }
 }
 // Fracciones del radio de la textura, no factores de zoom. Después del
 // Big Bang, la materia nueva alimenta el anillo de la galaxia hija.
 return masa.map((n,i)=>({
  radio:(52+4*Math.min(n,10))/100,
  hija:hijas[i]?Math.min(92,56+7*(hijas[i]-1)+2*extra[i])/100:0
 }));
}

function satelite(cielo,i,perfilPagina){
 const doc=cielo.ownerDocument;
 const marco=doc.createElement('div'),tela=doc.createElement('canvas');
 marco.className='galaxia-hija';
 tela.width=tela.height=cielo.clientWidth<640?164:280;
 marco.append(tela);
 cielo.append(marco);
 if(perfilPagina){
  distribuirDisco(marco,tela,perfilPagina);
  return marco;
 }
 const [x,y]=nidos[i],inclinacion=i%2?.68:.48;
 const [nevoa,gas,centro,bracos,volta,angulo,forma]=perfiles[i];
 const perfil={semente:971+i*179,nevoa,gas,centro,bracos,volta,forma};
 marco.style.left=x*100+'%';marco.style.top=y*100+'%';
 const ctx=tela.getContext('2d');
 proyectarDisco(marco,tela,angulo*Math.PI/180,inclinacion,1,volta>0?1:-1);
 if(ctx)textura(ctx,'disco',perfil);
 return marco;
}

export function evolucion(board,cielo,lejos,cercana,hermana){
 const hijas=[],perfilesActivos=[];
 const contraste=matchMedia('(prefers-contrast: more), (forced-colors: active)');
 const activo=()=>!cielo.ownerDocument.hidden&&!contraste.matches&&
  board.matches('.fx-universo.fx-stars.fx-cosmos.fx-active:not(.fx-hidden,.fx-dense,.dragging,.fx-interacting)');
 let mapa,ramas,estado,cancelar,aparicion;
 function detener(){
  cancelar?.();cancelar=undefined;
  aparicion?.cancel();aparicion=undefined;
 }
 function revisar(){
  if(!activo())detener();
 }
 contraste.addEventListener('change',revisar);
 function actualizar(id,nodos,plan,restaurar=false){
  if(mapa!==id||restaurar){
   detener();mapa=id;ramas=undefined;
  }
  const nuevas=masasPorRama(nodos);
  // Si se pegan varias ramas a la vez, basta una emisión.
  const sector=nuevosEstallidos(ramas,nuevas)[0]?.sector;
  ramas=nuevas;
  const antes=estado;
  estado=reparto(ramas);
  if(antes?.some((valor,i)=>valor.hija&&!estado[i].hija))detener();
  for(let i=0;i<4;i++){
   const {radio,hija}=estado[i];
   const plano=i===0||i===3?cielo:lejos;
   if(radio!==antes?.[i].radio)plano?.style.setProperty('--radio-'+i,String(radio));
   if(hija){
    const perfil=plan?.discos[4+i];
    if(!hijas[i])hijas[i]=satelite(cielo,i,perfil);
    else if(perfil&&perfilesActivos[i]!==perfil)distribuirDisco(hijas[i],hijas[i].firstElementChild,perfil);
    perfilesActivos[i]=perfil;
   }
   if(hijas[i]&&hija!==antes?.[i].hija){
    hijas[i].hidden=!hija;
    hijas[i].style.setProperty('--radio-hija',String(hija));
   }
  }
  if(sector==null||!activo())return;
  const madre=[cercana,lejos?.children[0],lejos?.children[1],hermana][sector];
  if(!madre)return;
  detener();
  const inicio={x:madre.offsetLeft,y:madre.offsetTop};
  const destino=plan?.discos[4+sector];
  const fin={x:(destino?.x??nidos[sector][0])*cielo.clientWidth,y:(destino?.y??nidos[sector][1])*cielo.clientHeight};
  cancelar=bigBang(cielo,inicio,fin,()=>{cancelar=undefined},plan?.ondas[sector]);
  // La opacidad final y el radio dependen de los estilos y del control de tamaño.
  if(!antes?.[sector].hija)aparicion=hijas[sector].animate?.(
   [{opacity:0},{}],{delay:980,duration:790,fill:'backwards',easing:'ease-out'});
 }
 return {actualizar,revisar};
}
