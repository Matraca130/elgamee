import {categoriaConcepto,categoriaTitulo} from './mapa-estructura-temas.js';
import {normalizar} from './mapa-preguntas-indice.js';

// Cada fila pide un dato diferente. El patrón reconoce lo que ya está
// escrito, sin dar por correcta la respuesta ni cambiar el mapa.
const puntos={
 morfologia:[
  ['forma',/\b(formas?|redond\w*|oval\w*|alargad\w*|esferic\w*)\b/,'¿Qué forma dibujarías para representar #?'],
  ['posición',/\b(posi\w*|anterior|posterior|lateral|central|extremo\w*|polo)\b/,'¿Cómo se distribuyen las partes en un dibujo de #?'],
  ['tamaño',/\b(tamano|tamanho|medida|micras?|micrometros?|nm|um)\b/,'¿Qué tamaño aproximado tiene #?'],
  ['estructuras',/\b(estructur\w*|estrutur\w*|partes?|componentes?|nucleo|flagelo|envoltura|capside)\b/,'¿Qué estructuras rotularías en un dibujo de #?'],
  ['diferencia',/\b(difer\w*|distin\w*|compar\w*)\b/,'¿Qué rasgo morfológico evita confundir # con una forma parecida?']
 ],
 diagnostico:[
  ['muestra',/\b(muestras?|amostras?|sangre|sangue|suero|soro|heces|fezes|orina|urina)\b/,'¿Qué muestra usarías para el diagnóstico en el caso de #?'],
  ['momento',/\b(dias?|fase|semana\w*|momento|ventana|janela|precoz|tardi\w*)\b/,'¿En qué momento tendría más valor la prueba para #?'],
  ['método',/\b(metodo\w*|pruebas?|test\w*|elisa|pcr|serologia|sorologia|microscop\w*)\b/,'¿Qué método de diagnóstico elegirías para estudiar #?'],
  ['interpretación',/\b(interpret\w*|positiv\w*|reactiv\w*|significa\w*)\b/,'¿Cómo interpretarías una prueba positiva en el caso de #?'],
  ['limitación',/\b(limit\w*|negativ\w*|fals\w*)\b/,'¿Cuándo puede ser engañosa una prueba negativa para #?']
 ],
 ciclo:[
  ['sitio',/\b(lugar|sitio|local\w*|donde|onde|intracelular|extracelular|citoplasma|nucleo)\b/,'¿En qué sitio transcurre esta etapa del ciclo de #?'],
  ['etapa anterior',/\b(antes|anterior|preced\w*|previa)\b/,'¿Qué etapa del ciclo precede a #?'],
  ['etapa siguiente',/\b(despues|depois|siguiente|seguinte|proxim\w*|transform\w*)\b/,'¿Qué etapa del ciclo sigue a #?'],
  ['cambio',/\b(cambi\w*|mudanc\w*|transform\w*|diferencia\w*)\b/,'¿Qué cambia en el paso del ciclo que marcaste como #?'],
  ['condición',/\b(requisito\w*|neces\w*|depende\w*|requiere\w*)\b/,'¿De qué depende que avance el ciclo en #?']
 ],
 patogenia:[
  ['función',/\b(func\w*|papel|rol|sirve|ayuda\w*|ajuda\w*)\b/,'¿Qué papel tiene # en la patogenia?'],
  ['sitio',/\b(sitio|local\w*|celula\w*|tejido\w*|tecido\w*|organo\w*|tropismo)\b/,'¿Qué tejido asociás con # en la patogenia?'],
  ['desencadenante',/\b(desencaden\w*|inici\w*|provoc\w*|antes|induc\w*)\b/,'¿Qué desencadena el cambio que vinculás a # en la patogenia?'],
  ['consecuencia',/\b(consecu\w*|dan[oa]|lesion\w*|lesao|resultado|provoc\w*)\b/,'¿Qué consecuencia inmediata tiene # en la patogenia?'],
  ['dependencia',/\b(sin|sem|falt\w*|depende\w*|ausencia)\b/,'¿Qué parte de la patogenia depende de #?']
 ],
 lisosomas:[
  ['función',/\b(func\w*|papel|rol|ayuda\w*|ajuda\w*)\b/,'¿Qué papel cumplen los # en este proceso?'],
  ['momento',/\b(momento|cuando|quando|durante|tiempo|tempo)\b/,'¿En qué momento intervienen los #?'],
  ['sitio',/\b(sitio|local\w*|ubic\w*|lugar|donde|onde)\b/,'¿En qué parte de la célula ubicarías a los # en este paso?'],
  ['desencadenante',/\b(desencaden\w*|provoc\w*|inici\w*|induc\w*)\b/,'¿Qué desencadena la intervención de los #?'],
  ['consecuencia',/\b(consecu\w*|efecto|resultado|depois|despues)\b/,'¿Qué ocurre justo después de que intervienen los #?']
 ],
 transmision:[
  ['fuente',/\b(fuente\w*|fontes?|reserv\w*|origen|origem)\b/,'¿Cuál es la fuente de exposición en la transmisión de #?'],
  ['vía de transmisión',/\b(vias?|oral|aerosoles|contacto|contato|vectorial|vertical)\b/,'¿Qué vía de transmisión asociás con #?'],
  ['entrada',/\b(entrada|puerta|porta|mucosa\w*|piel|pele)\b/,'¿Cuál es la vía de entrada en el caso de #?'],
  ['exposición',/\b(expos\w*|situacion|situacao|riesgo|risco)\b/,'¿Qué situación concreta favorece la transmisión vinculada con #?']
 ],
 clinica:[
  ['inicio',/\b(inici\w*|primer\w*|primeir\w*|tempran\w*|preco\w*)\b/,'¿Cómo empieza el cuadro clínico asociado con #?'],
  ['signo',/\b(signos?|sinais|sinal|hallazgo\w*)\b/,'¿Qué signo buscarías al examinar un caso de #?'],
  ['síntoma',/\b(sintomas?|dolor|dor|prurito|prurido)\b/,'¿Qué síntoma podría referir alguien con #?'],
  ['evolución',/\b(evolu\w*|curso|duracion|duracao|persist\w*)\b/,'¿Qué curso clínico asociás con #?'],
  ['complicación',/\b(complica\w*|secuel\w*|sequel\w*)\b/,'¿Qué complicación clínica considerarías al estudiar #?']
 ],
 genoma:[
  ['material genético',/\b(arn|rna|adn|dna|material genetico)\b/,'¿Qué tipo de material genético relacionás con #?'],
  ['organización',/\b(segment\w*|organiz\w*|lineal|circular|cadenas?|fitas?)\b/,'¿Cómo está organizado el genoma de #?'],
  ['productos',/\b(product\w*|produt\w*|codific\w*|proteina\w*)\b/,'¿Qué producto codifica el genoma de #?'],
  ['función',/\b(func\w*|papel|rol)\b/,'¿Qué función tiene una de las proteínas de #?']
 ],
 gen:[
  ['productos',/\b(product\w*|produt\w*|codific\w*|proteina\w*)\b/,'¿Qué producto codifica el gen #?'],
  ['función',/\b(func\w*|papel|rol)\b/,'¿Qué función tiene un producto del gen #?'],
  ['ubicación',/\b(sitio|ubic\w*|local\w*|posicion|envoltura|capside)\b/,'¿En qué parte del virus ubicarías un producto del gen #?'],
  ['contraste',/\b(difer\w*|distin\w*|compar\w*)\b/,'¿Con qué otro gen podrías confundir # por sus productos?']
 ],
 producto:[
  ['función',/\b(func\w*|papel|rol)\b/,'¿Qué función cumple la proteína #?'],
  ['ubicación',/\b(sitio|ubic\w*|local\w*|posicion|envoltura|capside)\b/,'¿En qué parte del virus se encuentra la proteína #?'],
  ['composición',/\b(estructur\w*|estrutur\w*|compos\w*|partes?)\b/,'¿Cómo describirías la composición de la proteína #?'],
  ['relación',/\b(asocia\w*|relacion\w*|interac\w*)\b/,'¿Qué distingue a # de otras proteínas del virus?']
 ],
 libre:[
  ['definición',/\b(defini\w*|significa\w*|concepto|conceito)\b/,'¿Qué significa # en tus apuntes?'],
  ['ejemplo',/\b(ejemplo\w*|exemplo\w*|casos?)\b/,'¿Qué ejemplo concreto ilustra #?'],
  ['contraste',/\b(difer\w*|distin\w*|compar\w*)\b/,'¿Con qué concepto podrías confundir #?'],
  ['aplicación',/\b(aplica\w*|uso|util\w*)\b/,'¿En qué situación aplicarías lo que escribiste sobre #?']
 ]
};
function citar(s){
 return '«'+s.replace(/[¿?\n«»]/g,' ').replace(/\s+/g,' ').trim()+'»';
}

