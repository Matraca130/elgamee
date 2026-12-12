import {guardarError} from './mapa-errores.js';

// Inventário de texto da aba. Só o livro contém os textos. O armazenamento
// da sessão guarda pares de assinaturas dos campos alterados, inclusive no undo.
const chaveSessao='atlas-revisao-sessao-v1';
function armazenamento(){
 try{return globalThis.sessionStorage}catch{return null}
}
// A cópia pessoal pode levar o registro da aba para um primeiro uso no computador.
// Somente assinaturas válidas são transportadas. criarSessao confere o texto atual.
function registroSeguro(dados){
 const hash=v=>typeof v==='string'&&/^[a-f0-9]{16}$/.test(v);
 return Array.isArray(dados)?dados.filter(l=>Array.isArray(l)&&l.length===3&&hash(l[0])&&
  (l[1]===null||hash(l[1]))&&(l[2]===null||hash(l[2]))):[];
}
export function copiarSessao(livro,storage=armazenamento()){
 try{
  const lista=registroSeguro(JSON.parse(storage?.getItem(chaveSessao)??'[]'));
  if(lista.length)return {...livro,revisaoAtlas:lista};
 }catch{}
 return livro;
}
export function receberSessao(livro,storage=armazenamento()){
 try{
  const lista=registroSeguro(livro.revisaoAtlas);
  if(lista.length&&!storage?.getItem(chaveSessao))storage?.setItem(chaveSessao,JSON.stringify(lista));
 }catch{}
 return livro;
}
function assinatura(texto){
 let a=2166136261,b=5381;
 for(let i=0;i<texto.length;i++){
  const c=texto.charCodeAt(i);
  a=Math.imul(a^c,16777619);
  b=Math.imul(b,33)^c;
 }
 return (a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0');
}
const valido=id=>typeof id==='string'&&/^[a-z0-9_-]{1,64}$/i.test(id);
const juntar=(pai,filho)=>pai?pai+' › '+filho:filho;

// A mesma enumeração serve para comparar, apresentar e reencontrar os campos.
// A trilha de IDs identifica o lugar mesmo se outra correção mudar um título.
function percorrer(p,visitar){
 if(!valido(p?.id)||!p.nodes?.length)return;
 const raiz=p.nodes[0],nos=new Map(),etapas=new Map();
 for(const pai of p.nodes){
  pai.ciclo?.etapas.forEach((e,i)=>{
   const estado=['Etapa '+(i+1),e.infectante&&'infectante',e.diagnostica&&'diagnóstica'].filter(Boolean).join(' · ');
   etapas.set(e.id,{e,estado});
  });
 }
 for(const n of p.nodes){
  const pai=nos.get(n.parent);
  if(!valido(n.id)||(n!==raiz&&!pai)||typeof n.title!=='string'||!n.title.trim())continue;
  const estado=etapas.get(n.id)?.estado;
  nos.set(n.id,{
   caminho:juntar(pai?.caminho,estado?estado+' · '+n.title:n.title),
   trilha:assinatura((pai?.trilha??'')+'/'+n.id)
  });
 }
 function campo(no,tipo,rotulo,alvo,atributo,limite,ref=no,dado='',contexto=nos.get(no)){
  if(!contexto)return;
  const texto=limite?alvo[atributo]:alvo;
  if(typeof texto!=='string'||!texto.trim())return;
  const chave=p.id+':'+tipo+':'+ref;
  const item={id:chave+':'+contexto.trilha,pagina:p.id,no,campo:tipo,rotulo,caminho:contexto.caminho,texto,limite};
  visitar(item,chave,dado,alvo,atributo);
 }
 for(const n of p.nodes){
  const etapa=etapas.get(n.id);
  campo(n.id,'titulo',n===raiz?'Tema central':etapa?'Título da etapa':'Título',n,'title',120,n.id,
   (n.parent??'')+':'+(etapa?.estado??''));
  campo(n.id,'nota','Anotação',n,'note',16000);
  if(etapa){
   campo(n.id,'lugar','Local da etapa',etapa.e,'lugar',120);
   campo(n.id,'hospedeiro','Hospedeiro da etapa',etapa.e,'hospedador',120);
  }
  for(const e of n.ciclo?.enlaces??[]){
   const de=nos.get(e.de),a=nos.get(e.a);
   if(!de||!a)continue;
   const par=e.de+'>'+e.a;
   const contexto={caminho:de.caminho+' → '+a.caminho,trilha:de.trilha+'>'+a.trilha};
   if(e.texto?.trim())campo(e.de,'seta','Texto da seta',e,'texto',120,par,'',contexto);
   else campo(e.de,'trajeto','Sequência do ciclo',contexto.caminho,null,0,par,par,nos.get(n.id));
  }
 }
 campo(raiz.id,'explicacao','Explicação',p,'explanation',16000);
 for(const linha of p.memory??[]){
  if(valido(linha.id))campo(linha.topic??raiz.id,'memoria','Memória',linha,'text',16000,linha.id,linha.topic??'');
 }
 for(const link of p.links??[]){
  const [a,b]=link.arrow?[link.a,link.b]:[link.a,link.b].sort();
  if(!nos.has(a)||!nos.has(b))continue;
  const par=a+(link.arrow?'>':'~')+b;
  campo(a,'conexao','Conexão',nos.get(a).caminho+(link.arrow?' → ':' ↔ ')+nos.get(b).caminho,null,0,par,par,nos.get(raiz.id));
 }
}

export function itensDaFicha(pagina){
 const itens=[];
 percorrer(pagina,item=>itens.push(item));
 return itens;
}

function inventario(book){
 const atual=new Map();
 for(const pagina of book.pages)percorrer(pagina,(item,chave,dado)=>{
  // Uma correção no nome do pai não torna toda a árvore uma edição nova.
  atual.set(assinatura(chave),assinatura(dado+'\0'+(item.limite?item.texto:'')));
 });
 return atual;
}

export function criarSessao(book,storage=armazenamento()){
 let anterior=inventario(book);
 const alterados=new Map();
 try{
  const salvos=JSON.parse(storage?.getItem(chaveSessao)??'[]');
  const hash=v=>typeof v==='string'&&/^[a-f0-9]{16}$/.test(v);
  if(Array.isArray(salvos))for(const linha of salvos){
   if(!Array.isArray(linha)||linha.length!==3)continue;
   const [id,base,atual]=linha;
   if(hash(id)&&(base===null||hash(base))&&base!==atual&&(anterior.get(id)??null)===atual){
    alterados.set(id,[base,atual]);
   }
  }
 }catch{}
 function salvar(){
  try{
   if(!alterados.size)storage?.removeItem(chaveSessao);
   else storage?.setItem(chaveSessao,JSON.stringify(Array.from(alterados,([id,[base,atual]])=>[id,base,atual])));
  }catch{
   // Se a aba estiver sem espaço, continue apenas em memória.
   try{storage?.removeItem(chaveSessao)}catch{}
  }
 }
 function registrar(livro){
  const atual=inventario(livro);
  let mudou=false;
  for(const chave of new Set([...anterior.keys(),...atual.keys()])){
   const antes=anterior.get(chave)??null,depois=atual.get(chave)??null;
   if(antes===depois)continue;
   const base=alterados.has(chave)?alterados.get(chave)[0]:antes;
   if(base===depois)alterados.delete(chave);
   else alterados.set(chave,[base,depois]);
   mudou=true;
  }
  anterior=atual;
  if(mudou)salvar();
 }
 function receber(livro){
  anterior=inventario(livro);
  // A conta pode trazer textos de outras sessões. Conservar somente o que
  // ainda coincide com a edição feita nesta aba.
  for(const [chave,[,atual]] of alterados)if((anterior.get(chave)??null)!==atual)alterados.delete(chave);
  salvar();
 }
 function reiniciar(livro){
  alterados.clear();
  receber(livro);
 }
 function itens(livro){
  const lista=[];
  if(alterados.size)for(const p of livro.pages)percorrer(p,(item,chave,dado)=>{
   const par=alterados.get(assinatura(chave));
   if(par&&par[1]===assinatura(dado+'\0'+(item.limite?item.texto:'')))lista.push(item);
  });
  return lista;
 }
 return {registrar,receber,itens,reiniciar};
}

// Nunca usar o nome de uma propriedade vindo da IA. Atribuir apenas ao alvo
// localizado novamente no livro, após comparar o valor exibido ao aluno.
export function aplicarSugestao(book,item,novoTexto){
 if(!valido(item?.pagina)||!valido(item.no)||typeof novoTexto!=='string'||!novoTexto.trim()){
  throw Error('Confira a sugestão antes de aplicar.');
 }
 const paginas=book.pages.filter(p=>p.id===item.pagina);
 const encontrados=[];
 if(paginas.length===1)percorrer(paginas[0],(atual,chave,dado,alvo,atributo)=>{
  if(atual.id===item.id)encontrados.push({atual,alvo,atributo});
 });
 const {atual,alvo,atributo}=encontrados[0]??{};
 if(encontrados.length!==1||!atual.limite||atual.no!==item.no||atual.campo!==item.campo||
    atual.texto!==item.texto||atual.limite!==item.limite){
  throw Error('O campo mudou ou não permite edição. Faça uma nova revisão.');
 }
 if(novoTexto.length>atual.limite)throw Error('A sugestão ultrapassa o limite deste campo.');
 if(novoTexto===atual.texto)return false;
 if(atributo==='title'||atributo==='note')guardarError(alvo,atributo,novoTexto);
 else alvo[atributo]=novoTexto;
 return true;
}
