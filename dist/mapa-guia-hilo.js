// El resumen sigue en esta pestaña al renovar el contexto o volver del PC.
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

export function hiloGuia(page,canal,alcance,destino){
 const id=JSON.stringify([page.id,canal,alcance,alcance==='branch'?destino:'']);
 const key='atlas-guia-hilo-1-'+id;
 if(!vivos.has(page))vivos.set(page,new Map());
 const cache=vivos.get(page);
 if(!cache.has(key)){
  let guardado;
  try{guardado=JSON.parse(sessionStorage.getItem(key))}catch{}
  cache.set(key,limpiar(guardado));
 }
 return {
  leer:()=>cache.get(key),
  olvidar(){
   cache.set(key,limpiar());
   try{sessionStorage.removeItem(key)}catch{}
  },
  recordar(actual,info={},citas=[]){
   const h=limpiar(cache.get(key));
   const tema=linea(actual.temas?.join(' y '),240)||h.foco;
   h.foco=tema;
   h.cursor=actual.parcial?.cursor??null;
   // Nunca guardar citas literales en el resumen, aun si las repite el modelo.
   const resumen=(s,n)=>{
    const t=linea(s,n);
    const igual=x=>x.normalize().toLowerCase().replace(/\s+/gu,' ');
    if(citas.some(r=>igual(t).includes(igual(r.cita))))return '';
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
   const nuevo=limpiar(h);
   cache.set(key,nuevo);
   try{sessionStorage.setItem(key,JSON.stringify(nuevo))}catch{}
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
