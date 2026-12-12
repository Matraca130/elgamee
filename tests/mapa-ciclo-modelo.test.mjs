import test from 'node:test';
import assert from 'node:assert/strict';
import {find,makeNode,page,rootOf,setOlvido} from '../dist/mapa-modelo.js';
import {fichaNueva,progreso} from '../dist/mapa-estudio.js';
import {agregarEtapas,cicloCerrado,conectarEtapas,desconectarEtapas,quitarEtapa} from '../dist/mapa-ciclo-modelo.js';

function ejemplo(){
 const p=page('Mi mapa'),tema=makeNode(p,rootOf(p),'Ciclo biológico');
 return {p,tema};
}
const fila=titulo=>({titulo});
const orden=tema=>tema.ciclo.etapas.map(e=>e.id);
const flecha=(tema,de,a)=>tema.ciclo.enlaces.find(e=>e.de===de&&e.a===a)?.texto;

test('Una secuencia rápida genera subtemas del ciclo en la misma ficha, con evento de salida',()=>{
 const p=fichaNueva('ascaris-lumbricoides-huevo'),tema=p.nodes.find(n=>n.title==='Ciclo biológico');
 const antes=progreso(p);
 assert.equal(cicloCerrado(tema),false);
 const [a,b,c]=agregarEtapas(p,tema,[
  {titulo:' Huevo ',lugar:' Suelo ',infectante:true,texto:' Ingestión '},
  {titulo:'Larva',hospedador:'Humano'},fila('Adulto')
 ]);
 assert.deepEqual(orden(tema),[a,b,c]);
 assert.ok([a,b,c].every(id=>find(p,id).parent===tema.id));
 assert.equal(find(p,a).title,'Huevo');
 assert.deepEqual(tema.ciclo.etapas[0],{id:a,lugar:'Suelo',hospedador:'',infectante:true,diagnostica:false});
 assert.equal(tema.ciclo.etapas[1].hospedador,'Humano');
 assert.deepEqual(tema.ciclo.enlaces,[{de:a,a:b,texto:'Ingestión'},{de:b,a:c,texto:''}]);
 assert.equal(cicloCerrado(tema),false);
 assert.deepEqual(progreso(p),antes);
});

test('Intercalar varias etapas preserva el evento del origen y el retorno del ciclo cerrado',()=>{
 const {p,tema}=ejemplo();
 const [a,b,c]=agregarEtapas(p,tema,[{titulo:'A',texto:'AB'},fila('B'),{titulo:'C',texto:'CA'}],'','cerrado');
 assert.equal(cicloCerrado(tema),true);
 const [x,y]=agregarEtapas(p,tema,[{titulo:'X',texto:'XY'},{titulo:'Y',texto:'YB'}],a);
 assert.deepEqual(orden(tema),[a,x,y,b,c]);
 assert.equal(flecha(tema,a,b),undefined);
 assert.equal(flecha(tema,a,x),'AB');
 assert.equal(flecha(tema,x,y),'XY');
 assert.equal(flecha(tema,y,b),'YB');
 const [z]=agregarEtapas(p,tema,[{titulo:'Z',texto:'ZA'}]);
 assert.equal(flecha(tema,c,z),'CA');
 assert.equal(flecha(tema,z,a),'ZA');
 assert.equal(tema.ciclo.enlaces.length,6);
 assert.equal(cicloCerrado(tema),true);
});

test('Las ramas conservan el recorrido original. Un circuito secundario no cierra el principal',()=>{
 const {p,tema}=ejemplo();
 const [a,b,c]=agregarEtapas(p,tema,['A','B','C'].map(fila));
 const [x,y]=agregarEtapas(p,tema,['X','Y'].map(fila),b,'rama');
 assert.deepEqual(orden(tema),[a,b,c,x,y]);
 assert.equal(flecha(tema,b,c),'');
 assert.equal(flecha(tema,b,x),'');
 conectarEtapas(tema,y,x,'Retorno');
 conectarEtapas(tema,y,x,'Vuelta');
 assert.equal(flecha(tema,y,x),'Vuelta');
 assert.equal(flecha(tema,x,y),'');
 assert.equal(tema.ciclo.enlaces.length,5);
 assert.equal(cicloCerrado(tema),false);
 conectarEtapas(tema,y,a);
 assert.equal(cicloCerrado(tema),true);
 desconectarEtapas(tema,y,a);
 desconectarEtapas(tema,a,b);
 const [d]=agregarEtapas(p,tema,[fila('D')],a);
 assert.equal(flecha(tema,a,d),'');
 assert.equal(flecha(tema,d,b),undefined);
 assert.equal(flecha(tema,b,x),'');
 assert.equal(cicloCerrado(tema),false);
});

