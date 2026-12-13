import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogo,fichaLamina,rotulo} from '../dist/mapa-laminas-datos.js';
import {claveIntento,nuevaPractica,segunda,clavePregunta,consigna,pistaUsada,corregir,errata} from '../dist/mapa-laminas-practica.js';
import {miniatura} from '../dist/mapa-laminas.js';
import {figura} from '../dist/mapa-laminas-figura.js';
import {laminasDeNodo,editarLamina} from '../dist/mapa-laminas-nodo.js';

const acertar=(l,e)=>{
 const [nombre,rasgo]=consigna(l,e);
 return corregir(l,e,rotulo(nombre),rotulo(rasgo));
};

test('Un recorrido perfecto cuenta una vez cada consigna, incluso si varias señalan la misma zona',()=>{
 let extras=0;
 for(const l of catalogo){
  const e=nuevaPractica(l),claves=new Set();
  const inicio=Number(!!l.inicial),zonas=l.partes.length,total=inicio+zonas+(l.extra?.length||0);
  for(let paso=0;paso<total;paso++){
   const id=l.id+' · paso '+(paso+1),k=clavePregunta(l,e);
   assert.ok(!claves.has(k),id);
   claves.add(k);
   const adicional=paso-inicio-zonas;
   if(adicional>=0){
    const x=l.extra[adicional];
    assert.equal(segunda(l,e),x,id);
    assert.equal(e.zona,x.zona,id);
    assert.equal(consigna(l,e)[2],x.pregunta,id);
    extras++;
   }else assert.ok(!segunda(l,e),id);
   const r=acertar(l,e);
   assert.ok(r.correcto,id);
   assert.equal(r.extra,adicional>=0,id);
   assert.equal(r.fin,paso===total-1,id);
   assert.equal(e.hecho.filter(Boolean).length,Math.min(zonas,paso+1-inicio),id);
   assert.equal(e.primeras,paso+1,id);
   assert.equal(e.intentos[k],1,id);
   assert.ok(!(k in e.escritos),id);
  }
  // Un Enter tardío no reabre una pregunta ni altera el puntaje final.
  const final=structuredClone(e);
  assert.equal(corregir(l,e,'otra respuesta').correcto,false,l.id);
  assert.deepEqual(e,final,l.id);
 }
 assert.equal(extras,30);
});

test('Cada segunda vuelta separa sus ayudas de los puntos ya ganados y bloquea el envío con la clave abierta',()=>{
 for(const l of catalogo.filter(l=>l.extra?.length)){
  const e=nuevaPractica(l);
  for(const p of l.partes)assert.ok(acertar(l,e).correcto,l.id);
  const puntos=e.primeras;
  for(const [i,x] of l.extra.entries()){
   const k=clavePregunta(l,e),id=l.id+' · '+x.pregunta;
   assert.equal(corregir(l,e,'respuesta pendiente').correcto,false,id);
   assert.equal(e.ronda,i,id);
   assert.equal(e.zona,x.zona,id);
   assert.equal(e.escritos[k][0],'respuesta pendiente',id);
   pistaUsada(l,e,true);
   assert.ok(!(k in e.escritos),id);
   const abierto=structuredClone(e);
   assert.equal(acertar(l,e).correcto,false,id);
   assert.deepEqual(e,abierto,id);
   delete e.reveladas[k]; // Ocultar y responder.
   const r=acertar(l,e);
   assert.ok(r.correcto,id);
   assert.equal(r.fin,i===l.extra.length-1,id);
   assert.equal(e.primeras,puntos,id);
   assert.equal(e.intentos[k],2,id);
   assert.equal(Object.keys(e.ayudas).length,i+1,id);
  }
 }
});

test('Pista y clave no consumen intentos, pero excluyen del primer acierto sólo la pregunta asistida',()=>{
 const l=fichaLamina('eg-adulto'),e=nuevaPractica(l);
 const inicial=clavePregunta(l,e);
 pistaUsada(l,e);
 pistaUsada(l,e);
 assert.ok(acertar(l,e).correcto);
 assert.equal(e.intentos[inicial],1);
 assert.equal(e.primeras,0);
 const primera=clavePregunta(l,e);
 pistaUsada(l,e,true);
 delete e.reveladas[primera];
 assert.ok(acertar(l,e).correcto);
 assert.equal(e.intentos[primera],1);
 assert.equal(e.primeras,0);
 assert.ok(acertar(l,e).correcto);
 assert.equal(e.primeras,1);
 assert.equal(Object.keys(e.ayudas).length,2);
 assert.deepEqual(nuevaPractica(l).ayudas,{});
});

