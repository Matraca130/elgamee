import test from 'node:test';
import assert from 'node:assert/strict';
import {page,makeNode,rootOf,readBook,find,removeBranch} from '../dist/mapa-modelo.js';
import {gruposVisuais} from '../dist/mapa-grupo-visual.js';
import {tramoEnMapa} from '../dist/mapa-tramo-vista.js';

function mapa(t,acciones={}){
 let p=page('Prueba'),tramo,elementos,fallo=false;
 const tema=makeNode(p,rootOf(p),'Tema');
 const pasos=['A','B','C'].map(titulo=>makeNode(p,tema,titulo));
 const control=()=>({setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},classList:{toggle(){}}});
 const controles=Object.fromEntries(['output','.tr-lista','.tr-reiniciar','.tr-intervalo','.tr-conectar','.tr-grupo',
  '.tr-clic','.tr-arrastre','.tr-borrar','.tr-estado','.tr-escribir','.tr-rama'].map(k=>[k,control()]));
 controles['.tr-pasos']={children:[],scrollLeft:0,
  replaceChildren(...buttons){this.children=buttons},
  get childElementCount(){return this.children.length},
  get scrollWidth(){return this.childElementCount*64}};
 controles['.tr-rutas']={replaceChildren(...opciones){this.opciones=opciones},
  get selectedOptions(){return this.opciones.filter(o=>o.value===this.value)}};
 const barra={querySelector:s=>controles[s],hidden:true};
 const eventos={},avisos=[],guardados=[],ediciones=[],datos=new Map();
 const board={classList:{add(){},remove(){}},focus(){},addEventListener:(k,fn)=>eventos[k]=fn};
 for(const [k,value] of Object.entries({
  document:{getElementById:id=>elementos.get(id),createElement:control},
  Option:class{constructor(text,value){this.text=text;this.value=value}},
  sessionStorage:{getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v),removeItem:k=>datos.delete(k)}
 })){
  const original=Object.getOwnPropertyDescriptor(globalThis,k);
  t.after(()=>original?Object.defineProperty(globalThis,k,original):delete globalThis[k]);
  Object.defineProperty(globalThis,k,{configurable:true,value});
 }
 function guardar(){
  guardados.push(readBook(JSON.parse(JSON.stringify({v:1,pages:[p]}))).pages[0]);
  render();
 }
 function abrir(){
  tramo=tramoEnMapa({...acciones,board,barra,page:()=>p,grupos:()=>gruposVisuais(p.nodes),notify:m=>avisos.push(m),
   salir:()=>tramo.cancelar(),editar:(...args)=>ediciones.push(args),fallo:()=>fallo,
   commit:(fn,fit)=>{
    assert.equal(fit,false);
    fn();
    guardar();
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
  pagina:()=>p,recargar(){p=structuredClone(guardados.at(-1)??p);return abrir()},
  escribir(titulo){
   const n=makeNode(p,find(p,tema.id),titulo);
   tramo.incorporar(n);
   guardar();
   return n;
  },
  nodo:n=>elementos.get('n-'+n.id),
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
 assert.equal(ui.nodo(a)['aria-pressed'],'true');
 assert.equal(ui.nodo(b)['aria-pressed'],undefined);
 assert.equal(ui.nodo(b).dataset.trPrevia,'');
 assert.equal(ui.controles['.tr-pasos'].childElementCount,1);
 const actual=ui.actualizar(p=>find(p,a.id).title='Nuevo inicio');
 assert.deepEqual(ui.marcas(),[1,2,3]);
 assert.match(ui.controles.output.textContent,/Nuevo inicio/);
 ui.salirDelMapa();
 assert.deepEqual(ui.marcas(),[1,undefined,undefined]);
 assert.equal(guardados.length,1);
 tramo.elegir(c);
 assert.equal(guardados.length,2);
 assert.equal(ui.nodo(b).dataset.trPrevia,undefined);
 assert.equal(ui.nodo(b)['aria-pressed'],'true');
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

test('se cierra la barra al cambiar de página sin arrastrar los pasos a la nueva',t=>{
 const ui=mapa(t),{tramo,pasos:[a,,c]}=ui;
 tramo.activar([a.id],'intervalo');ui.sobre(c);
 ui.actualizar(p=>p.id='otra');
 assert.equal(ui.barra.hidden,true);
 tramo.elegir(c);
 assert.equal(ui.guardados.length,1);
 assert.ok(ui.marcas().every(x=>x===undefined));
});

test('al perder el único paso de la misma página se puede empezar de nuevo sin salir',t=>{
 const ui=mapa(t),{tramo,pasos:[a,,c]}=ui;
 tramo.activar([a.id],'intervalo');ui.sobre(c);
 const anterior=tramo.activa();
 ui.actualizar(p=>removeBranch(p,a.id));
 assert.equal(ui.barra.hidden,false);
 assert.equal(tramo.cantidad(),0);
 assert.equal(tramo.activa(),null);
 assert.deepEqual(tramo.recuperar(),{ids:[],idRuta:null,modo:'intervalo'});
 assert.ok(ui.marcas().every(x=>x===undefined));
 assert.ok(ui.controles['.tr-pasos'].hidden);
 assert.equal(ui.guardados.length,1);
 tramo.elegir(c);
 assert.notEqual(tramo.activa(),anterior);
 assert.deepEqual(ui.guardados[1].secuencias,[{id:tramo.activa(),ids:[c.id]}]);
});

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

test('el botón de un paso intermedio quita sólo ese ID y renumera incluso con nombres repetidos',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c],controles,guardados}=ui;
 const tira=controles['.tr-pasos'];
 b.title=a.title;
 tramo.activar([c.id,b.id,a.id]);
 const ruta=tramo.activa();
 assert.deepEqual(tira.children.map(b=>b.textContent),['1. C','2. A','3. A']);
 assert.equal(tira.children[1]['aria-label'],'Quitar el paso 2 · A');
 const boton=tira.children[1];
 tira.scrollLeft=12;
 ui.render();
 assert.equal(tira.children[1],boton);
 boton.onclick();
 assert.equal(guardados.length,2);
 assert.deepEqual(guardados[1].secuencias,[{id:ruta,ids:[c.id,a.id]}]);
 assert.deepEqual(tira.children.map(b=>b.textContent),['1. C','2. A']);
 assert.equal(tira.scrollLeft,12);
 assert.deepEqual(ui.marcas(),[2,undefined,1]);
 assert.equal(ui.barra.hidden,false);
 assert.ok(find(ui.pagina(),b.id));
});

test('Intervalo permite quitar un paso ya marcado sin volver a rellenar el tramo',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c]}=ui;
 tramo.activar([a.id],'intervalo');tramo.elegir(c);
 const ruta=tramo.activa();
 ui.sobre(b);tramo.elegir(b);
 assert.deepEqual(ui.guardados.at(-1).secuencias,[{id:ruta,ids:[a.id,c.id]}]);
 ui.sobre(a);
 assert.deepEqual(ui.marcas(),[1,undefined,2]);
 tramo.elegir(a);
 assert.deepEqual(ui.guardados.at(-1).secuencias,[{id:ruta,ids:[c.id]}]);
 tramo.elegir(c);
 assert.equal(ui.guardados.at(-1).secuencias,undefined);
 assert.ok(ui.controles['.tr-pasos'].hidden);
 assert.equal(ui.barra.hidden,false);
});

