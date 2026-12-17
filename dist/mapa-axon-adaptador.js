// Adaptador entre el mapa mental del juego y el backend de Axon.
// Lee el tema con las mismas rutas planas que usa el mapa de Axon
// (topic-progress, keywords, subtopics-batch, bkt-states,
// keyword-connections-batch, flashcards, student-custom-*) y arma una
// página del libro del juego. Al guardar, hace el camino inverso.
//
// Los nodos que vienen de Axon usan el mismo UUID de Axon como id.
// Todo lo que el estudiante agrega en el juego se guarda como
// student_custom_nodes / student_custom_edges, como en el mapa de Axon.
// El libro completo (posiciones, notas, memoria, secuencias) va a
// /student-topic-maps, una ruta PROPUESTA que Axon todavía no tiene.

export const VERSION_ADAPTADOR=1;
const MARCA='Axon · ';
// Paleta del juego (mapa-modelo.js colors): 7 verde, 5 amarillo, 2 rojo, 0 violeta.
const COLOR={green:7,yellow:5,red:2,gray:0,tema:1,resumen:4};
const ETIQUETA={green:'Dominado',yellow:'Aprendiendo',red:'Débil',gray:'Sin datos'};

// ── Transporte ────────────────────────────────────────────
// Mismo contrato de doble token que apiCall() de Axon:
// Authorization: Bearer <ANON_KEY> y X-Access-Token: <JWT del usuario>.
function transporte(base,{anonKey,accessToken,fetchImpl=globalThis.fetch.bind(globalThis)}){
 async function pedir(method,path,body){
  const r=await fetchImpl(base+path,{method,cache:'no-store',headers:{
   'Authorization':'Bearer '+anonKey,'X-Access-Token':accessToken,
   ...(body===undefined?{}:{'Content-Type':'application/json'})},
   ...(body===undefined?{}:{body:JSON.stringify(body)})});
  let json=null;
  try{json=await r.json()}catch{}
  if(!r.ok){const e=Error(json?.error||('HTTP '+r.status));e.status=r.status;throw e}
  return json?.data;
 }
 return {
  get:path=>pedir('GET',path),
  post:(path,body)=>pedir('POST',path,body),
  put:(path,body)=>pedir('PUT',path,body),
  del:path=>pedir('DELETE',path)
 };
}
// Backend simulado de la prévia local (scripts/axon-simulado.mjs).
export const transporteSimulado=(opciones={})=>transporte(opciones.base??'/axon-sim',
 {anonKey:'simulado',accessToken:'estudiante-demo',...opciones});
// Backend real de Axon. Necesita baseUrl, anonKey y accessToken del estudiante.
// No se usa en la prueba: queda listo para cuando se decida conectar.
export function transporteAxon({baseUrl,anonKey,accessToken,fetchImpl}){
 if(!baseUrl||!anonKey||!accessToken)throw Error('Faltan baseUrl, anonKey o accessToken de Axon.');
 return transporte(baseUrl.replace(/\/$/,''),{anonKey,accessToken,fetchImpl});
}

const items=r=>Array.isArray(r)?r:Array.isArray(r?.items)?r.items:[];
const trozos=(arr,n)=>Array.from({length:Math.ceil(arr.length/n)},(_,i)=>arr.slice(i*n,i*n+n));

