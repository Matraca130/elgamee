import test from 'node:test';
import assert from 'node:assert/strict';
import {setImmediate as avanzar} from 'node:timers/promises';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {trazoTutor,seleccionRelacion} from '../dist/mapa-tutor-trazo.js';

const fonte={titulo:'Apunte de práctica',pagina:6,
 snippet:'Necator americanus tiene placas cortantes. Los dos pares de dientes son de Ancylostoma duodenale. Al fijarse al intestino, ambos pueden causar pérdida crónica de sangre y anemia ferropénica.'};
const intento='Esto se relaciona con morfología, Necator americanus tiene dientes y el otro tiene el';
const duda='¿Cómo se relaciona la estructura con su función?';

function preparar(t){
 t.mock.timers.enable({apis:['setTimeout']});
 const p=mapaLibre('Uncinarias'),foco=makeNode(p,p.nodes[0],'Anemia ferropénica');
 const estado={activo:true,plan:()=>assert.fail('No debe usar una conexión real'),completo:false};
 const cambios=[],avisos=[],pedidos=[],antes=structuredClone(p);
 const ui={pagina:p,vuelve:0,fonte};
 const tutor=trazoTutor({
  page:()=>ui.pagina,estado:()=>estado,contexto:()=>({no:foco,falas:[],fonte:ui.fonte}),
  aplicar(plan){aplicarEdicaoTutor(ui.pagina,plan);cambios.push(plan)},
  notificar:msg=>avisos.push(msg),refrescar(){},
  crearVista:()=>({
   mostrar(s,botones){ui.s=s;ui.botones=botones},
   ocultar(){ui.s=ui.botones=null},
   visible:()=>!!ui.s,posicionar(){},aviso:msg=>avisos.push(msg)
  }),
  consultarIA:datos=>new Promise(resolve=>pedidos.push({...datos,resolve}))
 });
 const iniciar=(texto=intento,escribiendo=false)=>tutor.iniciar({focoId:foco.id,texto,escribiendo,
  vigente:()=>true,volver:()=>ui.vuelve++});
 t.after(tutor.cancelar);
 return {p,foco,antes,tutor,iniciar,ui,estado,cambios,avisos,pedidos};
}

test('la propuesta local aparece solo tras la pausa, se puede editar y un doble clic aplica una sola vez',async t=>{
 const {p,antes,tutor,iniciar,ui,cambios,pedidos}=preparar(t);
 assert.ok(iniciar(intento,true));
 assert.ok(tutor.activa()&&!tutor.visible());
 t.mock.timers.tick(240);
 iniciar(intento+'…',true);
 t.mock.timers.tick(200);
 assert.equal(tutor.visible(),false);
 t.mock.timers.tick(200);t.mock.timers.tick(800);await avanzar();
 assert.ok(tutor.visible());
 assert.equal(ui.s.origen,'Atlas');
 assert.equal(pedidos.length,0);
 const acciones=ui.s.propuesta.acciones;
 const placas=acciones.find(a=>a.titulo?.includes('placas cortantes'));
 placas.titulo='Necator americanus · placas de corte';
 const flecha=acciones.findIndex(a=>a.op==='conectar'&&a.de!==placas.ref);
 assert.notEqual(flecha,-1);
 ui.s.seleccion.alternar(flecha);
 assert.deepEqual(p,antes);
 const aceptar=ui.botones.aceptar;
 aceptar();aceptar();
 assert.equal(cambios.length,1);
 assert.ok(!tutor.activa()&&!tutor.visible());
 const nodo=p.nodes.find(n=>n.title===placas.titulo);
 assert.ok(nodo);
 assert.equal(p.links.length,1);
 assert.equal(p.links[0].a,nodo.id);
 assert.equal(p.links[0].arrow,true);
 assert.ok(!p.nodes.some(n=>n.title.includes('el otro tiene')));
});

test('una flecha requiere ambos extremos y sus antecesores, sin reactivar otros hijos descartados',()=>{
 const acciones=[
  {op:'criar',pai:'a',titulo:'Grupo',ref:'$1'},
  {op:'criar',pai:'$1',titulo:'Uno',ref:'$2'},
  {op:'criar',pai:'$1',titulo:'Dos',ref:'$3'},
  {op:'criar',pai:'b',titulo:'Destino',ref:'$4'},
  {op:'conectar',de:'$2',para:'$4'}
 ];
 const sel=seleccionRelacion(acciones);
 sel.alternar(0);
 assert.deepEqual(sel.elegidas(),[acciones[3]]);
 sel.alternar(3);
 assert.deepEqual(sel.elegidas(),[]);
 sel.alternar(4);
 assert.deepEqual(sel.elegidas(),[acciones[0],acciones[1],acciones[3],acciones[4]]);
 sel.alternar(3);
 assert.ok(!sel.marcada(4)&&sel.marcada(1));
});

