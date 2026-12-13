import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,find,makeNode,readBook,impedimentoFlecha} from '../dist/mapa-modelo.js';
import {destinoDelBoton,ubicarAtajos,opcionesCercanas,atajosDelMapa} from '../dist/mapa-atajos.js';
import {iniciarRascunho,iniciarRamaLibre,confirmarRascunho,respaldoEtapa} from '../dist/mapa-rascunho.js';
import {organizarClaves} from '../dist/mapa-claves.js';
import {ordenarSecuencia} from '../dist/mapa-secuencia-modelo.js';

const recargar=p=>readBook(JSON.parse(JSON.stringify({v:1,pages:[p],current:p.id}))).pages[0];
function crear(p,n,titulo,etapa=false){
 const {padre,desde,ramaLibre}=destinoDelBoton(p,n.id,etapa);
 const draft=ramaLibre?iniciarRamaLibre(p,padre):iniciarRascunho(p,padre,null,desde);
 return confirmarRascunho(p,draft,titulo);
}
test('El + crea directamente en la palabra indicada sin usar la selección antigua',()=>{
 const p=page('Ficha'),a=crear(p,rootOf(p),'Tema A'),b=crear(p,rootOf(p),'Tema B');
 a.collapsed=true;
 const c=crear(p,a,'Nuevo');
 assert.equal(c.parent,a.id);
 assert.equal(a.collapsed,false);
 assert.equal(b.ciclo,undefined);
 assert.equal(destinoDelBoton(p,'inexistente',false),undefined);
 assert.equal(destinoDelBoton(p,a.id,true),undefined);
 assert.equal(crear(p,a,'  '),null);
});
test('Los botones de etapa y detalle no confunden el orden tras guardar y reabrir',()=>{
 const p=page('Ficha'),tema=crear(p,rootOf(p),'Ciclo');
 const a=crear(p,tema,'A',true),c=crear(p,tema,'C',true);
 tema.ciclo.enlaces[0].texto='Primera transición';
 const b=crear(p,a,'B',true),detalle=crear(p,b,'Detalle');
 const libro=recargar(p),ciclo=find(libro,tema.id).ciclo;
 assert.deepEqual(ciclo.etapas.map(e=>e.id),[a.id,b.id,c.id]);
 assert.deepEqual(ciclo.enlaces,[{de:a.id,a:b.id,texto:'Primera transición'},{de:b.id,a:c.id,texto:''}]);
 assert.equal(find(libro,detalle.id).parent,b.id);
 assert.equal(find(libro,b.id).ciclo,undefined);
});
test('Palabras conserva la secuencia al añadir en lote y respeta la vuelta',()=>{
 const p=page('Ficha'),tema=crear(p,rootOf(p),'Ciclo biológico');
 const agregar=texto=>organizarClaves(p,texto,'',tema.id);
 const [a,b]=agregar('A,B').added;
 ordenarSecuencia(p,tema,[a.id,b.id],true);
 const {added:[c,d],duplicates}=agregar('B,C,D,C');
 assert.equal(duplicates,2);
 const ciclo=find(recargar(p),tema.id).ciclo;
 assert.deepEqual(ciclo.etapas.map(t=>t.id),[a.id,b.id,c.id,d.id]);
 assert.deepEqual(ciclo.enlaces.map(t=>[t.de,t.a]),[[a.id,b.id],[b.id,c.id],[c.id,d.id],[d.id,a.id]]);
});
test('Un ciclo antiguo con hijos sin ordenar no cambia de formato por un lote',()=>{
 const p=page('Ficha'),tema=makeNode(p,rootOf(p),'Ciclo');
 makeNode(p,tema,'Antes');
 organizarClaves(p,'Ahora','',tema.id);
 assert.equal(tema.ciclo,undefined);
 const anteriores=p.nodes.map(n=>n.id);
 const primera=crear(p,tema,'Primera',true);
 assert.deepEqual(tema.ciclo.etapas.map(e=>e.id),[primera.id]);
 assert.deepEqual(p.nodes.slice(0,-1).map(n=>n.id),anteriores);
});
test('Ciclo celular permite empezar por una rama libre y luego intercalar etapas y detalles',()=>{
 const p=page('Ficha'),tema=crear(p,rootOf(p),'Ciclo celular');
 const libre=crear(p,tema,'Contexto');
 assert.equal(tema.ciclo,undefined);
 assert.deepEqual(destinoDelBoton(p,tema.id,true),{padre:tema,desde:''});
 const a=crear(p,tema,'A',true),b=crear(p,tema,'B',true);
 const interna=confirmarRascunho(p,iniciarRascunho(p,a,null,''),'Interna');
 const principal=structuredClone(tema.ciclo),subciclo=structuredClone(a.ciclo);
 for(const padre of [tema,a,b,interna]){
  assert.deepEqual(destinoDelBoton(p,padre.id,false),{padre,ramaLibre:true});
  const detalle=crear(p,padre,'Detalle');
  assert.equal(detalle.parent,padre.id);
 }
 assert.deepEqual(destinoDelBoton(p,a.id,true),{padre:tema,desde:a.id});
 assert.deepEqual(destinoDelBoton(p,interna.id,true),{padre:a,desde:interna.id});
 const q=recargar(p);
 assert.deepEqual(find(q,tema.id).ciclo,principal);
 assert.deepEqual(find(q,a.id).ciclo,subciclo);
 assert.equal(find(q,libre.id).parent,tema.id);
 assert.equal(q.secuencias,undefined);
});
test('Los accesos cambian de lado junto al borde o cuando otra palabra ocuparía su sitio',()=>{
 const area={left:0,right:800,top:0,bottom:600},rect={left:40,right:100,top:280,bottom:320};
 assert.equal(ubicarAtajos(rect,70,40,false,area,[]).left,104);
 const otra={left:110,right:220,top:280,bottom:320};
 const lugar=ubicarAtajos(rect,70,40,true,area,[otra]);
 assert.ok(lugar.top>=320||lugar.top+40<=280);
 assert.equal(ubicarAtajos({...rect,left:685,right:781},70,40,true,area,[]).left,611);
});

