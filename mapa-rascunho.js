import {esCiclo} from './mapa-ciclo-plantillas.js';
import {continuarSecuencia} from './mapa-secuencia-modelo.js';
import {find,rootOf,makeNode,setOlvido} from './mapa-modelo.js';
import {gruposVisuais} from './mapa-grupo-visual.js';

// O nó só existe na apresentação enquanto o usuário está escrevendo.
// Assim, sincronização, exportação, memória e histórico nunca recebem tópicos vazios.
export function iniciarRascunho(p,parent,at=null,desde,noGrupo=false){
 const node=makeNode({...p,nodes:[...p.nodes]},{...parent},'Palavra-chave');
 if(at&&!parent.parent)node.side=at.x<0?-1:1;
 // O + do grupo cria uma palavra avulsa no grupo, mesmo se houver um ciclo.
 if(noGrupo){
  node.agrupado=true;
  return {pageId:p.id,parentId:parent.id,node,at};
 }
 // Um ramo novo chamado Ciclo começa em cadeia. Listas antigas ficam
 // intactas até que se confirme a ordem em Secuencia.
 if(!at&&desde===undefined&&(parent.ciclo||esCiclo(parent)&&!p.nodes.some(n=>n.parent===parent.id)))desde='';
 return {pageId:p.id,parentId:parent.id,node,at,...(desde===undefined?{}:{desde})};
}

// La secuencia libre es independiente del ciclo del tema. Al escribir junto
// a un paso mantenemos su nivel y, si corresponde, el grupo al que pertenece.
export function iniciarPasoLibre(p,ultimo,ruta,at=null){
 const anterior=find(p,ultimo)||rootOf(p);
 const padre=!anterior.parent||p.nodes.some(n=>n.parent===anterior.id)?anterior:find(p,anterior.parent);
 const indice=gruposVisuais(p.nodes);
 const enGrupo=padre===anterior?indice.destinos.has(padre.id):indice.membros.has(anterior.id);
 const draft=iniciarRascunho(p,padre,at,undefined,enGrupo);
 delete draft.desde;
 if(!at&&!padre.parent&&anterior!==padre)draft.node.side=anterior.side;
 return {...draft,libre:true,ruta};
}

function valido(p,draft){
 return draft&&draft.pageId===p.id&&find(p,draft.parentId)&&!find(p,draft.node.id);
}

export function projetarRascunho(p,draft){
 if(!valido(p,draft))return p;
 const original=find(p,draft.parentId),parent={...original,collapsed:false};
 const nodes=p.nodes.map(n=>n===original?parent:n);
 nodes.push(draft.node);
 const vista={...p,nodes};
 if(draft.desde!==undefined){
  if(original.ciclo)parent.ciclo=structuredClone(original.ciclo);
  continuarSecuencia(vista,parent,draft.node,origen(parent,draft));
 }
 return vista;
}

// Si se eliminó el punto de inserción en otro dispositivo, conservá la
// palabra al final de la secuencia de la misma página.
const origen=(parent,draft)=>parent.ciclo?.etapas.some(e=>e.id===draft.desde)?draft.desde:'';
const icons={'Morfologia':'scope','Ciclo biológico':'cycle','Transmissão':'flow','Hospedeiros':'host'};

// Antes da primeira inclusão explícita em um "Grupo N" antigo, registrar os
// membros que a tela já reconhece. Grupos mistos mantêm seus filhos avulsos.
export function marcarMembrosDoGrupo(p,parent){
 const grupo=gruposVisuais(p.nodes).destinos.get(parent.id);
 if(!grupo)return false;
 for(const membro of grupo.ramos)if(!membro.agrupado)membro.agrupado=true;
 return true;
}

export function confirmarRascunho(p,draft,word){
 const title=word.trim();
 if(!valido(p,draft)||!title||title.length>120)return null;
 const parent=find(p,draft.parentId);
 const {id,dx,dy,side}=draft.node;
 const icon=Object.hasOwn(icons,title)?icons[title]:'flow';
 if(draft.node.agrupado)marcarMembrosDoGrupo(p,parent);
 const child=makeNode(p,parent,title,'',{id,icon,side,dx,dy});
 if(draft.node.agrupado)child.agrupado=true;
 if(draft.desde!==undefined)continuarSecuencia(p,parent,child,origen(parent,draft));
 if(draft.node.forgot)child.forgot=true;
 if(draft.missed)setOlvido(p,child,true);
 return child;
}

// Una interrupción antes de pagehide no debería perder el texto. Solo se
// copia la etapa en curso, nunca una versión anterior de la ficha completa.
export function respaldoEtapa(storage){
 const clave=id=>'atlas-etapa-en-curso-v1:'+id;
 function guardar(draft,texto){
  if(draft?.desde===undefined&&!draft?.libre)return;
  try{
   const destino=storage??sessionStorage;
   const {pageId,parentId,desde,node,missed}=draft;
   if(!texto.trim()){destino.removeItem(clave(pageId));return}
   const paso=draft.libre?{libre:true,ruta:draft.ruta,at:draft.at}:{desde};
   destino.setItem(clave(pageId),JSON.stringify({id:node.id,parentId,...paso,texto,forgot:!!node.forgot,missed:!!missed}));
  }catch{/* El guardado normal al confirmar sigue disponible. */}
 }
 function recuperar(p){
  try{
   const dato=JSON.parse((storage??sessionStorage).getItem(clave(p.id)));
   if(!dato||typeof dato.texto!=='string'||!dato.texto.trim()||dato.texto.length>120||
    find(p,dato.id))return;
   const padre=find(p,dato.parentId);
   if(dato.libre===true){
    if(!padre||dato.ruta!==null&&!p.secuencias?.some(r=>r.id===dato.ruta))return;
    const at=Number.isFinite(dato.at?.x)&&Number.isFinite(dato.at?.y)?dato.at:null;
    return {padre,libre:true,ruta:dato.ruta,texto:dato.texto,at};
   }
   if(typeof dato.desde!=='string'||!padre||dato.desde&&!padre.ciclo?.etapas.some(e=>e.id===dato.desde))return;
   return {padre,desde:dato.desde,texto:dato.texto,forgot:dato.forgot===true,missed:dato.missed===true};
  }catch{return}
 }
 return {guardar,recuperar};
}
