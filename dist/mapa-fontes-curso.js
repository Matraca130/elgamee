import {entradas,temaEnlace} from './mapa-curso-indice.js';

const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim();
const compact=s=>normal(s).replaceAll(' ','');
const cursos=new Map(),nomes=new Map(),indices=new WeakMap();
// Intervalos físicos dos capítulos. Há páginas de transição que pertencem a dois temas.
function incluir(ids,gp,livro,trecho,apelidos=''){
 for(const id of (Array.isArray(ids)?ids:ids.split(' '))){
  const titulo=entradas.get(id)?.titulo||id;
  const faixas=new Map();
  if(gp)faixas.set('gp-cursada',gp);
  if(livro)faixas.set(livro,trecho);
  const termos=[titulo,...apelidos.split('|').filter(Boolean)];
  if(['Helmintos','Protozoos'].includes(entradas.get(id)?.grupo)&&titulo.includes(' '))termos.push(titulo[0]+'. '+titulo.split(' ')[1]);
  cursos.set(id,{id,titulo,faixas,termos});
  for(const nome of termos)nomes.set(compact(nome),id);
 }
}
const intestinal='study-intestinales',tecido='study-tisulares',zoo='study-zoonoticos';
incluir('chagas','267-276',zoo,'1-8','T. cruzi|Tripanosoma cruzi|Tripanossoma cruzi|Chagas|doença de Chagas|enfermedad de Chagas|cruzi|tripanossomíase americana|tripanosomiasis americana|trypanosomiasis americana');
incluir('triatoma-infestans','267-270',zoo,'1-4','vinchuca|barbeiro|triatoma');
incluir('toxoplasma-gondii-taquizoito','277-288',zoo,'9-17','toxoplasmose|toxoplasmosis|T. gondii|toxoplasma');
incluir('trichinella-spiralis','247-251',tecido,'6-9','triquinose|triquinosis|trichinella');
incluir('hidatidosis','252-260',tecido,'1-6','hidatidose|hidatidosis|equinococose|E. granulosus');
incluir('taenia-solium-adulto','261-266',tecido,'9-12','T. solium|tenia solium|cisticercose|cisticercosis');
incluir('ascaris-lumbricoides-adulto','226-229,238-239',intestinal,'1-5,15','ascaris|ascariasis|ascaríase|ascaridiasis|ascaridíase|ascariosis|ascaridiosis');
incluir('trichuris-trichiura-adulto','229-231,238-239',intestinal,'5-7,15','trichuris|tricuriasis|tricuríase');
// O capítulo é compartilhado. O nome que identifica cada agente em outros PDFs é próprio.
incluir('ancylostoma-duodenale','231-234,238-239',intestinal,'7-10,15','ancylostoma|ancilostoma|anquilostoma|anquilostoma duodenale');
incluir('necator-americanus','231-234,238-239',intestinal,'7-10,15','necator|necatoriasis|necatoríase');
incluir('strongyloides-stercoralis','234-239',intestinal,'10-15','strongyloides|strongiloides|estrongiloides|estrongyloides|estrongiloides stercoralis|estrongiloidíase|estrongiloidiasis|strongiloidiasis|strongyloidiasis');
incluir('Geohelmintos','226-239',intestinal,'1-15','geo helmintos|geohelmintiasis|geohelmintíase|geohelmintíases');
incluir('Uncinarias','231-234,238-239',intestinal,'7-10,15','uncinaria|uncinarios|uncinariasis|uncinariosis|ancilostomídeos|ancilostomíase|ancilostomiasis|anquilostomiasis');
incluir('giardia-intestinalis-trofozoito','240-243',intestinal,'15-20','giardia|giardia lamblia|giardiasis|giardíase|giardia duodenalis');
incluir('enterobius-vermicularis','243-246',intestinal,'21-26','enterobius|oxiuríase|enterobiasis');
incluir('sarcoptes-scabiei','289-293',null,null,'sarna|escabiose|escabiosis');
incluir('pediculus-humanus','289',null,null,'pediculus|piolho|piojos');
incluir('pthirus-pubis','293-294');
incluir('pulex-irritans','294-297');
incluir('ixodidae argasidae','297-299');
const arb='apunte-zoonoticos',resp='apunte-respiratorio',hep='apunte-hepatitis',herpes='apunte-herpes';
incluir('dengue-1','212-220',arb,'1-9','denv|dengue');
incluir('fiebre-amarilla','212-213',arb,'9-11','febre amarela');
incluir('zika','212-213',arb,'1-2','zikv');
incluir('virus-andes','221-225',arb,'11-16','hantavirus|hantavirose');
incluir('aedes-aegypti','212-214',arb,'1-3,9','aedes');
incluir('influenza-a influenza-b influenza-c','125-130',resp,'1-7');
incluir('Influenza','125-130',resp,'1-7','gripe');
incluir('virus-sincicial-respiratorio','130-132',resp,'7-11','vsr|vrs|rsv|virus sincitial respiratorio');
incluir('parainfluenza-1','133-134',resp,'9-13','parainfluenza');
incluir('sars-cov-2','135-138',resp,'13-17','covid|covid 19|coronavirus');
incluir('adenovirus','138-142',resp,'19-21');
incluir('metapneumovirus-humano','142-143',resp,'21-23','metapneumovirus|hmpv');
incluir('rinovirus','143-144',resp,'21-25','rinovírus');
incluir('hepatitis-a','145-150',hep,'1-7','hepatite A|HAV|VHA');
incluir('hepatitis-b','150-158',hep,'9-17','hepatite B|HBV|VHB');
incluir('hepatitis-c','159-164',hep,'19-23','hepatite C|HCV|VHC');
incluir('vih-1 vih-2 VIH','165-192','apunte-vih','1-16');
incluir('herpes-simple-1 herpes-simple-2','199-201',herpes,'3-4');
incluir('varicela-zoster','201-204',herpes,'4-5','varicela|vvz|vzv|zóster');
incluir('citomegalovirus','204-206',herpes,'5-6','cmv');
incluir('epstein-barr','207-209',herpes,'6-7','ebv|veb');
incluir('herpesvirus-humano-6 herpesvirus-humano-7','209-210',herpes,'7-8');
incluir('herpesvirus-humano-8','211',herpes,'8');
incluir('Herpesvirus','193-211',herpes,'1-8','herpes');
incluir('Hepatitis','145-164',hep,'1-23','hepatite');
incluir('Inmunoprofilaxis',null,'modulo-8-inmunoprofilaxis','1-40','imunoprofilaxia|vacunas|vacinas|vacinação|vacunación');
incluir('Parasitología',null,'modulo-8-parasitologia','1-68','parasitologia geral|parasitologia general');
incluir('Virología',null,'modulo-6-virologia','1-34','virologia humana');
incluir(['Generalidades de los virus'],null,'study-virus','1-11','generalidades dos vírus|generalidades de virus|vírus');
incluir('Respiratórios','125-144',resp,'1-26','virus respiratorios|vírus respiratórios');
incluir('Intestinais','226-246',intestinal,'1-26','parasitos intestinales|parasitas intestinais|intestinais|intestinales');
incluir('Tisulares','247-266',tecido,'1-15','parasitos tisulares|parasitas teciduais|teciduais');
incluir(['Parasitos zoonóticos'],'267-288',zoo,'1-24','parasitas zoonóticos');
incluir(['Vírus zoonóticos'],'212-225',arb,'1-17');
incluir('Arboviroses','212-220',arb,'1-11','arbovirus');
incluir('Ectoparásitos','289-299',null,null,'ectoparasitas');
// Apelidos de Chagas identificam o centro no Atlas. Não pesquisar a palavra isolada “tripa” nos PDFs.
for(const [a,b] of Object.entries({hiv:'VIH',hiv1:'vih-1',hiv2:'vih-2',hsv1:'herpes-simple-1',hsv2:'herpes-simple-2',vhs1:'herpes-simple-1',vhs2:'herpes-simple-2',hhv6:'herpesvirus-humano-6',hhv7:'herpesvirus-humano-7',hhv8:'herpesvirus-humano-8',tripanaosoumacruz:'chagas',tripa:'chagas',trypa:'chagas',tripanossomiase:'chagas',tripanosomiasis:'chagas',trypanosomiasis:'chagas'})){
 nomes.set(a,b);
 if(b!=='chagas')cursos.get(b).termos.push(a);
}

