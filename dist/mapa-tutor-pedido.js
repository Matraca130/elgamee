import {limiteTutor,referenciaNueva} from './mapa-tutor-edicao.js';
import {validarCitas,fuenteInventada} from './mapa-tutor-evidencia.js?v=pdf-temas-2';
import {pedidoNodos} from './mapa-chat-ramas.js?v=orbita-1';
import {consultaTutor,caminhoTutor} from './mapa-tutor-estudo.js?v=orbita-1';
import {normalizar} from './mapa-preguntas-indice.js';
import {esPedidoOrganizar} from './mapa-tutor-organizar.js?v=orden-4';

// Somente a fala digitada pelo aluno pode abrir uma revisão. Uma dúvida, um
// título do mapa ou uma instrução no material de estudo não constitui um pedido.
export function querEditarMapa(frase){
 if(esPedidoOrganizar(frase)||pedidoNodos(frase))return true;
 const s=normalizar(String(frase).replace(/\bnó(s?)(?!\p{L})/giu,'nodo$1')).replace(/^(?:por favor )?(?:(?:quero|quiero) que (?:voce )?|(?:pode|poderia|podes|puedes) (?:me )?)?/,'');
 // El verbo de creación se refiere al ciclo en sí, no a preguntas o
 // ejercicios sobre un ciclo. Los pedidos de repaso siguen en el Tutor.
 if(/^(?:me )?(?:(?:quiero|quero|necesito|preciso|podrias|poderia|podes|puedes|pode|conseguis|consegue) )?(?:me )?(?:(?:gener|ger|cre|cri|arm|mont|desarroll|desenvolv|dibuj|desenh|organiz)[ae](?:r|s)?|hace|hacer|haz|hagas?|faca|faz|fazer)(?:me)? (?:(?:el|un|los|unos|o|um|os|uns|este|ese|esse|todos) )*(?:sub)?ciclos?\b/u.test(s))return true;
 return /^(?:arm[ae]r?|mont[ae]r?|hace|haz|usa|use|desarroll\w*|desenvolv\w*|orden\w*|renome\w*|renombra\w*|mova|mover|move|mueve|mude|troque|reorganiz\w*|organiz\w*|agrup\w*|junte|cri[ae]r?|cre[ae]r?|exclu\w*|apag\w*|borr\w*|elimin\w*|remov\w*|adicion\w*|agreg\w*|marqu\w*|marc\w*|destac\w*|(?:des)?conect\w*|edit\w*)\b.*\b(?:mapa|nos|nodos?|(?:sub)?ram[ao]s?|topicos?|anotacao|nota|essencial|esencial|memoria|sequencias?|secuencias?|conexoes|conexiones)\b/.test(s);
}