// ── Lectura ───────────────────────────────────────────────
// Misma secuencia que fetchKeywordMasteryByTopic + fetchKeywordConnections
// del frontend de Axon, más flashcards y lo propio del estudiante.
export async function leerTemaAxon(t,topicId){
 const q=encodeURIComponent(topicId);
 const [topic,progreso]=await Promise.all([t.get('/topics/'+q),t.get('/topic-progress?topic_id='+q)]);
 const summaries=progreso?.summaries??[];
 const keywords=[],vistos=new Set();
 const porResumen=await Promise.all(summaries.map(s=>t.get('/keywords?summary_id='+encodeURIComponent(s.id))));
 for(const k of porResumen.flatMap(items)){
  if(k.deleted_at||k.is_active===false||vistos.has(k.id))continue;
  vistos.add(k.id);keywords.push(k);
 }
 const kwIds=keywords.map(k=>k.id);
 const subtopics=(await Promise.all(trozos(kwIds,50).map(c=>t.get('/subtopics-batch?keyword_ids='+c.join(','))))).flatMap(items);
 const stIds=subtopics.map(s=>s.id);
 const bkt=new Map();
 for(const b of (await Promise.all(trozos(stIds,200).map(c=>t.get('/bkt-states?subtopic_ids='+c.join(',')+'&limit='+c.length)))).flatMap(items))
  if(b.subtopic_id)bkt.set(b.subtopic_id,b);
 const conexiones=new Map();
 for(const c of (await Promise.all(trozos(kwIds,50).map(c=>t.get('/keyword-connections-batch?keyword_ids='+c.join(','))))).flatMap(items))
  conexiones.set(c.id,c);
 // Axon todavía no muestra flashcards en su mapa. Se cuentan desde la lista de cada resumen.
 const flashcards=new Map();
 for(const f of (await Promise.all(summaries.map(s=>t.get('/flashcards?summary_id='+encodeURIComponent(s.id))))).flatMap(items))
  if(f.keyword_id&&!f.deleted_at&&f.is_active!==false&&(f.status??'published')==='published')
   flashcards.set(f.keyword_id,(flashcards.get(f.keyword_id)||0)+1);
 const [nodosPropios,aristasPropias,guardado]=await Promise.all([
  t.get('/student-custom-nodes?topic_id='+q),t.get('/student-custom-edges?topic_id='+q),
  t.get('/student-topic-maps?topic_id='+q).catch(e=>{if(e.status===404)return null;throw e})
 ]);
 return {topic,summaries,keywords,subtopics,bkt,conexiones:[...conexiones.values()],flashcards,
  nodosPropios:items(nodosPropios),aristasPropias:items(aristasPropias),guardado:guardado??null};
}

// ── Dominio (mismo cálculo que el mapa de conocimiento de Axon) ──
// Palabra clave = promedio de p_know de sus subtemas; -1 si no hay datos.
export function dominio(datos,keywordId){
 const subs=datos.subtopics.filter(s=>s.keyword_id===keywordId).map(s=>datos.bkt.get(s.id)).filter(Boolean);
 return subs.length?subs.reduce((a,b)=>a+b.p_know,0)/subs.length:-1;
}
export const colorDominio=m=>m<0?'gray':m>=.8?'green':m>=.5?'yellow':'red';

function lineaAxon(m,fc){
 const partes=[m<0?ETIQUETA.gray:Math.round(m*100)+'% · '+ETIQUETA[colorDominio(m)]];
 if(fc!==undefined)partes.push(fc+(fc===1?' flashcard':' flashcards'));
 return MARCA+partes.join(' · ');
}
function nota(original,linea,extra=''){
 const resto=(original??'').split('\n').filter(l=>!l.startsWith(MARCA)).join('\n').trim();
 return [linea,resto||extra].filter(Boolean).join('\n');
}
// Las relaciones del profesor no tienen texto en las flechas del juego: van en la nota.
function relaciones(datos,keywordId){
 const nombre=new Map(datos.keywords.map(k=>[k.id,k.name]));
 return datos.conexiones.filter(c=>(c.source_keyword_id??c.keyword_a_id)===keywordId)
  .map(c=>{const otro=c.keyword_a_id===keywordId?c.keyword_b_id:c.keyword_a_id;
   return nombre.has(otro)?'→ '+nombre.get(otro)+': '+(c.relationship||c.connection_type||'relación'):null}).filter(Boolean);
}

// Qué nodos y relaciones aporta Axon. El resto es del estudiante.
export function origenAxon(datos){
 const padres=new Map([[datos.topic.id,null]]);
 const varios=datos.summaries.length>1;
 for(const s of datos.summaries)if(varios)padres.set(s.id,datos.topic.id);
 for(const k of datos.keywords)padres.set(k.id,varios?k.summary_id:datos.topic.id);
 for(const s of datos.subtopics)if(padres.has(s.keyword_id))padres.set(s.id,s.keyword_id);
 const enlaces=new Set(datos.conexiones.map(c=>[c.keyword_a_id,c.keyword_b_id].sort().join('>')));
 return {padres,enlaces};
}

function nodoAxon(datos,id){
 const {topic}=datos;
 if(id===topic.id)return {title:topic.name||'Tema',color:COLOR.tema,linea:null,extra:''};
 const s=datos.summaries.find(s=>s.id===id);
 if(s)return {title:s.title||'Resumen',color:COLOR.resumen,linea:null,extra:''};
 const k=datos.keywords.find(k=>k.id===id);
 if(k){
  const m=dominio(datos,k.id);
  return {title:k.name,color:COLOR[colorDominio(m)],linea:lineaAxon(m,datos.flashcards.get(k.id)??0),
   extra:[k.definition,...relaciones(datos,k.id)].filter(Boolean).join('\n')};
 }
 const st=datos.subtopics.find(s=>s.id===id);
 const b=st&&datos.bkt.get(st.id);
 const m=b?b.p_know:-1;
 return {title:st?.name||'Subtema',color:COLOR[colorDominio(m)],
  linea:lineaAxon(m)+(b?' · '+b.correct_attempts+'/'+b.total_attempts+' aciertos':''),extra:''};
}
const titulo=t=>String(t).slice(0,120).trim()||'Sin título';

