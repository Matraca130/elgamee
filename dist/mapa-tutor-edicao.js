// A resposta do tutor só descreve intenções. Destinos, efeitos e a versão a
// confirmar vêm deste dispositivo. O balão recebe apenas texto para a prévia.
import {find,makeNode,descendants,removeBranch,conectarFlecha,readBook} from './mapa-modelo.js?v=orbita-1';
import {agruparVarias,origenGrupo,raicesGrupo,clave} from './mapa-reagrupar-modelo.js?v=grupos-1';
import {gruposVisuais} from './mapa-grupo-visual.js';
import {revisarSecuencia} from './mapa-procesos.js?v=orbita-1';
import {guardarSecuencia} from './mapa-secuencias-libres.js?v=orbita-1';
import {alternarEsencial,leerTamano,tamanoVisible} from './mapa-tamano.js?v=essencial-1';
import {nomesCores} from './mapa-efeitos.js?v=universo-3';
import {limpiarPares} from './mapa-pares.js';
import {mesDeNodo,esContenedorMeses} from './mapa-vacunas-meses.js';
import {categoriaTitulo} from './mapa-estructura-temas.js';
import {progreso} from './mapa-estudio.js?v=dictado-1';

// Los módulos compartidos de agrupación e importación emiten mensajes
// en portugués. Solo mostramos las instrucciones en español del tutor.
class AvisoTutor extends Error{}
function agrupar(p,ids,opciones){
 if(ids.includes(p.nodes[0].id))throw new AvisoTutor('No podés mover el tema central.');
 if(p.nodes.some(n=>n.ciclo?.etapas.some(e=>ids.includes(e.id))))
  throw new AvisoTutor('Para mover una etapa, retirala primero del ciclo.');
 if(opciones.destino&&ids.some(id=>descendants(p,id).has(opciones.destino)))
  throw new AvisoTutor('No podés mover una rama dentro de sí misma.');
 try{return agruparVarias(p,ids,opciones)}
 catch(e){
  if(e.message.includes('150'))throw new AvisoTutor('Elegí un destino más arriba. El mapa admite hasta 150 niveles.');
  throw new AvisoTutor('No pude agrupar esas ramas. Revisá la selección y el destino.');
 }
}

const pendentes=new WeakMap();
const campos=['nodes','links','memory','olvidos','explicaciones','secuencias'];
// O relógio e as preferências podem mudar enquanto o aluno lê a proposta.
export function assinaturaEdicaoTutor(p){
 return JSON.stringify([p.id,p.personaje,p.libre,p.explanation,p.puntosLibres,...campos.map(k=>p[k])]);
}

