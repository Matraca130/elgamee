import {readBook,uid} from './mapa-modelo.js?v=dictado-1';
import {mergeBooks,snapshot} from './mapa-sync.js?v=dictado-1';

const abrir=texto=>readBook(JSON.parse(texto));

// A base é o último livro realmente aceito por esta aba. Um evento de
// storage pode chegar depois de uma gravação mais nova ou durante um gesto.
export function controleAbas({key,initial=null,protegida,storage}){
 let anterior=initial;
 function read(evento,aceitar){
  const salvo=(storage??localStorage).getItem(key);
  if(!salvo||salvo===anterior||(evento!==undefined&&evento!==salvo))return null;
  const livro=abrir(salvo);
  if(aceitar&&!aceitar(livro))return null;
  anterior=salvo;
  return livro;
 }
 function save(livro){
  const destino=storage??localStorage;
  const salvo=destino.getItem(key);
  let resultado=null;
  if(salvo&&salvo!==anterior){
   // Se o evento não pôde ser aplicado, reunir as edições antes de gravar.
   // Uma simples troca de ficha em outra aba mantém o histórico desta.
   const {base,parts}=anterior?snapshot(abrir(anterior)):{base:{}};
   const atual=readBook(livro);
   const uniao=mergeBooks(base,atual,abrir(salvo),uid,parts,protegida);
   const book=readBook(uniao.book);
   if(JSON.stringify(book)!==JSON.stringify(atual))resultado={book,conflicts:uniao.conflicts};
  }
  const dados=resultado?.book??livro;
  if(resultado&&livro.fichasActivas)dados.fichasActivas=livro.fichasActivas;
  const texto=JSON.stringify(dados);
  destino.setItem(key,texto);
  anterior=texto;
  return resultado;
 }
 return {read,save};
}
