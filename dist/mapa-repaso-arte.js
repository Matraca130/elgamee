import {chagas} from './mapa-repaso-chagas.js?v=recorrido-1';
import {hidatidosis} from './mapa-repaso-hidatidosis.js?v=recorrido-1';
import {sistemas} from './mapa-simular-datos.js';

// El nombre de cada condición se comparte con el simulador. La escena
// seleccionada en el relato puede ser distinta de la que se compara.
const entradas=Object.fromEntries(Object.entries(sistemas).map(([tema,grupos])=>[
 tema,new Map(grupos.flatMap(g=>g.casos.map(c=>[c.clave,c.entrada])))
]));

// Escenario independiente del zoom y del reloj del mapa. El mismo tiempo da el
// mismo cuadro al pausar, arrastrar, exportar o volver a una pregunta.
// Los esquemas comparativos conservan ambos lados. Al probar otra entrada,
// cambia el foco sin tapar las leyendas ni mover el diagrama.
const encuadres={
 aguda:[200,175,134],cronica:[600,175,134],celula:[194,177,135],sangre:[608,177,135],
 vector:[396,139,110],humano:[245,254,53],oveja:[245,65,56],perro:[712,268,62],
 visceras:[477,261,68],heces:[633,187,87],higado:[111,210,65]
};
export function cuadro(c,tema,i,t,images,clave='',datos){
 // El simulador y el comparador pasan la clave explícita. Al reproducir el
 // relato el caso está en la escena, igual que en mapa-curso-arte.js.
 clave=clave||datos?.escenas[i]?.caso?.clave||'';
 c.save();
 c.beginPath();c.rect(0,0,800,380);c.clip();
 const fondo=c.createRadialGradient(380,150,10,380,150,480);
 fondo.addColorStop(0,'#25355a');fondo.addColorStop(.72,'#151f38');fondo.addColorStop(1,'#0c1529');
 c.fillStyle=fondo;c.fillRect(0,0,800,380);
 for(let j=1;j<=60;j++){
  const x=(j*673)%800,y=(j*223)%380;
  c.beginPath();c.arc(x,y,1+j%4,0,Math.PI*2);
  c.fillStyle=j%3?'#90caff16':'#8fd7ff26';c.fill();
 }
 c.lineJoin=c.lineCap='round';
 (tema==='chagas'?chagas:hidatidosis)(c,i,t,images,clave,entradas[tema]?.get(clave));
 if(Object.hasOwn(encuadres,clave)){
  const [x,y,r]=encuadres[clave],avance=1-(1-Math.min(1,t*5))**3;
  // Cerrar el círculo desde cero evita que algunos renderizadores traten
  // los extremos coincidentes de la vuelta completa como un arco vacío.
  const inicio=avance===1?0:-Math.PI/2;
  c.beginPath();c.arc(x,y,r,inicio,inicio+Math.PI*2*avance);
  c.strokeStyle='#11172d';c.lineWidth=8;c.stroke();
  c.strokeStyle=tema==='chagas'?'#7cf4dc':'#ffe599';c.lineWidth=4.5;c.stroke();
 }
 c.restore();
}
