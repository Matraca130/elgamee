import test from 'node:test';
import assert from 'node:assert/strict';
import {partesExplicadas,posicionEditor,textoParaRevisar} from '../dist/mapa-explicaciones.js';
import {makeNode,page,rootOf} from '../dist/mapa-modelo.js';

test('las explicaciones siguen a la palabra por ID y muestran su ruta actual al mover y renombrar una rama',()=>{
 const p=page('Ciclo celular'),centro=rootOf(p);
 const a=makeNode(p,centro,'A'),b=makeNode(p,centro,'B');
 const rama=makeNode(p,a,'Etapas'),palabra=makeNode(p,rama,'Inicio');
 makeNode(p,b,'Inicio');
 p.explicaciones=[
  {id:'uno',nodo:palabra.id,texto:'Mi primera idea'},
  {id:'dos',nodo:centro.id,texto:'Resumen del tema'}
 ];
 assert.deepEqual(partesExplicadas(p),[
  {id:'uno',titulo:'A › Etapas › Inicio',texto:'Mi primera idea'},
  {id:'dos',titulo:'Ciclo celular',texto:'Resumen del tema'}
 ]);
 rama.parent=b.id;
 palabra.title='Primera fase';
 centro.title='Repaso';
 assert.deepEqual(partesExplicadas(p),[
  {id:'uno',titulo:'B › Etapas › Primera fase',texto:'Mi primera idea'},
  {id:'dos',titulo:'Repaso',texto:'Resumen del tema'}
 ]);
});

test('la revisión conserva todo el dictado en orden y sólo incluye el tema, los títulos pertinentes y las explicaciones',()=>{
 const p=page('Ciclo celular','livre','Nota privada del centro'),centro=rootOf(p);
 const a=makeNode(p,centro,'Interfase','Nota privada de la rama');
 makeNode(p,centro,'Rama ajena a la revisión');
 p.memory=['Recordatorio privado'];
 p.explanation='  Idea inicial\n\tcon sangría. ';
 const largo='á'.repeat(15996)+' fin';
 p.explicaciones=[
  {id:'z',x:-904.75,y:331,texto:'  Texto\n\ncon pausas.  '},
  {id:'vacio',x:40,y:0,texto:'\n\t '},
  {id:'a',nodo:a.id,texto:largo},
  {id:'b',x:745,y:-55,texto:'\tÚltimo punto.\n'}
 ];
 const antes=structuredClone(p);
 assert.equal(textoParaRevisar(p),[
  'Tema del mapa: Ciclo celular',
  '1. Explicación general\n  Idea inicial\n\tcon sangría. ',
  '2. Punto libre 1\n  Texto\n\ncon pausas.  ',
  '3. Interfase\n'+largo,
  '4. Punto libre 2\n\tÚltimo punto.\n'
 ].join('\n\n'));
 assert.deepEqual(p,antes);
});

test('sin explicación no hay texto para enviar, incluso si hay notas o espacios',()=>{
 const p=page('Tema','livre','Nota del centro');
 assert.equal(textoParaRevisar(p),'');
 p.explanation=' \n ';
 p.explicaciones=[{id:'p',x:0,y:0,texto:'\t'}];
 assert.deepEqual(partesExplicadas(p),[]);
 assert.equal(textoParaRevisar(p),'');
 p.explicaciones[0].texto='Una idea';
 assert.equal(textoParaRevisar(p),'Tema del mapa: Tema\n\n1. Punto libre 1\nUna idea');
});

function comprobarPosicion(x,y,ancho,alto,menu){
 const w=Math.min(328,ancho-16),h=212;
 const {top,left}=posicionEditor(x,y,w,h,ancho,alto,menu);
 const right=left+w,bottom=top+h;
 const caso=JSON.stringify({x,y,ancho,alto,menu,top,left});
 assert.ok(left>=8&&top>=8&&right<=ancho-8&&bottom<=alto-8,caso);
 assert.ok(x<=left-6||x>=right+6||y<=top-6||y>=bottom+6,caso);
 if(menu)assert.ok(right<=menu.left||left>=menu.right||bottom<=menu.top||top>=menu.bottom,caso);
}

for(const conMenu of [false,true]){
 test('el editor cabe en esquinas y bordes sin tapar el clic '+(conMenu?'ni el menú':'en el fondo'),()=>{
  for(const [ancho,alto] of [[1280,720],[320,640]]){
   for(const x of [1,ancho/2,ancho-1])for(const y of [1,alto/2,alto-1]){
    const left=Math.min(x+11,ancho-176),top=y>alto/2?y-55:y+11;
    comprobarPosicion(x,y,ancho,alto,conMenu?{left,top,right:left+168,bottom:top+44}:null);
   }
  }
 });
}

test('en horizontal, si no cabe arriba ni abajo el editor se ubica al costado del menú',()=>{
 comprobarPosicion(240,180,800,360,{left:251,right:419,top:191,bottom:235});
 comprobarPosicion(560,180,800,360,{left:381,right:549,top:125,bottom:169});
});
