// Índice de lectura del catálogo. No recibe nodos, historial ni intentos.
// Las equivalencias y la tolerancia ortográfica sólo sirven en el buscador.
const indices=new WeakMap();
const equivalencias=new Map(Object.entries({
 hiv:'vih',hbv:'vhb',hcv:'vhc',hav:'vha',ebv:'veb',hsv:'vhs',hhv:'vhh',vzv:'vvz',
 aids:'sida',hepatite:'hepatitis',hepatites:'hepatitis',scolex:'escolex',escolices:'escolex',
 escolics:'escolex',escolix:'escolex',tenia:'taenia',cisto:'quiste',cistos:'quistes',
 hidatico:'hidatidico',hidatica:'hidatidica',oocisto:'ooquiste',oocistos:'ooquistes',
 estrobilo:'estrobila',proglote:'proglotide',proglotes:'proglotides',
 vetor:'vector',vetores:'vectores',ectoparasitas:'ectoparasitos',parasitas:'parasitos',
 viriao:'virion',anticorpos:'anticuerpos',anticorpo:'anticuerpo',
 sorologia:'serologia',imunidade:'inmunidad',imunizacao:'inmunizacion',vacina:'vacuna',
 infeccao:'infeccion',replicacao:'replicacion',transmissao:'transmision',estrutura:'estructura',
 diagnosticos:'diagnostico',idade:'edad',estagios:'estadios',febre:'fiebre',amarela:'amarilla',
 gestacao:'embarazo',crianca:'nino',tratamento:'tratamiento',
 agrupamentos:'agrupaciones',prova:'parcial',intestinais:'intestinales',teciduais:'tisulares'
}));
const comunes=new Set('de del da das do la el los las y en por para com con un una'.split(' '));
const siglas=/^(?:vih|vhb|vhc|vha|vhs|vhh|veb|gp|cd|ig[agm]|arn|adn|hb[sec](?:ag|ac)?|anti(?:hbs|hbc|hbe|vca|ebna)|pol|env|gag|[a-z]*\d[a-z0-9]*)$/;
function palabras(texto){
 return String(texto??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  .replace(/[^a-z0-9]+/g,' ').trim()
  .replace(/\b(mis colics|es colex)\b/g,'escolex')
  .replace(/\big ([agm])\b/g,'ig$1').replace(/\banti (hbs|hbc|vca|ebna)\b/g,'anti$1')
  .replace(/\b(gp|p|cd|ns|vhh|hhv|hiv|vih|hsv|vhs) ?(\d+[a-z]?)\b/g,(_,sig,n)=>(equivalencias.get(sig)||sig)+n)
  .split(' ').filter(k=>k&&!comunes.has(k)).map(k=>equivalencias.get(k)||k);
}

function indice(l){
 if(indices.has(l))return indices.get(l);
 const tokens=new Map(),frases=new Map();
 const poner=(k,n)=>tokens.set(k,Math.max(n,tokens.get(k)||0));
 function sumar(texto,peso){
  const lista=palabras(texto);
  if(!lista.length)return;
  const frase=lista.join(' ');
  if(peso>=5)frases.set(frase,Math.max(peso,frases.get(frase)||0));
  if(peso===8)frases.set(lista[0],Math.max(5,frases.get(lista[0])||0));
  for(const k of lista){
   poner(k,peso);
   if(/^vih[12]$/.test(k))poner('vih',peso);
   if(/^anti(hbs|hbc|vca|ebna)$/.test(k))poner(k.slice(4),peso);
  }
 }
 sumar(l.titulo,8);sumar(l.nombre,9);sumar(l.id,3);
 if(l.nombre?.startsWith('Hepatitis '))sumar('vh'+l.nombre.at(-1),8);
 sumar(l.tema==='grupos'?'Agrupaciones del parcial':l.area,4);
 for(const k of l.aliases||l.claves||[])sumar(k,6);
 for(const p of l.partes||[])for(const nombre of p[0].split('|'))sumar(nombre,5);
 const entrada={tokens,frases};
 indices.set(l,entrada);
 return entrada;
}

// Una sola sustitución, inserción, omisión o inversión de letras contiguas.
function cercana(a,b){
 if(a.length<6||b.length<6||Math.abs(a.length-b.length)>1||siglas.test(a)||siglas.test(b))return false;
 let i=0;
 while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++;
 return a.slice(i+1)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||a.slice(i)===b.slice(i+1)||
  (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
function puntos(tokens,k,aproximar){
 if(tokens.has(k))return 100+tokens.get(k);
 if(siglas.test(k)||k.length<3)return 0;
 let mejor=0;
 for(const [t,peso] of tokens){
  if(siglas.test(t))continue;
  if(k===t+'s'||k===t+'es'||t===k+'s'||t===k+'es')mejor=Math.max(mejor,85+peso);
  else if(t.startsWith(k))mejor=Math.max(mejor,50+peso);
  else if(aproximar&&cercana(k,t))mejor=Math.max(mejor,20+peso);
 }
 return mejor;
}
export function buscarLaminas(texto,catalogo){
 if(!String(texto??'').trim())return catalogo.slice();
 const lista=palabras(texto);
 if(!lista.length)return [];
 const claves=[...new Set(lista)],consulta=lista.join(' ');
 for(const aproximar of [false,true]){
  const resultados=[];
  for(const l of catalogo){
   const {tokens,frases}=indice(l);
   let puntaje=(frases.get(consulta)||0)*2;
   for(const k of claves){
    const pts=puntos(tokens,k,aproximar);
    if(!pts){puntaje=0;break}
    puntaje+=pts;
   }
   if(puntaje)resultados.push({l,puntaje});
  }
  if(resultados.length)return resultados.sort((a,b)=>b.puntaje-a.puntaje).map(r=>r.l);
 }
 return [];
}
