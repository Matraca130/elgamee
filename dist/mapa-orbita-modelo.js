// Proyección de lectura: cada referencia vuelve al mismo nodo del editor.
// El orden de la columna de un ciclo no basta para deducir sus flechas.
function primeraVuelta(inicio,salidas){
 const vistos=new Set([inicio]),pila=[{id:inicio,iter:salidas.get(inicio).keys()}];
 while(pila.length){
  const {done,value}=pila.at(-1).iter.next();
  if(done){pila.pop();continue}
  if(value===inicio)return pila.map(f=>f.id);
  if(vistos.has(value))continue;
  vistos.add(value);
  pila.push({id:value,iter:salidas.get(value).keys()});
 }
}

// Una rama se inicia en su desvío y termina al volver a un paso conocido.
// Consumir cada enlace una sola vez evita enumerar combinaciones de caminos.
function descomponer(n,nodos){
 const orden=n.ciclo.etapas.map(e=>e.id).filter(id=>nodos.has(id));
 if(orden.length<2)return [];
 const salidas=new Map(orden.map(id=>[id,new Map()]));
 for(const e of n.ciclo.enlaces)if(e.de!==e.a&&salidas.has(e.a))salidas.get(e.de)?.set(e.a,e);
 const rutas=[],primera=new Map();
 function ruta(ids,cerrada){
  const inicio=ids[0],padre=primera.get(inicio)||'';
  const id='c:'+n.id+(rutas.length?':'+rutas.length:'');
  const titulo=rutas.length?nodos.get(inicio).title+' → '+nodos.get(ids[1]).title:n.title;
  rutas.push({id,ancla:n.id,tipo:'ciclo',origen:n.id,padre,titulo,ids,cerrada});
  for(const paso of ids)if(!primera.has(paso))primera.set(paso,id);
 }
 const vuelta=primeraVuelta(orden[0],salidas);
 if(vuelta){
  vuelta.forEach((id,i)=>salidas.get(id).delete(vuelta[(i+1)%vuelta.length]));
  ruta(vuelta,true);
 }
 for(const inicio of orden){
  while(salidas.get(inicio).size){
   const ids=[inicio],vistos=new Set(ids);
   let cerrada=false;
   for(let actual=inicio;salidas.get(actual).size;){
    const destinos=salidas.get(actual),a=destinos.keys().next().value;
    if(vistos.has(a)&&a!==inicio)break;
    destinos.delete(a);
    if(a===inicio){cerrada=true;break}
    ids.push(a);
    if(primera.has(a))break;
    vistos.add(a);actual=a;
   }
   ruta(ids,cerrada);
  }
 }
 return rutas;
}

// Agrupar sólo tramos contiguos. Primero se aprovechan encabezados, lugares
// o huéspedes explícitos. Sin ellos, se prefieren cortes cerca de un cambio
// de contexto o un paso destacado, sin partir el orden de lectura.
function agrupar(pasos,ruta,nodos,marcas){
 const grupo=(pasos,titulo=pasos[0].titulo)=>({id:pasos[0].id,titulo,pasos});
 if(pasos.length<=6)return pasos.map(p=>grupo([p]));
 const contextos=pasos.map(({id})=>{
  const padre=nodos.get(id).parent,et=marcas.get(id);
  return [padre!==ruta.ancla?padre:'',et?.lugar,et?.hospedador];
 });
 for(let k=0;k<3;k++){
  const series=[];
  for(const [i,p] of pasos.entries()){
   const titulo=contextos[i][k];
   if(!titulo)break;
   if(!i||titulo!==contextos[i-1][k])series.push(grupo([p],k?titulo:nodos.get(titulo).title));
   else series.at(-1).pasos.push(p);
   if(i===pasos.length-1&&series.length>=(k===0?2:4)&&series.length<=6)return series;
  }
 }
 const grupos=[];
 let desde=0;
 for(let restan=Math.min(6,Math.ceil(pasos.length/2));restan>1;restan--){
  const ancho=(pasos.length-desde)/restan,objetivo=desde+ancho;
  let mejor=Infinity,corte;
  const fin=Math.min(pasos.length-restan+1,Math.ceil(objetivo+ancho*.4));
  for(let i=Math.max(desde+1,Math.floor(objetivo-ancho*.4));i<=fin;i++){
   const cambio=contextos[i].some((valor,k)=>valor!==contextos[i-1][k]);
   const costo=Math.abs(i-objetivo)/ancho - (cambio ? .35 : 0) - (nodos.get(pasos[i].id).pulse ? .45 : 0);
   if(costo<mejor){mejor=costo;corte=i}
  }
  grupos.push(grupo(pasos.slice(desde,corte)));
  desde=corte;
 }
 grupos.push(grupo(pasos.slice(desde)));
 // Un lugar demasiado amplio (p. ej. un huésped para casi todo el
 // recorrido) se desglosa sin perder las etiquetas de cada paso.
 for(const g of grupos){
  const lugares=g.pasos.map(p=>marcas.get(p.id)?.lugar);
  if(g.pasos.length>1&&lugares[0]&&lugares.every(l=>l===lugares[0]))g.titulo=lugares[0];
 }
 return grupos;
}

const resumen=n=>({id:n.id,titulo:n.title,nota:n.note||''});
const agregar=(mapa,id,item)=>{
 if(!mapa.has(id))mapa.set(id,[]);
 mapa.get(id).push(item);
};

