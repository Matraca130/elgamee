// El último resumen se guarda al terminar cada turno, sin esperar al cierre.
// No se serializan el diálogo, las respuestas, los PDF ni el mapa.
const vivos=new WeakMap();
export const breve=(s,n)=>typeof s==='string'?s.trim().slice(0,n).replace(/[\uD800-\uDBFF]$/,''):'';
const linea=(s,n)=>breve(s,n).replace(/\s+/gu,' ');
const lista=a=>Array.isArray(a)?a:[];
const nombre=(titulo,valor)=>valor?titulo+' · '+valor:'';
function cursor(c){
 if(!c||typeof c.ref!=='string'||!/^\d{1,3}[ab]?$/.test(c.ref)||!['pregunta','respuesta'].includes(c.modo))return null;
 return {ref:c.ref,tema:linea(c.tema,120),modo:c.modo};
}

function limpiar(h){
 const puntos=a=>lista(a).slice(0,8).map(p=>({tema:linea(p?.tema,100),dato:linea(p?.dato,156)})).filter(p=>p.dato);
 return {foco:linea(h?.foco,240),objetivo:linea(h?.objetivo,156),pendiente:linea(h?.pendiente,200),
  recorrido:puntos(h?.recorrido),dudas:puntos(h?.dudas),cursor:cursor(h?.cursor)};
}

const prefijo='atlas-guia-hilo-2-';
const anterior='atlas-guia-hilo-1-';
function leer(tipo,key){
 try{return globalThis[tipo].getItem(key)??null}catch{return null}
}
function borrar(tipo,key){
 try{globalThis[tipo].removeItem(key);return true}catch{return !leer(tipo,key)}
}
function escribir(tipo,key,texto){
 try{globalThis[tipo].setItem(key,texto);return true}catch{return false}
}
function cargar(texto){
 try{return limpiar(JSON.parse(texto))}catch{return limpiar()}
}

// No fusionar automáticamente una página con su duplicado si tiene estudio propio.
export function tieneHilo(id){
 const inicio=prefijo+'['+JSON.stringify(id)+',';
 try{
  for(let i=0;i<localStorage.length;i++)if(localStorage.key(i)?.startsWith(inicio))return true;
 }catch{}
 return false;
}

const marca=(id,perfil)=>'atlas-guia-retomar-1-'+JSON.stringify([id,perfil]);
// El marcador solo indica dónde quedó la Guía en esta página. Se comprueba
// que el resumen siga existiendo antes de ofrecer una rama o un canal.
export function ultimaGuia(page,perfil){
 try{
  const [canal,alcance,id]=JSON.parse(leer('localStorage',marca(page.id,perfil)));
  if(!['pc','chatgpt','ventana','browser','plan'].includes(canal)||!['page','branch'].includes(alcance))return;
  if(alcance==='branch'&&!page.nodes.some(n=>n.id===id))return;
  const key=prefijo+JSON.stringify([page.id,canal,alcance,id,perfil]);
  if(resumenGuia(cargar(leer('localStorage',key))))return {canal,alcance,id};
 }catch{}
}