test('El último texto sobrevive a una interrupción sin insertar dos veces ni restaurar una ficha vieja',()=>{
 const datos=new Map(),storage={setItem:(k,v)=>datos.set(k,v),getItem:k=>datos.get(k),removeItem:k=>datos.delete(k)};
 const p=page('Ficha'),tema=crear(p,rootOf(p),'Ciclo'),a=crear(p,tema,'A',true);
 const draft=iniciarRascunho(p,tema,null,a.id);
 const {guardar}=respaldoEtapa(storage);
 guardar(draft,'Bo');draft.node.forgot=true;guardar(draft,'Borrador');
 const nuevo=recargar(p),{recuperar}=respaldoEtapa(storage);
 const recuperado=recuperar(nuevo);
 assert.equal(recuperado.texto,'Borrador');
 assert.equal(recuperado.padre,find(nuevo,tema.id));
 assert.equal(recuperado.desde,a.id);
 assert.equal(recuperado.forgot,true);
 assert.equal(recuperar(page('Otra')),undefined);
 assert.equal(tema.ciclo.etapas.length,1);
 confirmarRascunho(p,draft,'Borrador');
 assert.equal(recuperar(recargar(p)),undefined);
 guardar(draft,'');
 assert.equal(recuperar(nuevo),undefined);
});

test('En una etapa con recorrido interno siguen disponibles ambos niveles sin mutar el libro',()=>{
 const p=page('Ficha'),raiz=rootOf(p),tema=crear(p,raiz,'Ciclo');
 const a=crear(p,tema,'Primera',true),b=crear(p,tema,'Segunda',true);
 const interna=confirmarRascunho(p,iniciarRascunho(p,a,null,''),'Interna'),detalle=makeNode(p,a,'Una nota');
 const original=structuredClone(p);
 const opciones=n=>opcionesCercanas(n,!!destinoDelBoton(p,n.id,true)?.desde,{modo:'select'});
 assert.deepEqual(opciones(raiz),['ciclo','secuencia']);
 assert.deepEqual(opciones(tema),['ciclo','secuencia']);
 assert.deepEqual(opciones(detalle),['secuencia','agrupar']);
 for(const n of [a,b,interna])assert.deepEqual(opciones(n),['ciclo','subciclo','secuencia']);
 assert.deepEqual(opcionesCercanas(a,true,{modo:'select',escribiendo:true}),[]);
 assert.equal(impedimentoFlecha(p,b.id,a.id),'sequence');
 assert.equal(impedimentoFlecha(p,b.id,detalle.id),undefined);
 assert.deepEqual(p,original);
});

