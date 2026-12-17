// Backend de Axon SIMULADO, solo para la prévia local (npm run dev).
// Imita las rutas planas y las formas de respuesta del backend real de Axon
// (Hono + Supabase): sobre { data: ... }, listas como { items, total },
// y los mismos campos de las tablas. No habla con ninguna base real.
// Los datos viven en .axon-simulado/estado.json, fuera de git.
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

export const PREFIJO='/axon-sim';
const archivo=process.env.AXON_SIM_ARCHIVO||join(dirname(fileURLToPath(import.meta.url)),'..','.axon-simulado','estado.json');
const ahora=()=>new Date().toISOString();
// UUID v4 deterministas para que los enlaces de prueba no cambien entre reinicios.
const id=(grupo,n)=>grupo+'0000000-0000-4000-8000-'+String(n).padStart(12,'0');

export const TEMA_DEMO=id('a',1);
const ESTUDIANTE=id('5',1);

// Toxoplasma gondii: 3 resúmenes, 11 palabras clave, subtemas con BKT,
// conexiones del profesor y flashcards publicadas.
export function semilla(){
 const topic={id:TEMA_DEMO,section_id:id('9',1),name:'Toxoplasma gondii',order_index:0,is_active:true,deleted_at:null};
 const summaries=[
  ['Biología y ciclo'],['Clínica y diagnóstico'],['Tratamiento y prevención']
 ].map(([title],i)=>({id:id('b',i+1),topic_id:topic.id,title,status:'published',order_index:i,is_active:true,deleted_at:null}));
 const kw=[
  // [resumen, nombre, definición, subtemas [nombre, p_know, intentos, aciertos]]
  [0,'Ooquiste','Forma eliminada en las heces del gato; esporula en el ambiente y es infectante.',[['Esporulación',.82,6,5],['Resistencia ambiental',.7,4,3]]],
  [0,'Taquizoíto','Forma de multiplicación rápida en la fase aguda; invade cualquier célula nucleada.',[['Fase aguda',.55,5,3],['Paso transplacentario',.4,4,2]]],
  [0,'Bradizoíto','Forma de multiplicación lenta dentro de quistes tisulares (cerebro, músculo, retina).',[['Quiste tisular',.9,7,7],['Reactivación',.3,3,1]]],
  [0,'Gato (hospedador definitivo)','Único hospedador donde ocurre el ciclo sexual del parásito.',[['Ciclo sexual intestinal',.78,5,4]]],
  [1,'Toxoplasmosis congénita','Infección fetal por paso transplacentario de taquizoítos durante una primoinfección materna.',[['Tríada clásica',.25,4,1],['Riesgo según trimestre',.35,3,1]]],
  [1,'Coriorretinitis','Lesión ocular frecuente, por infección congénita o reactivación de quistes.',[['Lesión en faro en la niebla',.6,5,3]]],
  [1,'Serología IgG/IgM','Primer paso diagnóstico: IgM sugiere infección reciente, IgG infección pasada o actual.',[['Interpretación IgM+',.5,4,2],['Seroconversión',.45,2,1]]],
  [1,'Avidez de IgG','Alta avidez descarta una infección de los últimos 4 meses.',[['Avidez alta vs baja',.2,2,0]]],
  [2,'Pirimetamina + sulfadiazina','Tratamiento de la enfermedad activa; se agrega ácido folínico.',[['Ácido folínico',.65,3,2]]],
  [2,'Espiramicina','Usada en el embarazo para reducir la transmisión al feto.',[]],
  [2,'Prevención en el embarazo','Evitar carne cruda, lavar verduras y no limpiar la caja del gato.',[['Medidas higiénicas',.88,4,4]]]
 ];
 const keywords=[],subtopics=[],bkt_states=[];
 let s=1,b=1;
 kw.forEach(([r,name,definition,subs],i)=>{
  const k={id:id('c',i+1),summary_id:summaries[r].id,name,definition,priority:1,is_active:true,deleted_at:null,created_at:'2026-11-02T12:00:00Z'};
  keywords.push(k);
  subs.forEach(([nombre,p_know,total,correctas],j)=>{
   const st={id:id('d',s++),keyword_id:k.id,name:nombre,order_index:j,is_active:true,deleted_at:null};
   subtopics.push(st);
   bkt_states.push({id:id('e',b++),student_id:ESTUDIANTE,subtopic_id:st.id,p_know,total_attempts:total,correct_attempts:correctas,updated_at:'2026-12-10T15:00:00Z'});
  });
 });
 const k=n=>keywords[n-1].id;
 const keyword_connections=[
  [1,4,'se elimina en las heces de','ciclo'],
  [2,5,'atraviesa la placenta y causa','causa'],
  [3,6,'su reactivación causa','causa'],
  [7,8,'se complementa con','diagnostico'],
  [10,5,'reduce la transmisión de','tratamiento'],
  [9,6,'trata la fase activa de','tratamiento'],
  [11,1,'evita el contacto con','prevencion']
 ].map(([a,bb,relationship,connection_type],i)=>{
  const [x,y]=[k(a),k(bb)].sort();
  return {id:id('f',i+1),keyword_a_id:x,keyword_b_id:y,relationship,connection_type,source_keyword_id:k(a),created_by:id('7',1),created_at:'2026-11-03T12:00:00Z'};
 });
 const cuantas=[3,4,2,2,5,3,4,2,3,1,2];
 const flashcards=[];
 let f=1;
 keywords.forEach((kk,i)=>{
  for(let j=0;j<cuantas[i];j++)flashcards.push({id:id('1',f++),summary_id:kk.summary_id,keyword_id:kk.id,subtopic_id:null,
   front:kk.name+' · pregunta '+(j+1),back:kk.definition,source:'manual',status:'published',is_active:true,deleted_at:null});
 });
 return {topics:[topic],summaries,keywords,subtopics,bkt_states,keyword_connections,flashcards,
  student_custom_nodes:[],student_custom_edges:[],student_topic_maps:[]};
}

