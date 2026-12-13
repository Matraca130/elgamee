// A intervenção é uma pergunta de recuperação. O enunciado original continua
// disponível no banco, mesmo quando só mostramos uma parte no mapa.
import {normalizar} from './mapa-preguntas-indice.js';
import {categoriaTitulo} from './mapa-estructura-temas.js';

const breve=(s,n=74)=>s.length<=n?s:s.slice(0,n-1).trimEnd()+'…';
const nome=s=>'“'+breve(s||'este ponto',31)+'”';
const eixos={
 morfologia:['Que detalhe distingue cada forma?','Como você reconheceria cada forma num desenho?'],
 diagnóstico:['O que você buscaria nessa fase?','Que dado mudaria a escolha do método?'],
 ciclo:['Qual é a próxima etapa do ciclo?','O que muda de uma etapa para a outra?'],
 transmissão:['Qual é a via de entrada?','O que liga a fonte ao hospedeiro?'],
 patogenia:['Que alteração vem primeiro?','Como essa alteração explica o dano?'],
 replicação:['Que etapa vem em seguida?','Qual é o resultado dessa etapa?'],
 clínica:['Que sinal ajudaria a diferenciar o quadro?','Qual achado você explicaria primeiro?'],
 prevenção:['Que etapa a prevenção interrompe?','Como você justificaria essa medida?']
};
function limpo(s){return String(s||'').replace(/\s+/g,' ').trim()}
export function perguntaDoNo(t){
 const s=limpo(t.pergunta),eixo=t.eixo?.[0];
 const termo=normalizar(t.pendente||'');
 if(t.lacuna)return 'Que termo falta no trecho do PDF?';
 if(!t.q)return ['Como explicaria '+nome(t.titulo)+'?','Como isso se liga ao ramo anterior?','Consegue dar um exemplo?'][t.vez%3];
 const q=normalizar(s);
 if(q.includes('lisosomas')&&q.includes('cruzi')&&q.includes('entrada'))return 'Qual é o papel dos lisossomos na entrada do parasita?';
 if(q.includes('cinetoplasto')&&q.includes('nucleo'))return 'Onde fica o cinetoplasto em relação ao núcleo?';
 if(q.includes('formas evolutivas')&&/\btres\b/.test(q))return 'Quais são as três formas evolutivas?';
 if(s.length<=74)return s;
 const parte=s.match(/¿[^?]{9,71}\?/u)?.[0];
 if(parte&&parte===s.slice(0,parte.length)&&!/\b(esto|este|esta|ese|esa|anterior|caso|paciente)\b/i.test(parte))return parte;
 if(termo&&t.pendente!==eixo)return 'Que relação tem este ramo com '+nome(t.pendente)+'?';
 if(eixos[eixo])return eixos[eixo][t.vez%2];
 const inicio=s.split(/[.!?]\s/)[0];
 if(inicio.length>15&&inicio.length<69&&!inicio.includes('¿'))return inicio;
 return 'Como explicaria '+nome(t.titulo)+' no parcial?';
}

// Usar a frase visível por inteiro sempre que couber. O restante permanece
// acessível a pedido, sem despejar o diálogo sobre os outros nós.
export function resumoNo(texto){
 const s=limpo(texto);
 if(s.length<=82)return s;
 const partes=s.match(/[^?!.]+[?!.]+/gu)||[];
 const pergunta=partes.find(v=>v.includes('?')&&v.trim().length<=82);
 const curta=pergunta||partes.find(v=>v.trim().length<=82&&v.trim().length>8);
 return curta?curta.trim():breve(s,82);
}
export function previstoComoResposta(t,n,forcado=false){
 if(!t||!n||!n.parent||!t.no||n.id===t.no.id||!n.title?.trim())return false;
 if(forcado)return true;
 if(n.parent!==t.no.id||t.respondido||!t.no.parent)return false;
 const titulo=normalizar(n.title);
 if(categoriaTitulo(n.title)||n.ejeEstudio)return false;
 // Um cabeçalho recém-criado começa seu próprio assunto.
 return !/^(morf\w*|diagn\w*|ciclo( biologico)?|transmi\w*|pato\w*|clinica|prevenc\w*|tratam\w*|replic\w*|sintomas?)$/.test(titulo);
}
// Sem seleção, leve a primeira pergunta ao ramo correspondente, se já existe.
export function ramoDaPergunta(p,t,visivel){
 if(!t.eixo||!t.q)return p.nodes[0];
 const categoria=({transmissão:'transmision',replicação:'ciclo',prevenção:'prevencion'})[t.eixo[0]]||normalizar(t.eixo[0]);
 const alvos=p.nodes.filter(n=>n.parent===p.nodes[0].id&&!n.collapsed&&
  (n.ejeEstudio||categoriaTitulo(n.title))===categoria&&visivel(n.id));
 return alvos.length===1?alvos[0]:p.nodes[0];
}

