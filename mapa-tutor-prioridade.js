import {esObjetivo} from './mapa-tutor-objetivo.js?v=objetivos-2';
import {esCharla} from './mapa-estructura-adaptativa.js?v=orden-4';
import {seccionesMapa,ramaDePregunta} from './mapa-tutor-familias.js?v=orden-4';
// Leitura local do mapa completo. O que está recolhido continua elegível.
// Os pontos e as questões só recebem pesos nesta chamada.
import {categoriaTitulo,categoriaConcepto} from './mapa-estructura-temas.js';
import {generales,normalizar} from './mapa-preguntas-indice.js';
import {focoVacunal} from './mapa-tutor-vacunas.js?v=objetivos-2';
import {pesoParcial} from './mapa-tutor-orientar.js?v=orden-4';
import {temaTutor} from './mapa-tutor-estudo.js?v=objetivos-2';

const ignorar=new Set('como para entre cuando cuales qual quais onde sobre este esta essa esse caso forma formas presente explique explica mencione menciona cite cita nombre datos agente enfermedad'.split(' '));
function palavras(s){
 return new Set(normalizar(s).replace(/\blisossomo(s?)\b/g,'lisosoma$1').replace(/\banticorpos?\b/g,'anticuerpos')
  .split(' ').filter(k=>!ignorar.has(k)&&(k.length>=4||/^(igg|igm|pcr|arn|adn|ns1|p24)$/.test(k))));
}
function eixo(s){
 return categoriaConcepto(s)||(/\b(?:entrada|lisosomas?|lisossomos?|receptores?)\b/.test(normalizar(s))?'patogenia':'');
}

// O modelo guarda o pai antes dos filhos. Reutilizar seu tema evita percorrer
// a árvore inteira a cada nó e mantém separados assuntos de um caderno livre.
function temasDosNos(p,tema){
 const raiz=p.nodes[0];
 const principal=tema||temaTutor({...p,nodes:[raiz]});
 if(tema||(principal&&!Object.hasOwn(generales,principal)))return ()=>principal==='-'?'':principal;
 const porTitulo=new Map();
 return (n,pai)=>{
  if(n===raiz)return principal;
  const herdado=pai?.tema||'';
  if(herdado&&!Object.hasOwn(generales,herdado))return herdado;
  if(!porTitulo.has(n.title))porTitulo.set(n.title,temaTutor({libre:true,nodes:[n]}));
  return porTitulo.get(n.title)||herdado;
 };
}

// Uma fila por termo ou eixo, já em ordem de revisão. Só se consulta a marca
// das perguntas pertinentes e cada questão só pode ser atribuída uma vez.
function indexar(temas,banco,marca,usadas,prova,familia){
 const indices=new Map(),fila=[];
 if(!temas.size)return indices;
 for(const q of banco){
  if(usadas.has(q.id)||!q.pregunta||/\[incompleta\]/i.test(q.pregunta))continue;
  let destinos=q.temas.filter(t=>temas.has(t)&&!q.afines?.includes(t));
  if(!destinos.length)continue;
  if(familia){
   const rama=ramaDePregunta(familia,q);
   if(!destinos.includes(rama))continue;
   destinos=[rama];
  }
  const estado=marca(q.id),rever=estado==='repasar';
  const peso=(rever?55:estado==='hecha'?-35:0)+pesoParcial(q)+(prova&&q.parcial?61:0);
  fila.push({q,peso,rever,destinos,pendente:q.parcial&&estado!=='hecha'?1:0});
 }
 fila.sort((a,b)=>b.pendente-a.pendente||b.peso-a.peso);
 for(const item of fila){
  const chaves=['*',...palavras(item.q.pregunta)],categoria=eixo(item.q.pregunta);
  if(categoria)chaves.push('#'+categoria);
  for(const t of item.destinos){
   if(!indices.has(t))indices.set(t,new Map());
   const indice=indices.get(t);
   for(const chave of chaves){
    if(!indice.has(chave))indice.set(chave,{itens:[],pos:0});
    indice.get(chave).itens.push(item);
   }
  }
 }
 return indices;
}

function escolher(indice,ponto,ocupadas){
 if(!indice)return;
 let melhor,valor=-Infinity;
 function olhar(chave,bonus){
  const fila=indice.get(chave);
  if(!fila)return;
  while(fila.pos<fila.itens.length&&ocupadas.has(fila.itens[fila.pos].q.id))fila.pos++;
  const item=fila.itens[fila.pos];
  if(item&&bonus+item.peso>valor){melhor=item;valor=bonus+item.peso}
 }
 for(const termo of ponto.termos)olhar(termo,200);
 if(ponto.cabecalho)olhar('#'+ponto.cabecalho,12);
 if(ponto.assunto)olhar('*',0);
 if(melhor)ocupadas.add(melhor.q.id);
 return melhor;
}