// Los lotes grandes sólo pueden añadir contenido. Una selección parcial de
// ese mismo lote puede omitir el recorrido y conservar sus ramas.
export const referenciaNueva=id=>typeof id==='string'&&/^\$[1-9]\d{0,2}$/.test(id)&&Number(id.slice(1))<=160;
const soloAltas=ops=>ops.every(o=>['criar','sequencia','conectar'].includes(o?.op)||o?.op==='essencial'&&o.valor===true);
export const limiteTutor=ops=>soloAltas(ops)&&ops.some(o=>o.op==='sequencia'&&typeof o.nombre==='string'&&o.nombre.trim())?160:30;
const formato={
 criar:['pai','titulo','ref?','nota?'],renomear:['id','titulo'],anotar:['id','nota'],mover:['id','pai'],
 agrupar:['ids','titulo','ref?'],sequencia:['ids','nombre?','cerrado?'],conectar:['de','para'],desconectar:['de','para'],
 essencial:['id','valor'],memoria:['id','valor'],tamanho:['id','valor'],cor:['id','valor'],apagar:['id']
};
function validar(o,aditivo){
 if(!o||Object.getPrototypeOf(o)!==Object.prototype||!Object.hasOwn(o,'op')||
    typeof o.op!=='string'||!Object.hasOwn(formato,o.op))throw new AvisoTutor('El tutor propuso una acción que el mapa no admite.');
 const lista=formato[o.op],permitidos=['op',...lista.map(k=>k.replace(/\?$/,''))];
 if(lista.some(k=>!k.endsWith('?')&&!Object.hasOwn(o,k))||Object.keys(o).some(k=>!permitidos.includes(k)))
  throw new AvisoTutor('Revisá los datos del cambio que pediste.');
 if('ref' in o&&!referenciaNueva(o.ref))throw new AvisoTutor('La referencia al nodo nuevo no es válida.');
 if('titulo' in o&&(typeof o.titulo!=='string'||!clave(o.titulo)||o.titulo.length>120))
  throw new AvisoTutor('Escribí un título de hasta 120 caracteres.');
 if('nota' in o&&(typeof o.nota!=='string'||o.nota.length>16000))throw new AvisoTutor('Usá una nota de hasta 16.000 caracteres.');
 if('nombre' in o&&(typeof o.nombre!=='string'||o.nombre.length>80||!/[\p{L}\d]/u.test(o.nombre)||/[<>{}\p{C}]/u.test(o.nombre)))
  throw new AvisoTutor('Usá un nombre de ruta de hasta 80 caracteres.');
 if('cerrado' in o&&typeof o.cerrado!=='boolean')throw new AvisoTutor('Indicá si la ruta vuelve al inicio.');
 const max=o.nombre&&aditivo?120:30;
 if('ids' in o&&(!Array.isArray(o.ids)||o.ids.length<2||o.ids.length>max||new Set(o.ids).size!==o.ids.length))
  throw new AvisoTutor('Elegí entre 2 y '+max+' nodos distintos.');
}

