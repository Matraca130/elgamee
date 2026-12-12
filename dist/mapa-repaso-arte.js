import {chagas} from './mapa-repaso-chagas.js?v=sistema-1';
import {hidatidosis} from './mapa-repaso-hidatidosis.js?v=sistema-1';

// Escenario independiente del zoom y del reloj del mapa. El mismo tiempo da el
// mismo cuadro al pausar, arrastrar, exportar o volver a una pregunta.
// Los esquemas comparativos conservan ambos lados. Al probar otra entrada,
// cambia el foco sin tapar las leyendas ni mover el diagrama.
const encuadres={
 aguda:[200,175,134],cronica:[600,175,134],celula:[194,177,135],sangre:[608,177,135],
 humano:[245,254,53],oveja:[245,65,56]
};
export function cuadro(c,tema,i,t,images,clave=''){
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
 (tema==='chagas'?chagas:hidatidosis)(c,i,t,images);
 if(Object.hasOwn(encuadres,clave)){
  const [x,y,r]=encuadres[clave],avance=1-(1-Math.min(1,t*5))**3;
  c.strokeStyle=tema==='chagas'?'#7cf4dc':'#ffe599';c.lineWidth=3.5;
  c.beginPath();c.arc(x,y,r,-Math.PI/2,-Math.PI/2+Math.PI*2*avance);c.stroke();
 }
 c.restore();
}