// Só corrige uma letra em nomes longos e inequívocos. Nunca infere um subtipo.
function quase(a,b){
 if(Math.abs(a.length-b.length)>1)return false;
 if(a.length>b.length)return quase(b,a);
 let i=0;
 while(i<a.length&&a[i]===b[i])i++;
 return a.slice(i+Number(a.length===b.length))===b.slice(i+1);
}
export function identificar(titulo){
 const base=titulo.split(/\s+[·•|–—-]\s+|:\s+/)[0],k=compact(base);
 let id=nomes.get(k)||temaEnlace(base);
 if(!id&&k.length>=9&&!/\d/.test(k)){
  const candidatos=new Set();
  for(const [nome,valor] of nomes)if(!/\d/.test(nome)&&quase(k,nome))candidatos.add(valor);
  if(candidatos.size===1)id=[...candidatos][0];
 }
 return cursos.get(id);
}

// Em texto normalizado o gênero sozinho é um atalho do curso. Uma espécie
// diferente, ou uma identificação explicitamente aberta, invalida esse atalho.
export const semOutrasEspecies=s=>s.replace(/\b(?:anc[yi]lostoma|anquilostoma|ascaris|necator|e?strong[yi]loides) (?:spp?|caninum|braziliense|ceylanicum|suum|fuelleborni)\b/g,' ');

