// Consulta local del texto de outline(). No accede al libro ni a los PDF.
import {buscar,palavrasPendentes} from './mapa-revisao.js';

const normal = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const breve = (s,n) => s.length<=n ? s : s.slice(0,n-1).replace(/[\uD800-\uDBFF]$/,'').trimEnd()+'…';
const omitir = new Set(`a al el la los las um uma un una uno y o e os as do da de del das dos en em na no nos nas sobre para por favor
 que qual quais cual cuales es son sao hay tem tengo tenemos tenho tiene tienen contiene contem dice dicen diz dizem se trata aparece aparecen aqui aca ahi
 esta este estos estas esto esa ese esse essa neste nesta dessa desse desta deste isso isto seleccionado seleccionada selecionado selecionada
 mis mi tus sus meus meu minhas minha me eu ya haz hazme faz faca dame mostrame muestrame mostra mostre liste lista listar pode podes puedes
 conta contame dime decime explicame explique resume resuma resumir resumi resumime resumeme resumen resumo sintesis
 mapa mental pagina rama ramas ramo ramos subramas topico topicos subtopico subtopicos tema temas principales principais
 anotei anote escribi escrevi apunte apuntes anotado notas anotaciones anotacoes todo tudo`.split(/\s+/));

// Los encabezados que identifican la página no forman parte del contenido del ramo.
function leer(contexto) {
 const lines=contexto.trim().split(/\r?\n/);
 const branch=/^Ram[oa] “.*” (?:em|en) “(.*)”$/i.exec(lines[0]);
 if(branch || /^Página “.*”$/i.test(lines[0]))lines.shift();
 if(branch && lines[0]===branch[1])lines.shift();
 const rows=[];
 for(const line of lines){
  if(!line.trim())continue;
  const [heading,...notes]=line.split(' — ');
  const [parent,child]=heading.split(' → ');
  // Una relación de ciclo o un enlace cruzado no es una rama nueva.
  if(heading.includes(' ↔ ') || (child && /^\d+\. /.test(parent) && /^\d+\. /.test(child)))continue;
  if(rows.length && !child){
   rows.at(-1).note=(rows.at(-1).note+' '+line.trim()).trim();
   continue;
  }
  rows.push({parent:child?parent:'',title:child||parent,note:notes.join(' — ').trim()});
 }
 return rows;
}

// Reutiliza los sinónimos ES/PT del índice de estudio, pero exige todos los
// términos para no responder otra pregunta que solo comparte una palabra.
function buscarFilas(rows,terms,field){
 const direct=rows.filter(row=>normal(field(row))===normal(terms));
 if(direct.length)return direct;
 const pages=rows.map(field);
 const query={nodes:[{}, {title:terms}]};
 return buscar([{pages}],terms,8).filter(hit=>!palavrasPendentes(query,pages[hit.page-1]).length)
  .map(hit=>({...rows[hit.page-1],excerpt:hit.snippet}));
}

function lista(label,lines){
 const items=[...new Set(lines.filter(Boolean))];
 if(!items.length)return '';
 const body=items.slice(0,6).map(s=>'• '+breve(s,220));
 if(items.length>6)body.push('… y '+(items.length-6)+' más.');
 return breve([label,...body].join('\n'),1050);
}

export function consultarMapa(pregunta,contexto){
 if(typeof pregunta!=='string'||typeof contexto!=='string'||!contexto.trim())return '';
 const q=normal(pregunta);
 const branches=/\b(?:sub)?(?:ram[ao]s|topicos|temas)\b/.test(q);
 const summary=/\b(?:resum\w*|sintesis|anotei?|anotaciones|anotacoes|escribi|escrevi|apuntes?|notas|tengo|tenho|tiene|tienen|contiene|contem|dice|dicen|diz|dizem|se trata|hay|tem)\b/.test(q);
 const words=pregunta.match(/[\p{L}\p{N}]+/gu)||[];
 const terms=words.filter(w=>w==='NA'||w==='HA'||w==='A'||!omitir.has(normal(w))).join(' ');
 if(!terms&&!branches&&!summary)return '';
 const rows=leer(contexto);
 if(!rows.length)return '';
 const groups=new Map();
 for(const row of rows){
  if(!groups.has(row.parent))groups.set(row.parent,[]);
  groups.get(row.parent).push(row);
 }
 const children=title=>groups.get(title)||[];
 const targets=terms?buscarFilas(rows,terms,r=>r.title):[rows[0]];
 if(branches){
  return lista('Ramas en tus apuntes',targets.flatMap(r=>children(r.title).map(c=>c.title)));
 }
 const describe=r=>r.title+(r.note?' — '+r.note:'');
 const lines=[];
 for(const target of targets){
  if(target.note)lines.push(describe(target));
  for(const child of children(target.title)){
   const sub=child.note?'':children(child.title).slice(0,4).map(c=>c.title).join(', ');
   lines.push(describe(child)+(sub?' — '+sub:''));
  }
 }
 if(terms&&!targets.some(r=>normal(r.title)===normal(terms))){
  const matches=buscarFilas(rows,terms,r=>describe(r));
  for(const r of matches)if(r.note)lines.push(r.excerpt||describe(r));
 }
 return lista('De tus apuntes',lines);
}
