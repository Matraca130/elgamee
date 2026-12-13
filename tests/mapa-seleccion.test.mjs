import test from 'node:test';
import assert from 'node:assert/strict';
import {posicionSeleccion,textoSeleccionado} from '../dist/mapa-seleccion.js';
import {entradaSugerida,extraerClaves,organizarClaves} from '../dist/mapa-claves.js';
import {fichaNueva} from '../dist/mapa-estudio.js';

const boton={width:156,height:38};
const pantalla={width:360,height:640};

test('el botón queda centrado encima de la palabra sin taparla',()=>{
 const rect={left:135,right:206,top:270,bottom:292};
 const {left,top}=posicionSeleccion(rect,boton,pantalla);
 assert.ok(Math.abs(left+boton.width/2-(rect.left+rect.right)/2)<=.5);
 assert.ok(top+boton.height<=rect.top);
 assert.ok(top>=4);
});

test('en la primera línea sin espacio arriba, ofrece la acción debajo',()=>{
 const rect={left:128,right:180,top:8,bottom:29};
 const {top}=posicionSeleccion(rect,boton,pantalla);
 assert.ok(top>=rect.bottom);
 assert.ok(top+boton.height<=pantalla.height-4);
});

test('la acción sigue completamente visible en las cuatro esquinas',()=>{
 for(const left of [0,pantalla.width-30])for(const top of [0,pantalla.height-20]){
  const rect={left,right:left+30,top,bottom:top+20};
  const pos=posicionSeleccion(rect,boton,pantalla);
  assert.ok(pos.left>=4&&pos.left+boton.width<=pantalla.width-4);
  assert.ok(pos.top>=4&&pos.top+boton.height<=pantalla.height-4);
  assert.ok(pos.top>=rect.bottom||pos.top+boton.height<=rect.top);
 }
});

test('recorta la puntuación exterior y respeta los signos y tildes del fragmento',()=>{
 for(const palabra of ['fértil','ARN+','ARN-','cáscara']){
  const fragmento='  '+palabra+',  ',texto='Antes'+fragmento+'después';
  assert.equal(textoSeleccionado(texto,5,5+fragmento.length),palabra);
 }
 const frase='  vía   de\n  transmisión. ';
 assert.equal(textoSeleccionado(frase,0,frase.length),'vía de transmisión');
});

test('una selección vacía o en blanco no sugiere un título',()=>{
 assert.equal(textoSeleccionado('huevo',3,3),'');
 assert.equal(textoSeleccionado('a \n b',1,4),'');
});

test('seleccionar corticado crea la rama de huevo una sola vez y conserva la explicación',()=>{
 const p=fichaNueva('ascaris-lumbricoides-adulto');
 const texto=p.explanation='El huevo puede ser corticado o descorticado.';
 const inicio=texto.indexOf('corticado');
 const termino=textoSeleccionado(texto,inicio,inicio+'corticado'.length);
 assert.equal(termino,'corticado');
 const agregar=()=>organizarClaves(p,entradaSugerida(p,termino,extraerClaves(texto)),texto);
 const {added}=agregar();
 assert.deepEqual(added.map(n=>n.title),['huevo','corticado']);
 assert.equal(added[0].parent,p.nodes.find(n=>n.title==='Morfología').id);
 assert.equal(added[1].parent,added[0].id);
 const antes=structuredClone(p);
 const repetido=agregar();
 assert.equal(repetido.duplicates,1);
 assert.deepEqual(repetido.added,[]);
 assert.deepEqual(p,antes);
 assert.equal(p.explanation,texto);
});

test('el destino elegido con el mouse tiene prioridad, incluidas varias palabras seguidas',()=>{
 const p=fichaNueva('ascaris-lumbricoides-adulto');
 const morfo=p.nodes.find(n=>n.title==='Morfología');
 const tema=p.nodes.find(n=>n.title==='Clínica');
 const {added}=organizarClaves(p,'huevo, larva, adulto','',morfo.id);
 assert.equal(added.length,3);
 assert.ok(added.every(n=>n.parent===morfo.id));
 const r=organizarClaves(p,'corticado, corticado','',tema.id);
 assert.equal(r.added[0].parent,tema.id);
 assert.equal(r.duplicates,1);
 const auto=organizarClaves(p,'descorticado');
 assert.equal(auto.added[0].parent,added[0].id);
 assert.deepEqual(p.memory,[]);
});

test('una rama eliminada no desvía el texto a un tema diferente',()=>{
 const p=fichaNueva('ascaris-lumbricoides-adulto'),antes=structuredClone(p);
 assert.ok(organizarClaves(p,'prueba','','ausente').error);
 assert.deepEqual(p,antes);
});