const quantidade=(n,um,muitos=um+'s')=>n+' '+(n===1?um:muitos);
function previaExclusao(p,n){
 if(!n.parent)throw new AvisoTutor('No podés borrar el centro del mapa.');
 const ids=descendants(p,n.id),ramo=p.nodes.filter(x=>ids.has(x.id)),efeitos=[];
 const contar=(q,um,muitos)=>{if(q)efeitos.push(quantidade(q,um,muitos))};
 contar(ramo.length-1,'subnodo');
 contar(ramo.filter(x=>x.note).length,'nota');
 contar(ramo.filter(x=>x.image).length,'imagen','imágenes');
 contar(ramo.reduce((s,x)=>s+(x.laminas?.length||0),0),'lámina');
 contar(ramo.filter(x=>x.pulse).length,'estrella');
 contar(ramo.filter(x=>x.forgot).length,'marca de Memoria','marcas de Memoria');
 contar(ramo.filter(x=>x.completo).length,'tema completado','temas completados');
 contar(p.nodes.filter(x=>ids.has(x.correccionId)).length,'vínculo de corrección','vínculos de corrección');
 contar(p.explicaciones?.filter(x=>ids.has(x.nodo)).length,'explicación','explicaciones');
 contar(p.olvidos?.filter(x=>ids.has(x.topic)).length,'marca de Olvidos','marcas de Olvidos');
 contar(p.links.filter(x=>ids.has(x.a)||ids.has(x.b)).length,'conexión','conexiones');
 contar(p.secuencias?.reduce((s,x)=>s+x.ids.filter(id=>ids.has(id)).length,0),'paso de secuencia','pasos de secuencia');
 contar(p.nodes.reduce((s,x)=>s+(x.ciclo?.etapas.filter(e=>ids.has(e.id)).length||0),0),'etapa de ciclo','etapas de ciclo');
 contar(p.nodes.reduce((s,x)=>s+(x.ciclo?.enlaces.filter(e=>ids.has(e.de)||ids.has(e.a)).length||0),0),'flecha de ciclo','flechas de ciclo');
 const notas=p.memory?.filter(x=>ids.has(x.topic)).length;
 return (efeitos.length?' con '+efeitos.join(', '):'')+
  (notas?'. En Memoria se conserva'+(notas===1?'':'n')+' '+quantidade(notas,'apunte')+' sin vínculo':'');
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
  throw new AvisoTutor('Ya existe “'+titulo+'” en esta rama. Elegí otro nombre o usá el nodo existente.');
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
  if(!no)throw new AvisoTutor('Uno de los nodos indicados no existe en este mapa. Revisá el pedido.');
  return no;
 }
 function registrar(ref,no){
  porId.set(no.id,no);
  if(!ref)return;
  if(referencias.has(ref))throw new AvisoTutor('Dos nodos nuevos tienen la misma referencia.');
  referencias.set(ref,no.id);
 }
 function caminho(no){
  const partes=[];
  for(let n=no;n;n=porId.get(n.parent)){
   const pos=ordem.get(n.id);
   partes.unshift(n.title+(pos?.titulo===n.title?pos.marca:''));
   if(partes.length>151)throw new AvisoTutor('El mapa admite hasta 150 niveles.');
  }
  return '“'+partes.join(' › ')+'”';
 }
 function incluir(no,texto){foco=no.id;items.push(texto)}
 const aditivo=soloAltas(operacoes);
 for(const o of operacoes){
  validar(o,aditivo);
  const n='id' in o?alvo(o.id):null,pai='pai' in o?alvo(o.pai):null;
  const titulo=o.titulo?.trim().replace(/\s+/gu,' '),nota=o.nota?.trim()??'';
  const antes=n&&caminho(n);
  switch(o.op){
   case 'criar':{
    conferirNome(p,pai.id,titulo);
    const grupo=conservarGrupo(p,pai);
    const novo=makeNode(p,pai,titulo,nota,{icon:'spark',...(grupo?{agrupado:true}:{})});
    const eje=!pai.parent&&categoriaTitulo(titulo);
    if(eje)novo.ejeEstudio=eje;
    // Puede haber varias ramas plegadas en la misma propuesta.
    for(let a=porId.get(pai.parent);a;a=porId.get(a.parent))a.collapsed=false;
    registrar(o.ref,novo);
    incluir(novo,'Crear '+caminho(novo)+(nota?' con la nota “'+nota+'”':''));
    break;
   }
   case 'renomear':
    if(n.title===titulo)break;
    conferirNome(p,n.parent,titulo,n);
    conservarGrupo(p,n);
    incluir(n,'Cambiar el nombre de '+antes+' a “'+titulo+'”'+(n.correccionId?' y quitar el vínculo de corrección':''));
    delete n.correccionId;n.title=titulo;
    break;
   case 'anotar':
    if(n.note===nota)break;
    if(n.note)destrutivo=true;
    incluir(n,n.note?(nota?'Reemplazar':'Borrar')+' la nota “'+n.note+'” de '+antes+(nota?' por “'+nota+'”':''):
     'Agregar la nota “'+nota+'” a '+antes);
    n.note=nota;
    break;
   case 'mover':{
    if(n.parent===pai.id)break;
    conferirNome(p,pai.id,n.title,n);
    const grupo=conservarGrupo(p,pai),total=p.links.length,filhos=descendants(p,n.id).size-1;
    agrupar(p,[n.id],{destino:pai.id});
    if(!grupo)delete n.agrupado;
    const perde=p.links.length!==total;
    if(perde)destrutivo=true;
    incluir(n,'Mover '+antes+(filhos?' con '+quantidade(filhos,'subnodo'):'')+' a '+caminho(pai)+
     (perde?' y reemplazar la conexión manual con el destino':''));
    break;
   }
   case 'agrupar':
   case 'sequencia':{
    const nos=Array.from(o.ids,alvo),ids=nos.map(x=>x.id);
    if(o.op==='sequencia'){
     const opciones={};
     if(o.nombre)opciones.nombre=o.nombre.trim().replace(/\s+/gu,' ');
     if('cerrado' in o)opciones.cerrado=o.cerrado;
     const {repetida,error,previa}=revisarSecuencia(p,ids,opciones);
     if(error)throw new AvisoTutor(error);
     if(repetida)break;
     guardarSecuencia(p,previa?.id,ids,opciones);
     for(const no of nos)for(let a=porId.get(no.parent);a;a=porId.get(a.parent))a.collapsed=false;
     const rotulo=opciones.nombre?' ruta «'+opciones.nombre+'» · ':' secuencia ';
     incluir(nos[0],(previa?'Ampliar':'Crear')+rotulo+nos.map(caminho).join(' → ')+(o.cerrado?' · vuelve al inicio':''));
    }else{
     const comum=origenGrupo(p,ids);
     if(!comum||raicesGrupo(p,ids).length!==ids.length)
      throw new AvisoTutor('Elegí ramas independientes. Dejá afuera el centro y las ramas que estén dentro de otra seleccionada.');
     conferirNome(p,comum.id,titulo);
     if(new Set(nos.map(x=>clave(x.title))).size!==ids.length)throw new AvisoTutor('El grupo tendría dos nodos con el mismo nombre.');
     const nomes=nos.map(caminho);
     const grupo=agrupar(p,ids,{titulo});
     registrar(o.ref,grupo);
     incluir(grupo,'Agrupar '+nomes.join(', ')+' con sus subnodos en '+caminho(grupo));
    }
    break;
   }
   case 'conectar':
   case 'desconectar':{
    const de=alvo(o.de),para=alvo(o.para);
    if(o.op==='conectar'){
     if(conectarFlecha(p,de.id,para.id)!=='created')throw new AvisoTutor('Elegí dos nodos distintos que todavía no estén conectados.');
     incluir(de,'Conectar '+caminho(de)+' a '+caminho(para));
    }else{
     const i=p.links.findIndex(l=>l.a===de.id&&l.b===para.id||!l.arrow&&l.b===de.id&&l.a===para.id);
     if(i<0)throw new AvisoTutor('No encontré esa conexión manual en la dirección indicada.');
     p.links.splice(i,1);destrutivo=true;
     incluir(de,'Quitar la conexión de '+caminho(de)+' a '+caminho(para));
    }
    break;
   }
   case 'essencial':
   case 'memoria':{
    if(typeof o.valor!=='boolean')throw new AvisoTutor('Indicá si querés marcar o desmarcar el nodo.');
    const estrela=o.op==='essencial';
    if(!!(estrela?n.pulse:n.forgot)===o.valor)break;
    if(estrela)alternarEsencial([n]);
    else{n.forgot=o.valor;limpiarPares(p)}
    incluir(n,estrela?(o.valor?'Marcar como esencial ':'Quitar la estrella de ')+antes:
     (o.valor?'Guardar en Memoria ':'Quitar de Memoria ')+antes);
    break;
   }
   case 'cor':
    if(!Number.isInteger(o.valor)||!nomesCores[o.valor])throw new AvisoTutor('Elegí un color de la paleta del mapa.');
    if(n.color===o.valor)break;
    n.color=o.valor;
    incluir(n,'Cambiar el color de '+antes+' a '+(o.valor===3?'Ámbar':nomesCores[o.valor])+' en el modo Por rama');
    break;
   case 'tamanho':
    if(leerTamano(o.valor)!==o.valor)throw new AvisoTutor('Elegí un tamaño entre 70 % y 200 % en intervalos de 10 %.');
    if(tamanoVisible(n)===o.valor)break;
    n[n.pulse?'pulseSize':'textSize']=o.valor;
    incluir(n,'Ajustar el tamaño de '+antes+' al '+o.valor+' %');
    break;
   case 'apagar':{
    const aviso=previaExclusao(p,n);
    incluir(alvo(n.parent),'Borrar '+antes+aviso);
    destrutivo=true;
    removeBranch(p,n.id);
    break;
   }
  }
 }
 if(!items.length)throw new AvisoTutor('Esos cambios ya están en el mapa.');
 for(let n=find(p,foco);n?.parent;){n=find(p,n.parent);n.collapsed=false}
 return {items,destrutivo,foco};
}