// ── Libro del juego a partir de Axon ──────────────────────
// La primera vez arma el árbol tema → resumen → palabra clave → subtema.
// Si ya hay un mapa guardado, respeta lo que el estudiante movió, renombró
// o borró, y sólo actualiza dominio y flashcards o agrega lo nuevo de Axon.
export function libroDesdeAxon(datos,{libro=null,espejo={}}={}){
 const {padres,enlaces}=origenAxon(datos);
 const pageId='axon-'+datos.topic.id;
 const base=libro?.pages?.find(p=>p.id===pageId);
 const vistos=new Set(espejo.vistos??[]);
 let p;
 if(base){
  p=structuredClone(base);
 }else{
  p={id:pageId,libre:true,avatar:'livre',nodes:[],links:[],memory:[],memorySplit:50,memoryDual:false};
 }
 const enPagina=new Map(p.nodes.map(n=>[n.id,n]));
 // Actualizar lo que vino de Axon y sigue en la página.
 for(const n of p.nodes)if(padres.has(n.id)){
  const a=nodoAxon(datos,n.id);
  if(a.linea)n.note=nota(n.note,a.linea);
  if(a.linea||!base)n.color=a.color;
 }
 // Agregar lo de Axon que nunca se vio (todo, la primera vez). Orden: padres primero.
 let lado=1;
 for(const [id,padre] of padres){
  if(enPagina.has(id)||vistos.has(id))continue;
  if(padre!==null&&!enPagina.has(padre))continue;
  if(padre===null&&p.nodes.length)continue;
  const a=nodoAxon(datos,id);
  const principal=padre===datos.topic.id;
  const n={id,parent:padre,title:titulo(a.title),note:a.linea?nota('',a.linea,a.extra):a.extra,color:a.color,
   side:padre===null?0:principal?(lado=-lado):enPagina.get(padre).side||1,memorySide:0,
   collapsed:false,dx:0,dy:0};
  // Los subtemas empiezan plegados para que el primer vistazo sea legible.
  if(datos.keywords.some(k=>k.id===id)&&datos.subtopics.some(s=>s.keyword_id===id))n.collapsed=true;
  p.nodes.push(n);enPagina.set(id,n);
 }
 // Nodos del estudiante creados en el mapa de Axon y que este libro aún no conoce.
 const conocidos=new Set(Object.values(espejo.nodos??{}));
 const raiz=p.nodes[0];
 for(const c of datos.nodosPropios){
  if(conocidos.has(c.id)||enPagina.has(c.id))continue;
  const n={id:c.id,parent:raiz.id,title:titulo(c.label),note:c.definition??'',color:6,side:(lado=-lado),memorySide:0,collapsed:false,dx:0,dy:0};
  p.nodes.push(n);enPagina.set(n.id,n);
  espejo.nodos={...espejo.nodos,[c.id]:c.id};
 }
 // Conexiones del profesor como flechas (una vez; el estudiante puede borrarlas).
 const hay=new Set(p.links.map(l=>[l.a,l.b].sort().join('>')));
 for(const c of datos.conexiones){
  const par=[c.keyword_a_id,c.keyword_b_id].sort().join('>');
  if(hay.has(par)||vistos.has('conexion:'+c.id))continue;
  const a=c.source_keyword_id??c.keyword_a_id,b=a===c.keyword_a_id?c.keyword_b_id:c.keyword_a_id;
  if(enPagina.has(a)&&enPagina.has(b)&&enPagina.get(a).parent!==b&&enPagina.get(b).parent!==a){
   p.links.push({a,b,arrow:true});hay.add(par);
  }
 }
 const nuevosVistos=[...new Set([...vistos,...padres.keys(),...datos.conexiones.map(c=>'conexion:'+c.id)])];
 const otras=(libro?.pages??[]).filter(x=>x.id!==pageId);
 return {
  libro:{v:1,pages:[p,...otras],current:pageId},
  espejo:{...espejo,vistos:nuevosVistos},
  axonIds:new Set([...padres.keys()]),enlacesAxon:enlaces
 };
}

