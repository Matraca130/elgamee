import {contenidoEstudio} from './mapa-respuesta-esquema.js?v=orbita-1';
import {familiaMapa,esCabeceraFamilia,ramasMencionadas} from './mapa-familias.js?v=orden-4';
import {ambitoDeRuta,completarLibre,esCharla,planFamilia,rutaAprendida} from './mapa-estructura-adaptativa.js?v=orden-4';
import {find,makeNode,rootOf} from './mapa-modelo.js?v=lienzo-1';
import {categoriaConcepto,categoriaTitulo,etiquetaCategoria,perfilTema} from './mapa-estructura-temas.js';
import {eje,indiceRamas} from './mapa-estructura-destino.js';
import {relacionesDeProceso,aplicarRelaciones} from './mapa-procesos.js?v=lienzo-1';
import {planCiclo,aplicarCiclo} from './mapa-estructura-ciclo.js?v=lienzo-1';

const clave=s=>s.trim().replace(/\s+/gu,' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u0302\u0308]/gu,'').normalize('NFC');
const iconos={morfologia:'scope',patogenia:'tree',ciclo:'cycle',diagnostico:'book',hospedadores:'host',transmision:'flow',prevencion:'spark'};
export {eje};
const una=(lista,titulo)=>{
 if(lista.length>1)throw Error('Hay varios destinos para «'+titulo+'». Elegí una rama del mapa para continuar.');
 return lista[0];
};
const limpiar=t=>t.trim().replace(/^\*\*(.+?)\*\*$/,'$1').trim();
const camino=t=>t.split(/\s+>\s+/u).map(limpiar);


// La respuesta entera se conserva en la nota. El título sólo identifica
// el concepto, sin copiar una pregunta, una orden ni una frase truncada.
const marcasVCA=s=>[...new Set(Array.from(String(s||'').matchAll(/\b(?:EBNA(?:-?\d)?|VCA(?:[ -]Ig[GM])?)\b/giu),m=>
 m[0].toUpperCase().replace(/[ -]IG/,' Ig')))];
export function tituloDeRespuesta(texto,pregunta='',padre=''){
 const nota=contenidoEstudio(texto).replace(/\*\*|__|\x60/g,'');
 const linea=nota.split(/\r?\n/u).find(s=>s.trim()&&!/[¿?]/u.test(s))?.trim()
  .replace(/^(?:[-•*#]+|\d+[.)])\s*/u,'').replace(/^(?:correcto|exacto|muy bien|respuesta|resposta|sí)[.,:!]\s*/iu,'')||'';
 if(!linea||esCharla(linea)||/^(?:no puedo|no pude|no encontre|no tengo|no hay datos|sin respaldo|falta (?:el|la) (?:pdf|fuente))\b/.test(clave(linea)))return '';
 const nombre=s=>{
  const t=(s||'').replace(/^[\s«“"]+|[\s»”.!"]+$/gu,'').replace(/\s+/gu,' ');
  if(!t||t.length>60||t.split(' ').length>8||!/[\p{L}\d]/u.test(t)||/[¿?<>›{}\p{C}]/u.test(t)||
   clave(t)===clave(padre)||categoriaTitulo(t)||esCharla(t)||
   /^(?:respuesta de la ia|resposta da ia|mas informacion|por organizar|a organizar|clave de repaso|segu[nm] (?:el |o )?pdf|no puedo|no hay|no tengo|no encontre|no pude|que |como |cual |quien |donde |explica|decime|dime |agreg|crea|borra|elimina)/.test(clave(t)))return '';
  return t.charAt(0).toUpperCase()+t.slice(1);
 };
 const marcas=marcasVCA(nota);
 const ambas=/\bigm\b/iu.test(nota)&&/\bigg\b/iu.test(nota);
 if(marcas.length){
  const pedidas=marcasVCA(pregunta);
  if(pedidas.length===1&&marcas.includes(pedidas[0])&&nombre(pedidas[0]))return pedidas[0];
  if(marcas.length>1||ambas)
   return nombre('Serología')||nombre(marcas.join(' y '));
  if(nombre(marcas[0]))return marcas[0];
 }
 if(ambas)return nombre('Serología')||nombre('IgM e IgG');
 const frase=linea.split(/[.!;](?=\s|$)/u)[0];
 const orden=frase.match(/^(?:borr[aá]|elimin[aá]|quit[aá]|apag[aá]) (?:la rama |el nodo )?(.+)$/iu);
 if(orden)return nombre('Apunte sobre '+orden[1]);
 const via=frase.match(/\b(?:se transmite por|se transmite via|se diagnostica (?:por|con|mediante)|se identifica (?:por|con|mediante)|se localiza en) (.+)$/iu)?.[1];
 const encabezado=frase.split(/\s*[:—·]\s*|\s+>\s+/u);
 const sujeto=frase.match(/^(?:(?:el|la|los|las|o|a|os|as) )?(.{2,60}?) (?:no |não )?(?:es|son|se|tienen?|presentan?|indican?|permiten?|producen?|aparecen?|incluyen?|são|é|tem|possui|apresenta|contém)\s/iu)?.[1];
 const foco=String(pregunta).trim().match(/^¿?(?:qu[eé] (?:es|son|indica|significa)|cu[aá]l es|o que [eé]|quais s[aã]o|defin[ií]|explic[aá](?:me)?|describ[ií]|detall[aá])\s+(?:(?:el|la|los|las|o|a|os|as|un|una|um|uma) )?([^?]+)\??$/iu)?.[1];
 const corto=frase.replace(/^(?:es|son|é|são)\s+(?:(?:el|la|un|una|um|uma) )?/iu,'');
 const sigla=frase.match(/\b[A-Z]{2,8}(?:-\d+)?\b/gu)?.find(s=>!/^(?:IA|PDF|CITA|NODOS)$/.test(s));
 return nombre(encabezado.length>1?encabezado[0]:'')||nombre(via)||nombre(sujeto)||nombre(foco)||nombre(corto)||nombre(sigla);
}

// Los encabezados guardados en el libro son la plantilla. Sólo se heredan
// categorías y su orden. No se copian títulos libres, identificadores ni notas.
export function estructuraGuardada(p,paginas=[]){
 const perfil=perfilTema(p);
 const {grupo,tema,base}=perfil;
 let modelo=[],prioridad=0;
 // La plantilla de una ficha no es la de un conjunto, ni a la inversa.
 if(grupo&&!familiaMapa(p))for(const otra of paginas){
  if(otra.id===p.id||familiaMapa(otra))continue;
  const origen=perfilTema(otra);
  if(origen.grupo!==grupo)continue;
  const categorias=[...new Set(otra.nodes.filter(n=>n.parent===rootOf(otra).id).map(eje).filter(Boolean))];
  if(categorias.filter(c=>base.includes(c)).length<2)continue;
  const puntos=(origen.tema===tema?100:0)+categorias.length;
  if(puntos>prioridad){prioridad=puntos;modelo=categorias}
 }
 return {...perfil,base:[...new Set([...modelo,...base])]};
}

export function pideEstructura(texto){
 if(/^(?:(?:la|a) )?estru[c]?tura[.!]?$/u.test(clave(texto)))return false;
 return /^(?:(?:crea|cree|crear|cria|crie|criar|completa|complete|completar|arma|monta|monte|organiza|organize) )?(?:(?:la|una|a|uma) )?(?:estructura|estrutura)(?: (?:base|basica|inicial|principal|fundamental))?(?: (?:del|do) mapa)?[.!]?$/u.test(clave(texto));
}

// Proyectar primero, sin crear IDs reales ni cambiar la selección. Cada alta
// referencia a un nodo existente o a una alta anterior de la misma propuesta.
export function planEstructura(p,seleccion,entradas,opciones={}){
 try{return proyectar(p,seleccion,entradas,opciones)}
 catch(e){return {error:e.message}}
}

function proyectar(p,seleccion,entradas,{paginas=[],idioma='es',pregunta='',base=false,ciclo,destino='',desde,lista=false,nota='',literal=false,tutor=false,auto=false,contexto={},rutasTutor=false,individual=false,herramientas=[]}){
 const raiz=rootOf(p),actual=seleccion==null?raiz:find(p,seleccion);
 if(!actual)return {error:'El tema seleccionado ya no existe. Elegí otro.'};
 const centro=actual===raiz;
 if(!centro&&!ciclo&&!base&&!lista&&!tutor&&!nota)return null;
 const {grupo}=perfilTema(p);
 const etiqueta=c=>c==='ciclo'&&p.libre&&!grupo&&(ciclo||herramientas.some(r=>r.nombre))?'Ciclo':etiquetaCategoria(c,idioma,grupo);
 const nodos=new Map(),hijos=new Map(),niveles=new Map(),categorias=new Map();
 const altas=[],items=[];
 let omitidas=0,elegida,recorrido;
 function indexar(n){
  nodos.set(n.id,n);
  if(!hijos.has(n.parent))hijos.set(n.parent,[]);
  hijos.get(n.parent).push(n);
  niveles.set(n.id,n.parent?niveles.get(n.parent)+1:0);
  if(!n.parent)return;
  const c=n.categoria||eje(n)||(n.parent===raiz.id&&n.ciclo?'ciclo':'');
  if(!c)return;
  if(!categorias.has(c))categorias.set(c,[]);
  categorias.get(c).push(n);
 }
 for(const n of p.nodes)indexar(n);
 const hijosDe=n=>hijos.get(n.id)||[];
 function ruta(n){
  const partes=[];
  for(;n.parent;n=nodos.get(n.parent))partes.unshift(n.title);
  return partes.join(' › ')||raiz.title;
 }
 function agregar(padre,title,note='',categoria=''){
  if(!title||title.length>120||note.length>16000)throw Error('Cada rama admite hasta 120 caracteres y su nota hasta 16.000.');
  if(niveles.get(padre.id)>=150)throw Error('Elegí un tema menos profundo del mapa.');
  const n=Object.freeze({id:'#'+altas.length,parent:padre.id,title,note,categoria});
  altas.push(n);indexar(n);
  items.push('Crear «'+ruta(n)+'»'+(note&&!nota?' — '+note:''));
  return n;
 }
 function cabecera(c,titulo='',note=''){
  const opciones=categorias.get(c)||[];
  const directas=opciones.filter(n=>n.parent===raiz.id);
  const candidatas=directas.length?directas:opciones;
  const nombre=titulo||etiqueta(c);
  const encontrada=una(candidatas,nombre);
  if(encontrada)return encontrada;
  return agregar(raiz,nombre,note,c);
 }
 function hijo(padre,titulo){
  return una(hijosDe(padre).filter(h=>clave(h.title)===clave(titulo)),titulo);
 }
 function existeDebajo(padre,titulo){
  const pendientes=[padre];
  while(pendientes.length){
   for(const h of hijosDe(pendientes.pop())){
    if(clave(h.title)===clave(titulo))return true;
    pendientes.push(h);
   }
  }
  return false;
 }
 const conjunto=familiaMapa(p);
 const familia=!individual&&(!literal||destino)&&!ciclo&&conjunto;
 const indice=(familia||entradas.length&&!destino&&(!literal||herramientas.length))?indiceRamas(p):null;
 if(familia){
  let inicio=actual;
  if(destino){
   // Si el encabezado solicitado todavía no existe, crearlo dentro
   // del integrante seleccionado o de la rama compartida.
   if(desde)inicio=indice.camino(nodos.get(desde)).slice(1).find(n=>esCabeceraFamilia(familia,n.title))||actual;
   entradas=entradas.map(e=>({...e,titulo:etiqueta(destino)+' › '+e.titulo}));
   lista=true;
  }
  if(nota){
   if(ramasMencionadas(familia,nota).length>1)
    throw Error('La respuesta menciona varios agentes. Separá los datos de cada rama antes de guardar la nota.');
   const pista=marcasVCA(nota).length||/\bse diagnostica\b/iu.test(nota)?'diagnostico':/\bse transmite\b/iu.test(nota)?'transmision':'';
   const categoria=eje(actual)||contexto.eje||pista||categoriaConcepto(pregunta)||categoriaConcepto(nota);
   contexto={...contexto,eje:categoria};
   // Un agente mencionado como sujeto no debe absorber la nota en su encabezado.
   if(esCabeceraFamilia(familia,entradas[0].titulo))
    entradas=[{titulo:etiqueta(categoria)||'Descripción general',nota}];
  }
  const resultado=planFamilia({tema:familia,p,actual:inicio,entradas,base,contexto,pregunta,idioma,etiqueta,agregar,hijosDe,indice,altas,lista,tutor});
  omitidas=resultado.omitidas;
  elegida=nodos.get(resultado.solicitados[0]);
  return concluir(resultado.solicitados);
 }
 if((tutor||nota)&&!grupo&&!rutasTutor&&entradas.length&&!destino&&!literal){
  const aprendidas=entradas.map(e=>rutaAprendida(p,actual,contexto.pregunta||pregunta,e.titulo));
  if(aprendidas.every(Boolean)){
   entradas=entradas.map((e,i)=>({...e,titulo:aprendidas[i]}));
   rutasTutor=lista=true;
  }
 }
 const temaPedido=categoriaConcepto(pregunta);
 const rutas=entradas.map(({titulo,nota=''})=>{
  const partes=rutasTutor?titulo.split('›').map(limpiar):lista?camino(titulo):[titulo];
  if(partes.length>6||partes.some(t=>!t||t.length>120))throw Error('Revisá los nombres de la ruta. Usá hasta seis niveles.');
  if(partes.length>1&&clave(partes[0])===clave(raiz.title))partes.shift();
  const cab=categoriaTitulo(partes[0]);
  const sugerida=cab||categoriaConcepto(partes[0])||temaPedido||categoriaConcepto(nota);
  const buscar=indice&&!literal&&(!rutasTutor||partes.length===1)&&(tutor||!cab&&partes.length===1);
  const ubicacion=buscar?indice.destino(actual,{titulo:partes[0],nota,
   categoria:tutor?contexto.eje||categoriaTitulo(pregunta):'',detalle:contexto.detalle,
   pregunta:contexto.pregunta||pregunta}):{};
  if(ubicacion.error)throw Error(ubicacion.error);
  return {partes,nota,cab,sugerida,ubicacion};
 });
 // Una rama elegida expresamente delimita el trabajo. Los comandos literales
 // y los mapas libres ajenos al curso conservan la edición manual habitual.
 const reconocible=grupo||categorias.size;
 const usaRama=rutas.some(r=>r.ubicacion.padre||r.ubicacion.duplicado||r.partes.length>1&&indice?.exacto(raiz,r.partes[0]));
 if(!base&&!ciclo&&!destino){
  if(!centro&&!tutor&&!rutas.some(r=>r.partes.length>1||r.ubicacion.padre&&r.ubicacion.padre!==actual||r.cab&&r.cab===eje(actual)))return null;
  if(centro&&!tutor&&!usaRama&&(!reconocible||literal||!rutas.some(r=>r.sugerida||r.partes.length>1)&&!auto))return null;
 }
 // Un turno agrega únicamente la ruta necesaria. La vista general de la
 // página ya ofrece, por separado, las secciones de la estructura completa.
 // Un destino literal o un ciclo pueden omitir planFamilia. Esa elección
 // no convierte una página colectiva en una ficha de un solo integrante.
 const preparar=!nota&&(!conjunto||individual)&&
  (base||!tutor&&centro&&p.nodes.length===1&&(auto||lista||ciclo||destino||rutas.some(r=>r.sugerida)));
 if(preparar){
  const {base:plantilla}=estructuraGuardada(p,paginas);
  if(base&&!plantilla.length)completarLibre(raiz,hijosDe,agregar,idioma);
  for(const c of plantilla){
   if(categorias.has(c))continue;
   const titulo=tutor||destino?undefined:rutas.find(r=>r.cab===c&&r.partes.length===1);
   cabecera(c,titulo?.partes[0],titulo?.nota);
  }
 }
 if(ciclo){
  // Al seleccionar una etapa, el pedido explícito crea un subciclo. Una
  // selección de otro tema nunca convierte ese tema en ciclo por accidente.
  const padre=nodos.get(actual.parent);
  const etapa=padre?.ciclo?.etapas.some(e=>e.id===actual.id);
  const ancla=ciclo.titulo&&!etapa&&clave(actual.title)!==clave(ciclo.titulo)
   ?hijo(actual,ciclo.titulo)||agregar(actual,ciclo.titulo,'','ciclo')
   :actual.ciclo||etapa||eje(actual)==='ciclo'||ciclo.titulo?actual:cabecera('ciclo');
  const plan=planCiclo(p,find(p,ancla.id),ciclo.titulos,ciclo.cerrado,ciclo.notas);
  if(plan.error)return plan;
  recorrido=Object.freeze({ancla:ancla.id,plan});
  items.push('Ciclo en «'+ruta(ancla)+'»',...plan.items);
 }
 // Una misma etiqueta puede tener valores distintos en dos columnas
 // de una comparación. Distinguir esos destinos antes de acortar rutas.
 const destinosPorHoja=new Map();
 if(rutasTutor)for(const {partes} of rutas){
  const hoja=clave(partes.at(-1));
  if(!destinosPorHoja.has(hoja))destinosPorHoja.set(hoja,new Set());
  destinosPorHoja.get(hoja).add(partes.slice(0,-1).map(clave).join(' › '));
 }
 for(const {partes,nota:detalle,cab,sugerida,ubicacion} of rutas){
  let padre=actual;
  if(herramientas.length&&partes.length===1&&
    (clave(actual.title)===clave(partes[0])||existeDebajo(actual,partes[0]))){
   omitidas++;continue;
  }
  if(ubicacion.duplicado&&!nota){
   omitidas++;continue;
  }
  if(rutasTutor&&partes.length>1){
   // Los títulos son pistas, nunca identificadores. Reutilizar también las
   // cabeceras renombradas y los grupos omitidos en una ruta abreviada.
   const rama=indice.camino(actual);
   for(const n of rama){
    if(partes.length<2)break;
    const c=categoriaTitulo(partes[0]);
    if(clave(partes[0])===clave(n.title)||c&&eje(n)===c)partes.shift();
   }
   const tema=partes[0];
   const indicado=contexto.padre&&nodos.get(contexto.padre);
   const ambito=ambitoDeRuta(indice,actual,partes,contexto.pregunta);
   const dentro=ambito||(indicado&&indice.camino(indicado).includes(actual)?indicado:null);
   const origen=ambito||actual;
   const directo=partes.length>1&&(hijo(origen,tema)||indice.exacto(origen,tema,dentro));
   const c=categoriaTitulo(tema);
   const mismo=directo||c&&indice.cabecera(origen,c,dentro);
   if(mismo?.error)throw Error(mismo.error);
   if(mismo){
    padre=mismo;partes.shift();
   }else if(partes.length>1){
    // No clonar otra sección fuera del alcance seleccionado.
    if(!centro&&rama.slice(0,-1).some(n=>hijo(n,tema)))throw Error('Elegí la rama de «'+tema+'» para continuar.');
    if(dentro)padre=dentro;
    else if(centro&&c&&grupo){padre=cabecera(c,tema);partes.shift()}
    else if(centro&&!c&&sugerida&&grupo)padre=cabecera(sugerida);
   }
   if(!partes.length){omitidas++;continue}
   // Un nivel sugerido nuevo no justifica duplicar un dato ya anotado.
   if(!herramientas.length&&destinosPorHoja.get(clave(partes.at(-1))).size===1&&!altas.includes(padre)&&existeDebajo(padre,partes.at(-1))&&
      !partes.slice(0,-1).some(t=>indice.exacto(padre,t))){omitidas++;continue}
  }else if(ubicacion.padre){
   padre=ubicacion.padre;
  }else if(centro){
   if(tutor&&!literal){
    const categoria=ubicacion.categoria||sugerida;
    if(categoria&&(grupo||categorias.has(categoria)))padre=cabecera(categoria);
    else if(grupo||p.nodes.length>1){
     const repaso=indice.buscar(raiz,n=>n.parent&&/^(?:repaso|revis[aã]o)$/.test(clave(n.title)));
     if(repaso?.error)throw Error(repaso.error);
     padre=repaso||hijo(raiz,'Repaso')||agregar(raiz,'Repaso');
    }
   }else if(destino)padre=cabecera(destino);
   else if(cab){
    padre=cabecera(cab,partes[0],partes.length===1?detalle:'');
    partes.shift();
    if(!partes.length){
     if(!altas.includes(padre))omitidas++;
     else elegida??=padre;
     continue;
    }
   }else{
    // Una ruta que parte de un nombre ya escrito conserva ese padre incluso
    // cuando el alumno lo colocó dentro de un contenedor personalizado.
    const previo=partes.length>1?una([...nodos.values()].filter(n=>clave(n.title)===clave(partes[0])),partes[0]):null;
    if(previo){padre=previo;partes.shift()}
    else if(sugerida)padre=cabecera(sugerida);
    else if(!nota&&!literal&&(lista||auto)){
     const nombre=/^pt/i.test(idioma)?'A organizar':'Por organizar';
     padre=una(hijosDe(raiz).filter(n=>/^(?:por|a) organizar$/.test(clave(n.title))),nombre)||agregar(raiz,nombre);
    }
   }
  }else if(!tutor){
   // Algunos modelos incluyen la ruta completa aun si se pidió solo el ramo.
   const ancestros=[];
   for(let n=actual;n;n=nodos.get(n.parent))ancestros.unshift(n);
   for(const n of ancestros){
    if(!partes.length)break;
    const c=categoriaTitulo(partes[0]);
    if(c&&c===eje(n)||clave(partes[0])===clave(n.title))partes.shift();
   }
   if(!partes.length){omitidas++;continue}
  }
  if(nota&&hijosDe(padre).some(h=>h.note?.trim()===nota)){
   omitidas++;continue;
  }else if((lista||tutor)&&partes.length===1&&(clave(padre.title)===clave(partes[0])||tutor&&existeDebajo(padre,partes[0]))){
   omitidas++;continue;
  }
  for(const [i,titulo] of partes.entries()){
   const final=i===partes.length-1;
   // Las rutas abreviadas pueden omitir contenedores que ya existen.
   const intermedio=lista&&!final&&!altas.includes(padre)
    ?indice?.exacto(padre,titulo):null;
   if(intermedio?.error)throw Error(intermedio.error);
   if(final&&lista&&existeDebajo(padre,titulo)){omitidas++;continue}
   const previo=intermedio||hijo(padre,titulo);
   if(previo){
    if(final)omitidas++;
    padre=previo;
   }else{
    padre=agregar(padre,titulo,final?detalle:'');
    if(final)elegida??=padre;
   }
  }
 }
 return concluir();
 function concluir(solicitados){
 const relaciones=relacionesDeProceso(p,actual,nodos,herramientas,items);
 if(!altas.length&&!recorrido&&!relaciones.length)return {repetidas:true,error:base?'La estructura ya está completa.':'Estas ramas ya están en el mapa.'};
 if(omitidas)items.push('Ya en el mapa · '+omitidas+'. Se conservan las notas originales.');
 if(p.personaje&&altas.some(n=>n.parent===raiz.id))items.push('Las ramas principales nuevas contarán como temas pendientes en la ficha.');
 const estructura=Object.freeze({altas:Object.freeze(altas),seleccion:elegida?.id,recorrido,...(relaciones.length?{relaciones}:{}),...(solicitados?{solicitados}:{})});
 const nuevos=altas.length;
 const destinoReal=elegida?nodos.get(elegida.parent):actual;
 return {type:'create',parentId:actual.id,titles:entradas.map(e=>e.titulo),ids:[],items,note:nota,
  destino:ruta(destinoReal),cabeceras:Object.freeze(altas.filter(n=>n.parent===raiz.id&&n!==elegida).map(n=>n.title)),
  notas:Object.freeze(entradas.map(e=>e.nota||'')),estructura,
  summary:relaciones.length?[
    nuevos?nuevos+(nuevos===1?' nodo nuevo':' nodos nuevos'):'',
    ...['sequencia','conectar','essencial'].map(op=>{
     const n=relaciones.filter(r=>r.op===op).length;
     return n?n+' '+({sequencia:n===1?'secuencia':'secuencias',conectar:n===1?'conexión':'conexiones',essencial:n===1?'esencial':'esenciales'})[op]:'';
    })
   ].filter(Boolean).join(' · '):recorrido?'Voy a organizar el ciclo en «'+raiz.title+'».':
   'Voy a agregar '+nuevos+(nuevos===1?' rama':' ramas')+' en «'+raiz.title+'».'};
 }
}

// Solo referencias locales. Un borrador pendiente nunca es un ID real.
export function accionesDeEstructura({altas,relaciones=[]}){
 const refs=new Map(),padres=new Set(altas.map(n=>n.parent));
 for(const r of relaciones)for(const id of r.ids)padres.add(id);
 const acciones=altas.map(({id,parent,title,note},i)=>{
  const a={op:'criar',pai:refs.get(parent)||parent,titulo:title};
  if(padres.has(id)){a.ref='$'+(i+1);refs.set(id,a.ref)}
  if(note)a.nota=note;
  return a;
 });
 for(const {op,ids,...datos} of relaciones){
  const destinos=ids.map(id=>refs.get(id)||id);
  acciones.push(op==='sequencia'?{op,ids:destinos,...datos}:op==='essencial'?{op,id:destinos[0],valor:true}:{op,de:destinos[0],para:destinos[1]});
 }
 return acciones;
}

export function aplicarEstructura(copia,{altas,seleccion,recorrido,relaciones=[]}){
 const porId=new Map(copia.nodes.map(n=>[n.id,n]));
 function mostrar(id){
  const inicio=porId.get(id);
  for(let n=inicio;n;n=porId.get(n.parent))n.collapsed=false;
  return inicio;
 }
 for(const n of altas){
  const extra={icon:iconos[n.categoria]||'note'};
  if(n.categoria)extra.ejeEstudio=n.categoria;
  const nodo=makeNode(copia,mostrar(n.parent),n.title,n.note,extra);
  porId.set(n.id,nodo);
 }
 if(recorrido)return aplicarCiclo(copia,mostrar(recorrido.ancla),recorrido.plan);
 aplicarRelaciones(copia,porId,relaciones);
 for(const r of relaciones)for(const id of r.ids)mostrar(id);
 return porId.get(seleccion||altas[0]?.id||relaciones[0].ids[0]).id;
}