export function retornoDoNo(t,n){
 const v=normalizar([n.title,n.note].join(' '));
 const referencia=normalizar(t.pergunta+' '+(t.q?.respuesta||''));
 if(t.lacuna){
  if(normalizar(n.title)===normalizar(t.lacuna.palavra))return 'É o termo do PDF. Como ele se liga ao ramo?';
  return 'Confira a palavra no PDF. '+t.lacuna.palavra.length+' letras.';
 }
 const resposta=new Set(v.split(' '));
 if(t.escopo&&normalizar(t.escopo)!==v&&!referencia.split(' ').some(w=>w.length>=5&&resposta.has(w))){
  return 'Como '+nome(n.title)+' se liga a '+nome(t.escopo)+'?';
 }
 if(v.includes('cinetoplasto')&&referencia.includes('nucleo')&&!v.includes('nucleo'))return 'E a posição em relação ao núcleo em cada forma?';
 if(t.pendente&&t.pendente!==t.eixo?.[0]&&!v.includes(normalizar(t.pendente)))return 'E a relação com '+nome(t.pendente)+'?';
 if(t.eixo&&eixos[t.eixo[0]])return eixos[t.eixo[0]][1];
 return 'O que liga '+nome(n.title)+' ao ponto anterior?';
}

// Retângulos no plano visível, em pixels da tela. Só há candidatos vizinhos.
// Se nenhum couber, um sinal pequeno fica junto à palavra até ser chamado.
export function posicaoTutor(alvo,w,h,area,outros=[],forcar=false){
 const x=(alvo.left+alvo.right)/2,y=(alvo.top+alvo.bottom)/2;
 const lado=x<(area.left+area.right)/2?-1:1;
 const clamp=(v,a,b)=>Math.min(Math.max(v,a),Math.max(a,b));
 const largura=area.right-area.left,altura=area.bottom-area.top;
 function avaliar(l,a,livre){
  const candidatos=[];
  function incluir(px,py,preferencia){
   const left=clamp(px,area.left,area.right-l),top=clamp(py,area.top,area.bottom-a);
   const inter=r=>Math.max(0,Math.min(left+l,r.right)-Math.max(left,r.left))*
    Math.max(0,Math.min(top+a,r.bottom)-Math.max(top,r.top));
   const ancora=inter(alvo);
   const dist=Math.hypot(Math.max(0,alvo.left-left-l,left-alvo.right),Math.max(0,alvo.top-top-a,top-alvo.bottom));
   if(dist>70)return;
   const centro=inter(area.centro||{left:0,right:0,top:0,bottom:0});
   const corta=outros.reduce((s,r)=>s+inter(r),0);
   if(livre&&(ancora||centro||corta||l>largura||a>altura))return;
   const custo=ancora*80+centro*16+corta*5+preferencia+Math.abs(px-left)+Math.abs(py-top);
   candidatos.push({left,top,custo});
  }
  const espaco=l<=40?9:18;
  for(const dir of [lado,-lado]){
   const px=dir>0?alvo.right+espaco:alvo.left-espaco-l;
   const taxa=dir===lado?0:47;
   incluir(px,y-a/2,taxa);
   incluir(px,alvo.bottom+7,taxa+22);
   incluir(px,alvo.top-7-a,taxa+32);
   // Há mapas com dois subtópicos empilhados na mesma lateral. Avance
   // alguns pixels além do segundo antes de recolher ou encobrir a palavra.
   for(const dy of [23,39,55]){
    incluir(px,alvo.bottom+dy,taxa+36+dy);
    incluir(px,alvo.top-dy-a,taxa+44+dy);
   }
   for(const desloc of [0,l*.31*lado,-l*.31*lado]){
    incluir(x-l/2+desloc,dir>0?alvo.bottom+espaco:alvo.top-espaco-a,25+Math.abs(desloc)/4+(dir>0?0:12));
   }
  }
  candidatos.sort((a,b)=>a.custo-b.custo);
  return candidatos[0];
 }
 const lugar=avaliar(w,h,true);
 if(lugar)return {left:lugar.left,top:lugar.top};
 const compacto=!forcar&&w>40;
 const p=compacto?avaliar(32,32,true)||avaliar(32,32,false):avaliar(w,h,false);
 return {left:p?.left??area.left,top:p?.top??area.top,compacto};
}
