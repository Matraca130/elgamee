import {clave} from './mapa-reagrupar-modelo.js?v=grupos-1';
import {caminhoTutor} from './mapa-tutor-estudo.js?v=percurso-1';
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

// Cada opción es un borrador. Marcar un hijo incluye sus antecesores
// pendientes y desmarcar un padre retira también a sus descendientes.
export function seleccionNodos(page,acciones){
 if(!acciones?.length||!acciones.every(a=>a.op==='criar'))return;
 const pagina=page(),firma=assinaturaEdicaoTutor(pagina);
 const todas=proporEdicaoTutor(pagina,acciones);
 if(todas.error||todas.destrutivo)return;
 const refs=new Map(),padres=acciones.map((a,i)=>{
  if(a.ref)refs.set(a.ref,i);
  return refs.get(a.pai);
 });
 const activos=acciones.map(()=>true);
 let plan=todas,cerrada=false;
 function actualizar(){
  if(cerrada)return;
  cancelarEdicaoTutor(plan);plan=null;
  if(assinaturaEdicaoTutor(page())!==firma)return;
  const elegidas=acciones.filter((_,i)=>activos[i]);
  if(elegidas.length)plan=proporEdicaoTutor(pagina,elegidas);
 }
 function alternar(i){
  if(cerrada||!Object.hasOwn(activos,i))return;
  if(activos[i]){
   activos[i]=false;
   for(let j=i+1;j<padres.length;j++){
    if(padres[j]!=null&&!activos[padres[j]])activos[j]=false;
   }
  }else for(let j=i;j!=null;j=padres[j])activos[j]=true;
  actualizar();
 }
 function cancelar(){
  cerrada=true;cancelarEdicaoTutor(plan);plan=null;
 }
 return {alternar,cancelar,lados:todas.lados,
  marcada:i=>activos[i],cantidad:()=>activos.filter(Boolean).length,
  confirmar(){
   if(cerrada||!plan||plan.error||assinaturaEdicaoTutor(page())!==firma)return;
   return plan;
  }};
}
