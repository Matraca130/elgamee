import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode,readBook,find,conectarFlecha} from '../dist/mapa-modelo.js';
import {propuesta,autorizacion,planConversacion} from '../dist/mapa-chat-control.js';
import {leerProceso} from '../dist/mapa-procesos.js';
import {instrucoesTutor} from '../dist/mapa-tutor-estudo.js';
import {separarRetorno} from '../dist/mapa-tutor-resposta.js';
import {sugerirEstudio,nodosDeRespuesta} from '../dist/mapa-tutor-sugerir.js';
import {seleccionNodos} from '../dist/mapa-tutor-previa.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {formatoCiclos,formatoRamas} from '../dist/mapa-chat-ia.js';
import {responder} from '../local/atlas-plan/respuestas.mjs';

const pregunta='Armá el ciclo de revisión del texto con todos sus detalles.';
const ejemplo=[
 '- Ciclo > Ruta breve: Leer → Resumir → Revisar ↺',
 '- Ciclo > Ruta completa: Leer → Resumir → Contrastar → Revisar ↺',
 '- Ciclo > Resumir > Elegir → Sintetizar',
 '- Ciclo > Sintetizar > Frases — Ejemplos propios'
].join('\n');
const vista=(p,txt,q=pregunta)=>propuesta(p,p.nodes[0].id,'',txt,'automatica',{pregunta:q});
const confirmar=(p,plan)=>{
 assert.ok(plan?.estructura,plan?.error);
 let resultado;
 autorizacion(p,plan).confirmar(p,copia=>{resultado=copia});
 return readBook({v:1,pages:[resultado]}).pages[0];
};
function tutor(p,s,q=pregunta){
 const no=p.nodes[0];
 const {fala,rutas}=separarRetorno(s,'explicar',true);
 return {no,pagina:p.id,titulo:no.title,rotulo:'ChatGPT',respondido:true,acao:'explicar',
  exibido:fala,rutas,falas:[{de:'Vos',texto:q}]};
}
function ramas(p){
 const [breve,completa,sub]=p.secuencias;
 assert.equal(breve.nombre,'Ruta breve');
 assert.equal(completa.nombre,'Ruta completa');
 assert.equal(breve.cerrado,true);
 assert.equal(completa.cerrado,true);
 assert.deepEqual(breve.ids,[completa.ids[0],completa.ids[1],completa.ids.at(-1)]);
 assert.equal(p.nodes.filter(n=>n.title==='Leer').length,1);
 assert.equal(p.nodes.filter(n=>n.title==='Resumir').length,1);
 assert.equal(sub.nombre,undefined);
 assert.ok(sub.ids.every(id=>find(p,id).parent===breve.ids[1]));
 assert.equal(p.nodes.find(n=>n.title==='Frases').note,'Ejemplos propios');
}

test('la Guía y el Tutor proponen recorridos con pasos compartidos y detalles editables en mapas libres',()=>{
 const p=mapaLibre('Redacción'),cab=makeNode(p,p.nodes[0],'Ciclo');
 const leer=makeNode(p,cab,'Leer','Apunte previo');
 const antes=structuredClone(p);
 const plan=vista(p,ejemplo);
 assert.deepEqual(p,antes);
 assert.ok(plan.items.some(i=>i.includes('Ruta breve')&&i.endsWith('↺')));
 const q=confirmar(p,plan);
 ramas(q);
 assert.equal(find(q,leer.id).note,'Apunte previo');
 assert.ok(vista(q,ejemplo).error);
 const t=tutor(p,ejemplo+'\nNODOS=["Ciclo › Leer","Otro › Leer"]');
 const a=sugerirEstudio(p,t);
 assert.deepEqual(a.acoes,nodosDeRespuesta(p,t).acoes);
 const ui=seleccionNodos(()=>p,a.acoes);
 assert.deepEqual(p,antes);
 aplicarEdicaoTutor(p,ui.confirmar());
 ramas(p);
 assert.equal(p.nodes.find(n=>n.title==='Otro'),undefined);
});

test('reúne varios turnos sin perder el cierre ni el orden y conserva una conexión manual en conflicto',()=>{
 const p=mapaLibre('Redacción');
 const plan=planConversacion(p,p.nodes[0].id,[{prompt:pregunta,text:ejemplo},{prompt:'Organizá el mapa de toda la conversación',text:ejemplo}]);
 const q=confirmar(p,plan);
 ramas(q);
 const cab=makeNode(p,p.nodes[0],'Ciclo');
 const a=makeNode(p,cab,'Leer'),b=makeNode(p,cab,'Revisar');
 conectarFlecha(p,a.id,b.id);
 const antes=structuredClone(p);
 assert.match(vista(p,ejemplo).error,/conexión/);
 assert.deepEqual(p,antes);
});

