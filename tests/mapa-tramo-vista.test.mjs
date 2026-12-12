import test from 'node:test';
import assert from 'node:assert/strict';
import {page,makeNode,rootOf,readBook,find,removeBranch} from '../dist/mapa-modelo.js';
import {gruposVisuais} from '../dist/mapa-grupo-visual.js';
import {tramoEnMapa} from '../dist/mapa-tramo-vista.js';

function mapa(t){
 let p=page('Prueba'),tramo,elementos,fallo=false;
 const tema=makeNode(p,rootOf(p),'Tema');
 const pasos=['A','B','C'].map(titulo=>makeNode(p,tema,titulo));
 const control=()=>({setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},classList:{toggle(){}}});
 const controles=Object.fromEntries(['output','.tr-lista','.tr-reiniciar','.tr-intervalo','.tr-conectar','.tr-grupo',
  '.tr-clic','.tr-arrastre','.tr-borrar','.tr-estado'].map(k=>[k,control()]));
 controles['.tr-rutas']={replaceChildren(...opciones){this.opciones=opciones},
  get selectedOptions(){return this.opciones.filter(o=>o.value===this.value)}};
 const barra={querySelector:s=>controles[s],hidden:true};
 const eventos={},avisos=[],guardados=[],ediciones=[],datos=new Map();
 const board={classList:{add(){},remove(){}},focus(){},addEventListener:(k,fn)=>eventos[k]=fn};
 for(const [k,value] of Object.entries({
  document:{getElementById:id=>elementos.get(id)},
  Option:class{constructor(text,value){this.text=text;this.value=value}},
  sessionStorage:{getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v),removeItem:k=>datos.delete(k)}
 })){
  const original=Object.getOwnPropertyDescriptor(globalThis,k);
  t.after(()=>original?Object.defineProperty(globalThis,k,original):delete globalThis[k]);
  Object.defineProperty(globalThis,k,{configurable:true,value});
 }
 function abrir(){
  tramo=tramoEnMapa({board,barra,page:()=>p,grupos:()=>gruposVisuais(p.nodes),notify:m=>avisos.push(m),
   salir:()=>tramo.cancelar(),editar:(...args)=>ediciones.push(args),fallo:()=>fallo,
   commit:(fn,fit)=>{
    assert.equal(fit,false);
    fn();
    guardados.push(readBook(JSON.parse(JSON.stringify({v:1,pages:[p]}))).pages[0]);
    render();
   }
  });
  render();
  return tramo;
 }
 function render(){
  elementos=new Map();
  const ocultos=new Set();
  for(const n of p.nodes){
   if(n.collapsed||ocultos.has(n.parent))ocultos.add(n.id);
   if(!ocultos.has(n.parent))elementos.set('n-'+n.id,{...control(),dataset:{id:n.id}});
  }
  tramo.repintar();
 }
 abrir();
 return {tramo,barra,controles,pasos,tema,avisos,guardados,ediciones,render,datos,
  pagina:()=>p,recargar(){p=structuredClone(guardados.at(-1));return abrir()},
  actualizar(fn=()=>{}){p=structuredClone(p);fn(p);render();return p},
  fallo(valor){fallo=valor;render()},
  marcas:()=>pasos.map(n=>elementos.get('n-'+n.id)?.dataset.trPaso),
  sobre:n=>eventos.pointerover({target:{closest:()=>elementos.get('n-'+n.id)}}),
  salirDelMapa:()=>eventos.pointerleave()
 };
}

test('Intervalo guarda el inicio, anticipa sin guardar y conserva la vista previa al redibujar',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c],guardados}=ui;
 tramo.activar();ui.controles['.tr-intervalo'].onclick();tramo.elegir(a);
 ui.render();
 assert.deepEqual(ui.marcas(),[1,undefined,undefined]);
 assert.deepEqual(guardados[0].secuencias[0].ids,[a.id]);
 ui.sobre(c);
 assert.deepEqual(ui.marcas(),[1,2,3]);
 const actual=ui.actualizar(p=>find(p,a.id).title='Nuevo inicio');
 assert.deepEqual(ui.marcas(),[1,2,3]);
 assert.match(ui.controles.output.textContent,/Nuevo inicio/);
 ui.salirDelMapa();
 assert.deepEqual(ui.marcas(),[1,undefined,undefined]);
 assert.equal(guardados.length,1);
 tramo.elegir(c);
 assert.equal(guardados.length,2);
 assert.deepEqual(guardados[1].secuencias,[{id:guardados[0].secuencias[0].id,ids:[a.id,b.id,c.id]}]);
 assert.deepEqual(actual.secuencias,guardados[1].secuencias);
 assert.equal(ui.barra.hidden,false);
});

