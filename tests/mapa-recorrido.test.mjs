import assert from 'node:assert/strict';
import test from 'node:test';
import {caja,cruza,ruta,trazo} from '../dist/mapa-recorrido.js';

const punto=(x,y)=>({x,y});
const rect=(x,y,w=90,h=40)=>({x,y,l:x-w/2,r:x+w/2,t:y-h/2,b:y+h/2});
const largo=camino=>camino.slice(1).reduce((s,p,i)=>s+Math.hypot(p.x-camino[i].x,p.y-camino[i].y),0);
const borde=(p,c)=>p.x>=c.l&&p.x<=c.r&&p.y>=c.t&&p.y<=c.b&&
 (p.x===c.l||p.x===c.r||p.y===c.t||p.y===c.b);

function comprobar(a,b,obstaculos=[]){
 const camino=ruta(a,b,[a,...obstaculos,b]);
 assert.ok(borde(camino[0],a)&&borde(camino.at(-1),b),'la línea se ancla a ambos bordes');
 for(let i=1;i<camino.length;i++){
  for(const c of obstaculos)assert.ok(!cruza(camino[i-1],camino[i],c,0),'la línea no tapa palabras');
 }
 assert.ok(camino.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
 const d=trazo(camino);
 assert.doesNotMatch(d,/NaN|Infinity|undefined/);
 assert.ok(d.startsWith('M')&&d.endsWith(camino.at(-1).x+' '+camino.at(-1).y));
 return camino;
}

test('Ciclo biológico conecta entrada con deglución boca sin rodear la fila de abajo',()=>{
 const entrada=caja({x:279,y:141,w:52,h:50,n:{parent:'ciclo',side:1},kids:[{}]},'mapa',false);
 const boca=caja({x:1105,y:90,w:170,h:50,n:{parent:'peristaltismo',side:1},kids:[]},'mapa',false);
 const fila=[rect(520,274,195),rect(703,274),rect(845,274),rect(962,274,74),rect(1100,274,128)];
 const camino=comprobar(entrada,boca,fila);
 assert.deepEqual(camino,[punto(334,141),punto(1008,90)]);
 assert.deepEqual(comprobar(boca,entrada,fila),camino.toReversed());
 const ultima=comprobar(fila.at(-1),boca,fila.slice(0,-1));
 assert.equal(ultima.length,2);
 assert.equal(ultima[0].y,fila.at(-1).t);
 assert.equal(ultima[1].y,boca.b);
});

test('Los puntos de entrada y salida reflejan el lado, el tamaño de pantalla y el plegado',()=>{
 for(const compacto of [true,false])for(const side of [-1,1]){
  const q={x:0,y:0,w:150,h:48,n:{parent:'tema',side},nested:true,kids:[]};
  const hoja=caja(q,'mapa',compacto);
  assert.equal(side===1?-hoja.l:hoja.r,75+(compacto?10:12));
  assert.equal(hoja.x,-side*(compacto?25:33));
  const expandida=caja({...q,kids:[{}]},'mapa',compacto);
  assert.equal(side===1?expandida.r:-expandida.l,104);
  assert.deepEqual(caja({...q,n:{...q.n,collapsed:true}},'mapa',compacto),expandida);
 }
});

test('En horizontal y vertical la recta une los bordes cercanos incluso al invertir el enlace',()=>{
 const a=rect(0,0);
 for(const [b,esperado] of [[rect(140,0),[punto(45,0),punto(95,0)]],[rect(0,80),[punto(0,20),punto(0,60)]]]){
  assert.deepEqual(comprobar(a,b),esperado);
  assert.deepEqual(comprobar(b,a),esperado.toReversed());
  assert.doesNotMatch(trazo(esperado),/Q/);
 }
});

test('El rodeo de una palabra intermedia queda cerca y aprovecha el lado libre',()=>{
 const a=rect(0,0);
 for(const [b,medio,barrera] of [
  [rect(340,0),rect(170,0),rect(170,-55)],
  [rect(0,240),rect(0,120),rect(-95,120)]
 ]){
  const camino=comprobar(a,b,[medio,barrera]);
  assert.match(trazo(camino),/Q/);
  assert.ok(largo(camino)<Math.hypot(b.x,b.y)+90);
  assert.deepEqual(comprobar(b,a,[medio,barrera]),camino.toReversed());
 }
});

test('Un cruce diagonal se distingue de una tangente y se desvía alrededor del obstáculo',()=>{
 const cajaCentral=rect(50,50,20,20);
 for(const [a,b] of [[punto(0,0),punto(100,100)],[punto(100,0),punto(0,100)]]){
  assert.ok(cruza(a,b,cajaCentral,0));
  assert.ok(cruza(b,a,cajaCentral,0));
 }
 assert.equal(cruza(punto(0,80),punto(80,0),cajaCentral,0),false);
 assert.equal(cruza(punto(0,80),punto(80,0),cajaCentral,6),true);
 const a=rect(0,0),b=rect(200,200),c=rect(100,100,70,70);
 const ida=comprobar(a,b,[c]),vuelta=comprobar(b,a,[c]);
 assert.ok(ida.length>2&&vuelta.length>2);
 assert.deepEqual(ida,vuelta.toReversed());
});

test('Una esquina corta se redondea sin pasarse de la mitad del segmento',()=>{
 const d=trazo([punto(0,0),punto(30,0),punto(30,6)]);
 assert.equal(d,'M0 0 L27 0 Q30 0 30 3 L30 6');
});

test('Dos temas superpuestos mantienen un tramo visible fuera de las dos cajas',()=>{
 const a=rect(0,0);
 for(const b of [rect(0,0),rect(20,5),rect(-2,-3)]){
  for(const camino of [comprobar(a,b),comprobar(b,a)]){
   assert.ok(camino.some(p=>p.x<Math.min(a.l,b.l)||p.x>Math.max(a.r,b.r)||
    p.y<Math.min(a.t,b.t)||p.y>Math.max(a.b,b.b)));
  }
 }
});

test('Un pasillo lateral evita la fila central cuando hay palabras sobre el origen y bajo el destino',()=>{
 const a=rect(0,0),b=rect(360,0);
 const otras=[rect(160,0),rect(0,-60),rect(360,60)];
 const camino=comprobar(a,b,otras);
 assert.deepEqual(comprobar(b,a,otras),camino.toReversed());
 assert.ok(largo(camino)<530);
});

test('Genoma y Segmentos usan el hueco junto a Polaridade en lugar de rodear la fila',()=>{
 const a={x:-455,y:-166.5,l:-541,r:-389,t:-190.5,b:-142.5};
 const b={x:-266,y:23,l:-382,r:-202,t:-1,b:47};
 const fila=[rect(-475.5,-97.5,173,48),rect(-248.5,-97.5,179,56)];
 const girar=c=>({x:c.y,y:c.x,l:c.t,r:c.b,t:c.l,b:c.r});
 const reflejar=c=>({...c,y:-c.y,t:-c.b,b:-c.t});
 for(const vista of [c=>c,girar,reflejar,c=>reflejar(girar(c))]){
  const camino=comprobar(vista(a),vista(b),fila.map(vista));
  assert.ok(largo(camino)<300,'el recorrido queda dentro del hueco');
  assert.deepEqual(camino,comprobar(vista(b),vista(a),fila.map(vista)).toReversed());
 }
});