let estado;
async function cargar(){
 if(estado)return estado;
 try{estado=JSON.parse(await readFile(archivo,'utf8'))}catch{estado=semilla()}
 return estado;
}
async function guardar(){
 await mkdir(dirname(archivo),{recursive:true});
 await writeFile(archivo,JSON.stringify(estado,null,1));
}

const esUuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const vivo=r=>!r.deleted_at&&r.is_active!==false;
const lista=items=>({items,total:items.length,limit:items.length,offset:0});
const ids=(q,nombre,max)=>{
 const v=(q.get(nombre)||'').split(',').filter(Boolean);
 if(!v.length||v.length>max||!v.every(esUuid))throw [400,nombre+' must be 1-'+max+' comma-separated UUIDs'];
 return new Set(v);
};

// Tablas propias del estudiante: mismas reglas que registerCrud con scopeToUser.
const crudEstudiante={
 'student-custom-nodes':{tabla:'student_custom_nodes',crear:['label','definition'],editar:['label','definition'],requeridos:['label']},
 'student-custom-edges':{tabla:'student_custom_edges',requeridos:['source_node_id','target_node_id'],
  crear:['source_node_id','target_node_id','label','connection_type','line_style','custom_color','directed','arrow_type'],
  editar:['label','connection_type','line_style','custom_color','directed','arrow_type']}
};
function validarArista(r){
 if(!esUuid(r.source_node_id)||!esUuid(r.target_node_id))throw [400,'source_node_id/target_node_id must be UUIDs'];
 if(r.source_node_id===r.target_node_id)throw [400,'student_custom_edges_no_self_loop'];
 if(r.line_style!=null&&!['dashed','dotted'].includes(r.line_style))throw [400,'student_custom_edges_line_style_valid'];
 if(r.arrow_type!=null&&!['triangle','diamond','circle','vee'].includes(r.arrow_type))throw [400,'student_custom_edges_arrow_type_valid'];
}

async function cuerpo(incoming){
 const partes=[];
 for await(const p of incoming)partes.push(p);
 if(!partes.length)return {};
 try{return JSON.parse(Buffer.concat(partes).toString('utf8'))}catch{throw [400,'Invalid JSON body']}
}