test('descartar devuelve el foco sin aplicar, y una edición concurrente invalida la vista anterior',async t=>{
 const {p,foco,antes,tutor,iniciar,ui,cambios,avisos}=preparar(t);
 iniciar();await avanzar();
 const {aceptar,descartar}=ui.botones;
 descartar();aceptar();
 assert.equal(ui.vuelve,1);
 assert.ok(!tutor.activa());
 assert.deepEqual(p,antes);
 iniciar();await avanzar();
 foco.title='Corrección del alumno';
 const editado=structuredClone(p);
 ui.botones.aceptar();
 assert.equal(cambios.length,0);
 assert.match(avisos.at(-1),/cambió/);
 assert.deepEqual(p,editado);
});

test('Corregir envía solo la selección y espera otro Aceptar tras la respuesta del Tutor',async t=>{
 const {p,foco,antes,iniciar,ui,cambios,pedidos}=preparar(t);
 iniciar();await avanzar();
 const s=ui.s;
 s.seleccion.alternar(0);
 const elegidas=s.seleccion.elegidas();
 ui.botones.ajuste('  Explicá solo la pérdida de sangre  ');
 ui.botones.aceptar();await avanzar();
 assert.equal(cambios.length,0);
 assert.equal(pedidos.length,1);
 const consulta=pedidos[0];
 assert.equal(consulta.ajuste,'Explicá solo la pérdida de sangre');
 assert.deepEqual(consulta.anterior.acciones,elegidas);
 assert.equal(consulta.texto,intento);
 assert.equal(consulta.focoId,foco.id);
 assert.equal(consulta.turno.no,foco);
 const accion={op:'criar',pai:foco.id,titulo:'Pérdida crónica de sangre'};
 consulta.resolve({mensaje:'Se pierde hierro.',acciones:[accion]});
 await avanzar();
 assert.equal(ui.s.origen,'ChatGPT');
 assert.deepEqual(ui.s.seleccion.elegidas(),[accion]);
 assert.deepEqual(p,antes);
 ui.botones.aceptar();
 assert.equal(cambios.length,1);
 assert.equal(p.nodes.length,antes.nodes.length+1);
 assert.equal(p.nodes.at(-1).title,accion.titulo);
});

test('una consulta tardía no reemplaza la nueva sugerencia ni modifica otra página',async t=>{
 const {p,antes,tutor,iniciar,ui,cambios,pedidos}=preparar(t);
 iniciar(duda,true);
 t.mock.timers.tick(400);await avanzar();
 assert.equal(pedidos.length,0);
 t.mock.timers.tick(800);await avanzar();
 assert.equal(pedidos.length,1);
 iniciar();
 assert.ok(pedidos[0].signal.aborted);
 pedidos[0].resolve({mensaje:'Tarde',acciones:[]});await avanzar();
 assert.equal(ui.s.origen,'Atlas');
 iniciar(duda);await avanzar();
 assert.equal(pedidos.length,2);
 const otra=ui.pagina=mapaLibre('Otra página'),original=structuredClone(otra);
 pedidos[1].resolve({mensaje:'Otro tema',acciones:[]});await avanzar();
 assert.ok(!tutor.visible()&&!tutor.activa());
 assert.equal(cambios.length,0);
 assert.deepEqual(p,antes);
 assert.deepEqual(otra,original);
});

test('al apagar el modo proactivo se evita la consulta, incluso con un borrador en espera',async t=>{
 const {p,antes,tutor,iniciar,estado,pedidos}=preparar(t);
 iniciar(duda,true);
 estado.activo=false;
 t.mock.timers.tick(2000);await avanzar();
 assert.ok(!tutor.activa()&&!tutor.visible());
 assert.equal(iniciar(),false);
 estado.activo=true;
 estado.plan=null;
 assert.equal(iniciar(duda),false);
 assert.ok(iniciar());await avanzar();
 assert.ok(tutor.visible());
 estado.activo=false;
 tutor.posicionar();
 assert.ok(!tutor.visible());
 assert.equal(pedidos.length,0);
 assert.deepEqual(p,antes);
});

test('sin PDF ni plan se evita la corrección automática y se conserva el borrador',async t=>{
 const {iniciar,estado,ui,pedidos,tutor,p,antes}=preparar(t);
 estado.plan=null;ui.fonte=undefined;
 iniciar();await avanzar();
 assert.equal(tutor.visible(),false);
 assert.equal(pedidos.length,0);
 assert.deepEqual(p,antes);
});
