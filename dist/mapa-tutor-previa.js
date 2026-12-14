import {clave} from './mapa-reagrupar-modelo.js?v=grupos-1';
import {caminhoTutor} from './mapa-tutor-estudo.js?v=orbita-1';
import {assinaturaEdicaoTutor,cancelarEdicaoTutor,proporEdicaoTutor} from './mapa-tutor-edicao.js';

// O tutor sugere palavras. O Atlas escolhe o destino pelo ID da conversa.
// Uma palavra comum em outro ramo pode fazer sentido aqui também.
export function titulosNovos(p,noId,titulos){
 const pai=p.nodes.find(n=>n.id===noId);
 if(!pai||!Array.isArray(titulos))return [];
 const vistos=new Set(caminhoTutor(p,pai).map(n=>clave(n.title))),novos=[];
 for(const n of p.nodes)if(n.parent===noId)vistos.add(clave(n.title));
 for(const nome of titulos){
  if(typeof nome!=='string')continue;
  const titulo=nome.trim().replace(/\s+/gu,' ');
  if(titulo.length>120||!/[\p{L}\p{N}]/u.test(titulo)||/[\p{Cc}\p{Cf}]/u.test(titulo))continue;
  const chave=clave(titulo);
  if(vistos.has(chave))continue;
  vistos.add(chave);novos.push(titulo);
  if(novos.length===3)break;
 }
 return novos;
}

// Una relación depende de todos sus extremos. No saltear un paso
// desmarcado ni crear un atajo entre los dos restantes.
export function admiteSeleccion(acciones){
 return !!acciones?.length&&acciones.some(a=>a.op==='criar'||a.op==='sequencia')&&acciones.every(a=>a.op==='criar'||
  a.op==='sequencia'||a.op==='conectar'||a.op==='essencial'&&a.valor===true);
}

// Cada opción es un borrador. Marcar un hijo incluye sus antecesores
// pendientes y desmarcar un padre retira también a sus descendientes.
export function seleccionNodos(page,acciones){
 if(!admiteSeleccion(acciones))return;
 const pagina=page(),firma=assinaturaEdicaoTutor(pagina);
 const todas=proporEdicaoTutor(pagina,acciones);
 if(todas.error||todas.destrutivo)return;
 const refs=new Map(),padres=acciones.map((a,i)=>{
  const requeridos=(a.ids||[a.pai,a.de,a.para,a.id]).filter(id=>refs.has(id)).map(id=>refs.get(id));
  if(a.ref)refs.set(a.ref,i);
  return requeridos;
 });
 const activos=acciones.map(()=>true);
 let plan=todas,cerrada=false;
 function alternar(i){
  if(cerrada||!Object.hasOwn(activos,i))return;
  if(activos[i]){
   activos[i]=false;
   for(let j=i+1;j<padres.length;j++){
    if(padres[j].some(k=>!activos[k]))activos[j]=false;
   }
  }else{
   const incluir=j=>{if(!activos[j]){activos[j]=true;padres[j].forEach(incluir)}};
   incluir(i);
  }
  // El toque sólo cambia la selección. No copiar ni reimportar el mapa
  // en cada pulsación. El plan anterior ya no se puede confirmar.
  cancelarEdicaoTutor(plan);plan=null;
 }
 function cancelar(){
  cerrada=true;cancelarEdicaoTutor(plan);plan=null;
 }
 return {alternar,cancelar,lados:todas.lados,
  marcada:i=>activos[i],cantidad:()=>activos.filter(Boolean).length,
  confirmar(){
   if(cerrada||!activos.some(Boolean)||assinaturaEdicaoTutor(page())!==firma)return;
   plan??=proporEdicaoTutor(pagina,acciones.filter((_,i)=>activos[i]),acciones);
   if(!plan.error)return plan;
  }};
}