test('Las acciones dependen de la selección y de si es posible ordenar la secuencia',()=>{
 const opciones=estado=>opcionesCercanas({},false,estado);
 assert.deepEqual(opciones({modo:'multi',agrupar:true,conectar:true,cantidad:2}),
  ['secuencia','agrupar','conectar','destacar','salir']);
 assert.deepEqual(opciones({modo:'multi',agrupar:false,conectar:false,cantidad:3}),
  ['secuencia','destacar','salir']);
 assert.deepEqual(opciones({modo:'grupo',cantidad:2}),['nuevo','existente','intervalo']);
 assert.deepEqual(opciones({modo:'tramo',columna:true,cantidad:2}),['paso','reiniciar','lista','listo']);
 assert.ok(!opciones({modo:'tramo',columna:true,cantidad:1}).includes('lista'));
 assert.ok(!opciones({modo:'tramo',columna:false,cantidad:3}).includes('lista'));
});

test('El puntero espera sobre la palabra, cruza al menú y valida el destino al hacer clic',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const p=page('Ficha'),n=crear(p,rootOf(p),'Palabra');
 const eventos={},botones={},usos=[];
 const receptor=nombre=>({addEventListener:(tipo,fn)=>eventos[nombre+tipo]=fn});
 const doc={...receptor('doc'),defaultView:receptor('ventana')};
 const board={...receptor('mapa'),ownerDocument:doc,clientWidth:800,
  getBoundingClientRect:()=>({left:0,right:800,top:0,bottom:480})};
 const elemento=()=>({classList:{contains:()=>false,toggle(){}},style:{removeProperty(){}},
  setAttribute(){},querySelector(){return {}},querySelectorAll(){return []}});
 const el={...elemento(),isConnected:true,dataset:{id:n.id},closest:()=>el,
  getBoundingClientRect:()=>({left:300,right:410,top:100,bottom:144})};
 const boton={dataset:{atajo:'secuencia'},closest:()=>boton};
 const barra={...elemento(),...receptor('menu'),hidden:true,dataset:{},offsetWidth:210,offsetHeight:72,
  contains:t=>t===boton,querySelector:k=>botones[k]??=elemento()};
 const original=structuredClone(p);
 atajosDelMapa({board,barra,page:()=>p,contexto:()=>({modo:'select'}),obstaculos:()=>[],
  ejecutar:(clave,nodo)=>usos.push([clave,nodo.id])});
 const pasar=(target,pointerType='mouse')=>eventos.mapapointerover({target,pointerType});
 pasar(el,'touch');t.mock.timers.tick(400);assert.ok(barra.hidden);
 pasar(el);t.mock.timers.tick(110);eventos.mapapointerleave();t.mock.timers.tick(500);assert.ok(barra.hidden);
 pasar(el);t.mock.timers.tick(270);
 assert.equal(barra.hidden,false);
 assert.match(botones['.atajos-opciones'].innerHTML,/Secuencia/);
 assert.deepEqual(p,original);
 assert.deepEqual(usos,[]);
 pasar({closest:()=>null});t.mock.timers.tick(190);pasar(boton);t.mock.timers.tick(350);
 assert.equal(barra.hidden,false);
 eventos.menuclick({target:boton});
 assert.deepEqual(usos,[['secuencia',n.id]]);
 assert.ok(barra.hidden);
 pasar(el);t.mock.timers.tick(270);
 el.isConnected=false;
 eventos.menuclick({target:boton});
 assert.equal(usos.length,1);
 assert.ok(barra.hidden);
});