// En una propuesta de varias ramas deben verse todas las altas aceptadas.
// Insertar una visita faltante antes de la siguiente mantiene el orden de
// los hermanos originales y no modifica el orden de selección de la previa.
function mostrarAltas(p,nuevos){
 const nodos=new Map(p.nodes.map(n=>[n.id,n]));
 for(const n of nuevos){
  const padre=nodos.get(n.parent);
  for(let ancestro=padre;ancestro;ancestro=nodos.get(ancestro.parent))ancestro.collapsed=false;
  const mes=mesDeNodo(n.title,padre.title);
  if(!mes||!esContenedorMeses(padre.title)&&!/(?:vacun|vacin|calend[aá]rio)/iu.test(padre.title))continue;
  const anterior=p.nodes.findIndex(h=>h.parent===n.parent&&mesDeNodo(h.title,padre.title)>mes);
  const posicion=p.nodes.indexOf(n);
  if(anterior>=0&&anterior<posicion){
   p.nodes.splice(posicion,1);
   p.nodes.splice(anterior,0,n);
  }
 }
}

export function proporEdicaoTutor(p,operacoes,origen=operacoes){
 try{
  const max=Array.isArray(origen)&&origen.length<=160&&Array.isArray(operacoes)&&
   (origen===operacoes||operacoes.every(o=>origen.includes(o)))?limiteTutor(origen):30;
  if(!Array.isArray(operacoes)||!operacoes.length||operacoes.length>max)throw new AvisoTutor('Pedí entre 1 y '+max+' cambios por vez.');
  const copia=structuredClone(p);
  const {items,destrutivo,foco}=simular(copia,operacoes);
  const nuevos=operacoes.every(o=>['criar','sequencia','conectar','essencial'].includes(o.op))?copia.nodes.slice(p.nodes.length):null;
  if(nuevos)mostrarAltas(copia,nuevos);
  // A árvore inteira precisa continuar legível pelo mesmo importador do Atlas.
  readBook({v:1,pages:[copia]});
  const summary=quantidade(items.length,'cambio')+' en “'+p.nodes[0].title+'”';
  if(p.personaje){
   const a=progreso(p),b=progreso(copia);
   if(a.hechos!==b.hechos||a.total!==b.total)
    items.push('El progreso de la ficha pasa de '+a.hechos+'/'+a.total+' a '+b.hechos+'/'+b.total+' temas completados.');
  }
  // A mesma orientação usada por makeNode guia a prévia sem expor a cópia.
  const lados=nuevos?Object.freeze(nuevos.map(n=>n.side)):undefined;
  const plano=Object.freeze({summary,items:Object.freeze(items),destrutivo,lados});
  pendentes.set(plano,{assinatura:assinaturaEdicaoTutor(p),copia,foco});
  return plano;
 }catch(e){
  return {error:e instanceof AvisoTutor?e.message:'No pude validar el cambio. Revisá los nodos y volvé a pedir una vista previa.'};
 }
}

export function cancelarEdicaoTutor(plano){pendentes.delete(plano)}

export function aplicarEdicaoTutor(p,plano){
 const salvo=pendentes.get(plano);
 cancelarEdicaoTutor(plano);
 if(!salvo||salvo.assinatura!==assinaturaEdicaoTutor(p))throw new AvisoTutor('El mapa o la propuesta cambió. Pedí una nueva vista previa.');
 for(const campo of campos){
  if(Object.hasOwn(salvo.copia,campo))p[campo]=salvo.copia[campo];
  else delete p[campo];
 }
 return salvo.foco;
}