test('una recarga incluso antes de elegir el primer paso conserva el modo hasta finalizar',t=>{
 const ui=mapa(t),{tramo,controles}=ui;
 tramo.activar();
 controles['.tr-arrastre'].onclick();
 const vista=ui.recargar();
 const datos=vista.recuperar();
 assert.deepEqual(datos,{ids:[],idRuta:null,modo:'arrastre'});
 vista.activar(datos.ids,datos.modo,datos.idRuta);
 assert.equal(controles['.tr-arrastre']['aria-pressed'],'true');
 assert.equal(controles['.tr-escribir'].textContent,'+ Paso');
 assert.equal(ui.barra.hidden,false);
 assert.equal(ui.guardados.length,0);
 vista.confirmar();
 assert.equal(vista.recuperar(),undefined);
});

test('incorporar guarda la palabra y su posición en una sola operación y permite intercalar clics',t=>{
 const ui=mapa(t),{tramo,pasos:[,b],guardados}=ui;
 tramo.activar();
 const inicio=ui.escribir('Inicio');
 const ruta=tramo.activa();
 assert.equal(guardados.length,1);
 assert.deepEqual(guardados[0].secuencias,[{id:ruta,ids:[inicio.id]}]);
 assert.equal(find(guardados[0],inicio.id).title,'Inicio');
 tramo.elegir(b);
 const fin=ui.escribir('Fin');
 assert.equal(guardados.length,3);
 const ids=[inicio.id,b.id,fin.id];
 assert.deepEqual(guardados[2].secuencias,[{id:ruta,ids}]);
 assert.equal(tramo.ultimo(),fin.id);
 assert.equal(tramo.cantidad(),3);
 assert.equal(ui.nodo(fin).dataset.trPaso,3);
 assert.deepEqual(tramo.recuperar(),{ids,idRuta:ruta,modo:'clic'});
 assert.equal(ui.barra.hidden,false);
});

