// Somente controles permanentes. Confirmações e saídas de modos de edição
// continuam disponíveis mesmo quando a barra que iniciou a ação está oculta.
export const grupos=[
 ['tools','Edição','.shelf.tools',[
  ['select','Selecionar'],['multi','Seleção múltipla'],['agrupar','Agrupar'],['hand','Mover mapa'],
  ['add','Novo tópico'],['claves','Adicionar palavras'],['tramo','Sequência'],['ciclo','Ciclo biológico'],
  ['link','Conectar tópicos'],['reuse','Reutilizar ramo'],['organize','Organizar mapa']
 ]],
 ['header','Barra superior','body > header',[
  ['brand','Voltar ao jogo','.brand'],['title','Título do mapa','h1'],['backup','Salvamento e cópias'],
  ['undo','Desfazer'],['redo','Refazer'],['clock','Cronômetro','#time-tools'],['rapida','Explicação rápida'],
  ['memory','Memória'],['olvidos','Esquecimentos'],['revisar-sessao','Revisar sessão'],['chat','Falar com IA'],['menu','Mais opções']
 ]],
 ['pages','Navegação','#pages',[
  ['volver','Voltar'],['tabs','Mapa e microorganismos','#tabs']
 ]],
 ['view','Visualização','.tiny-shelf',[
  ['keywords','Palavras-chave e notas'],['search','Buscar'],['focus','Modo foco','#bar-focus'],
  ['list','Meus mapas'],['new','Mapa libre'],['effects','Efeitos','#fx-open'],['full','Tela cheia'],['atalhos','Mais atalhos','#bar-more']
 ]],
 ['zoom','Zoom','.shelf.zoom',[
  ['less','Diminuir'],['reset','Voltar a 100%'],['more','Ampliar'],['fit','Enquadrar mapa']
 ]],
 ['mini','Minimapa','main',[['mini','Minimapa','#mini']]]
];
const ids=grupos.flatMap(g=>g[3].map(([id])=>id));
export const nomes={padrao:'Padrão',criacao:'Criação',estudo:'Estudo',revisao:'Revisão',foco:'Foco',pessoal:'Pessoal'};
export const barra=grupo=>grupo==='view'?'pages':grupo;
const visiveis={
 padrao:'brand backup undo redo clock memory chat menu volver tabs search focus atalhos select multi add claves tramo less reset more fit',
 criacao:'brand backup undo redo clock memory menu volver tabs focus atalhos new effects search select multi agrupar hand add claves tramo ciclo link reuse organize less reset more fit mini',
 estudo:'brand backup undo clock rapida memory olvidos menu volver tabs focus atalhos keywords search full select hand add claves fit less more',
 revisao:'brand backup clock memory olvidos revisar-sessao chat menu volver tabs focus atalhos keywords search full select hand less more fit',
 pessoal:'brand backup undo redo clock memory olvidos menu volver tabs focus atalhos search select add claves agrupar fit',
 foco:''
};
const unicos=lista=>Array.isArray(lista)?[...new Set(lista.filter(id=>ids.includes(id)))]:[];
function perfil(id,valor){
 const nome=Object.hasOwn(nomes,id)?nomes[id]:String(typeof valor?.nome==='string'?valor.nome:'').trim().slice(0,30)||'Meu perfil';
 const base=visiveis[id]?.split(' ');
 const fixos=unicos(valor?.fixos);
 const ocultos=(Array.isArray(valor?.ocultos)?unicos(valor.ocultos):base?ids.filter(k=>!base.includes(k)):[]).filter(k=>!fixos.includes(k));
 const ordem=unicos(valor?.ordem);
 const posicoes={};
 for(const k of ['tools','header','pages','zoom','mini']){
  const pos=valor?.posicoes?.[k];
  if(!pos||typeof pos!=='object')continue;
  const limitar=n=>Math.min(1,Math.max(0,n));
  const scale=Number.isFinite(pos.scale)?Math.max(.8,Math.min(1.3,pos.scale)):1;
  posicoes[k]=Number.isFinite(pos.x)&&Number.isFinite(pos.y)?{x:limitar(pos.x),y:limitar(pos.y),scale}:{scale};
 }
 const painel={};
 for(const eixo of ['largura','altura']){
  const n=valor?.painel?.[eixo];
  if(Number.isFinite(n)&&n>0)painel[eixo]=Math.min(1,n);
 }
 return {nome,ocultos,fixos,ordem,posicoes,painel};
}
export function normalizar(valor){
 const perfis={};
 if(valor?.v===1&&valor.perfis&&typeof valor.perfis==='object'){
  let extras=0;
  for(const [id,raw] of Object.entries(valor.perfis)){
   if(id==='foco'||!raw||typeof raw!=='object')continue;
   if(!Object.hasOwn(nomes,id)&&(!/^p-[a-z0-9-]{1,48}$/.test(id)||++extras>6))continue;
   perfis[id]=perfil(id,raw);
  }
 }
 const ativo=typeof valor?.ativo==='string'&&(Object.hasOwn(nomes,valor.ativo)||Object.hasOwn(perfis,valor.ativo))?valor.ativo:'padrao';
 const anterior=valor?.anterior;
 if(ativo==='foco'&&typeof anterior==='string'&&anterior!=='foco'&&(Object.hasOwn(nomes,anterior)||Object.hasOwn(perfis,anterior)))return {v:1,ativo,perfis,anterior};
 return {v:1,ativo,perfis};
}
export const atual=estado=>estado.perfis[estado.ativo]??perfil(estado.ativo);
export function listar(perfil,itens){
 const pos=id=>{const i=perfil.ordem.indexOf(id);return i<0?ids.length:i};
 return [...itens].sort(([a],[b])=>Number(perfil.fixos.includes(b))-Number(perfil.fixos.includes(a))||pos(a)-pos(b));
}
export function mostrar(p,chaves,visivel){
 p.ocultos=p.ocultos.filter(k=>!chaves.includes(k));
 if(!visivel){
  p.ocultos.push(...chaves);
  p.fixos=p.fixos.filter(k=>!chaves.includes(k));
 }
}
export function fixar(p,id){
 if(p.fixos.includes(id))p.fixos=p.fixos.filter(k=>k!==id);
 else{mostrar(p,[id],true);p.fixos.push(id)}
}
export function reordenar(p,itens,de,para){
 const ordem=listar(p,itens).map(([id])=>id);
 if(de===para||!ordem.includes(de)||!ordem.includes(para))return;
 const destino=ordem.indexOf(para);
 ordem.splice(ordem.indexOf(de),1);ordem.splice(destino,0,de);
 if(p.fixos.includes(de)!==p.fixos.includes(para))fixar(p,de);
 p.ordem=[...p.ordem.filter(k=>!ordem.includes(k)),...ordem];
}
