import {indiceFichas} from './mapa-estudio.js?v=dictado-1';
// Uma aba em segundo plano também pode gravar o livro. A última escolha
// explícita tem uma chave independente, sem copiar notas ou títulos.
const chave='atlas-viral-mapa-ultima-ficha-v1';

export function localizarFicha(livro,marca){
 if(!marca||typeof marca.id!=='string')return;
 const exata=livro.pages.find(p=>p.id===marca.id);
 if(exata)return exata;
 if(!marca.personaje)return;
 const fichas=livro.pages.filter(p=>p.personaje===marca.personaje);
 if(fichas.length===1)return fichas[0];
}

export function retomada(storage){
 function ler(){
  try{return JSON.parse((storage??localStorage).getItem(chave))}catch{return null}
 }
 const inicial=ler();
 let interagiu=false;
 function salvar(p){
  if(!p)return;
  try{
   const anterior=ler();
   if(anterior?.id!==p.id||anterior.personaje!==p.personaje)
    (storage??localStorage).setItem(chave,JSON.stringify({id:p.id,personaje:p.personaje}));
  }catch{/* O livro mantém seu próprio campo current se o navegador recusar a chave. */}
 }
 function escolher(p){
  interagiu=true;salvar(p);
 }
 function abrir(livro,destino){
  const direta=destino&&(livro.pages.find(p=>p.id===destino)||
   indiceFichas(livro.pages).get(destino)||livro.pages.find(p=>!p.libre&&p.avatar===destino));
  if(direta){escolher(direta);return direta}
  return localizarFicha(livro,inicial);
 }
 function receber(antes,livro){
  // Uma resposta atrasada não pode desfazer uma escolha feita em outra aba.
  const atual=ler();
  if(atual&&atual.id!==antes&&atual.id!==inicial?.id)return;
  const p=livro.pages.find(p=>p.id===livro.current);
  if(antes!==livro.current||!atual)salvar(p);
 }
 return {abrir,escolher,receber,
  emUso:()=>interagiu||ler()?.id!==inicial?.id,
  ultima:livro=>localizarFicha(livro,ler())};
}
