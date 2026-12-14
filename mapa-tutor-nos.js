import {familiaMapa} from './mapa-familias.js?v=orden-4';
import {cabeceraFamilia,ramaDePregunta} from './mapa-tutor-familias.js?v=orden-4';
import {indiceRamas} from './mapa-estructura-destino.js';
// A intervenção é uma pergunta de recuperação. O enunciado original continua
// disponível no banco, mesmo quando só mostramos uma parte no mapa.
import {preguntaEnFoco} from './mapa-tutor-foco.js?v=objetivos-2';
import {normalizar} from './mapa-preguntas-indice.js';
import {textoParcial} from './mapa-tutor-parciales.js?v=objetivos-2';
import {categoriaTitulo} from './mapa-estructura-temas.js';

import {focoVacunal} from './mapa-tutor-vacunas.js?v=objetivos-2';

const breve=(s,n=74)=>s.length<=n?s:s.slice(0,n-1).trimEnd()+'…';
const nome=s=>'“'+breve(s||'este punto',31)+'”';
const eixos={
 morfología:['¿Qué detalle distingue a cada forma?','¿Cómo reconocerías cada forma en un dibujo?'],
 diagnóstico:['¿Qué buscarías en esa fase?','¿Qué dato te haría elegir otro método?'],
 ciclo:['¿Cuál es la próxima etapa del ciclo?','¿Qué cambia de una etapa a otra?'],
 transmisión:['¿Cuál es la vía de entrada?','¿Qué conecta a la fuente con el hospedador?'],
 patogenia:['¿Qué alteración aparece primero?','¿Cómo explica esa alteración el daño?'],
 replicación:['¿Qué etapa sigue?','¿Cuál es el resultado de esa etapa?'],
 clínica:['¿Qué signo ayudaría a diferenciar el cuadro?','¿Qué hallazgo explicarías primero?'],
 prevención:['¿Qué etapa interrumpe la prevención?','¿Cómo justificarías esa medida?']
};
function limpo(s){return String(s||'').replace(/\s+/g,' ').trim()}
export function perguntaDoNo(t){
 const s=limpo(t.pergunta),eixo=t.eixo?.[0];
 const termo=normalizar(t.pendente||'');
 if(t.vacunas)return s;
 if(t.lacuna)return '¿Qué término falta en el fragmento del PDF?';
 const q=normalizar(t.inciso||s);
 if(t.q&&!t.foco?.detalle&&q.includes('cinetoplasto')&&q.includes('nucleo'))return '¿Dónde está el cinetoplasto con respecto al núcleo?';
 // La consigna de examen ya tiene una tarea concreta. Conservar la
 // situación clínica y las opciones si un inciso aislado pierde contexto.
 if(t.q?.parcial&&!t.foco?.frase){
  const parte=t.inciso?.trim();
  if(parte&&parte!==t.q.pregunta&&!t.q.opciones?.length&&
     /^(?:¿|describí|explicá|nombrá|indicá|compará|identificá|definí)/i.test(parte)&&
     !/\b(?:esto|est[ae]s?|es[ae]s?|anterior|caso|paciente|su|sus|cada uno)\b/i.test(parte))return parte;
  return textoParcial(t.q);
 }
 const enFoco=preguntaEnFoco(t);
 if(!t.q&&enFoco)return enFoco;
 if(!t.q)return ['¿Cómo explicarías '+nome(t.titulo)+'?','¿Cómo se conecta con la rama anterior?','¿Podés dar un ejemplo?'][t.vez%3];
 if(q.includes('lisosomas')&&q.includes('cruzi')&&q.includes('entrada'))return '¿Qué papel cumplen los lisosomas en la entrada del parásito?';
 if(t.foco?.detalle&&enFoco)return enFoco;
 if(q.includes('formas evolutivas')&&/\btres\b/.test(q))return '¿Cuáles son las tres formas evolutivas?';
 if(enFoco)return enFoco;
 if(s.length<=74&&!s.includes('? ¿'))return s;
 const parte=s.match(/¿[^?]{9,71}\?/u)?.[0];
 if(parte&&parte===s.slice(0,parte.length)&&!/\b(esto|este|esta|ese|esa|anterior|caso|paciente)\b/i.test(parte))return parte;
 if(termo&&t.pendente!==eixo)return '¿Qué relación tiene esta rama con '+nome(t.pendente)+'?';
 if(eixos[eixo])return eixos[eixo][t.vez%2];
 const inicio=s.split(/[.!?]\s/)[0];
 if(inicio.length>15&&inicio.length<69&&!inicio.includes('¿'))return inicio;
 return '¿Cómo explicarías '+nome(t.titulo)+' en el parcial?';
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
 if(focoVacunal(n)||categoriaTitulo(n.title)||n.ejeEstudio)return false;
 // Um cabeçalho recém-criado começa seu próprio assunto.
 return !/^(morf\w*|diagn\w*|ciclo( biologico)?|transmi\w*|pato\w*|clinica|prevenc\w*|tratam\w*|replic\w*|sintomas?)$/.test(titulo);
}
// Sem seleção, leve a primeira pergunta ao ramo correspondente, se já existe.
export function ramoDaPergunta(p,t,visivel){
 if(!t.q)return p.nodes[0];
 const familia=familiaMapa(p);
 if(familia){
  const rama=ramaDePregunta(familia,t.q);
  if(!rama)return p.nodes[0];
  const indice=indiceRamas(p);
  const base=cabeceraFamilia(p,familia,rama,indice);
  if(!base||base.error||!visivel(base.id))return p.nodes[0];
  const categoria=t.eixo&&(categoriaTitulo(t.eixo[0])||normalizar(t.eixo[0]));
  const eje=categoria&&indice.cabecera(base,categoria);
  return eje&&!eje.error&&!base.collapsed&&!eje.collapsed&&visivel(eje.id)?eje:base;
 }
 if(!t.eixo)return p.nodes[0];
 const categoria=categoriaTitulo(t.eixo[0])||normalizar(t.eixo[0]);
 const alvos=p.nodes.filter(n=>n.parent&&!n.collapsed&&
  (n.ejeEstudio||categoriaTitulo(n.title))===categoria&&visivel(n.id));
 return alvos.length===1?alvos[0]:p.nodes[0];
}

