import {initial} from './mapa-exemplos.js';
import {personajes,fichaNueva} from './mapa-estudio.js';

// O texto original nunca é reescrito. Só as chaves de comparação perdem os acentos.
const normalizar=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('−','-');
function semente(s){
 let h=2166136261;
 for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
 return h>>>0;
}
const temas=[
 ['pulmoes','Síndrome de Löffler','loffler loeffler loafer lofler loefler loffer loefller'],
 ['ovo','Huevo','ovo ovos huevo huevos'],
 ['larva','Larva','larva larvas larvario larvaria'],
 ['cisto','Quiste','cisto cistos quiste quistes'],
 ['oocisto','Ooquiste','oocisto oocistos ooquiste ooquistes ooquisto ooquistos'],
 ['bradizoito','Bradizoíto','bradizoito bradizoitos bradizoita bradizoitas'],
 ['taquizoito','Taquizoíto','taquizoito taquizoitos taquizoita taquizoitas'],
 ['rna','ARN','rna arn'],
 ['anticorpo','Anticuerpo','anticorpo anticorpos anticuerpo anticuerpos imunoglobulina inmunoglobulina'],
 ['mosquito','Mosquito','mosquito mosquitos aedes anopheles culex'],
 ['sangue','Sangre','sangue sangre hemacia hemacias eritrocito eritrocitos'],
 ['dna','ADN','dna adn'],
 ['figado','Hígado','figado higado hepatico hepatica'],
 ['intestino','Intestino','intestino intestinos intestinal intestinais intestinales'],
 ['microscopio','Microscopía','microscopio microscopia microscopica microscopico'],
 ['viral','Virus','virus virion virions viriao viriones viral virais virales']
].map(([tipo,nome,variantes])=>({tipo,nome,variantes:variantes.split(' '),id:semente('tema/'+tipo)}));
const nomes=new Map(temas.flatMap(t=>t.variantes.map(v=>[v,t])));
const ignorar=new Set(('a ao as aos o os um uma uns umas ou e em na nas no nos de da do das dos com para por pelo pela pelos pelas que se '+
 'la las el los en un una unos unas al del y con sin como es son su sus lo mas nao sim ha tem ser mais sobre ate isso esse essa '+
 'pode podem esta este estas estes quando entre apos muito sua seu sempre tambem cada faz sem primera segundo una otra '+
 'morfologia genoma proteinas transmissao transmision replicacao replicacion patogenia clinica diagnostico prevencao prevencion '+
 'ciclo biologico hospedadores hospedeiros habitat lesiones agentes transmite distribucion grupo etapa paso passo tema palavra palavra-chave topico subtopico').split(' '));
const sinal=(palavra,chave)=>!ignorar.has(chave)&&!/^\d+$/.test(chave)&&
 (chave.length>=4||/^[A-Z][A-Z0-9]{1,2}[+−-]?$/.test(palavra)||['hiv','vih','rna','arn','igg','igm'].includes(chave));