test('las variantes directas en español y portugués comparten etapas, las demás secuencias se mantienen abiertas',()=>{
 const p=mapaLibre('Flujos');
 for(const [q,texto] of [
  ['Crie o ciclo com duas rotas','Ciclo direto: Inicio → Fondo → Cierre → Inicio\nCiclo indireto: Inicio → Fondo → Alternativa → Cierre'],
  ['Generá los ciclos','Ciclo directo: Inicio → Fondo → Cierre → Inicio\nCiclo indirecto: Inicio → Fondo → Alternativa → Cierre']
 ]){
  const copia=confirmar(p,vista(p,texto,q));
  const [directo,indirecto]=copia.secuencias;
  assert.equal(directo.ids.length,3);
  assert.equal(directo.cerrado,true);
  assert.equal(indirecto.cerrado,false);
  assert.deepEqual(directo.ids,indirecto.ids.filter((_,i)=>i!==2));
  const t=tutor(p,texto,q);
  assert.equal(sugerirEstudio(p,t).acoes.filter(o=>o.nombre).length,2);
 }
 const solo=leerProceso('- Proceso > Entrada → Trabajo → Cierre','Ordená los pasos');
 assert.deepEqual(Object.keys(solo.acciones[0]),['op','rutas']);
 assert.equal(leerProceso(ejemplo,'Ciclo solo ramas, sin flechas').acciones.length,0);
 assert.equal(leerProceso(ejemplo,'Crie o ciclo aberto').acciones[0].cerrado,false);
 assert.equal(leerProceso('1. Largo\n2. Ancho','Características'),undefined);
 assert.equal(leerProceso('- Largo\n- Ancho','Características del ciclo'),undefined);
});

test('admite fases enumeradas, detalles, viñetas bajo etapas y el retorno sin un segundo nodo inicial',()=>{
 const p=mapaLibre('Astronomía');
 const q=confirmar(p,vista(p,'Etapas del ciclo:\n- Inicio: sale el sol\n- Día: hay luz\n- Noche\n- Inicio'));
 assert.deepEqual(q.secuencias[0].ids.map(id=>find(q,id).title),['Inicio','Día','Noche']);
 assert.equal(find(q,q.secuencias[0].ids[0]).note,'sale el sol');
 assert.equal(q.secuencias[0].cerrado,true);
 const r=confirmar(p,vista(p,'1. Inicio\n2. Día\n3. Noche'));
 assert.equal(r.secuencias[0].cerrado,false);
 assert.equal(r.secuencias[0].ids.length,3);
});

test('cincuenta pasos conservan sus títulos sin recortes en ambos flujos y el exceso informa el límite',()=>{
 const p=mapaLibre('Estudio');
 const lista=Array.from({length:50},(_,i)=>'Movimiento de la pieza número '+(i+1));
 const s='- Ciclo > Ruta larga: '+lista.join(' → ')+' ↺';
 assert.ok(s.length>1200);
 const q=confirmar(p,vista(p,s));
 assert.deepEqual(q.secuencias[0].ids.map(id=>find(q,id).title),lista);
 const propuesta=sugerirEstudio(p,tutor(p,s));
 const ui=seleccionNodos(()=>p,propuesta.acoes);
 assert.equal(p.nodes.length,1);
 aplicarEdicaoTutor(p,ui.confirmar());
 assert.deepEqual(p.secuencias[0].ids.map(id=>find(p,id).title),lista);
 const largo='Ciclo: '+Array.from({length:121},(_,i)=>'Punto '+i).join(' → ');
 assert.match(vista(p,largo).error,/120 etapas/);
});

test('el formato de ciclo llega al navegador, a la edición y a las instrucciones reales del plan',async()=>{
 assert.ok(formatoRamas.includes(formatoCiclos));
 const canales=[];
 for(const canal of [{},{tutor:true,acao:'explicar'},{tutor:true,acao:'editar'}]){
  await responder({token:'prueba',model:'prueba',pregunta,contexto:'',...canal,fetchImpl:async(_,opts)=>{
   canales.push(JSON.parse(opts.body).instructions);
   return new Response('data: {"type":"response.output_text.delta","delta":"ok"}\n\ndata: {"type":"response.completed","response":{"status":"completed"}}\n\n');
  }});
 }
 for(const prompt of [canales[0],canales[1],instrucoesTutor('explicar'),instrucoesTutor('resposta')])
  assert.match(prompt,/Ciclo > Ruta directa: A → B → C ↺/);
 for(const prompt of [canales[2],instrucoesTutor('editar')])assert.match(prompt,/sequencia.*nombre.*cerrado/);
 for(const accion of ['editar','explicar','resposta'])assert.ok(instrucoesTutor(accion).length<=2000);
});

test('las fuentes se conservan en notas y los avisos sobre etapas no documentadas quedan fuera del recorrido',()=>{
 const p=mapaLibre('Proyecto');
 const q=confirmar(p,vista(p,'- Ciclo directo (Manual de proyectos, pág. 236): Inicio → Desarrollo → Cierre ↺\n- Ciclo > Etapas no disponibles en los fragmentos'));
 assert.equal(q.secuencias[0].nombre,'Ciclo directo');
 assert.equal(q.secuencias[0].ids.length,3);
 assert.match(find(q,q.secuencias[0].ids.at(-1)).note,/Manual de proyectos, pág. 236/);
 assert.ok(!q.nodes.some(n=>/pág|no disponibles/.test(n.title)));
});
