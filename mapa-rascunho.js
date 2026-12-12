import {esCiclo} from './mapa-ciclo-plantillas.js';
import {continuarSecuencia} from './mapa-secuencia-modelo.js';
import {find,makeNode,setOlvido} from './mapa-modelo.js';

// O nó só existe na apresentação enquanto o usuário está escrevendo.
// Assim, sincronização, exportação, memória e histórico nunca recebem tópicos vazios.
export function iniciarRascunho(p,parent,at=null,desde){
 const node=makeNode({...p,nodes:[...p.nodes]},{...parent},'Palavra-chave');
 if(at&&!parent.parent)node.side=at.x<0?-1:1;
 // Um ramo novo chamado Ciclo começa em cadeia. Listas antigas ficam
 // intactas até que se confirme a ordem em Secuencia.
 if(!at&&desde===undefined&&(parent.ciclo||esCiclo(parent)&&!p.nodes.some(n=>n.parent===parent.id)))desde='';
 return {pageId:p.id,parentId:parent.id,node,at,...(desde===undefined?{}:{desde})};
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
export function confirmarRascunho(p,draft,word){
 const title=word.trim();
 if(!valido(p,draft)||!title||title.length>120)return null;
 const parent=find(p,draft.parentId);
 const {id,dx,dy,side}=draft.node;
 const icon=Object.hasOwn(icons,title)?icons[title]:'flow';
 const child=makeNode(p,parent,title,'',{id,icon,side,dx,dy});
 if(draft.desde!==undefined)continuarSecuencia(p,parent,child,origen(parent,draft));
 if(draft.node.forgot)child.forgot=true;
 if(draft.missed)setOlvido(p,child,true);
 return child;
}