test('El segmento terminal guarda el campo acertado, distingue otra zona y dibuja los huevos recién al resolverlo',()=>{
 const l=fichaLamina('eg-adulto'),e=nuevaPractica(l);
 assert.ok(corregir(l,e,'tres').correcto);
 e.zona=l.partes.length-1; // El alumno elige primero la zona terminal.
 const k=clavePregunta(l,e),dibujo=()=>figura(l,e.hecho,e.zona,true);
 const antes=dibujo(),circulos=()=>dibujo().match(/<circle\b/g).length;
 const cantidad=circulos();
 const desplazada=corregir(l,e,'madura','tiene huevos');
 assert.ok(!desplazada.correcto&&!desplazada.nombre&&desplazada.rasgo&&desplazada.otraZona);
 const parcial=corregir(l,e,'grávida','sin huevos');
 assert.ok(!parcial.correcto&&parcial.nombre&&!parcial.rasgo&&!parcial.otraZona);
 assert.deepEqual(e.escritos[k],['grávida','sin huevos']);
 assert.equal(dibujo(),antes);
 assert.equal(corregir(l,e,'grávida','tiene huevos').fin,false);
 assert.ok(circulos()>cantidad);
 assert.equal(e.zona,0);
 assert.equal(e.primeras,1);
 assert.equal(e.intentos[k],3);
 assert.ok(!(k in e.escritos));
 assert.equal(errata(l,'escóelx',l.partes[0][0]),'Escólex');
 assert.equal(errata(l,'madura',l.partes[5][0]),undefined);
});

test('Las miniaturas quedan sin texto ni controles y sus referencias gráficas no interfieren con la práctica',()=>{
 const ids=new Set();
 for(const l of catalogo){
  const svg=miniatura(l);
  assert.match(svg,/aria-hidden="true"/,l.id);
  assert.match(svg,/focusable="false"/,l.id);
  assert.doesNotMatch(svg,/<(?:text|title|desc|animate|set)\b|\b(?:tabindex|aria-label|data-part|role)=/i,l.id);
  const propios=new Set();
  for(const [,id] of svg.matchAll(/\bid="([^"]+)"/g)){
   assert.ok(!ids.has(id),l.id+' · '+id);
   ids.add(id);
   propios.add(id);
  }
  for(const [,destino] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(propios.has(destino),l.id);
  const e=nuevaPractica(l);
  const original=figura(l,e.hecho,e.zona,false,e.inicio);
  for(const [,id] of original.matchAll(/\bid="([^"]+)"/g))assert.ok(!propios.has(id),l.id);
 }
});

test('Una lámina anterior se actualiza sólo al completar y conserva su visibilidad y las demás referencias',()=>{
 const l=fichaLamina('vih-virion');
 const anterior={id:l.id,version:1,visible:false},otra={id:'eg-adulto',version:1,visible:true};
 const n={id:'palabra',title:'VIH',laminas:[{...anterior},{...otra}]};
 const pagina={id:'mapa',nodes:[n]};
 let panel;
 const enlace=laminasDeNodo({page:()=>pagina,obtener:id=>id===n.id?n:null,
  fichaLamina,guardar:(_,cambiar)=>cambiar(),actualizar:()=>{},abrirLamina:opciones=>{panel=opciones}});
 enlace.guardadas(n);
 assert.deepEqual(panel.guardadas,[anterior,otra]);
 const e=nuevaPractica(l);
 for(const p of l.partes)assert.equal(acertar(l,e).fin,false);
 assert.deepEqual(n.laminas,[anterior,otra]);
 for(const x of l.extra)if(acertar(l,e).fin)assert.ok(panel.alCompletar(l.id));
 panel.alCerrar();
 assert.equal(l.version,2);
 assert.deepEqual(n.laminas,[{...anterior,version:2},otra]);
 assert.deepEqual(panel.guardadas,[anterior,otra]);
 assert.equal(editarLamina(n,l.id,'completar',1),false);
 assert.equal(n.laminas[0].version,2);
 assert.notEqual(claveIntento(panel.claveNodo,l),claveIntento('otro mapa|palabra',l));
});