test('El menú del ciclo muestra + Etapa y + Rama y conserva el + propio de los grupos',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const p=page('Ficha'),tema=crear(p,rootOf(p),'Ciclo celular');
 const eventos={},botones={},creaciones=[];
 const receptor=nombre=>({addEventListener:(tipo,fn)=>eventos[nombre+tipo]=fn});
 const doc={...receptor('doc'),defaultView:receptor('ventana')};
 const board={...receptor('mapa'),ownerDocument:doc,clientWidth:800,
  getBoundingClientRect:()=>({left:0,right:800,top:0,bottom:480})};
 function elemento(atajo){
  const clases=new Set();
  return {dataset:{atajo},offsetTop:0,offsetHeight:32,closest(){return this},classList:{
   contains:k=>clases.has(k),toggle:(k,v)=>v?clases.add(k):clases.delete(k)},
   style:{setProperty(){},getPropertyValue(){},removeProperty(){}},
   setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},querySelector(){return {}},querySelectorAll(){return []}};
 }
 const barra={...elemento(),...receptor('menu'),hidden:true,offsetWidth:270,offsetHeight:72,
  contains:()=>false,querySelector:k=>botones[k]??=elemento(k.split('"')[1])};
 atajosDelMapa({board,barra,page:()=>p,contexto:()=>({modo:'select'}),obstaculos:()=>[],
  crear:destino=>creaciones.push(destino)});
 const abrir=(n,grupo=false)=>{
  const el={...elemento(),isConnected:true,dataset:{id:n.id},querySelector:()=>null,
   getBoundingClientRect:()=>({left:300,right:410,top:100,bottom:144})};
  el.classList.toggle('gv-destino',grupo);
  eventos.mapapointerover({target:el,pointerType:'mouse'});t.mock.timers.tick(270);
  assert.equal(barra.hidden,false);
 };
 const paso=botones['[data-atajo="etapa"]'],mas=botones['[data-atajo="palabra"]'];
 abrir(tema);
 assert.equal(paso.hidden,false);
 assert.match(mas.innerHTML,/>Rama</);
 assert.match(mas['aria-label'],/rama sin secuencia/);
 eventos.menuclick({target:mas});
 assert.deepEqual(creaciones.pop(),{padre:tema,ramaLibre:true});
 const etapa=crear(p,tema,'Primera',true);
 confirmarRascunho(p,iniciarRascunho(p,etapa,null,''),'Interna');
 abrir(etapa);
 assert.match(mas.innerHTML,/>Rama</);
 eventos.menuclick({target:paso});
 assert.deepEqual(creaciones.pop(),{padre:tema,desde:etapa.id});
 abrir(etapa);
 eventos.menuclick({target:mas});
 assert.deepEqual(creaciones.pop(),{padre:etapa,ramaLibre:true});
 abrir(tema,true);
 assert.doesNotMatch(mas.innerHTML,/>Rama</);
 assert.match(botones['.atajos-opciones'].innerHTML,/data-atajo="rama"/);
 eventos.menuclick({target:mas});
 assert.deepEqual(creaciones.pop(),{padre:tema,noGrupo:true});
 abrir(tema,true);
 eventos.menuclick({target:elemento('rama')});
 assert.deepEqual(creaciones.pop(),{padre:tema,ramaLibre:true});
});

test('Al borde del mapa las esquinas dejan visibles las otras palabras marcadas y la rama',()=>{
 const area={left:4,top:68,right:1360,bottom:932};
 for(const derecha of [false,true]){
  const espejo=r=>derecha?{...r,left:1364-r.right,right:1364-r.left}:r;
  const nodo=espejo({left:32,right:209,top:314,bottom:368});
  const otras=[{left:59,right:209,top:237,bottom:291},{left:34,right:209,top:390,bottom:440},
   {left:284,right:480,top:308,bottom:372}].map(espejo);
  const {left,top}=ubicarAtajos(nodo,279,74,derecha,area,otras);
  assert.ok(left>=area.left&&left+279<=area.right);
  for(const r of [nodo,...otras]){
   assert.ok(top+74<=r.top||top>=r.bottom||left+279<=r.left||left>=r.right);
  }
 }
});
