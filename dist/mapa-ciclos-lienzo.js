// La vista usa los mismos nodos, medidas y coordenadas que el editor.
// Las vías que comparten hermanos se ordenan juntas, sin modificar el libro.
export function columnasCiclo(p,map){
 const grupos=new Map();
 for(const r of p.secuencias||[]){
  if(!r.nombre||r.ids.length<2)continue;
  const padre=map.get(map.get(r.ids[0])?.n.parent);
  if(!padre?.kids.length||padre.n.ciclo||!r.ids.every(id=>map.get(id)?.n.parent===padre.n.id))continue;
  if(!grupos.has(padre))grupos.set(padre,[]);
  grupos.get(padre).push(r);
 }
 for(const [padre,rutas] of grupos){
  const siguientes=new Map(),previos=new Map();
  for(const {ids} of rutas)for(const id of ids){
   siguientes.set(id,new Set());previos.set(id,0);
  }
  for(const {ids} of rutas)for(let i=1;i<ids.length;i++){
   const lista=siguientes.get(ids[i-1]),id=ids[i];
   if(!lista.has(id)){lista.add(id);previos.set(id,previos.get(id)+1)}
  }
  const orden=[...previos.keys()].filter(id=>!previos.get(id));
  for(const id of orden)for(const sig of siguientes.get(id)){
   previos.set(sig,previos.get(sig)-1);
   if(!previos.get(sig))orden.push(sig);
  }
  // En vías de sentidos opuestos conservar el orden de la primera.
  const pasos=(orden.length===previos.size?orden:[...previos.keys()]).map(id=>map.get(id));
  if(pasos.some(q=>q.n.route?.exit&&q.n.route.exit!=='auto'||q.n.agrupado))continue;
  const ancho=Math.max(...pasos.map(q=>q.w));
  for(const q of pasos){q.anchoEtapa=ancho;q.enRuta=true}
  padre.kids=pasos.concat(padre.kids.filter(q=>!q.enRuta));
 }
}

// Se expanden únicamente los caminos hacia las etapas del recorrido.
// Los apuntes ya visibles se conservan, incluso al ampliar un ciclo.
export function presentarCiclo(p,cambio,elegido){
 if(!cambio)return elegido;
 const nodos=new Map(p.nodes.map(n=>[n.id,n]));
 for(const id of cambio.detalles||[])nodos.get(id).collapsed=true;
 for(const id of cambio.ids){
  for(let n=nodos.get(nodos.get(id)?.parent);n;n=nodos.get(n.parent))n.collapsed=false;
 }
 const primero=nodos.get(cambio.ids[0]);
 if(cambio.alinear){
  const rama=new Set(cambio.ids);
  for(const n of p.nodes)if(rama.has(n.id)||rama.has(n.parent)){
   n.side=primero.side;rama.add(n.id);
  }
 }
 return primero?.parent!==p.nodes[0].id?primero?.parent:primero?.id;
}

// En recorridos largos el comienzo queda legible. El resto continúa en
// la misma columna y se alcanza desplazando el mapa o con Ajustar.
export function encuadreCiclo(graph,ids,area){
 const cajas=ids.map(id=>graph.map.get(id)?.box).filter(Boolean);
 if(!cajas.length)return;
 const padre=graph.map.get(graph.map.get(ids[0])?.n.parent);
 const cab=padre?.n.parent&&padre.box;
 const {w,h,top,bottom,cx,cy}=area;
 const alto=Math.max(1,h-top-bottom-38),ancho=Math.max(1,w-82);
 const limites=lista=>({
  l:Math.min(...lista.map(c=>c.l)),r:Math.max(...lista.map(c=>c.r)),
  t:Math.min(...lista.map(c=>c.t)),b:Math.max(...lista.map(c=>c.b))
 });
 const margen=limites(cajas);
 const todo=cab?limites([...cajas,cab]):margen;
 const rect=ancho/(todo.r-todo.l)>=.82?todo:margen;
 const z=Math.min(1.15,ancho/Math.max(1,rect.r-rect.l),Math.max(.82,alto/Math.max(1,rect.b-rect.t)));
 const y=(rect.b-rect.t)*z>alto?top+19-Math.max(rect.t,Math.min(cajas[0].t-20,rect.b-alto/z))*z:cy-(rect.t+rect.b)*z/2;
 return {x:cx-(rect.l+rect.r)*z/2,y,z};
}

// Acceso de los ciclos guardados, incluidos los que se plegaban al crearlos.
export function pasosDelRamo(p,id){
 const n=p.nodes.find(n=>n.id===id);
 if(n?.ciclo?.enlaces.length)return n.ciclo.etapas.map(e=>e.id);
 const hijos=new Set(p.nodes.filter(n=>n.parent===id).map(n=>n.id));
 return [...new Set((p.secuencias||[]).filter(s=>s.nombre&&s.ids.length>1&&s.ids.every(k=>hijos.has(k))).flatMap(s=>s.ids))];
}
