import {aliasRama} from './mapa-familias.js?v=orden-4';
import {categoriaTitulo} from './mapa-estructura-temas.js';
import {identificar} from './mapa-fontes-curso.js?v=pdf-temas-2';
import {normalizar,temaSolicitado} from './mapa-preguntas-indice.js';
import {opcionesMeta} from './mapa-tutor-planificar.js';
import {preguntaEco} from './mapa-tutor-resposta.js?v=orden-4';
import {delEje,primerEje} from './mapa-tutor-foco.js?v=objetivos-2';

const corto=(s,n=200)=>typeof s==='string'?s.trim().slice(0,n):'';
const llave=pagina=>'atlas.tutor.objetivo.1.'+pagina;
const vigencia=30*60*1000;

// En la misma pestaña se puede retomar el plan sin persistir el texto del
// PDF ni la charla. La cola solo acepta temas del catálogo reconstruido.
export function leerMeta(pagina){
 try{
  const d=JSON.parse(window.sessionStorage.getItem(llave(pagina)));
  if(d?.hora>Date.now()-vigencia&&d.hora<=Date.now()&&typeof d.texto==='string'&&
     d.texto.length<=650&&Array.isArray(d.orden)&&Array.isArray(d.hechos))return d;
 }catch{}
}
export function borrarMeta(pagina){
 try{window.sessionStorage.removeItem(llave(pagina))}catch{}
}
export function guardarMeta(m){
 const {texto,tema,ancla,pausa,orden,hechos,fallos}=m;
 try{window.sessionStorage.setItem(llave(m.pagina),JSON.stringify({hora:Date.now(),texto,tema,ancla,pausa,orden,hechos,fallos}))}catch{}
}
export function iniciarMeta(plan,pagina,ancla,tema,previa){
 const temas=new Map(plan.pasos.map(p=>[p.tema,p]));
 const origen=previa&&normalizar(previa.texto)===normalizar(plan.texto)?previa:null;
 const hechos=[...new Set(origen?.hechos?.filter(k=>temas.has(k)))];
 const orden=[...new Set([...(origen?.orden||[]),...temas.keys()])].filter(k=>temas.has(k)&&!hechos.includes(k));
 const fallos=Object.fromEntries(orden.filter(k=>corto(origen?.fallos?.[k])).map(k=>[k,corto(origen.fallos[k],120)]));
 return {...plan,pagina,ancla,tema,temas,orden,hechos,fallos,pausa:false,recientes:[],avances:new Map(),intentos:new Map()};
}
export const pasoActual=m=>m.temas.get(m.orden[0]);
export function contextoMeta(m,conFuente=true){
 const paso=pasoActual(m),clave=paso.tema;
 const opciones=conFuente?undefined:opcionesMeta(paso,m.eje).filter((q,i)=>{
  if(m.eje==='ciclo'&&i===3&&!m.recientes.some(x=>x.tema===paso.nombre))return false;
  return !m.recientes.slice(-2).some(x=>x.pregunta===q);
 });
 return {objetivo:m.texto,eje:m.eje,actual:paso.nombre,total:m.temas.size,completados:m.hechos.length,
  pendientes:m.orden.slice(1,32).map(id=>corto(m.temas.get(id).nombre,50)),
  dificultad:m.fallos[clave],avances:m.avances.get(clave)||[],recientes:m.recientes.slice(-3),opciones};
}
export function preguntaDeMeta(s,m,anterior=''){
 const p=pasoActual(m);
 if(!p||typeof s!=='string'||s.length>360||!/^¿[^¿?<>\n]{9,}\?$/.test(s)||preguntaEco(s,m.texto))return false;
 const k=normalizar(s),nombre=normalizar(p.nombre);
 if(!k||k===normalizar(anterior)||k.includes(normalizar(m.texto))||/con que concepto podrias confundir|quiero estudiar|ver todos los|que significa el objetivo/.test(k))return false;
 if(!anterior&&!k.includes(nombre)&&!k.includes(nombre.split(' ')[0])&&!(m.eje&&delEje(m.eje,s)))return false;
 if(m.recientes.slice(-3).some(x=>x.tema===p.nombre&&normalizar(x.pregunta)===k))return false;
 const eje=primerEje(s);
 if(eje&&m.eje&&eje!==m.eje&&!delEje(m.eje,s)&&!(m.eje==='ciclo'&&/\b(?:formas?|fases?|hospedadores?|huesped|entra|ingresa|sale|infectante|recorrido|trayecto)\b/.test(k)))return false;
 // Una repregunta breve puede omitir el nombre. No debe saltar de agente.
 const n=' '+k+' ';
 for(const item of m.temas.values()){
  const otro=normalizar(item.nombre);
  if(otro!==nombre&&otro.length>=4&&!nombre.includes(otro)&&n.includes(' '+otro+' '))return false;
 }
 return true;
}

