import {chagas} from './mapa-repaso-chagas.js';
import {hidatidosis} from './mapa-repaso-hidatidosis.js';

// Escenario independiente del zoom y del reloj del mapa. El mismo tiempo da el
// mismo cuadro al pausar, arrastrar, exportar o volver a una pregunta.
export function cuadro(c,tema,i,t,images){
 c.save();
 c.beginPath();c.rect(0,0,800,380);c.clip();
 const fondo=c.createRadialGradient(380,150,10,380,150,480);
 fondo.addColorStop(0,'#25355a');fondo.addColorStop(.72,'#151f38');fondo.addColorStop(1,'#0c1529');
 c.fillStyle=fondo;c.fillRect(0,0,800,380);
 for(let j=1;j<=60;j++){
  const x=(j*673+28*t)%800,y=(j*223+8*Math.sin(j+t*6))%380;
  c.beginPath();c.arc(x,y,1+j%4,0,Math.PI*2);
  c.fillStyle=j%3?'#90caff16':'#8fd7ff26';c.fill();
 }
 c.lineJoin=c.lineCap='round';
 (tema==='chagas'?chagas:hidatidosis)(c,i,t,images);
 c.restore();
}
