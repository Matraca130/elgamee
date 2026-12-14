// Sólo texto de estudio. Leer la jerarquía antes de quitar los saltos de
// línea para que dos apartados con la misma palabra no se mezclen.
// Una devolución del docente puede preceder a varios párrafos de estudio.
// Se conserva íntegra en el chat. Sólo se aparta para proponer títulos.
const devolucion=/^(?:¡?\s*(?:(?:sí|sim|claro|perfecto|exacto|correct[oa]|muy bien|bien|excelente|genial|buena pregunta|buen trabajo|buen intento)(?=[.,:;!—-]|\s*$)|(?:est[aá]s?|est[aá]n|vas|ven[ií]s|voc[eê] est[aá]) (?:muy |muito )?(?:bien |bem )?(?:encaminad[oa]s?|orientad[oa]s?|(?:en|por) (?:el )?(?:buen camino|camino correcto)|no caminho certo)|vas (?:muy )?bien|tu (?:razonamiento|respuesta|planteo) (?:es (?:correct[oa]|acertad[oa])|est[aá] (?:muy )?bien(?: encaminad[oa])?)|lo (?:entendiste|explicaste) (?:muy )?bien|te armo el mapa|ac[aá] (?:ten[eé]s|va) (?:el mapa|la estructura)))(?=[\s.,:;!¡—-]|$)/iu;
const presentacion=/^(?:(?:ahora |entonces )?(?:vamos a |voy a |podemos |te (?:voy a |puedo ))(?:desarrollar|organizar|armar|completar|ordenar|estructurar)|(?:desarrollemos|organicemos|armemos|ordenemos|estructuremos|completemos)|(?:as[ií] )?(?:el |tu )?(?:mapa(?: mental)?|esquema|estructura) (?:quedar[ií]a|queda|organizad[oa]|complet[oa]|de lo que hablamos)|(?:ac[aá]|aqu[ií]) (?:ten[eé]s|est[aá]|va)|(?:te propongo|te dejo) (?:esta|el|una|la)|(?:las |los )?(?:ramas|temas|puntos|ideas) (?:que |de )?(?:hablamos|vimos|tratamos|conversamos|la conversaci[oó]n))\b/iu;
export function esDevolucion(texto){
 if(typeof texto!=='string')return false;
 const s=texto.trim().replace(/^(\*\*|__|#+\s+)|(\*\*|__)$/gu,'');
 return devolucion.test(s)||presentacion.test(s);
}
export function contenidoEstudio(texto){
 let s=typeof texto==='string'?texto.trim():'';
 while(s){
  const antes=s;
  s=s.replace(/^\*\*([^*\n]+)\*\*(?=[.!:,\s]|$)/u,'$1');
  if(!esDevolucion(s))return antes;
  if(presentacion.test(s)){
   s=s.replace(/^[^.!:\n]*(?:[.!:\n]\s*|$)/u,'');
   continue;
  }
  s=s.replace(devolucion,'').replace(/^[ .!¡,:;—]+/u,'').trimStart();
  // Evitar conservar el resto de una frase de ánimo como encabezado.
  if(/^(?:con |en (?:tu|el|la|lo) |a trav[eé]s de |para (?:armar|desarrollar|organizar) |pero |aunque |solo te falta |segu[ií] as[ií]|vamos a )/iu.test(s))
   s=s.replace(/^[^.!:\n]*(?:[.!:\n]\s*|$)/u,'');
  if(antes===s)break;
 }
 return s;
}
const marca=/^(?:[-*•–]|\d{1,3}[.)])\s+/u;
const limpiar=s=>s.trim().replace(/\*\*|__|\x60/gu,'').replace(/\s+/gu,' ').replace(/[.!]+$/u,'').trim();
const aviso=/^(?:fuentes?|referencias?|citas?|pdf|apuntes?|p[aá]g(?:ina)?\.?|respuesta$|resposta$|resumen|ejemplo$|explicaci[oó]n|pista|clave|nota|importante|record[aá]|truco|nodos|repaso|evaluaci[oó]n|resposta da ia|respuesta de la ia|por organizar|no (?:tengo|s[eé]|puedo|encontr[eé]|hay|recuerdo)|falta (?:el|la)|(?:borr|elimin|cre|agreg|mov|ignor)[aáée]\b)(?:\s|[.:=]|$)/iu;
const titulo=s=>!esDevolucion(s)&&s.length<=80&&/[\p{L}\d]/u.test(s)&&!/[{}<>¿?[\]\p{C}]|^[$#]\d/u.test(s)&&!aviso.test(s);
const separador=/\s*›\s*|\s+>\s+/u;
export function apartadosRespuesta(texto,marcas){
 if(typeof texto!=='string'||texto.length>(marcas?160000:16000)||!texto.trim())return [];
 const lineas=texto.split(/\r?\n/u).filter(s=>s.trim());
 const entradas=[],pila=[],secciones=[];
 let encabezado=[],paso;
 function incluir(partes,nota=''){
  if(partes.length>6||!partes.every(titulo)||new Set(partes.map(s=>s.toLowerCase())).size!==partes.length)return;
  if(/[<>{}\p{C}]/u.test(nota))return;
  const ruta=partes.join(' › ');
  if(ruta.length<=260){
   entradas.push({titulo:ruta,nota});
   if(paso)paso.ruta=paso.ruta===undefined?ruta:null;
  }
 }
 for(const [i,raw] of lineas.entries()){
  paso=marcas?.get(i);
  const sangria=raw.search(/\S/u),item=marca.test(raw.trim()),linea=limpiar(raw.trim().replace(marca,''));
  const otra=lineas[i+1],sigue=otra&&marca.test(otra.trim());
  if(!item){
   pila.length=0;
   const nivel=linea.match(/^(#{1,6})\s+/u)?.[1].length;
   const rotulo=linea.replace(/^#{1,6}\s+/u,'').replace(/:$/u,'').trim();
   if(nivel){
    while(secciones.length&&secciones.at(-1).nivel>=nivel)secciones.pop();
    if(titulo(rotulo))secciones.push({nivel,rotulo});
    encabezado=secciones.map(s=>s.rotulo);
    continue;
   }
   encabezado=secciones.map(s=>s.rotulo);
   if(sigue&&(/:$/.test(linea)||/^\*\*/u.test(raw.trim()))){
    if(titulo(rotulo))encabezado.push(rotulo);
    continue;
   }
   if(!separador.test(linea)&&!(lineas.length>1&&/^[^:]{1,55}:\s+./u.test(linea)))continue;
  }
  while(pila.length&&pila.at(-1).sangria>=sangria)pila.pop();
  const [nombre,...info]=linea.split(/\s+—\s+/u);
  const partes=nombre.replace(/:$/u,'').split(separador).map(limpiar);
  const principal=[...encabezado,...pila.flatMap(p=>p.partes)];
  if(item&&sigue&&otra.search(/\S/u)>sangria){
   if(paso)incluir([...principal,...partes],info.join(' — '));
   pila.push({sangria,partes});
   continue;
  }
  if(partes.length===1&&!info.length){
   const par=nombre.match(/^([^:]{1,55}):\s+(.+)$/u);
   if(par){
    const grupo=limpiar(par[1]),valor=limpiar(par[2]);
    if(!titulo(grupo))continue;
    const grupos=gruposRespuesta(nombre);
    if(grupos.length>1){
     for(const e of grupos)incluir([...principal,...e.titulo.split(' › ')],e.nota);
    }else if(valor.length>70||valor.split(' ').length>8)incluir([...principal,grupo],valor);
    else incluir([...principal,grupo,valor]);
    continue;
   }
  }
  incluir([...principal,...partes],info.join(' — '));
 }
 return entradas;
}

// Sin metadatos, separar únicamente afirmaciones con un sujeto inequívoco.
// No partir condiciones, negaciones, rangos ni cifras con coma decimal.
export function gruposRespuesta(texto,reconocido=()=>false){
 const filas=texto.split(/(?:[.;!]\s+|\s+·\s+)/u).map(limpiar).filter(Boolean);
 const entradas=[];
 for(const fila of filas){
  const par=fila.match(/^([^:;]{1,60}?)\s*(?::| (?:incluyen?|contienen?|se dividen? en|inclui|contém|se divide em) )\s*(.+)$/iu);
  const sujeto=!par&&filas.length>1&&fila.match(/^(?:(?:el|la|los|las|o|a) )?(.{1,54}?) (?:tienen?|presentan?|poseen?|son|es|tem|possui|apresenta|é) (.+)$/iu);
  if(!par&&(!sujeto||!reconocido(sujeto[1])))return [];
  const [,grupo,contenido]=par||sujeto;
  if(!titulo(grupo)||/\b(?:pero|porque|aunque|sin embargo|no|excepto|ni|nao|não|salvo|cuando|entre|hasta|desde)\b/iu.test(contenido))return [];
  const partes=contenido.split(/,\s+(?!\d)|\s+(?:y|e)\s+/iu);
  if(partes.some(t=>!titulo(t)||t.split(' ').length>7))return [];
  for(const nombre of partes)entradas.push({titulo:grupo+' › '+nombre,nota:fila});
 }
 return entradas;
}
