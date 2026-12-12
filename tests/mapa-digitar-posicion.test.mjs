import test from 'node:test';
import assert from 'node:assert/strict';
import {posicionTrazo} from '../dist/mapa-digitar-posicion.js';

const caja=(left,top,right,bottom)=>({left,top,right,bottom});
const libre=(x,y,t,r)=>x+t<=r.left||x>=r.right||y+t<=r.top||y>=r.bottom;
const limites=caja(0,0,1240,880),campo=caja(450,355,650,395);
function comprobar(datos,p){
 const {x,y,tam}=p,r=datos.limites;
 assert.ok(x>=r.left&&x+tam<=r.right&&y>=r.top&&y+tam<=r.bottom);
 for(const o of [datos.campo,...datos.obstaculos||[]])assert.ok(libre(x,y,tam,o));
}

test('el trazo acompaña el título, conserva el lado elegido al escribir y lo suelta al mover el mapa',()=>{
 const anterior=posicionTrazo({limites,campo,obstaculos:[caja(655,325,850,405)]});
 assert.equal(anterior.lado,'izquierda');
 const datos={limites,campo:{...campo,left:448,right:652},anterior};
 const p=posicionTrazo(datos);
 assert.equal(p.tam,76);assert.equal(p.lado,'izquierda');
 assert.equal(p.y,anterior.y);comprobar(datos,p);
 const otro=posicionTrazo({limites,campo:caja(32,700,190,751),anterior:p});
 assert.equal(otro.lado,'derecha');
});
test('si hay controles a ambos lados prioriza arriba y evita las ramas visibles',()=>{
 const obstaculos=[caja(250,310,450,470),caja(650,320,950,440)];
 const p=posicionTrazo({limites,campo,obstaculos});
 assert.equal(p.lado,'arriba');comprobar({limites,campo,obstaculos},p);
 obstaculos.push(caja(440,120,660,350));
 const q=posicionTrazo({limites,campo,obstaculos,anterior:p});
 assert.equal(q.lado,'abajo');comprobar({limites,campo,obstaculos},q);
});
test('teclado móvil, zoom y desplazamiento de visualViewport respetan la zona visible',()=>{
 const datos={limites:caja(37.5,131.75,415.5,401.5),campo:caja(32,347,437,420),
  obstaculos:[caja(42,135,100,325),caja(330,135,395,318)]};
 const p=posicionTrazo(datos);
 assert.equal(p.lado,'arriba');assert.equal(p.tam,58);comprobar(datos,p);
 assert.equal(posicionTrazo({...datos,campo:caja(15,405,288,440)}),null);
 assert.equal(posicionTrazo({...datos,obstaculos:[datos.limites]}),null);
 assert.equal(posicionTrazo({...datos,campo:datos.limites}),null);
});
test('un hueco del ancho exacto alcanza incluso entre cientos de nodos y el campo',()=>{
 const obstaculos=Array.from({length:500},(_,i)=>caja(0,i,1182,i+1));
 const datos={limites:caja(0,0,1240,300),campo:caja(44,180,304,223),obstaculos};
 const p=posicionTrazo(datos);
 comprobar(datos,p);assert.equal(p.x,1182);
 assert.equal(posicionTrazo({...datos,limites:caja(0,0,1239,300)}),null);
});

test('en espacios chicos encuentra también los huecos descentrados sin invadir campo ni botones',()=>{
 let n=217;
 const azar=max=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n%max};
 const rect=(w,h)=>{const x=azar(w),y=azar(h);return caja(x,y,x+1+azar(37),y+1+azar(38))};
 for(let i=0;i<250;i++){
  const w=70+azar(91),h=72+azar(90);
  const datos={limites:caja(0,0,w,h),campo:rect(w,h),obstaculos:Array.from({length:azar(9)},()=>rect(w,h))};
  const p=posicionTrazo(datos);
  if(p){comprobar(datos,p);continue}
  const todo=[datos.campo,...datos.obstaculos];
  for(let y=0;y<=h-58;y++)for(let x=0;x<=w-58;x++){
   if(todo.every(o=>libre(x,y,58,o)))assert.fail('Omitió un espacio en '+[x,y]);
  }
 }
});

test('la miniatura de Graham queda fuera de Agregar, Dictar y el teclado del panel',async()=>{
 const {obstaculosEditor}=await import('../dist/mapa-digitar.js');
 const agregar=caja(1258.75,470.1,1344,514.1);
 const fila=caja(993.5,470.1,1344,514.1);
 const botones=caja(994,358,1344,399);
 const teclado=caja(993.5,431,1344,463);
 const mapa={'#explain .ex-row':fila,'#explain .ex-actions':botones,'#explain .ex-keys-top':teclado};
 const raiz={querySelectorAll:q=>q.split(',').filter(s=>mapa[s]).map(s=>({
  getBoundingClientRect:()=>({...mapa[s],width:350,height:40})
 }))};
 const campo={...caja(993.5,470.1,1250.75,514.1),closest:q=>q==='#recall'?raiz:null};
 const obstaculos=obstaculosEditor(campo,{},raiz);
 assert.equal(obstaculos.length,3);
 const datos={limites:caja(5,5,1359,863),campo,obstaculos};
 const p=posicionTrazo(datos);
 assert.equal(p.lado,'izquierda');
 comprobar({...datos,obstaculos:[...obstaculos,agregar]},p);
});
