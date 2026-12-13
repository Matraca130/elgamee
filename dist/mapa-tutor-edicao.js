// A resposta do tutor só descreve intenções. Destinos, efeitos e a versão a
// confirmar vêm deste dispositivo. O balão recebe apenas texto para a prévia.
import {find,makeNode,descendants,removeBranch,conectarFlecha,impedimentoFlecha,readBook} from './mapa-modelo.js?v=dictado-1';
import {agruparVarias,origenGrupo,raicesGrupo,clave} from './mapa-reagrupar-modelo.js?v=grupos-1';
import {gruposVisuais} from './mapa-grupo-visual.js';
import {guardarSecuencia} from './mapa-secuencias-libres.js?v=entrada-1';
import {alternarEsencial,leerTamano,tamanoVisible} from './mapa-tamano.js?v=essencial-1';
import {nomesCores} from './mapa-efeitos.js?v=universo-3';
import {limpiarPares} from './mapa-pares.js';
import {progreso} from './mapa-estudio.js?v=dictado-1';

const pendentes=new WeakMap();
const campos=['nodes','links','memory','olvidos','explicaciones','secuencias'];
// O relógio e as preferências podem mudar enquanto o aluno lê a proposta.
export function assinaturaEdicaoTutor(p){
 return JSON.stringify([p.id,p.personaje,p.libre,p.explanation,p.puntosLibres,...campos.map(k=>p[k])]);
}

const formato={
 criar:['pai','titulo','ref?','nota?'],renomear:['id','titulo'],anotar:['id','nota'],mover:['id','pai'],
 agrupar:['ids','titulo','ref?'],sequencia:['ids'],conectar:['de','para'],desconectar:['de','para'],
 essencial:['id','valor'],memoria:['id','valor'],tamanho:['id','valor'],cor:['id','valor'],apagar:['id']
};
function validar(o){
 if(!o||Object.getPrototypeOf(o)!==Object.prototype||!Object.hasOwn(o,'op')||
    typeof o.op!=='string'||!Object.hasOwn(formato,o.op))throw Error('O tutor sugeriu uma ação desconhecida.');
 const lista=formato[o.op],permitidos=['op',...lista.map(k=>k.replace(/\?$/,''))];
 if(lista.some(k=>!k.endsWith('?')&&!Object.hasOwn(o,k))||Object.keys(o).some(k=>!permitidos.includes(k)))
  throw Error('Confira os campos da alteração solicitada.');
 if('ref' in o&&(typeof o.ref!=='string'||!/^\$[1-9]\d?$/.test(o.ref)))throw Error('Referência de novo nó inválida.');
 if('titulo' in o&&(typeof o.titulo!=='string'||!clave(o.titulo)||o.titulo.length>120))
  throw Error('Use um título de até 120 caracteres.');
 if('nota' in o&&(typeof o.nota!=='string'||o.nota.length>16000))throw Error('Use uma anotação de até 16.000 caracteres.');
 if('ids' in o&&(!Array.isArray(o.ids)||o.ids.length<2||o.ids.length>30||new Set(o.ids).size!==o.ids.length))
  throw Error('Escolha entre 2 e 30 nós diferentes.');
}

const quantidade=(n,um,muitos=um+'s')=>n+' '+(n===1?um:muitos);
function previaExclusao(p,n){
 if(!n.parent)throw Error('Não é possível apagar o centro do mapa.');
 const ids=descendants(p,n.id),ramo=p.nodes.filter(x=>ids.has(x.id)),efeitos=[];
 const contar=(q,um,muitos)=>{if(q)efeitos.push(quantidade(q,um,muitos))};
 contar(ramo.length-1,'subnó');
 contar(ramo.filter(x=>x.note).length,'anotação','anotações');
 contar(ramo.filter(x=>x.image).length,'imagem','imagens');
 contar(ramo.reduce((s,x)=>s+(x.laminas?.length||0),0),'lâmina');
 contar(ramo.filter(x=>x.pulse).length,'estrela');
 contar(ramo.filter(x=>x.forgot).length,'marca de Memória','marcas de Memória');
 contar(ramo.filter(x=>x.completo).length,'tema concluído','temas concluídos');
 contar(p.nodes.filter(x=>ids.has(x.correccionId)).length,'vínculo de correção','vínculos de correção');
 contar(p.explicaciones?.filter(x=>ids.has(x.nodo)).length,'explicação','explicações');
 contar(p.olvidos?.filter(x=>ids.has(x.topic)).length,'marca de Olvidos','marcas de Olvidos');
 contar(p.links.filter(x=>ids.has(x.a)||ids.has(x.b)).length,'conexão','conexões');
 contar(p.secuencias?.reduce((s,x)=>s+x.ids.filter(id=>ids.has(id)).length,0),'passo de sequência','passos de sequência');
 contar(p.nodes.reduce((s,x)=>s+(x.ciclo?.etapas.filter(e=>ids.has(e.id)).length||0),0),'etapa de ciclo','etapas de ciclo');
 contar(p.nodes.reduce((s,x)=>s+(x.ciclo?.enlaces.filter(e=>ids.has(e.de)||ids.has(e.a)).length||0),0),'seta de ciclo','setas de ciclo');
 const notas=p.memory?.filter(x=>ids.has(x.topic)).length;
 return (efeitos.length?' com '+efeitos.join(', '):'')+
  (notas?'. Memória preservada sem vínculo ('+notas+')':'');
}