// No máximo uma ocorrência por tópico, mesmo se a mesma expressão estiver na
// anotação. Não juntar fragmentos separados por pontuação ou por outro campo.
function candidatos(n){
 const encontrados=new Map();
 for(const texto of [n?.title,n?.note]){
  if(!texto)continue;
  for(const parte of texto.split(/[,.!?\n;:()→/|]+/u)){
   const palavras=parte.match(/[\p{L}\p{N}\p{M}]+(?:[-’'][\p{L}\p{N}\p{M}]+)*[+−-]?/gu);
   if(!palavras)continue;
   const chaves=palavras.map(normalizar);
   for(let i=0;i<palavras.length;i++){
    const tema=nomes.get(chaves[i]);
    if(tema){encontrados.set(tema.id,tema);continue}
    if(!sinal(palavras[i],chaves[i]))continue;
    // Reconhecer expressões curtas sem indexar todas as combinações de uma nota longa.
    const fim=palavras.length<=12?Math.min(i+5,palavras.length):i+1;
    for(let j=i;j<fim;j++){
     if(nomes.has(chaves[j]))break;
     if(j>i&&!sinal(palavras[j],chaves[j]))continue;
     const chave=chaves.slice(i,j+1).join(' '),id=semente('livre/'+chave);
     if(!encontrados.has(id))encontrados.set(id,{tipo:'livre',nome:palavras.slice(i,j+1).join(' '),id,tamanho:j-i+1});
    }
   }
  }
 }
 return encontrados;
}

let exemplos;
const modelos=new Map();
function campos(p){
 exemplos??=new Map(initial().pages.map(q=>[q.avatar,new Map(q.nodes.map(n=>[n.title,n.note]))]));
 const modelo=exemplos.get(p.avatar);
 const padrao=modelo&&p.nodes.filter(n=>modelo.get(n.title)===n.note).length>=3?new Map(modelo):null;
 if(personajes.has(p.personaje)&&!modelos.has(p.personaje)){
  modelos.set(p.personaje,new Map(fichaNueva(p.personaje).nodes.map(n=>[n.id,n.title])));
 }
 const originais=modelos.get(p.personaje);
 return p.nodes.map(n=>{
  const base=padrao?.has(n.title);
  const title=(p.libre&&n===p.nodes[0])||base||originais?.get(n.id)===n.title?'':n.title;
  const note=base&&padrao.get(n.title)===n.note?'':n.note;
  if(base)padrao.delete(n.title);
  return {title,note};
 });
}

// A frequência observada no livro é um piso. Reabrir, sincronizar ou desfazer
// não soma usos. Confirmações novas contam mesmo após apagar o tópico anterior.
export function indiceTermos({ler,gravar}={}){
 const usos=new Map(),ocultos=new Set();
 let ativo=true;
 try{
  const dados=JSON.parse(ler());
  ativo=dados.ativo!==false;
  for(const [id,total] of dados.usos)if(Number.isInteger(id)&&Number.isSafeInteger(total)&&total>0)usos.set(id,total);
  for(const id of dados.ocultos)if(Number.isInteger(id))ocultos.add(id);
 }catch{}
 function salvar(){
  // Limitar somente o histórico extra. Os mapas salvos continuam disponíveis.
  const gravados=usos.size>6000?new Map(usos):usos;
  if(gravados.size>6000){
   for(const [id,q] of gravados)if(q<3&&gravados.size>5500)gravados.delete(id);
   while(gravados.size>6000)gravados.delete(gravados.keys().next().value);
  }
  try{gravar(JSON.stringify({ativo,usos:[...gravados],ocultos:[...ocultos]}));return true}catch{return false}
 }
 function preferido(lista){
  let melhor;
  for(const t of lista.values()){
   if(t.tipo==='pulmoes')return t;
   if(t.tipo!=='livre'){
    if(!melhor||melhor.tipo==='livre')melhor=t;
   }else if(usos.get(t.id)>=3&&(!melhor||t.tamanho>melhor.tamanho))melhor=t;
  }
  return melhor;
 }
 function carregar(paginas,galeria=false,paginaAtual){
  const contagem=new Map(),presentes=new Set(),vistas=new Set(),itens=[];
  for(const p of paginas){
   const valores=campos(p);
   // Uma cópia integral do mesmo mapa com outro nome não multiplica a frequência.
   const assinatura=!p.personaje&&valores.length>3?semente(JSON.stringify(valores.slice(1))):null;
   if(assinatura!==null&&vistas.has(assinatura))continue;
   if(assinatura!==null)vistas.add(assinatura);
   for(const n of valores){
    if(!n.title&&!n.note)continue;
    const lista=candidatos(n);
    for(const id of lista.keys()){
     contagem.set(id,1+(contagem.get(id)||0));
     if(p.id===paginaAtual)presentes.add(id);
    }
    if(galeria)itens.push(lista);
   }
  }
  let mudou=false;
  for(const [id,q] of contagem)if(q>(usos.get(id)||0)){
   usos.set(id,q);mudou=true;
  }
  if(mudou&&gravar)salvar();
  if(!galeria)return;
  const indice=new Map(temas.map(t=>[t.id,t]));
  for(const lista of itens){
   const t=preferido(lista);
   if(t)indice.set(t.id,t);
  }
  return [...indice.values()].map(t=>({...t,total:contagem.get(t.id)||0,aqui:presentes.has(t.id)}))
   .sort((a,b)=>Number(b.aqui)-Number(a.aqui)||b.total-a.total);
 }
 function confirmar(n,antes){
  const novos=candidatos(n),anteriores=candidatos(antes);
  for(const id of anteriores.keys())novos.delete(id);
  if(!novos.size)return;
  for(const id of novos.keys())usos.set(id,(usos.get(id)||0)+1);
  salvar();
  return preferido(novos);
 }
 return {carregar,confirmar,rever:n=>preferido(candidatos(n)),
  ativo:()=>ativo,alternar(){ativo=!ativo;return salvar()},
  oculto:id=>ocultos.has(id),ocultar(id){
   if(ocultos.has(id))ocultos.delete(id);else ocultos.add(id);
   return salvar();
  }};
}
