// Se valida exclusivamente contra el contenido del turno que recibió el
// modelo. Tanto la página como el nombre del documento vienen del índice.
export const reglaPDF='Usá solo extracto y fragmentos del PDF para explicar, corregir y proponer nodos. Mapa, diálogo y parcial solo orientan. Primera línea CITA=["pasaje literal"] con 1 a 3 citas de 4 a 35 palabras (mínimo 16 caracteres). Citá cada tema de fuente y fragmentos. Sin respaldo o con contradicciones devolvé solo CITA=[]. Omití páginas en la prosa. Con revisarCita comprobá formato y literalidad. Después seguí estas instrucciones.';
const plano=s=>typeof s==='string'?s.normalize('NFC').replace(/\s+/gu,' ').trim():'';

function pasajes(datos){
 return [{...datos?.fuente,extracto:datos?.extracto},...(Array.isArray(datos?.fragmentos)?datos.fragmentos.slice(0,2):[])];
}
export function validarCitas(citas,datos){
 if(!Array.isArray(citas)||!citas.length||citas.length>3)return null;
 const paginas=pasajes(datos),refs=[];
 for(const literal of citas){
  const cita=plano(literal);
  if(cita.length<16||cita.length>460||cita.split(' ').length>35||(cita.match(/[\p{L}\p{N}]+/gu)||[]).length<4)return null;
  let hallada;
  for(const [indice,p] of paginas.entries()){
   if(!plano(p?.titulo)||!Number.isSafeInteger(p.pagina)||p.pagina<=0)continue;
   const s=plano(p.extracto);
   let inicio=s.indexOf(cita);
   while(inicio>=0){
    const fin=inicio+cita.length;
    // Una subcadena de otra cifra o palabra no es una cita literal.
    if(!(/[\p{L}\p{N}]/u.test(s[inicio-1]||'')&&/^[\p{L}\p{N}]/u.test(cita))&&
       !(/[\p{L}\p{N}]/u.test(s[fin]||'')&&/[\p{L}\p{N}]$/u.test(cita))){
     hallada={indice,inicio,fin,titulo:p.titulo,pagina:p.pagina,cita};break;
    }
    inicio=s.indexOf(cita,inicio+1);
   }
   if(hallada)break;
  }
  if(!hallada)return null;
  refs.push(hallada);
 }
 // En una comparación, una cita del primer capítulo nunca acredita el
 // segundo. Se usa el tema asignado localmente, incluso en un mismo PDF.
 const temas=new Set(paginas.map(p=>p.tema).filter(Boolean));
 for(const r of refs)temas.delete(paginas[r.indice].tema);
 return temas.size?null:refs;
}

// Una falta de evidencia declarada no se reintenta. Si la marca se perdió
// en el transporte sí se puede pedir una única vez el formato correcto.
export function leerRespaldo(raw,datos){
 const m=typeof raw==='string'&&raw.trim().match(/^CITA\s*=\s*(\[[^\r\n]*\])(?:\r?\n([\s\S]*))?$/u);
 if(!m)return null;
 try{
  const citas=JSON.parse(m[1]);
  if(!citas.length)return {insuficiente:true};
  const refs=validarCitas(citas,datos),texto=m[2]?.trim();
  if(!refs||!texto||fuenteInventada(texto))return null;
  return {refs,texto};
 }catch{return null}
}

// La sesión transitoria conserva posiciones y huellas, nunca el pasaje del
// PDF. Al volver al nodo, una búsqueda distinta no hereda la cita anterior.
function huella(p){
 let h=2166136261;
 for(const c of JSON.stringify([p.id,p.titulo,p.pagina,plano(p.snippet)]))h=Math.imul(h^c.codePointAt(0),16777619);
 return h>>>0;
}
export function marcasPDF(refs,fonte){
 const lista=[fonte,...(fonte?.complementos||[])];
 return refs.map(({indice,inicio,fin})=>[huella(lista[indice]),inicio,fin]);
}
export function citasDelTurno(t){
 if(!t?.fonte||!t.marcasPDF?.length)return [];
 const lista=[t.fonte,...(t.fonte.complementos||[])],citas=[];
 for(const [firma,inicio,fin] of t.marcasPDF){
  const pagina=lista.find(p=>huella(p)===firma);
  if(!pagina)return [];
  citas.push({pagina,cita:plano(pagina.snippet).slice(inicio,fin)});
 }
 return citas;
}

export function fuenteInventada(texto){return /\bCITA\s*=|https?:\/\/|\b(?:p[aá]g(?:ina)?s?\.?|p\.)\s*\d|\b(?:conocimientos? generales?|fuentes externas)\b/iu.test(texto)}