export function prioridadesTutor({p,banco=[],marca=()=>'',modo='essencial',visivel=()=>true,tema='',usadas=new Set()}){
 if(!p?.nodes?.length)return [];
 const raiz=p.nodes[0],prova=modo==='parciais',lacunas=modo==='lacunas';
 const secciones=!tema&&seccionesMapa(p);
 const esquecidos=new Set(p.olvidos?.map(o=>o.topic));
 const explicados=new Set(p.explicaciones?.filter(e=>e.texto?.trim()).map(e=>e.nodo));
 const filhos=new Map(),resolver=temasDosNos(p,tema),temas=new Set(),pontos=[],porId=new Map();
 for(const n of p.nodes)filhos.set(n.parent,(filhos.get(n.parent)||0)+1);
 for(const [ordem,n] of p.nodes.entries()){
  const pai=porId.get(n.parent);
  const seccion=secciones&&secciones.porId.get(n.id);
  const assunto=!tema&&(pai?.tema==='vacunas'||focoVacunal(n))?'vacunas':seccion?.rama||secciones?.familia||resolver(n,pai);
  const esquecido=esquecidos.has(n.id);
  if(assunto&&assunto!=='vacunas')temas.add(assunto);
  const cabecalho=n.ejeEstudio||categoriaTitulo(n.title);
  const tituloDeTema=n===raiz||seccion?.id===n.id||assunto&&assunto!==pai?.tema;
  const semNota=!(n.note?.trim()||explicados.has(n.id)||n.image||n.ciclo?.etapas?.length);
  const quantidade=filhos.get(n.id)||0;
  const vazio=semNota&&!n.completo&&(cabecalho||n.parent===raiz.id||n===raiz)&&!quantidade;
  const curto=!vazio&&semNota&&!n.completo&&quantidade===1;
  // A bandeira de Memória (forgot) é independente dos Olvidos.
  const peso=(esquecido?(lacunas?150:prova?22:100):0)+(n.pulse?(prova||lacunas?15:70):0)
   +(vazio?(lacunas?90:prova?6:34):curto?(lacunas?38:9):0)-(n.completo?20:0);
  const motivo=esquecido?'Marcado en Olvidos':vazio&&(lacunas||!n.pulse)?'Rama sin detalles':
   n.pulse?'Marcado como esencial':curto?'Rama con un solo detalle':n.completo?'Repasar lo que ya completaste':'Retomar este punto';
  const ponto={id:n.id,ordem,peso,motivo,tema:assunto,cabecalho,assunto:tituloDeTema,profundidade:(pai?.profundidade??-1)+1,
   termos:palavras(n.title+' '+(n.note||'')),visivel:!!visivel(n.id)};
  porId.set(n.id,ponto);
  if(esObjetivo(n.title)||n!==raiz&&esCharla(n.title))continue;
  if(n===raiz&&p.nodes.length>1&&modo!=='todos'&&!esquecido&&!n.pulse)continue;
  pontos.push(ponto);
 }
 const indices=indexar(temas,banco,marca,usadas,prova,secciones?.familia),ocupadas=new Set();
 // Primeiro reserve as questões que citam a palavra. O título do assunto
 // recebe as que sobrarem, sem tirar a pergunta de um subtópico específico.
 for(const ponto of pontos){
  const indice=indices.get(ponto.tema);
  ponto.afinidade=ponto.assunto?0:[...ponto.termos].some(k=>indice?.has(k))?3:ponto.cabecalho?2:1;
 }
 const prioridade=(a,b)=>b.peso-a.peso||b.visivel-a.visivel||a.ordem-b.ordem;
 pontos.sort((a,b)=>b.afinidade-a.afinidade||b.profundidade-a.profundidade||prioridade(a,b));
 function atribuir(ponto){
  // Las etiquetas de vacunación también aparecen en preguntas de diagnóstico.
  // La consigna de calendario se elige por edad y vacuna al abrir cada nodo.
  if(ponto.tema==='vacunas')return;
  const item=escolher(indices.get(ponto.tema),ponto,ocupadas);
  if(!item)return;
  ponto.questao=item.q;
  if((item.rever||item.q.parcial)&&(prova||ponto.peso<=item.peso)&&item.peso>0)
   ponto.motivo=item.rever?'Pregunta marcada para repasar':'Pregunta de parcial';
  ponto.peso+=item.peso;
 }
 for(const ponto of pontos)atribuir(ponto);
 // Quando nenhum ramo corresponde a uma pergunta, a revisão é do tema central.
 const centro=porId.get(raiz.id);
 if(!ocupadas.size&&!esObjetivo(raiz.title)&&centro.tema&&!pontos.includes(centro)){
  atribuir(centro);
  if(centro.questao)pontos.push(centro);
 }
 const lugar=punto=>!secciones||punto.id===raiz.id?-1:secciones.orden(punto.id);
 pontos.sort(modo==='todos'?(a,b)=>lugar(a)-lugar(b)||a.ordem-b.ordem:prioridade);
 return pontos.map(({id,motivo,peso,tema,questao})=>({id,motivo,peso,tema,...(questao?{questao}:{})}));
}