async function rutear(metodo,ruta,q,incoming){
 const db=await cargar();
 if(ruta==='/sim/reset'&&metodo==='POST'){estado=semilla();await guardar();return {ok:true}}
 if(metodo==='GET'&&ruta.startsWith('/topics/')){
  const t=db.topics.find(t=>t.id===ruta.slice(8)&&vivo(t));
  if(!t)throw [404,'Not found'];
  return t;
 }
 if(metodo==='GET'&&ruta==='/topic-progress'){
  const tema=q.get('topic_id');
  if(!esUuid(tema))throw [400,'topic_id must be a valid UUID'];
  const summaries=db.summaries.filter(s=>s.topic_id===tema&&s.status==='published'&&vivo(s));
  const flashcard_counts={};
  for(const f of db.flashcards)if(f.status==='published'&&vivo(f)&&summaries.some(s=>s.id===f.summary_id))
   flashcard_counts[f.summary_id]=(flashcard_counts[f.summary_id]||0)+1;
  return {summaries,reading_states:{},flashcard_counts};
 }
 if(metodo==='GET'&&ruta==='/keywords'){
  const s=q.get('summary_id');
  if(!esUuid(s))throw [400,'summary_id must be a valid UUID'];
  return lista(db.keywords.filter(k=>k.summary_id===s&&!k.deleted_at));
 }
 if(metodo==='GET'&&ruta==='/subtopics-batch'){
  const k=ids(q,'keyword_ids',50);
  return db.subtopics.filter(s=>k.has(s.keyword_id)&&!s.deleted_at);
 }
 if(metodo==='GET'&&ruta==='/bkt-states'){
  const s=ids(q,'subtopic_ids',200);
  const limite=Math.min(Number(q.get('limit'))||100,500);
  return db.bkt_states.filter(b=>s.has(b.subtopic_id)).slice(0,limite);
 }
 if(metodo==='GET'&&ruta==='/keyword-connections-batch'){
  const k=ids(q,'keyword_ids',50);
  const nombre=x=>{const kk=db.keywords.find(k=>k.id===x);return kk&&{id:kk.id,name:kk.name,summary_id:kk.summary_id,definition:kk.definition}};
  return db.keyword_connections.filter(c=>k.has(c.keyword_a_id)||k.has(c.keyword_b_id))
   .map(c=>({...c,keyword_a:nombre(c.keyword_a_id),keyword_b:nombre(c.keyword_b_id)}));
 }
 if(metodo==='GET'&&ruta==='/flashcards'){
  const s=q.get('summary_id');
  if(!esUuid(s))throw [400,'summary_id must be a valid UUID'];
  const k=q.get('keyword_id');
  return lista(db.flashcards.filter(f=>f.summary_id===s&&!f.deleted_at&&(!k||f.keyword_id===k)));
 }
 // PROPUESTA: Axon no tiene esta tabla. Guarda el libro completo del mapa del juego
 // (posiciones, notas, memoria, secuencias) por estudiante y tema.
 if(ruta==='/student-topic-maps'){
  const tema=q.get('topic_id');
  if(!esUuid(tema))throw [400,'topic_id must be a valid UUID'];
  const fila=db.student_topic_maps.find(m=>m.topic_id===tema&&m.student_id===ESTUDIANTE);
  if(metodo==='GET')return fila||null;
  if(metodo==='PUT'){
   const {doc,revision}=await cuerpo(incoming);
   if(!doc||typeof doc!=='object')throw [400,'doc is required'];
   if(fila&&revision!==fila.revision)throw [409,'Revision conflict'];
   const nueva={id:fila?.id||randomUUID(),student_id:ESTUDIANTE,topic_id:tema,doc,revision:(fila?.revision||0)+1,updated_at:ahora()};
   db.student_topic_maps=[...db.student_topic_maps.filter(m=>m!==fila),nueva];
   await guardar();
   return {id:nueva.id,revision:nueva.revision,updated_at:nueva.updated_at};
  }
 }
 const [,slug,filaId]=ruta.split('/');
 const cfg=crudEstudiante[slug];
 if(cfg){
  const tabla=db[cfg.tabla];
  if(metodo==='GET'&&!filaId){
   const tema=q.get('topic_id');
   if(!tema)throw [400,'Missing required query param: topic_id'];
   if(!esUuid(tema))throw [400,'topic_id must be a valid UUID'];
   return lista(tabla.filter(r=>r.topic_id===tema&&r.student_id===ESTUDIANTE));
  }
  if(metodo==='POST'&&!filaId){
   const b=await cuerpo(incoming);
   if(!esUuid(b.topic_id))throw [400,'topic_id must be a valid UUID'];
   for(const r of cfg.requeridos)if(b[r]==null||String(b[r]).trim()==='')throw [400,'Missing required field: '+r];
   const fila={id:randomUUID(),student_id:ESTUDIANTE,topic_id:b.topic_id,created_at:ahora(),updated_at:ahora()};
   for(const c of cfg.crear)fila[c]=b[c]??(c==='directed'?false:null);
   if(cfg.tabla==='student_custom_edges')validarArista(fila);
   tabla.push(fila);await guardar();
   return fila;
  }
  const fila=tabla.find(r=>r.id===filaId&&r.student_id===ESTUDIANTE);
  if(filaId&&!fila)throw [404,'Not found'];
  if(metodo==='PUT'&&fila){
   const b=await cuerpo(incoming);
   for(const c of cfg.editar)if(b[c]!==undefined)fila[c]=b[c];
   if(cfg.tabla==='student_custom_edges')validarArista(fila);
   fila.updated_at=ahora();await guardar();
   return fila;
  }
  if(metodo==='DELETE'&&fila){
   tabla.splice(tabla.indexOf(fila),1);await guardar();
   return {id:fila.id,deleted:true};
  }
 }
 throw [404,'Route not found'];
}

// Devuelve true si atendió la petición.
export async function atenderAxonSimulado(incoming,outgoing){
 const url=new URL(incoming.url,'http://local');
 if(url.pathname!==PREFIJO&&!url.pathname.startsWith(PREFIJO+'/'))return false;
 const responder=(status,body)=>{
  outgoing.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  outgoing.end(JSON.stringify(body));
 };
 const ruta=url.pathname.slice(PREFIJO.length)||'/';
 // Mismo contrato de doble token que Axon: Authorization lleva la clave anon
 // del gateway y X-Access-Token el JWT del usuario. Aquí cualquier valor sirve.
 if(ruta!=='/sim/reset'&&(!/^Bearer \S+/.test(incoming.headers.authorization||'')||!incoming.headers['x-access-token']))
  return responder(401,{error:'Missing Authorization or X-Access-Token'}),true;
 try{
  responder(200,{data:await rutear(incoming.method,ruta,url.searchParams,incoming)});
 }catch(e){
  if(Array.isArray(e))responder(e[0],{error:e[1]});
  else{console.error(e);responder(500,{error:'Internal error'})}
 }
 return true;
}