export function rutasOrbitales(p){
 const nodos=new Map(),hijos=new Map(),marcas=new Map(),arcos=new Map(),rutas=[];
 const miembros=new Map(),anidadas=new Map();
 for(const n of p.nodes){
  nodos.set(n.id,n);
  if(n.parent)agregar(hijos,n.parent,n.id);
 }
 for(const n of p.nodes)if(n.ciclo){
  for(const e of n.ciclo.etapas)marcas.set(e.id,e);
  for(const e of n.ciclo.enlaces)agregar(arcos,e.de,{id:e.a,texto:e.texto,dirigido:true});
  rutas.push(...descomponer(n,nodos));
 }
 for(const {a,b,arrow} of p.links||[]){
  agregar(arcos,a,{id:b,texto:'',dirigido:!!arrow});
  if(!arrow)agregar(arcos,b,{id:a,texto:'',dirigido:false});
 }
 for(const s of p.secuencias||[]){
  const {ids}=s;
  if(ids.length<2||ids.some(id=>!nodos.has(id)))continue;
  const primero=nodos.get(ids[0]),ultimo=nodos.get(ids.at(-1));
  const ancla=ids.every(id=>nodos.get(id).parent===primero.parent)?primero.parent:'';
  const titulo=s.nombre||primero.title+' → '+ultimo.title;
  const vuelta=s.cerrado??arcos.get(ultimo.id)?.some(e=>e.id===primero.id&&e.dirigido);
  rutas.push({id:'s:'+s.id,tipo:'secuencia',origen:s.id,ancla,padre:'',titulo,ids,cerrada:!!vuelta});
 }
 // Indexar primero todas las rutas permite reconocer un subciclo aun cuando
 // la IA o una edición manual lo haya creado antes que la ruta principal.
 for(const r of rutas)r.ids.forEach((id,i)=>{
  const siguiente=r.ids[i+1]??(r.cerrada?r.ids[0]:null);
  agregar(miembros,id,{ruta:r,siguiente});
 });
 for(const r of rutas){
  if(r.padre||!r.ancla)continue;
  let ancla=r.ancla;
  while(ancla&&!miembros.has(ancla))ancla=nodos.get(ancla)?.parent;
  if(!ancla)continue;
  const padre=miembros.get(ancla).find(m=>m.ruta!==r)?.ruta;
  if(padre){
   r.padre=padre.id;
   agregar(anidadas,ancla,r);
  }
 }
 function paso(id,siguiente,actual,alternativas){
  const n=nodos.get(id),e=marcas.get(id);
  const etiquetas=[e?.hospedador,e?.lugar,e?.infectante&&'Infectante',e?.diagnostica&&'Diagnóstica',n.pulse&&'Esencial'].filter(Boolean);
  const detalles=new Set(),enlaces=new Map();
  const internas=anidadas.get(id)||[];
  for(const sub of internas)alternativas.add(sub.id);
  // Una serie corta se puede leer dentro de la etapa. No fundir dos rutas
  // paralelas ni volcar una órbita larga completa en el centro de su padre.
  const unica=internas[0];
  if(internas.length===1&&unica.ancla===id&&unica.ids.length<=6){
   for(const hijo of unica.ids)detalles.add(hijo);
  }
  for(const hijo of hijos.get(id)||[])if(!miembros.has(hijo))detalles.add(hijo);
  function enlazar(destino,texto='',dirigido=true){
   if(!nodos.has(destino))return;
   const previo=enlaces.get(destino);
   enlaces.set(destino,{id:destino,titulo:nodos.get(destino).title,texto:texto||previo?.texto||'',
    dirigido:dirigido||!!previo?.dirigido,principal:destino===siguiente});
  }
  if(siguiente)enlazar(siguiente);
  for(const a of arcos.get(id)||[])enlazar(a.id,a.texto,a.dirigido);
  for(const m of miembros.get(id)){
   if(m.ruta===actual)continue;
   // Un destino compartido permite consultar ambos recorridos. No implica
   // una salida nueva ni una vuelta al inicio.
   if(!m.siguiente&&!siguiente&&!m.ruta.padre&&!actual.padre)alternativas.add(m.ruta.id);
   if(!m.siguiente||m.siguiente===siguiente)continue;
   enlazar(m.siguiente);
   alternativas.add(m.ruta.id);
  }
  return {...resumen(n),etiquetas,detalles:[...detalles].map(h=>resumen(nodos.get(h))),
   enlaces:[...enlaces.values()],compartido:miembros.get(id).length>1};
 }
 return rutas.map(r=>{
  const porPaso=new Map();
  const pasos=r.ids.map((id,i)=>{
   const alternativas=new Set();
   porPaso.set(id,alternativas);
   return paso(id,r.ids[i+1]??(r.cerrada?r.ids[0]:null),r,alternativas);
  });
  const etapas=agrupar(pasos,r,nodos,marcas);
  for(const et of etapas)et.rutas=[...new Set(et.pasos.flatMap(p=>[...porPaso.get(p.id)]))];
  const {ids,...vista}=r;
  return {...vista,etapas};
 });
}

export function elegirOrbita(rutas,idNodo){
 return rutas.find(r=>r.id===idNodo||r.origen===idNodo)||
  rutas.find(r=>r.ancla===idNodo&&!r.padre)||
  rutas.find(r=>r.etapas.some(et=>et.pasos.some(p=>p.id===idNodo)))||
  rutas.find(r=>r.ancla===idNodo)||
  rutas.find(r=>r.etapas.some(et=>et.pasos.some(p=>p.detalles.some(d=>d.id===idNodo))))||
  rutas.find(r=>!r.padre)||rutas[0];
}