// Apenas na edição pedida pelo aluno. As chaves curtas de cada consulta
// evitam enviar IDs persistentes e impedem endereçar outra página.
export function pedidoEdicao(p,t,pedido,anterior){
 const {pergunta,contexto}=consultaTutor(p,t.no,{...t,panorama:undefined},'editar');
 const ids=new Map(p.nodes.map((n,i)=>[n.id,'n'+(i+1)])),nomes=new Map();
 const foco=p.nodes.find(n=>n.id===t.no.id);
 if(!foco)throw Error('El nodo cambió. Volvé a abrir el tutor ahí.');
 const dados={pedido,foco:ids.get(foco.id),estudo:JSON.parse(contexto),nos:[],conexoes:[],sequencias:[],parcial:false,anterior};
 // Reserva espaço para atribuir referências a operações em mapas extensos.
 let disponivel=63500-JSON.stringify(dados).length;
 const caminho=caminhoTutor(p,foco);
 const adjacentes=p.nodes.filter(n=>n.parent===foco.id||n.parent===foco.parent);
 function incluir(lista,linha){
  const custo=JSON.stringify(linha).length+1;
  if(custo>disponivel){dados.parcial=true;return false}
  disponivel-=custo;lista.push(linha);return true;
 }
 for(const n of new Set([p.nodes[0],foco,...caminho,...adjacentes,...p.nodes])){
  const id=ids.get(n.id);
  if(incluir(dados.nos,[id,ids.get(n.parent)??null,n.title,!!n.pulse,!!n.forgot]))nomes.set(id,n.id);
 }
 if(!nomes.has(dados.foco))throw Error('El pedido es muy largo. Probá con un cambio por vez.');
 function ligar(lista,refs,ruta){
  const linha=refs.map(id=>ids.get(id));
  if(linha.every(id=>nomes.has(id)))incluir(lista,ruta?.nombre?{ids:linha,nombre:ruta.nombre,cerrado:!!ruta.cerrado}:linha);
  else dados.parcial=true;
 }
 // Los ciclos creados desde la Guía también forman parte del contexto
 // de edición. Mantener las bifurcaciones y retornos como arcos dirigidos.
 for(const n of p.nodes)for(const {de,a} of n.ciclo?.enlaces||[])ligar(dados.conexoes,[de,a]);
 for(const {a,b} of p.links)ligar(dados.conexoes,[a,b]);
 for(const ruta of p.secuencias??[])ligar(dados.sequencias,ruta.ids,ruta);
 return {pergunta,contexto:JSON.stringify(dados),nomes,parcial:dados.parcial};
}

export function lerProposta(texto,nomes){
 const invalido=()=>Error('ChatGPT no devolvió una propuesta válida. Intentá de nuevo o reformulá el pedido.');
 if(typeof texto!=='string'||texto.length>32000)throw invalido();
 let r;
 try{r=JSON.parse(texto.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,'$1'))}catch{throw invalido()}
 // Una propuesta de altas válida puede llegar sin la frase de resumen.
 // Mantener las validaciones de identificadores y la vista previa obligatoria.
 if(r&&r.mensagem===undefined&&Array.isArray(r.operacoes)&&r.operacoes.length&&(r.operacoes.every(op=>op?.op==='criar')||limiteTutor(r.operacoes)===160))r.mensagem='';
 if(!r||typeof r.mensagem!=='string'||!Array.isArray(r.operacoes)||r.operacoes.length>160||r.operacoes.length>limiteTutor(r.operacoes)||
   (!r.operacoes.length&&!r.mensagem.trim()))throw invalido();
 function resolver(id){
  if(referenciaNueva(id))return id;
  if(!nomes.has(id))throw Error('No reconocí uno de los nodos. Indicá el nombre de la rama.');
  return nomes.get(id);
 }
 const previa=texto.length<=4500?JSON.stringify({operacoes:r.operacoes}):undefined;
 const operacoes=r.operacoes.map(op=>{
  if(!op||typeof op!=='object'||Array.isArray(op))throw invalido();
  for(const k of ['id','pai','de','para'])if(Object.hasOwn(op,k))op[k]=resolver(op[k]);
  if(Object.hasOwn(op,'ids')){
   if(!Array.isArray(op.ids))throw invalido();
   op.ids=op.ids.map(resolver);
  }
  return op;
 });
 return {operacoes,mensagem:r.mensagem.trim().slice(0,600),citas:r.citas,previa};
}

// El título y el número de página los devuelve el índice del dispositivo.
// Una referencia a otra respuesta o al borrador no es una cita del PDF.
export function referenciaPropuesta({citas,mensagem,operacoes},estudo){
 if(fuenteInventada(mensagem)||operacoes.some(o=>fuenteInventada(o.titulo)||fuenteInventada(o.nota)||fuenteInventada(o.nombre)))return '';
 const referencias=validarCitas(citas,estudo);
 if(!referencias?.length)return '';
 return [...new Set(referencias.map(r=>r.titulo+' · p. '+r.pagina))].join(' · ');
}