export function hiloGuia(page,canal,alcance,destino,perfil='local'){
 const partes=[page.id,canal,alcance,alcance==='branch'?destino:''];
 const key=prefijo+JSON.stringify([...partes,perfil]);
 const vieja=anterior+JSON.stringify(partes);
 const ultima=marca(page.id,perfil),ruta=JSON.stringify(partes.slice(1));
 if(!vivos.has(page))vivos.set(page,new Map());
 const cache=vivos.get(page);
 function guardar(h){
  const texto=JSON.stringify(h);
  const duradero=escribir('localStorage',key,texto);
  const modo=duradero?'local':escribir('sessionStorage',key,texto)?'sesion':'memoria';
  if(duradero){
   borrar('sessionStorage',key);
   escribir('localStorage',ultima,ruta);
  }
  if(modo!=='memoria')borrar('sessionStorage',vieja);
  const estado={h,modo,base:duradero?texto:leer('localStorage',key)};
  cache.set(key,estado);
  return estado;
 }
 function estado(){
  // Una página puede cambiar de objeto al sincronizar o deshacer. Una segunda
  // pestaña también puede haber actualizado o eliminado la misma clave.
  const base=leer('localStorage',key);
  const previo=cache.get(key);
  if(previo&&previo.base===base)return previo;
  const temporal=leer('sessionStorage',key);
  const original=!base&&!temporal&&!previo&&leer('sessionStorage',vieja);
  if(temporal||original){
   const h=cargar(temporal||original);
   if(resumenGuia(h))return guardar(h);
  }
  const actual={base,h:cargar(base),modo:base?'local':''};
  cache.set(key,actual);
  return actual;
 }
 return {
  key,leer:()=>estado().h,modo:()=>estado().modo,
  olvidar(){
   const resultados=[borrar('localStorage',key),borrar('sessionStorage',key),borrar('sessionStorage',vieja)];
   if(leer('localStorage',ultima)===ruta)borrar('localStorage',ultima);
   cache.delete(key);
   return resultados.every(Boolean);
  },
  recordar(actual,info={},citas=[]){
   const h=limpiar(estado().h);
   const tema=linea(actual.temas?.join(' y '),240)||h.foco;
   h.foco=tema;
   h.cursor=actual.parcial?.cursor??null;
   // Nunca guardar citas literales en el resumen, aun si las repite el modelo.
   const resumen=(s,n)=>{
    const t=linea(s,n),completo=linea(s,2048);
    const igual=x=>x.normalize().toLowerCase().replace(/\s+/gu,' ');
    if(!t||citas.some(r=>igual(completo).includes(igual(r.cita))))return '';
    if(actual.q&&igual(completo)===igual(actual.q))return '';
    return t.length>=16&&lista(actual.pasajes).some(p=>igual(p.snippet||'').includes(igual(t)))?'':t;
   };
   const objetivo=resumen(info.objetivo,156);
   if(objetivo)h.objetivo=objetivo;
   h.pendiente=resumen(info.pendiente,200);
   const punto=resumen(info.punto,156),duda=resumen(info.duda,156);
   const foco=breve(tema,100);
   if(punto)h.recorrido=[{tema:foco,dato:punto},...h.recorrido.filter(p=>p.tema!==foco)];
   if(duda)h.dudas=[{tema:foco,dato:duda},...h.dudas.filter(p=>p.dato!==duda||p.tema!==foco)];
   const resuelta=linea(info.resuelta,156);
   if(resuelta)h.dudas=h.dudas.filter(p=>p.tema!==foco||p.dato!==resuelta);
   guardar(limpiar(h));
  }
 };
}

export function resumenGuia(h){
 if(!h)return '';
 const puntos=items=>items.map(p=>[p.tema,p.dato].filter(Boolean).join(' · ')).join('\n');
 return [nombre('Objetivo',h.objetivo),nombre('Último tema',h.foco),nombre('Pregunta pendiente',h.pendiente),
  h.dudas.length&&'Para retomar\n'+puntos(h.dudas),h.recorrido.length&&'Temas vistos\n'+puntos(h.recorrido)].filter(Boolean).join('\n');
}

// La selección de rama sigue siendo un límite, incluso para los errores.
export function memoriaGuia(h,turnos,page,alcance,destino,limite=5700){
 if(!h||alcance==='none')return '';
 const ids=new Set([destino]);
 if(alcance==='branch'){
  const hijos=new Map();
  for(const n of page.nodes){
   if(!hijos.has(n.parent))hijos.set(n.parent,[]);
   hijos.get(n.parent).push(n.id);
  }
  for(const id of ids)for(const hijo of hijos.get(id)||[])ids.add(hijo);
 }
 const errores=(page.erroresTutor||[]).filter(e=>!e.repasado&&(alcance==='page'||ids.has(e.topic)))
  .slice(0,4).map(e=>linea(e.falta||e.pregunta,130)).filter(Boolean);
 const recientes=turnos.slice(-3).map(t=>'Estudiante · '+breve(t.prompt,280)+'\nGuía · '+breve(t.text,700)).join('\n');
 const parte=breve(resumenGuia(h),Math.floor(limite*.52));
 const repaso=breve(errores.length?'Dificultades pendientes del Tutor · '+errores.join(' / '):'',Math.floor(limite*.12));
 const resto=Math.max(0,limite-parte.length-repaso.length-4);
 return [parte,repaso,resto&&recientes.slice(-resto).replace(/^[\uDC00-\uDFFF]/,'')].filter(Boolean).join('\n\n');
}
