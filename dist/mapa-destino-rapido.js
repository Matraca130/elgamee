// Última escolha explícita nesta página. Salvar uma palavra e clicar no fundo
// não são escolhas de um novo pai. Não gravar estado da ferramenta no livro.
export function destinoRapido(){
 let pagina,id,anterior;
 function escolher(p,n){
  pagina=p.id;id=n?.id;anterior=null;
 }
 function obter(p){
  const n=pagina===p.id&&id&&p.nodes.find(t=>t.id===id);
  if(!n&&id)escolher(p,null);
  return n||p.nodes[0];
 }
 function direito(p,n,x,y,agora){
  const duplo=anterior&&anterior.pagina===p.id&&agora-anterior.tempo<480&&
   Math.hypot(x-anterior.x,y-anterior.y)<17;
  if(duplo){
   const alvo=anterior.alvo;
   anterior=null;
   const pai=p.nodes.find(t=>t.id===alvo);
   if(pai)return {pai,direto:true};
  }
  if(n)escolher(p,n);
  const pai=obter(p);
  anterior={pagina:p.id,alvo:pai.id,tempo:agora,x,y};
  return {pai,direto:false};
 }
 return {escolher,obter,direito,cancelar(){anterior=null}};
}
