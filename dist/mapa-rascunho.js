import {find,makeNode,setOlvido} from './mapa-modelo.js';

// O nó só existe na apresentação enquanto o usuário está escrevendo.
// Assim, sincronização, exportação, memória e histórico nunca recebem tópicos vazios.
export function iniciarRascunho(p,parent,at=null){
 const node=makeNode({...p,nodes:[...p.nodes]},{...parent},'Palavra-chave');
 if(at&&!parent.parent)node.side=at.x<0?-1:1;
 return {pageId:p.id,parentId:parent.id,node,at};
}

function valido(p,draft){
 return draft&&draft.pageId===p.id&&find(p,draft.parentId)&&!find(p,draft.node.id);
}

export function projetarRascunho(p,draft){
 if(!valido(p,draft))return p;
 const nodes=p.nodes.map(n=>n.id===draft.parentId?{...n,collapsed:false}:n);
 nodes.push(draft.node);
 return {...p,nodes};
}

const icons={'Morfologia':'scope','Ciclo biológico':'cycle','Transmissão':'flow','Hospedeiros':'host'};
export function confirmarRascunho(p,draft,word){
 const title=word.trim();
 if(!valido(p,draft)||!title||title.length>120)return null;
 const parent=find(p,draft.parentId);
 const {id,dx,dy,side}=draft.node;
 const icon=Object.hasOwn(icons,title)?icons[title]:'flow';
 const child=makeNode(p,parent,title,'',{id,icon,side,dx,dy});
 if(draft.missed)setOlvido(p,child,true);
 return child;
}