// Nos mapas antigos, o nome “Grupo N” podia ser a única marca da pasta.
function conservarGrupo(p,pai){
 const grupo=gruposVisuais(p.nodes).destinos.get(pai.id);
 if(grupo)for(const membro of grupo.ramos)membro.agrupado=true;
 return !!grupo;
}
function conferirNome(p,pai,titulo,atual){
 const chave=clave(titulo);
 if(p.nodes.some(n=>n!==atual&&n.parent===pai&&clave(n.title)===chave))
  throw Error('Já existe “'+titulo+'” nesse ramo. Escolha outro nome ou use o nó existente.');
}

function simular(p,operacoes){
 const referencias=new Map(),items=[];
 // Os rótulos podem se repetir até dentro do mesmo ramo dos mapas antigos.
 // Identificar a ocorrência na ordem original evita duas prévias iguais.
 const porId=new Map(p.nodes.map(n=>[n.id,n])),nomes=new Map(),ordem=new Map();
 for(const n of p.nodes){
  const chave=n.parent+'|'+n.title;
  if(!nomes.has(chave))nomes.set(chave,[]);
  nomes.get(chave).push(n);
 }
 for(const lista of nomes.values())if(lista.length>1)
  lista.forEach((n,i)=>ordem.set(n.id,{titulo:n.title,marca:' ('+(i+1)+' de '+lista.length+')'}));
 let destrutivo=false,foco;
 function alvo(id){
  const no=typeof id==='string'&&find(p,referencias.get(id)??id);
  if(!no)throw Error('Um dos nós indicados não existe neste mapa. Confira o pedido.');
  return no;
 }
 function registrar(ref,no){
  porId.set(no.id,no);
  if(!ref)return;
  if(referencias.has(ref))throw Error('Dois novos nós usam a mesma referência.');
  referencias.set(ref,no.id);
 }
 function caminho(no){
  const partes=[];
  for(let n=no;n;n=porId.get(n.parent)){
   const pos=ordem.get(n.id);
   partes.unshift(n.title+(pos?.titulo===n.title?pos.marca:''));
   if(partes.length>151)throw Error('O mapa admite até 150 níveis.');
  }
  return '“'+partes.join(' › ')+'”';
 }
 function incluir(no,texto){foco=no.id;items.push(texto)}
 for(const o of operacoes){
  validar(o);
  const n='id' in o?alvo(o.id):null,pai='pai' in o?alvo(o.pai):null;
  const titulo=o.titulo?.trim().replace(/\s+/gu,' '),nota=o.nota?.trim()??'';
  const antes=n&&caminho(n);
  switch(o.op){
   case 'criar':{
    conferirNome(p,pai.id,titulo);
    const grupo=conservarGrupo(p,pai);
    const novo=makeNode(p,pai,titulo,nota,{icon:'spark',...(grupo?{agrupado:true}:{})});
    registrar(o.ref,novo);
    incluir(novo,'Criar '+caminho(novo)+(nota?' com a anotação “'+nota+'”':''));
    break;
   }
   case 'renomear':
    if(n.title===titulo)break;
    conferirNome(p,n.parent,titulo,n);
    conservarGrupo(p,n);
    incluir(n,'Renomear '+antes+' para “'+titulo+'”'+(n.correccionId?' e remover o vínculo de correção':''));
    delete n.correccionId;n.title=titulo;
    break;
   case 'anotar':
    if(n.note===nota)break;
    if(n.note)destrutivo=true;
    incluir(n,n.note?(nota?'Substituir':'Remover')+' a anotação de '+antes+' “'+n.note+'”'+(nota?' por “'+nota+'”':''):
     'Anotar em '+antes+' “'+nota+'”');
    n.note=nota;
    break;
   case 'mover':{
    if(n.parent===pai.id)break;
    conferirNome(p,pai.id,n.title,n);
    const grupo=conservarGrupo(p,pai),total=p.links.length,filhos=descendants(p,n.id).size-1;
    agruparVarias(p,[n.id],{destino:pai.id});
    if(!grupo)delete n.agrupado;
    const perde=p.links.length!==total;
    if(perde)destrutivo=true;
    incluir(n,'Mover '+antes+(filhos?' com '+quantidade(filhos,'subnó'):'')+' para '+caminho(pai)+
     (perde?' e substituir a conexão manual com o destino':''));
    break;
   }
   case 'agrupar':
   case 'sequencia':{
    const nos=Array.from(o.ids,alvo),ids=nos.map(x=>x.id);
    if(o.op==='sequencia'){
     for(let i=1;i<ids.length;i++)if(impedimentoFlecha(p,ids[i-1],ids[i]))
      throw Error('Essa sequência duplicaria uma ligação entre os nós.');
     guardarSecuencia(p,null,ids);
     incluir(nos[0],'Criar sequência '+nos.map(caminho).join(' → '));
    }else{
     const comum=origenGrupo(p,ids);
     if(!comum||raicesGrupo(p,ids).length!==ids.length)
      throw Error('Agrupe ramos independentes, sem incluir o centro nem um ramo dentro de outro.');
     conferirNome(p,comum.id,titulo);
     if(new Set(nos.map(x=>clave(x.title))).size!==ids.length)throw Error('O grupo teria dois nós com o mesmo nome.');
     const nomes=nos.map(caminho);
     const grupo=agruparVarias(p,ids,{titulo});
     registrar(o.ref,grupo);
     incluir(grupo,'Agrupar '+nomes.join(', ')+' com seus subnós em '+caminho(grupo));
    }
    break;
   }
   case 'conectar':
   case 'desconectar':{
    const de=alvo(o.de),para=alvo(o.para);
    if(o.op==='conectar'){
     if(conectarFlecha(p,de.id,para.id)!=='created')throw Error('Escolha dois nós diferentes sem outra seta entre eles.');
     incluir(de,'Conectar '+caminho(de)+' a '+caminho(para));
    }else{
     const i=p.links.findIndex(l=>l.a===de.id&&l.b===para.id||!l.arrow&&l.b===de.id&&l.a===para.id);
     if(i<0)throw Error('Não encontrei essa conexão manual na direção indicada.');
     p.links.splice(i,1);destrutivo=true;
     incluir(de,'Remover a conexão de '+caminho(de)+' a '+caminho(para));
    }
    break;
   }
   case 'essencial':
   case 'memoria':{
    if(typeof o.valor!=='boolean')throw Error('Indique se deseja marcar ou desmarcar o nó.');
    const estrela=o.op==='essencial';
    if(!!(estrela?n.pulse:n.forgot)===o.valor)break;
    if(estrela)alternarEsencial([n]);
    else{n.forgot=o.valor;limpiarPares(p)}
    incluir(n,estrela?(o.valor?'Marcar como essencial ':'Retirar a estrela de ')+antes:
     (o.valor?'Guardar na Memória ':'Retirar da Memória ')+antes);
    break;
   }
   case 'cor':
    if(!Number.isInteger(o.valor)||!nomesCores[o.valor])throw Error('Escolha uma cor da paleta do mapa.');
    if(n.color===o.valor)break;
    n.color=o.valor;
    incluir(n,'Mudar a cor de '+antes+' para '+nomesCores[o.valor]+' no modo Por ramo');
    break;
   case 'tamanho':
    if(leerTamano(o.valor)!==o.valor)throw Error('Escolha um tamanho entre 70% e 200% em passos de 10%.');
    if(tamanoVisible(n)===o.valor)break;
    n[n.pulse?'pulseSize':'textSize']=o.valor;
    incluir(n,'Ajustar o tamanho de '+antes+' para '+o.valor+'%');
    break;
   case 'apagar':{
    const aviso=previaExclusao(p,n);
    incluir(alvo(n.parent),'Apagar '+antes+aviso);
    destrutivo=true;
    removeBranch(p,n.id);
    break;
   }
  }
 }
 if(!items.length)throw Error('Esses ajustes já estão no mapa.');
 for(let n=find(p,foco);n?.parent;){n=find(p,n.parent);n.collapsed=false}
 return {items,destrutivo,foco};
}