test('Reutilizar y retirar un subtema conserva sus hijos, notas y marcas. Borrar elimina la rama',()=>{
 const {p,tema}=ejemplo();
 const preexistente=makeNode(p,tema,'Título original','Mis apuntes',{forgot:true,dx:27});
 const hijo=makeNode(p,preexistente,'Detalle');
 setOlvido(p,preexistente,true);
 const antes=structuredClone(preexistente);
 const [a,b,c]=agregarEtapas(p,tema,[{titulo:'A',texto:'Evento'},{id:preexistente.id,diagnostica:true},fila('C')],'','cerrado');
 assert.equal(p.nodes.length,6);
 assert.equal(b,preexistente.id);
 assert.equal(tema.ciclo.etapas[1].diagnostica,true);
 quitarEtapa(p,tema,b);
 assert.deepEqual(find(p,b),antes);
 assert.deepEqual(orden(tema),[a,c]);
 assert.equal(flecha(tema,a,c),'Evento');
 assert.equal(cicloCerrado(tema),true);
 agregarEtapas(p,tema,[{id:b}],a);
 quitarEtapa(p,tema,b,true);
 assert.equal(find(p,b),undefined);
 assert.equal(find(p,hijo.id),undefined);
 assert.equal(p.olvidos,undefined);
 quitarEtapa(p,tema,a);
 assert.deepEqual(tema.ciclo.enlaces,[]);
 assert.equal(cicloCerrado(tema),false);
 quitarEtapa(p,tema,c);
 assert.equal(tema.ciclo,undefined);
});

test('Quitar una etapa no sobreescribe atajos manuales ni inventa pasos que estaban desconectados',()=>{
 const {p,tema}=ejemplo();
 const [a,b,c,d]=agregarEtapas(p,tema,['A','B','C','D'].map(fila));
 conectarEtapas(tema,a,c,'Atajo');
 conectarEtapas(tema,d,b,'Rama');
 quitarEtapa(p,tema,b);
 assert.equal(flecha(tema,a,c),'Atajo');
 assert.equal(tema.ciclo.enlaces.length,2);
 desconectarEtapas(tema,c,d);
 quitarEtapa(p,tema,c);
 assert.deepEqual(tema.ciclo.enlaces,[]);
});

test('Un lote o vínculo inválido no cambia el mapa ni abre el tema contraído',()=>{
 const {p,tema}=ejemplo();
 const [a,b]=agregarEtapas(p,tema,['A','B'].map(fila));
 const otro=makeNode(p,tema,'Otro');
 tema.collapsed=true;
 const antes=structuredClone(p);
 const largo='x'.repeat(121);
 for(const mala of [null,{},fila(' '),fila(largo),{titulo:'X',lugar:largo},{titulo:'X',hospedador:5},
  {titulo:'X',texto:largo},{titulo:'X',infectante:1},{titulo:'X',diagnostica:'no'},{id:a},{id:tema.id},{id:otro.id}]){
  assert.throws(()=>agregarEtapas(p,tema,[fila('Primera'),{id:otro.id},mala]));
 }
 assert.throws(()=>agregarEtapas(p,tema,[]));
 assert.throws(()=>agregarEtapas(p,tema,[fila('X')],'ausente'));
 assert.throws(()=>agregarEtapas(p,tema,[fila('X')],'','cerrado'));
 assert.throws(()=>agregarEtapas(p,{...tema},[fila('X')]));
 assert.throws(()=>conectarEtapas(tema,a,a));
 assert.throws(()=>conectarEtapas(tema,a,b,largo));
 assert.throws(()=>conectarEtapas(tema,b,'ausente'));
 assert.throws(()=>desconectarEtapas(tema,b,a));
 assert.throws(()=>quitarEtapa(p,tema,otro.id));
 assert.deepEqual(p,antes);
 let nodo=tema;
 for(let i=1;i<150;i++)nodo=makeNode(p,nodo,'Detalle');
 assert.throws(()=>agregarEtapas(p,nodo,[fila('X')]),/profundo/);
});