test('Intervalo respeta el sentido inverso y salta a otro grupo sin agregar temas intermedios',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c]}=ui;
 const p=ui.pagina(),otro=makeNode(p,rootOf(p),'Grupo 2'),d=makeNode(p,otro,'D');
 find(p,ui.tema.id).title='Grupo 1';
 ui.render();
 const antes=structuredClone(p.nodes);
 tramo.activar([c.id],'intervalo');
 tramo.elegir(a);
 assert.deepEqual(ui.marcas(),[3,2,1]);
 ui.sobre(d);
 assert.equal(ui.guardados.length,2);
 assert.match(ui.controles.output.textContent,/4 pasos/);
 tramo.elegir(d);
 assert.deepEqual(ui.guardados.at(-1).secuencias[0].ids,[c.id,b.id,a.id,d.id]);
 assert.deepEqual(p.nodes,antes);
 assert.ok(ui.controles['.tr-lista'].hidden);
});

test('un segundo clic desmarca y Editar lista recibe el nodo y la secuencia vigentes',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c]}=ui;
 tramo.activar([a.id]);
 const nueva=ui.actualizar();
 tramo.elegir(find(nueva,a.id));
 assert.equal(ui.guardados[1].secuencias,undefined);
 assert.ok(ui.controles['.tr-lista'].hidden);
 assert.ok(ui.marcas().every(x=>x===undefined));
 tramo.elegir(b);tramo.elegir(c);
 const actual=ui.actualizar();
 assert.equal(ui.controles['.tr-lista'].hidden,false);
 ui.controles['.tr-lista'].onclick();
 assert.equal(ui.ediciones[0][0],find(actual,b.id));
 assert.deepEqual(ui.ediciones[0].slice(1),[[b.id,c.id],false,actual.secuencias[0].id]);
 assert.equal(ui.guardados.length,4);
 assert.ok(ui.barra.hidden);
});

test('un extremo obsoleto no borra la primera elección ni se añade a la ruta',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c]}=ui;
 tramo.activar([a.id],'intervalo');ui.sobre(c);
 ui.actualizar(p=>removeBranch(p,c.id));
 tramo.elegir(c);
 assert.deepEqual(ui.marcas(),[1,undefined,undefined]);
 assert.equal(ui.guardados.length,1);
 tramo.elegir(b);
 assert.deepEqual(ui.guardados.at(-1).secuencias[0].ids,[a.id,b.id]);
});

for(const razon of ['cambio de página','eliminación del único paso']){
 test('se cierra la barra sin escribir de nuevo al detectar '+razon,t=>{
  const ui=mapa(t),{tramo,pasos:[a,,c]}=ui;
  tramo.activar([a.id],'intervalo');ui.sobre(c);
  if(razon==='cambio de página')ui.actualizar(p=>p.id='otra');
  else ui.actualizar(p=>removeBranch(p,a.id));
  assert.equal(ui.barra.hidden,true);
  tramo.elegir(c);
  assert.equal(ui.guardados.length,1);
  assert.ok(ui.marcas().every(x=>x===undefined));
 });
}

test('mover y plegar una rama mantiene la ruta y sus números sin modificarla',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c]}=ui;
 const ids=[a.id,c.id,b.id];
 tramo.activar(ids);
 ui.actualizar(p=>find(p,c.id).parent=b.id);
 assert.equal(ui.barra.hidden,false);
 assert.deepEqual(ui.marcas(),[1,3,2]);
 ui.actualizar(p=>find(p,b.id).collapsed=true);
 assert.deepEqual(ui.marcas(),[1,3,undefined]);
 const actual=ui.actualizar(p=>find(p,b.id).collapsed=false);
 assert.deepEqual(ui.marcas(),[1,3,2]);
 assert.deepEqual(actual.secuencias[0].ids,ids);
 assert.equal(ui.guardados.length,1);
});