// Uma transição entre capítulos não identifica sozinha uma espécie.
// Os agentes que dividem o mesmo capítulo contam como uma única seção.
export function capituloDaPagina(ids,livro,pagina){
 const capitulos=new Map();
 for(const id of ids){
  const faixa=cursos.get(id)?.faixas.get(livro);
  if(!faixa)continue;
  for(const parte of faixa.split(',')){
   const [a,b=a]=parte.split('-').map(Number);
   if(a<=pagina&&pagina<=b&&!capitulos.has(faixa))capitulos.set(faixa,id);
  }
 }
 if(capitulos.size===1)return capitulos.values().next().value;
}

function paginasDoTema(d,curso,nome){
 const intervalo=curso?.faixas.get(d.id);
 const pages=new Array(d.pages.length);
 if(intervalo){
  for(const parte of intervalo.split(',')){
   const [a,b=a]=parte.split('-').map(Number);
   for(let i=a-1;i<b&&i<pages.length;i++)if(d.pages[i]?.trim())pages[i]=d.pages[i];
  }
 }else{
  // As fontes acrescentadas pelo estudante participam por título ou por página.
  // Para livros de vários capítulos, não estenda uma menção ao livro inteiro.
  if(curso&&/^(gp-cursada|study-|apunte-)/.test(d.id))return;
  if(curso&&!entradas.has(curso.id)&&!['Geohelmintos','Uncinarias'].includes(curso.id)&&d.id.startsWith('modulo-'))return;
  const termos=(curso?.termos||[nome]).map(normal).filter(t=>t.length>=3);
  const inclui=s=>{
   if(curso)s=semOutrasEspecies(s);
   return termos.some(t=>s.includes(' '+t+' '));
  };
  if(inclui(' '+normal(d.title)+' '))return d;
  let textos=indices.get(d.pages);
  if(!textos){textos=d.pages.map(p=>' '+normal(p)+' ');indices.set(d.pages,textos)}
  textos.forEach((s,i)=>{if(inclui(s))pages[i]=d.pages[i]});
 }
 if(pages.some(Boolean))return {...d,pages};
}
export function vincular(docs,nome){
 const curso=identificar(nome);
 if(!curso&&/^(mapa|novo mapa|mapa livre|mapa libre|ciclo|diagnostico|morfologia|tema central|tema|estudo|zoonoticos)$/.test(normal(nome)))return {titulo:nome,fontes:[]};
 const fontes=docs.map(d=>paginasDoTema(d,curso,nome)).filter(Boolean);
 const prioridade=d=>curso?.faixas.has(d.id)?0:1;
 fontes.sort((a,b)=>prioridade(a)-prioridade(b));
 return {titulo:curso?.titulo||nome,fontes};
}