export function posponerMeta(m){
 if(m.orden.length>1)m.orden.push(m.orden.shift());
 guardarMeta(m);
}

// La corrección ya llegó con cita comprobada. Solo cerrar un agente si
// el modelo confirma la cobertura de TODO el eje, no por un acierto parcial.
export function evaluarMeta(m,pregunta,respuesta,ev){
 const paso=pasoActual(m),k=paso.tema;
 const completa=ev.estado==='correcta'&&ev.completo===true;
 const bien=ev.estado==='correcta';
 const intento={tema:paso.nombre,pregunta:corto(pregunta,180),respuesta:corto(respuesta,260),estado:ev.estado};
 m.recientes=[...m.recientes,intento].slice(-4);
 if(bien){
  const previos=m.avances.get(k)||[];
  m.avances.set(k,[...previos,corto(respuesta,180)].slice(-6));
  m.intentos.delete(k);
  if(completa){
   delete m.fallos[k];m.hechos.push(m.orden.shift());m.avances.delete(k);
  }
 }else if(['incorrecta','incompleta'].includes(ev.estado)){
  m.fallos[k]=corto(ev.falta||pregunta,120);
  const veces=(m.intentos.get(k)||0)+1;
  m.intentos.set(k,veces);
  // Tras dos intentos difíciles intercalar otro tema antes de volver.
  if(veces%2===0&&m.orden.length>1){
   const pendiente=m.orden.shift();
   m.orden.splice(Math.min(2,m.orden.length),0,pendiente);
  }
 }
 guardarMeta(m);
 if(!m.orden.length)return {fin:true};
 const siguiente=bien?ev.nueva:ev.repregunta;
 return {pregunta:pasoActual(m)===paso&&preguntaDeMeta(siguiente,m,pregunta)?siguiente:''};
}

// Los títulos del tema vigente se recalculan desde el libro abierto.
// El índice no incluye identificadores, notas ni respuestas guardadas.
export function ramasDeMeta(paginas,paso,eje){
 const nombres=new Set([...aliasRama(null,paso.tema),...(identificar(paso.nombre)?.termos||[])].map(normalizar));
 const lista=new Map();
 for(const p of paginas){
  if(!p?.nodes?.length)continue;
  const raiz=p.nodes[0],curso=p.personaje&&temaSolicitado(p.personaje);
  const ramas=new Map(),olvidos=new Set(p.olvidos?.map(o=>o.topic));
  for(const n of p.nodes){
   const padre=ramas.get(n.parent);
   const esTema=n===raiz&&curso===paso.tema||nombres.has(normalizar(n.title));
   if(!esTema&&!padre)continue;
   const categoria=n.ejeEstudio||categoriaTitulo(n.title)||padre?.categoria;
   const ruta=esTema?[]:[...padre.ruta,corto(n.title,65)].slice(-3);
   ramas.set(n.id,{categoria,ruta});
   if(esTema||!n.title||/[¿?\n]/.test(n.title)||eje&&categoria&&eje!==categoria)continue;
   const titulo=ruta.join(' › '),dificil=olvidos.has(n.id);
   const peso=(dificil?8:0)+(eje&&categoria===eje?4:0)+(n.pulse?2:0)+(n.completo?0:1);
   if(!lista.has(titulo)||lista.get(titulo).peso<peso)lista.set(titulo,{peso,titulo,dificil});
  }
 }
 const titulos=[];
 let disponible=920;
 for(const {titulo,dificil} of [...lista.values()].sort((a,b)=>b.peso-a.peso)){
  const texto=dificil?titulo+' (Olvidos)':titulo;
  disponible-=JSON.stringify(texto).length+1;
  if(disponible<0||titulos.length===14)break;
  titulos.push(texto);
 }
 return titulos;
}