test('cada clic guarda el orden elegido, también al quitar un paso o volver atrás',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c],guardados,controles}=ui;
 tramo.activar([c.id,a.id]);
 const actual=ui.actualizar(p=>find(p,c.id).title='Nuevo inicio');
 assert.deepEqual(ui.marcas(),[2,undefined,1]);
 tramo.elegir(b);
 ui.render();
 assert.deepEqual(ui.marcas(),[2,3,1]);
 tramo.elegir(a);
 assert.deepEqual(ui.marcas(),[undefined,2,1]);
 controles['.tr-reiniciar'].onclick();
 assert.deepEqual(guardados.map(p=>p.secuencias[0].ids),[[c.id,a.id],[c.id,a.id,b.id],[c.id,b.id],[c.id]]);
 assert.equal(new Set(guardados.map(p=>p.secuencias[0].id)).size,1);
 assert.equal(controles['.tr-estado'].textContent,'Guardado local');
 ui.fallo(true);
 assert.equal(controles['.tr-estado'].textContent,'Sin guardar');
 controles['.tr-conectar'].onclick();
 assert.equal(guardados.length,4);
 assert.deepEqual(actual.secuencias[0].ids,[c.id]);
});

test('la recarga reabre la ruta guardada sin duplicarla y salir sólo limpia la sesión',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c],controles}=ui;
 tramo.activar();tramo.elegir(c);tramo.elegir(a);
 controles['.tr-arrastre'].onclick();
 const ruta=ui.guardados.at(-1).secuencias[0];
 assert.deepEqual(JSON.parse([...ui.datos.values()][0]),{idRuta:ruta.id,modo:'arrastre'});
 const vista=ui.recargar();
 const datos=vista.recuperar();
 assert.deepEqual(datos,{ids:[c.id,a.id],idRuta:ruta.id,modo:'arrastre'});
 vista.activar(datos.ids,datos.modo,datos.idRuta);
 assert.equal(controles['.tr-arrastre']['aria-pressed'],'true');
 assert.equal(ui.guardados.length,2);
 vista.elegir(b);
 vista.confirmar();
 assert.equal(vista.recuperar(),undefined);
 assert.deepEqual(ui.guardados.at(-1).secuencias,[{id:ruta.id,ids:[c.id,a.id,b.id]}]);
});

test('se puede retomar una selección de la versión anterior si siguen vigentes sus palabras',t=>{
 const ui=mapa(t),{tramo,tema,pasos:[a,b]}=ui;
 const clave='atlas-seleccion-secuencia-1:'+ui.pagina().id;
 ui.datos.set(clave,JSON.stringify({ids:[a.id],padres:[b.id],extremos:true}));
 assert.equal(tramo.recuperar(),undefined);
 ui.datos.set(clave,JSON.stringify({ids:[a.id],padres:[tema.id],extremos:true}));
 const datos=tramo.recuperar();
 assert.deepEqual(datos,{ids:[a.id],modo:'intervalo'});
 tramo.activar(datos.ids,datos.modo);
 tramo.elegir(b);
 assert.deepEqual(ui.guardados.at(-1).secuencias[0].ids,[a.id,b.id]);
});

test('el selector permite iniciar otra ruta, retomar una previa y eliminar sólo la elegida',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c],controles}=ui;
 const rutas=controles['.tr-rutas'];
 tramo.activar([a.id,b.id]);
 const primera=rutas.value;
 rutas.value='';rutas.onchange();
 assert.ok(ui.marcas().every(x=>x===undefined));
 tramo.elegir(c);tramo.elegir(a);
 const segunda=rutas.value;
 assert.notEqual(primera,segunda);
 assert.equal(rutas.opciones.length,3);
 rutas.value=primera;rutas.onchange();
 assert.deepEqual(ui.marcas(),[1,2,undefined]);
 controles['.tr-borrar'].onclick();
 assert.deepEqual(ui.guardados.at(-1).secuencias,[{id:segunda,ids:[c.id,a.id]}]);
 assert.equal(ui.guardados.length,4);
});