test('Rama libre sólo se ofrece con un paso de origen y una acción disponible',t=>{
 const ui=mapa(t),{tramo,controles,pasos:[a]}=ui;
 tramo.activar([a.id]);
 assert.equal(controles['.tr-rama'].hidden,true);
 delete controles['.tr-rama'];
 const vista=ui.recargar();
 vista.activar([],'clic',tramo.activa());
 assert.equal(vista.ultimo(),a.id);
});

test('Rama libre anuncia el último paso actualizado y conserva la selección al pulsarla',t=>{
 const origenes=[];
 const ui=mapa(t,{escribirRama:()=>origenes.push(ui.tramo.ultimo())});
 const {tramo,controles,pasos:[a,b]}=ui,rama=controles['.tr-rama'];
 tramo.activar();
 assert.equal(rama.hidden,true);
 rama.onclick();
 tramo.elegir(a);tramo.elegir(b);
 assert.equal(rama.hidden,false);
 assert.match(rama.title,/«B»/);
 ui.actualizar(p=>find(p,b.id).title='Último paso');
 assert.match(rama.title,/Último paso/);
 assert.equal(rama['aria-label'],rama.title);
 const antes=tramo.recuperar();
 rama.onclick();
 assert.deepEqual(origenes,[b.id]);
 assert.deepEqual(tramo.recuperar(),antes);
 assert.equal(ui.guardados.length,2);
 assert.equal(ui.barra.hidden,false);
 tramo.elegir(b);
 assert.match(rama['aria-label'],/«A»/);
 tramo.elegir(a);
 assert.equal(rama.hidden,true);
});

test('en una rama libre, Enter crea otra y + Paso retoma la secuencia sin previsualizar intervalos',t=>{
 let libre=false,escribiendo=false;
 const ui=mapa(t,{escribiendo:()=>escribiendo,enRama:()=>libre,
  escribirRama:()=>{libre=escribiendo=true},escribir:()=>{libre=false}});
 const {tramo,controles,pasos:[a,,c]}=ui,paso=controles['.tr-escribir'];
 tramo.activar([a.id],'intervalo');
 ui.sobre(c);
 assert.deepEqual(ui.marcas(),[1,2,3]);
 controles['.tr-rama'].onclick();ui.render();
 assert.deepEqual(ui.marcas(),[1,undefined,undefined]);
 assert.match(controles.output.textContent,/Rama libre.*Enter crea otra.*\+ Paso retoma la secuencia/);
 assert.equal(paso.textContent,'+ Paso');
 assert.equal(paso['aria-label'],'+ Paso');
 paso.onclick();ui.render();
 assert.equal(paso.textContent,'Siguiente');
 assert.match(controles.output.textContent,/Enter sigue/);
 assert.equal(ui.guardados.length,1);
 assert.equal(ui.barra.hidden,false);
});

test('reanudarCopia sigue el recorrido en la copia de conflicto idéntica y mueve su sesión',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c]}=ui;
 tramo.activar([c.id,a.id],'intervalo');
 const original=ui.pagina(),idRuta=tramo.activa();
 const copia=ui.actualizar(p=>{p.id='copia';tramo.reanudarCopia(p)});
 assert.equal(ui.barra.hidden,false);
 assert.equal(tramo.vigente(),true);
 assert.deepEqual([...ui.datos.keys()],['atlas-seleccion-secuencia-1:copia']);
 assert.deepEqual(tramo.recuperar(),{ids:[c.id,a.id],idRuta,modo:'intervalo'});
 assert.equal(ui.guardados.length,1);
 tramo.elegir(b);
 assert.deepEqual(original.secuencias,[{id:idRuta,ids:[c.id,a.id]}]);
 assert.deepEqual(copia.secuencias,[{id:idRuta,ids:[c.id,a.id,b.id]}]);
});

test('reanudarCopia nunca transfiere una selección a una página de contenido distinto',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b]}=ui;
 tramo.activar([a.id]);
 ui.actualizar(p=>{
  p.id='otra';
  find(p,b.id).title='Otro título';
  tramo.reanudarCopia(p);
 });
 assert.equal(ui.barra.hidden,true);
 assert.equal(tramo.recuperar(),undefined);
 assert.equal(ui.guardados.length,1);
});

test('deshacer la última deselección vuelve a activar la misma ruta',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b]}=ui;
 tramo.activar([a.id]);
 const id=tramo.activa();
 tramo.elegir(a);
 assert.equal(tramo.activa(),null);
 ui.actualizar(p=>{
  p.secuencias=structuredClone(ui.guardados[0].secuencias);
  tramo.restaurarRuta();
 });
 assert.equal(tramo.activa(),id);
 tramo.elegir(b);
 assert.deepEqual(ui.guardados.at(-1).secuencias,[{id,ids:[a.id,b.id]}]);
});