// ── Guardado: libro del juego → Axon ──────────────────────
// Lo que Axon ya sabe guardar: nodos y aristas propios del estudiante.
// Lo que no: el libro completo, en la ruta propuesta /student-topic-maps.
export function planGuardado(libro,{topicId,axonIds,enlacesAxon,padresAxon,espejo}){
 const p=libro.pages.find(x=>x.id==='axon-'+topicId)??libro.pages[0];
 const propios=p.nodes.filter(n=>!axonIds.has(n.id));
 const nodos=new Map(propios.map(n=>[n.id,{label:titulo(n.title),definition:(n.note??'').trim()||null}]));
 const aristas=new Map();
 const clave=(tipo,a,b)=>tipo+':'+a+'>'+b;
 // Ramas del árbol que Axon no tiene (nodos propios o palabras clave movidas).
 for(const n of p.nodes){
  if(n.parent===null||padresAxon.get(n.id)===n.parent)continue;
  aristas.set(clave('rama',n.parent,n.id),{a:n.parent,b:n.id,label:null,connection_type:'rama',directed:true,arrow_type:null});
 }
 // Flechas y enlaces dibujados por el estudiante (no los del profesor).
 for(const l of p.links){
  if(enlacesAxon.has([l.a,l.b].sort().join('>')))continue;
  aristas.set(clave('enlace',l.a,l.b),{a:l.a,b:l.b,label:null,connection_type:'enlace',directed:!!l.arrow,arrow_type:l.arrow?'triangle':null});
 }
 const antesNodos=espejo.nodos??{},antesAristas=espejo.aristas??{};
 return {
  crearNodos:[...nodos].filter(([id])=>!antesNodos[id]).map(([id,v])=>({id,...v})),
  editarNodos:[...nodos].filter(([id,v])=>antesNodos[id]&&JSON.stringify(espejo.etiquetas?.[id])!==JSON.stringify(v)).map(([id,v])=>({id,...v})),
  borrarNodos:Object.keys(antesNodos).filter(id=>!nodos.has(id)),
  crearAristas:[...aristas].filter(([k])=>!antesAristas[k]).map(([k,v])=>({clave:k,...v})),
  borrarAristas:Object.keys(antesAristas).filter(k=>!aristas.has(k)),
  etiquetas:Object.fromEntries(nodos)
 };
}

export async function guardarEnAxon(t,libro,ctx){
 const {topicId}=ctx;
 const espejo={...ctx.espejo,nodos:{...ctx.espejo.nodos},aristas:{...ctx.espejo.aristas}};
 const plan=planGuardado(libro,{...ctx,espejo});
 const servidor=id=>ctx.axonIds.has(id)?id:espejo.nodos[id];
 for(const k of plan.borrarAristas){
  await t.del('/student-custom-edges/'+espejo.aristas[k]).catch(e=>{if(e.status!==404)throw e});
  delete espejo.aristas[k];
 }
 for(const id of plan.borrarNodos){
  await t.del('/student-custom-nodes/'+espejo.nodos[id]).catch(e=>{if(e.status!==404)throw e});
  delete espejo.nodos[id];
 }
 for(const n of plan.crearNodos){
  const fila=await t.post('/student-custom-nodes',{topic_id:topicId,label:n.label,definition:n.definition});
  espejo.nodos[n.id]=fila.id;
 }
 for(const n of plan.editarNodos)
  await t.put('/student-custom-nodes/'+espejo.nodos[n.id],{label:n.label,definition:n.definition});
 for(const a of plan.crearAristas){
  const origen=servidor(a.a),destino=servidor(a.b);
  if(!origen||!destino)continue;
  const fila=await t.post('/student-custom-edges',{topic_id:topicId,source_node_id:origen,target_node_id:destino,
   label:a.label,connection_type:a.connection_type,directed:a.directed,arrow_type:a.arrow_type});
  espejo.aristas[a.clave]=fila.id;
 }
 espejo.etiquetas=plan.etiquetas;
 const r=await t.put('/student-topic-maps?topic_id='+encodeURIComponent(topicId),
  {doc:{version:VERSION_ADAPTADOR,libro,espejo},revision:ctx.revision??0});
 return {espejo,revision:r.revision,cambios:plan.crearNodos.length+plan.editarNodos.length+plan.borrarNodos.length+plan.crearAristas.length+plan.borrarAristas.length};
}