export function proporEdicaoTutor(p,operacoes){
 try{
  if(!Array.isArray(operacoes)||!operacoes.length||operacoes.length>30)throw Error('Peça de 1 a 30 mudanças por vez.');
  const copia=structuredClone(p);
  const {items,destrutivo,foco}=simular(copia,operacoes);
  // A árvore inteira precisa continuar legível pelo mesmo importador do Atlas.
  readBook({v:1,pages:[copia]});
  const summary=quantidade(items.length,'alteração','alterações')+' em “'+p.nodes[0].title+'”';
  if(p.personaje){
   const a=progreso(p),b=progreso(copia);
   if(a.hechos!==b.hechos||a.total!==b.total)
    items.push('Progresso da ficha de '+a.hechos+'/'+a.total+' para '+b.hechos+'/'+b.total+' temas concluídos.');
  }
  const plano=Object.freeze({summary,items:Object.freeze(items),destrutivo});
  pendentes.set(plano,{assinatura:assinaturaEdicaoTutor(p),copia,foco});
  return plano;
 }catch(e){return {error:e.message}}
}

export function cancelarEdicaoTutor(plano){pendentes.delete(plano)}

export function aplicarEdicaoTutor(p,plano){
 const salvo=pendentes.get(plano);
 cancelarEdicaoTutor(plano);
 if(!salvo||salvo.assinatura!==assinaturaEdicaoTutor(p))throw Error('O mapa ou a proposta mudou. Peça uma nova prévia.');
 for(const campo of campos){
  if(Object.hasOwn(salvo.copia,campo))p[campo]=salvo.copia[campo];
  else delete p[campo];
 }
 return salvo.foco;
}