export function alternativasTutor(p,no,t={}){
 const f=t.foco||{};
 const detalle=f.detalle||t.pedidoFoco?.detalle||'';
 const clave=normalizar(detalle||no.title);
 const eje=f.eje||t.pedidoFoco?.eje||no.ejeEstudio||categoriaTitulo(no.title)||
  (/\blisoss?om[ao]s?\b/.test(clave)?'patogenia':categoriaConcepto(detalle||no.title))||
  categoriaTitulo(t.eixo?.[0])||(/^(na|ha)$/.test(clave)?'genoma':'');
 const hijos=p.nodes.filter(n=>n.parent===no.id);
 const lineas=[no.note,t.ultimaTentativa,...hijos.flatMap(n=>[n.title,n.note])].filter(Boolean)
  .flatMap(s=>s.split(/[.!?;\n]/)).map(normalizar);
 const falta=/\b(?:me falta|falta|no recuerdo|no me acuerdo|nao lembro|no se|nao sei)\b/;
 const escrito=lineas.filter(s=>!falta.test(s)).join(' ');
 const pendiente=lineas.filter(s=>falta.test(s)).join(' ');
 const visto=new Set(t.vistos||[]);
 const ultimo=hijos.findLast(n=>!n.ejeEstudio&&!categoriaTitulo(n.title)&&n.title?.trim()&&
  (!eje||categoriaConcepto(n.title)===eje));
 const cabecera=!!(no.ejeEstudio||categoriaTitulo(no.title));
 const concepto=detalle||(!cabecera&&no.parent?no.title:ultimo?.title);
 const tema=p.nodes[0].title;
 const k=f.cambio?'el paso de '+f.cambio:citar(concepto||tema);
 const tipo=eje==='patogenia'&&/^lisosomas$/.test(clave)?'lisosomas':
  eje==='genoma'&&concepto&&/\b(?:gag|pol|env)\b/.test(normalizar(concepto))?'gen':
  eje==='genoma'&&concepto&&/\b(?:p24|gp120|gp41|na|ha|neuraminidas[ae]|hemaglutinina)\b/.test(normalizar(concepto))?'producto':eje;
 const lista=Object.hasOwn(puntos,tipo)?puntos[tipo]:puntos.libre;
 const entrada=tipo==='lisosomas'&&/\bentrada\b/.test(normalizar(p.nodes.find(n=>n.id===no.parent)?.title||''));
 return lista.map(([objetivo,re,modelo])=>{
  if(!concepto&&eje==='morfologia')modelo=({
   forma:'¿Qué forma tiene el agente de # en el dibujo de tus apuntes?',
   posición:'¿Cómo se distribuyen las estructuras en tu dibujo del agente de #?',
   tamaño:'¿Qué tamaño tiene la forma que estudiaste en #?',
   estructuras:'¿Qué estructuras del agente de # rotularías en un dibujo?',
   diferencia:'¿Qué rasgo morfológico distingue dos formas del agente de #?'
  })[objetivo];
  if(!concepto&&eje==='patogenia')modelo=({
   función:'¿Qué factor de la patogenia de # destacarías por su función?',
   sitio:'¿Qué tejido se afecta en la patogenia de #?',
   desencadenante:'¿Qué desencadena la primera lesión en #?',
   consecuencia:'¿Qué consecuencia tiene la lesión que estudiaste en #?',
   dependencia:'¿De qué depende que progrese el daño en #?'
  })[objetivo];
  if(entrada)modelo=modelo.replace('este proceso','la entrada').replace('este paso','la entrada')
   .replace('intervienen los #?', 'intervienen los # durante la entrada?');
  if(f.cambio)modelo=({
   sitio:'¿Dónde ocurre # en este ciclo?',
   'etapa anterior':'¿Qué etapa precede a la transición de '+f.cambio+'?',
   'etapa siguiente':'¿Qué etapa del ciclo sigue tras #?',
   cambio:'¿Qué rasgo cambia en #?',
   condición:'¿Qué condición del ciclo permite #?'
  })[objetivo];
  if(eje==='ciclo'&&!concepto)modelo=({
   sitio:'¿Dónde comienza el ciclo de #?',
   'etapa anterior':'¿Qué etapa del ciclo de # inicia la secuencia de tus apuntes?',
   'etapa siguiente':'¿En qué etapa termina el ciclo de # en tu esquema?',
   cambio:'¿Qué cambio separa dos etapas consecutivas del ciclo de #?',
   condición:'¿De qué depende el paso a la segunda etapa del ciclo de #?'
  })[objetivo];
  const espacio=100-modelo.length;
  const nombre=k.length<=espacio?k:k.slice(0,espacio-2).trimEnd()+'…»';
  return {objetivo,pergunta:modelo.replace('#',()=>nombre),orden:Number(visto.has(objetivo))*3+(re.test(pendiente)?-1:Number(re.test(escrito)))};
 }).sort((a,b)=>a.orden-b.orden).map(({objetivo,pergunta})=>({objetivo,pergunta}));
}