// Retângulos no plano visível, em pixels da tela. Só há candidatos vizinhos.
// Se nenhum couber, um sinal pequeno fica junto à palavra até ser chamado.
export function posicaoTutor(alvo,w,h,area,outros=[],forcar=false){
 const x=(alvo.left+alvo.right)/2,y=(alvo.top+alvo.bottom)/2;
 const lado=area.preferir||(x<(area.left+area.right)/2?-1:1);
 const clamp=(v,a,b)=>Math.min(Math.max(v,a),Math.max(a,b));
 const largura=area.right-area.left,altura=area.bottom-area.top;
 const controles=area.controles||[];
 const limites=[alvo,...controles].sort((a,b)=>a.top-b.top);
 function avaliar(l,a,livre){
  const candidatos=[];
  function incluir(px,py,preferencia){
   const left=clamp(px,area.left,area.right-l);
   function testar(top,tam){
    const dist=Math.hypot(Math.max(0,alvo.left-left-l,left-alvo.right),Math.max(0,alvo.top-top-tam,top-alvo.bottom));
    if(dist>(area.previa&&livre?340:70))return;
    const inter=r=>Math.max(0,Math.min(left+l,r.right)-Math.max(left,r.left))*
     Math.max(0,Math.min(top+tam,r.bottom)-Math.max(top,r.top));
    const ancora=inter(alvo),barra=controles.reduce((s,r)=>s+inter(r),0);
    const centro=area.centro?inter(area.centro):0;
    if(livre&&(ancora||barra||centro||l>largura||a>altura))return;
    const corta=outros.reduce((s,r)=>s+inter(r),0);
    if(livre&&corta)return;
    const custo=centro*16+corta*5+preferencia+(area.previa?dist:0)+Math.abs(px-left)+Math.abs(py-top);
    candidatos.push({left,top,tam,custo,ancora,barra});
    return ancora||barra;
   }
   const bloqueado=testar(clamp(py,area.top,area.bottom-a),a);
   if(!bloqueado||!forcar)return;
   // No celular ou ao abrir as fontes, use rolagem dentro do espaço
   // entre o nó e as barras em vez de cobrir os comandos de edição.
   let inicio=area.top;
   function faixa(fim){
    const tam=Math.min(a,Math.floor(fim-inicio));
    if(tam>=Math.min(68,a))testar(clamp(py,inicio,fim-tam),tam);
   }
   for(const r of limites){
    if(r.right<=left||r.left>=left+l)continue;
    faixa(Math.min(area.bottom,r.top-4));
    inicio=Math.max(inicio,r.bottom+4);
   }
   faixa(area.bottom);
  }
  const espaco=l<=40?9:18;
  for(const dir of [lado,-lado]){
   const px=dir>0?alvo.right+espaco:alvo.left-espaco-l;
   const taxa=dir===lado?0:47;
   incluir(px,y-a/2,taxa);
   if(area.preferir){
    // Un pequeño desplazamiento deja libre el atajo de conexión y evita
    // ubicar el globo del lado reservado para la rama nueva.
    for(const dy of [42,-42,84,-84])incluir(px,y-a/2+dy,taxa+Math.abs(dy)/3);
   }
   // Si el alto de la tarjeta supera el hueco entre dos ramas, probar
   // también los espacios disponibles por encima y debajo del centro.
   if(forcar&&area.centro&&l>40){
    incluir(px,area.centro.top-a-8,taxa+60);
    incluir(px,area.centro.bottom+8,taxa+60);
   }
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
  // En un mapa denso, buscar un hueco cercano antes de superponer
  // el panel a otra rama. Sólo se amplía la búsqueda para una previa.
  if(area.previa&&livre&&!candidatos.length){
   const columnas=[area.left+4,area.right-l-4,x-l/2,alvo.left-l-16,alvo.right+16];
   const filas=[area.top+4,area.bottom-a-4,y-a/2,alvo.top-a-16,alvo.bottom+16];
   if(area.centro){
    columnas.push(area.centro.left-l-9,area.centro.right+9);
    filas.push(area.centro.top-a-9,area.centro.bottom+9);
   }
   for(const px of columnas)for(const py of filas)incluir(px,py,0);
  }
  candidatos.sort((a,b)=>a.ancora-b.ancora||a.barra-b.barra||b.tam-a.tam||a.custo-b.custo);
  return candidatos[0];
 }
 const lugar=avaliar(w,h,true);
 if(lugar)return {left:lugar.left,top:lugar.top};
 const compacto=!forcar&&w>40;
 const p=compacto?avaliar(32,32,true)||avaliar(32,32,false):avaliar(w,h,false);
 return {left:p?.left??area.left,top:p?.top??area.top,compacto,...(!compacto&&p?.tam<h?{altura:p.tam}:{})};
}
