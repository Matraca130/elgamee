import {raicesGrupo} from './mapa-reagrupar-modelo.js?v=agrupar-2';
import {faixaGrupo} from './mapa-grupo-faixa.js';
import {previaGrupo} from './mapa-grupo-previa.js';

export function grupoNoMapa({pagina,grafo,board,barra,multi,guardar,avisar}){
 const $=q=>barra.querySelector(q);
 const total=$('output'),acoes=$('#g-acoes'),faixa=$('#g-faixa'),limpar=$('#g-limpar');
 const novo=$('#g-novo'),usar=$('#g-usar'),voltar=$('#g-voltar'),mover=$('#g-mover');
 const ajuda=$('#g-ajuda'),trecho=$('#g-trecho'),painel=$('#g-previa'),botoes=$('#g-botoes');
 const foco=()=>board.focus({preventScroll:true});
 let p,origem,ancora,destino,previa,fase='marcar',ids=new Set(),proximos=[],realces=[];
 function realcar(lista=[]){
  const mapa=grafo().map;
  for(const id of realces)mapa.get(id)?.el?.classList.remove('g-proxima');
  realces=lista;
  for(const id of lista)mapa.get(id)?.el?.classList.add('g-proxima');
 }
 function prever(id){
  if(fase!=='trecho')return;
  const entre=id&&ancora?faixaGrupo(p,grafo(),ancora,id):[];
  realcar(entre.filter(id=>!ids.has(id)));
  ajuda.textContent=!ancora?'Clique na primeira palavra':
   entre.length?'Até aqui · '+entre.length+(entre.length===1?' palavra':' palavras'):'Clique na última palavra do mesmo ramo';
 }
 function alvo(n){
  if(destino)grafo().map.get(destino.id)?.el?.classList.remove('g-destino');
  destino=n;
  if(n)grafo().map.get(n.id)?.el?.classList.add('g-destino');
 }
 function mostrar(){
  if(!p)return;
  realcar();
  const ativos=raicesGrupo(p,ids);
  const ultimo=ids.has(ancora)?ancora:[...ids].at(-1);
  const filhos=origem?grafo().map.get(origem.id)?.kids.filter(q=>!q.etapa&&q.el).map(q=>q.n.id):[];
  proximos=ultimo?faixaGrupo(p,grafo(),ultimo).filter(id=>!ids.has(id)):filhos||[];
  faixa.textContent=ultimo?'Daqui em diante'+(proximos.length?' +'+proximos.length:''):'Todos do ramo';
  faixa.title=ultimo?'Marcar as próximas palavras da mesma coluna':'Selecionar os filhos de '+(origem?.title||'');
  faixa.hidden=fase!=='marcar'||!proximos.length;
  trecho.hidden=novo.hidden=usar.hidden=fase!=='marcar';
  novo.disabled=usar.disabled=!ids.size;
  limpar.hidden=fase!=='marcar'||!ids.size;
  voltar.hidden=fase==='marcar';
  mover.hidden=!destino;
  botoes.hidden=fase==='previa';
  painel.hidden=!botoes.hidden;
  total.textContent=ids.size===0?'Agrupar':ids.size===1?'1 selecionada':ids.size+' selecionadas';
  ajuda.textContent=fase==='previa'?'Confira o grupo. O nome é opcional.':
   fase==='destino'?'Clique na palavra que vai receber o grupo':
   ids.size>ativos.length?'Os detalhes acompanham o ramo selecionado.':
   ids.size?'Clique para marcar ou desmarcar':'Clique nas palavras ou arraste um retângulo';
  if(destino){
   const quantidade=ativos.filter(n=>n!==destino&&n.parent!==destino.id).length;
   ajuda.textContent=(quantidade===1?'1 ramo em ':quantidade+' ramos em ')+'«'+destino.title+'»';
   ajuda.title=ajuda.textContent;
   mover.disabled=!quantidade;
  }else ajuda.title='';
  if(fase==='trecho'){
   grafo().map.get(ancora)?.el?.classList.add('g-ancora');
   prever();
  }
  board.classList.toggle('g-escolhendo',fase==='destino'||fase==='trecho');
 }
 function iniciar(n){
  p=pagina();origem=n;ancora=null;fase='marcar';
  barra.classList.add('g-ativo');acoes.hidden=false;
  board.classList.add('g-ativo');
  const atuais=multi.marcadas().map(id=>grafo().map.get(id)?.n).filter(Boolean);
  const iniciais=atuais.length?atuais:n?.parent&&!grafo().map.get(n.id)?.kids.length?[n]:[];
  const livres=iniciais.filter(t=>!grafo().map.get(t.id)?.etapa);
  if(livres.length<iniciais.length)avisar('Etapas numeradas ficam no ciclo. Selecione os detalhes ou o ciclo inteiro.');
  multi.definir(livres.map(t=>t.id));
  foco();
 }
 function sairDaEtapa(){
  realcar();alvo(null);
  grafo().map.get(ancora)?.el?.classList.remove('g-ancora');
  if(previa){painel.replaceChildren();previa=null}
  fase='marcar';
 }
 function terminar(){
  if(!p)return;
  sairDaEtapa();
  p=origem=ancora=null;ids=new Set();proximos=[];
  board.classList.remove('g-escolhendo','g-ativo');
  barra.classList.remove('g-ativo');acoes.hidden=true;
 }
 function atualizar(selecao,arrastando){
  if(!p)return;
  ids=selecao;
  if(arrastando)return;
  if(!ids.has(ancora))ancora=[...ids].at(-1);
  mostrar();
 }
 function clicar(n,intervalo){
  if(!n||fase==='previa')return;
  if(fase==='destino'){
   const raizes=raicesGrupo(p,ids),marcados=new Set(raizes.map(q=>q.id));
   for(let q=grafo().map.get(n.parent);q;q=grafo().map.get(q.n.parent)){
    if(marcados.has(q.n.id)){avisar('Escolha um destino fora dos ramos marcados.');return}
   }
   if(!raizes.some(t=>t!==n&&t.parent!==n.id)){avisar('Escolha outro destino para estes ramos.');return}
   alvo(n);mostrar();return;
  }
  if(!n.parent){avisar('Marque as palavras que saem do tema central.');return}
  if(grafo().map.get(n.id)?.etapa){avisar('As etapas numeradas são organizadas em Ciclo.');return}
  if((fase==='trecho'||intervalo)&&ancora){
   const entre=faixaGrupo(p,grafo(),ancora,n.id);
   if(entre.length){
    if(fase==='trecho'){sairDaEtapa();ancora=n.id}
    multi.definir([...ids,...entre]);return;
   }
   if(fase==='trecho'){avisar('Escolha outra palavra da mesma coluna e do mesmo ramo.');return}
  }
  ancora=n.id;
  multi.alternar(n);
 }
 function voltarSelecao(){
  if(fase==='marcar')return false;
  sairDaEtapa();mostrar();foco();return true;
 }
 function criar(){
  if(!p||p!==pagina()||!ids.size)return;
  fase='previa';mostrar();
  previa=previaGrupo({p,ids:[...ids],painel,guardar,voltar:voltarSelecao});
 }
 function confirmar(){
  if(fase==='previa')return previa.confirmar();
  if(fase==='marcar')return criar();
  if(!destino)return;
  try{guardar(p,[...ids],{destino:destino.id})}catch(e){avisar(e.message)}
 }
 faixa.onmouseenter=faixa.onfocus=()=>realcar(proximos);
 faixa.onmouseleave=faixa.onblur=()=>realcar();
 faixa.onclick=()=>{multi.definir([...ids,...proximos]);foco()};
 limpar.onclick=()=>{multi.definir([]);foco()};
 trecho.onclick=()=>{fase='trecho';mostrar();foco()};
 usar.onclick=()=>{fase='destino';mostrar();foco()};
 voltar.onclick=voltarSelecao;novo.onclick=criar;mover.onclick=confirmar;
 return {iniciar,terminar,atualizar,clicar,voltarSelecao,confirmar,prever,
  ativo:()=>!!p,escolhendo:()=>fase!=='marcar',intervalo:()=>fase==='trecho',vigente:()=>p===pagina(),
  repintar(){if(p){alvo(destino);mostrar()}}
 };
}
