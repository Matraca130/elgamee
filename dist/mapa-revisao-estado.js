import {limitePlano} from './mapa-revisao-ia.js?v=estado-1';

// Sem respostas válidas, "zero erros" poderia parecer uma aprovação.
export function resultadoRevisao(avaliacoes){
 const total=avaliacoes.length;
 const pendentes=avaliacoes.filter(a=>a.estado==='pendente');
 const n=total-pendentes.length;
 const contagem=n+' de '+total+(total===1?' item avaliado':' itens avaliados');
 if(!total)return {tipo:'neutro',titulo:'Nada para revisar',detalhe:'Nenhum texto foi enviado.'};
 if(!n)return {tipo:'falha',titulo:'Nenhum item foi avaliado',detalhe:contagem+'. '+pendentes[0].motivo};
 if(pendentes.length)return {tipo:'parcial',titulo:'Revisão parcial',detalhe:contagem+'. '+pendentes[0].motivo};
 return {tipo:'sucesso',titulo:'Revisão concluída',detalhe:contagem+'.'};
}

export function falhaRevisao(erro,plano){
 const falha=(titulo,detalhe,conectar=false)=>({tipo:'falha',titulo,detalhe,conectar});
 if(plano&&limitePlano(erro))return falha('Limite do plano atingido','Confira o uso do seu plano do ChatGPT e tente novamente mais tarde.');
 if(plano&&erro?.conectar)return falha('ChatGPT não está pronto',erro.message,true);
 if(plano&&[401,403].includes(erro?.status))return falha('Acesso ao ChatGPT não confirmado','Abra o Atlas pelo atalho e confira a autorização da sua conta.',true);
 if(erro?.name==='TimeoutError')return falha('IA sem resposta','O tempo de espera acabou. Tente novamente.');
 if(erro?.name==='QuotaExceededError')return falha('Texto grande demais','Escolha um trecho menor ou use o ChatGPT no computador.');
 if(erro instanceof TypeError&&plano)return falha('Sem conexão com o Atlas','Verifique se o iniciador está aberto no computador e se há internet.');
 if(erro instanceof SyntaxError)return falha('Resposta incompleta','A resposta da IA não pôde ser lida. Tente novamente.');
 return falha('A revisão falhou',plano&&erro?.message||'A IA do navegador não conseguiu responder. Tente novamente ou use o ChatGPT no computador.');
}

// Cada lote ganha seu próprio prazo de inatividade. Um lote travado não deve
// invalidar os anteriores, mesmo quando a API não aceita cancelamento.
export async function comPrazo(signal,executar,ms=180000){
 signal.throwIfAborted();
 const controle=new AbortController();
 let timer;
 const cancelar=()=>controle.abort(signal.reason);
 const renovar=()=>{
  clearTimeout(timer);
  if(!controle.signal.aborted)timer=setTimeout(()=>controle.abort(new DOMException('IA sem resposta','TimeoutError')),ms);
 };
 const cancelado=new Promise((_,reject)=>controle.signal.addEventListener('abort',()=>reject(controle.signal.reason),{once:true}));
 signal.addEventListener('abort',cancelar,{once:true});
 renovar();
 try{
  return await Promise.race([executar(controle.signal,renovar),cancelado]);
 }finally{
  clearTimeout(timer);
  signal.removeEventListener('abort',cancelar);
 }
}
