import {dibujosParasitos} from './mapa-laminas-grupos-parasitos.js';
import {dibujosVirus} from './mapa-laminas-grupos-virus.js';
import {cursada} from './mapa-cursada.js';
import {laminas as atlas} from './mapa-laminas-atlas.js';
import {laminas as parasitos} from './mapa-laminas-parasitos.js';
import {laminas as virosis} from './mapa-laminas-hepatitis.js';
import {laminas as herpes} from './mapa-laminas-herpes.js';
import {laminas as resp} from './mapa-laminas-respiratorios.js';
import {laminas as vectores} from './mapa-laminas-artropodos.js';
import {laminas as comparar} from './mapa-laminas-comparar.js';
import {laminas as grupos} from './mapa-laminas-grupos.js';

const fichas=new Map(cursada.map(f=>[f.id,f]));
const limpio=x=>String(x??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
export const buscar=x=>limpio(x).replace(/[^a-z0-9]+/g,' ').trim();
const seccion=f=>!f?'Repaso':f.grupo==='Ectoparásitos'||f.grupo==='Vectores'?'Vectores y ectoparásitos':
 f.paginas.startsWith('125')?'Respiratorios':f.paginas.startsWith('193')?'Herpesvirus':
 f.paginas.startsWith('145')?'Hepatitis':f.paginas.startsWith('165')?'VIH':
 f.paginas.startsWith('212')?'Arbovirus y zoonosis':f.paginas.startsWith('226')||f.paginas.startsWith('240')?'Intestinales':'Tisulares y zoonóticos';
const extras={
 'eg-adulto':['echinococcus','mis colics','escolics','escolix','escólices','proglotidos','echinococcus adulto'],
 'taenia-anatomia':['escólex','mis colics','es colex','escolics','escolix','scolex','proglótides','rostelo','tenia','taenia','tenia solium'],
 'vih1-entrada':['vih','hiv','ciclo vih','ciclo del vih','pre vih','provirus','preintegración','pre integración'],
 'vih1-salida':['vih','hiv','ciclo del vih','ciclo vih'],
 'vih1-pol':['VIH','HIV'],
 'vih1-genes':['VIH','HIV','gp120','gp41','gag','env'],
 'vih-virion':['vih1','hiv1','vih 1','virus de inmunodeficiencia humana'],
 'vih-historia':['virus de la inmunodeficiencia humana','sindrome de inmuno deficiencia','sindrome de punto de eficiencia'],
 'equinococo-estadios':['hidatidosis','equinococo','echinococcus'],
 'hidatide-corte':['hidatidosis','equinococo','echinococcus'],
 'grupo-cestodos':['cestodes','cestodos','platelmintos'],
 'grupo-trematodos':['trematodes','trematodos','platelmintos']
};
export const catalogo=[...atlas,...parasitos,...virosis,...herpes,...resp,...vectores,...comparar,...grupos].map(l=>{
 const f=fichas.get(l.tema),n=f?.nombre||'',area=seccion(f);
 const aliases=[...new Set([...l.claves,...(extras[l.id]||[]),n,l.tema].map(buscar).filter(k=>k.length>1))];
 return {dibujar:dibujosVirus[l.id]||dibujosParasitos[l.id],version:l.extra?.length||l.construir?2:1,...l,area,aliases,imagen:f?.formas[0].imagen||'',nombre:n,
  indice:buscar([l.titulo,area,n,...aliases].join(' '))};
});
const porId=new Map(catalogo.map(l=>[l.id,l]));
export const fichaLamina=id=>porId.get(id);
const tiene=(s,k)=>(' '+s+' ').includes(' '+k+' ');
export function sugerir(texto,contexto=''){
 const q=buscar(String(texto||'').slice(-280).replace(/\btenía\b/gi,' ')),ctx=buscar(contexto);
 if(!q||/\b(prep|profilaxis pre exposicion|profilaxis preexposicion)\b/.test(q)||q==='vh'&&!/\b(vih|hiv|sida)\b/.test(ctx))return [];
 if(q==='sindrome de punto de eficiencia'&&!/\b(vih|hiv|sida)\b/.test(ctx))return [porId.get('vih-historia'),porId.get('vih-virion')];
 const pre=/\bpre vih\b/.test(q),ambiguo=/\b(mis colics|escolics|escolix|es colex|escolex|scolex|proglotides|rostelo)\b/.test(q);
 const cand=[];
 for(const l of catalogo){
  let score=0;
  for(const k of l.aliases){
   if(k===q)score=Math.max(score,100+k.length);
   else if(k.length>2&&tiene(q,k))score=Math.max(score,k.length+(q.endsWith(' '+k)?15:0));
  }
  if(ambiguo&&['eg-adulto','taenia-anatomia'].includes(l.id))score+=8;
  if(pre)score=l.id==='vih1-entrada'?220:l.id==='vih-historia'?210:0;
  if(q==='vh')score=l.id==='vih-virion'||l.id==='vih-historia'?2:0;
  if(!score)continue;
  if(/^(vih|hiv|vih 1|hiv 1)$/.test(q)){
   const foco=/\b(aguda|sida|carga viral|latencia|cd4|primoinfeccion)\b/.test(ctx)?'vih-historia':
    /\b(perinatal|diagnostico|edad|tamizaje)\b/.test(ctx)?'vih-edad':
    /\b(ciclo|provirus|integrasa|replicacion|entrada)\b/.test(ctx)?'vih1-entrada':
    /\b(genes|gag|env|pol)\b/.test(ctx)?'vih1-genes':'vih-virion';
   if(l.id===foco)score+=120;
  }
  if(ctx&&(tiene(ctx,buscar(l.tema))||l.nombre&&tiene(ctx,buscar(l.nombre))))score+=45;
  if(ambiguo&&l.id==='taenia-anatomia'&&/\b(taenia|tenia|solium|saginata)\b/.test(ctx+' '+q))score+=150;
  if(ambiguo&&l.id==='eg-adulto'&&/\b(echinococcus|granulosus|hidatidosis)\b/.test(ctx+' '+q))score+=150;
  cand.push({l,score});
 }
 cand.sort((a,b)=>b.score-a.score);
 return cand.map(o=>o.l);
}

// Comparamos la respuesta entera. La búsqueda y el dictado que sugieren
// láminas no intervienen en el puntaje. Sólo el léxico público se memoriza.
const numeros={dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,doce:12};
const lexico=new Map();
function normal(s){
 let q=limpio(s).trim()
  .replace(/^(?:«([^«»]+)»|“([^“”]+)”|"([^"]+)")\.?$/,'$1$2$3')
  .replace(/\b4\.?ª(?=\s+generacion\b)/g,'4ta')
  .replace(/\b3\.?er(?=\s+par\b)/g,'3er');
 // Una fracción, un decimal y una barra entre alternativas no equivalen
 // a una enumeración. Sólo se admiten barras propias de una abreviatura.
 q=q.replace(/\b(ag)\s*\/\s*(ac)\b/g,'$1 $2').replace(/\bb\s*\/\s*yamagata\b/g,'b yamagata');
 if(/[^a-z0-9\s+−‐‑–—.,()'’-]|\d\s*\.\s*\d|\d,\d|\b[a-z]+\s*[,.'’]\s*\d/.test(q))return '';
 q=q.replace(/[‐‑–—]/g,'-').replace(/([a-z])-(?=[a-z0-9])/g,'$1 ')
  .replace(/[.,()'’\s]+/g,' ').trim()
  .replace(/\b(dos|tres|cuatro|cinco|seis|siete|ocho|doce)\b/g,k=>numeros[k])
  .replace(/^(?:la respuesta es|se trata del?|se llaman?|se denominan?|su funcion es|es|son) /,'')
  .replace(/^sirve para (?=[a-z]+(?:ar|er|ir)(?:se)?\b)/,'')
  .replace(/^(?:el|la|los|las|un|una) /,'')
  .replace(/\b(gp|p|cd|cr|ccr|cxcr|hiv|vih|vhs|hsv|hhv|vhh|vp|ns|l|m|ace|eca|hpiv) (?=\d)/g,'$1')
  .replace(/\big ([gam])\b/g,'ig$1')
  .replace(/\banti ?(hbc|hbs|vha|hav|hcv|vhc|core|vca|ebna)\b/g,'anti $1')
  .replace(/\b(hbs|hbc) (ag|ac)\b/g,'$1$2')
  .replace(/\bcd4 ?\+$/,'cd4')
  .replace(/ ?\+ ?/g,'+')
  .replace(/^arn( monocatenario)? ?[−-]$/,'arn$1 negativo');
 // Aceptar una oración de cantidad sólo si queda una cifra con sus
 // unidades. «Tiene ganchos» no es equivalente a responder «ganchos»
 // cuando se pregunta qué estructura falta.
 const cuenta=q.replace(/^(?:hay|tiene|tienen|posee|poseen|presenta|presentan|contiene|contienen|llevan?|dibujaria) (?:en total )?/,'');
 return /^\d+\b/.test(cuenta)?cuenta.replace(/ en total$/,''):q;
}
export function validar(valor,aceptadas){
 if(typeof valor!=='string'||valor.length>180||!aceptadas)return false;
 const q=normal(valor);
 if(!q)return false;
 if(!lexico.has(aceptadas))lexico.set(aceptadas,new Set(aceptadas.split('|').map(normal).filter(Boolean)));
 return lexico.get(aceptadas).has(q);
}
export const rotulo=x=>x.split('|')[0];
export const tituloArea=l=>l.area==='Repaso'?(l.tema==='grupos'?'Agrupaciones del parcial':'Inmunidad'):l.area;


// El dictado propone temas. No se usa al corregir las respuestas.
export function opcionesDePalabra(texto,contexto=''){
 const s=buscar(texto),ctx=buscar(contexto);
 let titulo='',opciones=sugerir(texto,contexto);
 if(s==='vh'||s==='sindrome de punto de eficiencia'){
  const vih=/\b(vih|hiv|sida)\b/.test(ctx);
  if(vih){
   const historia=fichaLamina('vih-historia');
   return {titulo:'¿Qué parte de la historia natural del VIH quisiste decir?',
    opciones:[{...historia,enfoque:0,titulo:'Síndrome retroviral agudo'},
     {...historia,enfoque:historia.partes.length-1,titulo:'Inmunodeficiencia adquirida'}]};
  }
  titulo='¿Qué tema quisiste decir?';
  opciones=(s==='vh'?['vih-virion','vhb-matriz','vhc-evidencia','vha-huellas']:['vih-historia','inmunidad-tipos']).map(fichaLamina);
 }else if(/\bpre vih\b/.test(s)&&opciones.length)titulo='¿Preintegración y provirus o primoinfección?';
 else if(/\b(esc[o]?lex|scolex|mis colics|es colex|escolics|escolix|proglotides|rostelo)\b/.test(s)&&opciones.length){
  const especie=ctx+' '+s;
  const taenia=/\b(taenia|tenia|solium|saginata)\b/.test(especie),eg=/\b(echinococcus|granulosus|hidatidosis|equinococo)\b/.test(especie);
  if(taenia!==eg)opciones=[fichaLamina(taenia?'taenia-anatomia':'eg-adulto')];
  else titulo='¿Escólex? Elegí la especie';
 }
 return {opciones,titulo};
}
const neutros={
 'triquina-ciclo':'Trichinella · Recorrido','giardia-formas':'Giardia · Morfología','vhc-evidencia':'VHC · Evidencia de infección',
 'sarcoptes-surco':'Escabiosis · En la piel','cmp-hepatitis-ac':'Virus hepatotropos · Genoma y familia',
 'ascaris-migracion':'Ascaris · Recorrido por órganos','aedes-estadios':'Aedes aegypti · Desarrollo',
 'strongyloides-autoinfeccion':'Strongyloides · Recorrido y persistencia',
 'vih1-entrada':'VIH-1 · Primeros pasos en la célula',
 'vih1-salida':'VIH-1 · Producción de partículas',
 'vih2-comparacion':'Retrovirus · Comparación',
 'resp-rino-resfrio':'Rinovirus · Clínica y estructura','pediculus-ciclo':'Pediculus · Desarrollo',
 'pulex-metamorfosis':'Pulex · Desarrollo','cmp-toxo-serologia':'Toxoplasmosis · Interpretá la evidencia',
 'cmp-influenza':'Gripe · Informe comparado','vhb-ventana':'VHB · Evolución de los marcadores',
 'resp-b-linajes':'Influenza B · Circulación y cambios','resp-hmpv-rasgos':'Metapneumovirus · Comparación'
};
export const tituloReto=l=>l.tituloReto||neutros[l.id]||l.titulo;
