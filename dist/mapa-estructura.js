import {find,makeNode,rootOf} from './mapa-modelo.js?v=dictado-1';
import {categoriaConcepto,categoriaTitulo,etiquetaCategoria,perfilTema} from './mapa-estructura-temas.js';
import {planCiclo,aplicarCiclo} from './mapa-estructura-ciclo.js';

const clave=s=>s.trim().replace(/\s+/gu,' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u0302\u0308]/gu,'').normalize('NFC');
const iconos={morfologia:'scope',patogenia:'tree',ciclo:'cycle',diagnostico:'book',hospedadores:'host',transmision:'flow',prevencion:'spark'};
export const eje=n=>categoriaTitulo(n.title)||(etiquetaCategoria(n.ejeEstudio)?n.ejeEstudio:'');
const una=(lista,titulo)=>{
 if(lista.length>1)throw Error('Hay varios destinos para «'+titulo+'». Elegí una rama del mapa para continuar.');
 return lista[0];
};
const limpiar=t=>t.trim().replace(/^\*\*(.+?)\*\*$/,'$1').trim();
const camino=t=>t.split(/\s+>\s+/u).map(limpiar);
const generales=['morfologia','patogenia','clinica','ciclo'];

// Los encabezados guardados en el libro son la plantilla. Sólo se heredan
// categorías y su orden. No se copian títulos libres, identificadores ni notas.
export function estructuraGuardada(p,paginas=[]){
 const perfil=perfilTema(p);
 const {grupo,tema,base}=perfil;
 let modelo=[],prioridad=0;
 if(grupo)for(const otra of paginas){
  if(otra.id===p.id)continue;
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

function proyectar(p,seleccion,entradas,{paginas=[],idioma='es',pregunta='',base=false,ciclo,destino='',lista=false,nota='',literal=false,tutor=false,auto=false}){
 const raiz=rootOf(p),actual=seleccion==null?raiz:find(p,seleccion);
 if(!actual)return {error:'El tema seleccionado ya no existe. Elegí otro.'};
 const centro=actual===raiz;
 if(!centro&&!ciclo&&!base&&!lista&&!tutor)return null;
 const {grupo,base:esenciales}=perfilTema(p);
 const etiqueta=c=>etiquetaCategoria(c,idioma,grupo);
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
 const temaPedido=categoriaConcepto(pregunta);
 const hayBase=esenciales.some(c=>categorias.has(c));
 const rutas=entradas.map(({titulo,nota=''})=>{
  const partes=lista?camino(titulo):[titulo];
  if(partes.length>6||partes.some(t=>!t||t.length>120))throw Error('Revisá los nombres de la ruta. Usá hasta seis niveles.');
  if(partes.length>1&&clave(partes[0])===clave(raiz.title))partes.shift();
  const cab=categoriaTitulo(partes[0]);
  const sugerida=cab||categoriaConcepto(partes[0])||temaPedido||categoriaConcepto(nota);
  return {partes,nota,cab,sugerida};
 });
 // Una rama elegida expresamente delimita el trabajo. Los comandos literales
 // y los mapas libres ajenos al curso conservan la edición manual habitual.
 const reconocible=grupo||categorias.size;
 if(!base&&!ciclo&&!destino){
  if(!centro&&!tutor&&!rutas.some(r=>r.partes.length>1||r.cab&&r.cab===eje(actual)))return null;
  if(centro&&!tutor&&(!reconocible||literal||!rutas.some(r=>r.sugerida||r.partes.length>1)&&!auto))return null;
 }
 const preparar=base||centro&&!hayBase&&(auto||lista||ciclo||destino||tutor||rutas.some(r=>r.sugerida));
 if(preparar){
  const {base:plantilla}=estructuraGuardada(p,paginas);
  for(const c of plantilla.length?plantilla:base?generales:[]){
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
  const ancla=actual.ciclo||etapa||eje(actual)==='ciclo'?actual:cabecera('ciclo');
  const plan=planCiclo(p,find(p,ancla.id),ciclo.titulos,ciclo.cerrado,ciclo.notas);
  if(plan.error)return plan;
  recorrido=Object.freeze({ancla:ancla.id,plan});
  items.push('Ciclo en «'+ruta(ancla)+'»',...plan.items);
 }
 for(const {partes,nota:detalle,cab,sugerida} of rutas){
  let padre=actual;
  if(centro){
   if(tutor){
    const categoria=categoriaTitulo(pregunta)||sugerida;
    if(categoria)padre=cabecera(categoria);
    else if(grupo)padre=hijo(raiz,'Repaso')||hijo(raiz,'Revisão')||agregar(raiz,'Repaso');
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
    else if(lista||nota||auto){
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
  if(nota){
   const base='Respuesta de la IA';
   let nombre=base;
   for(let i=2;hijo(padre,nombre);i++)nombre=base+' '+i;
   partes[0]=nombre;
  }else if(lista&&partes.length===1&&existeDebajo(padre,partes[0])){
   omitidas++;continue;
  }
  for(const [i,titulo] of partes.entries()){
   const final=i===partes.length-1;
   const previo=hijo(padre,titulo);
   if(previo){
    if(final)omitidas++;
    padre=previo;
   }else{
    padre=agregar(padre,titulo,final?detalle:'');
    if(final)elegida??=padre;
   }
  }
 }
 if(!altas.length&&!recorrido)return {error:base?'La estructura ya está completa.':'Estas ramas ya están en el mapa.'};
 if(omitidas)items.push('Ya en el mapa · '+omitidas+'. Se conservan las notas originales.');
 if(p.personaje&&altas.some(n=>n.parent===raiz.id))items.push('Las ramas principales nuevas contarán como temas pendientes en la ficha.');
 const estructura=Object.freeze({altas:Object.freeze(altas),seleccion:elegida?.id,recorrido});
 const nuevos=altas.length;
 const destinoReal=elegida?nodos.get(elegida.parent):actual;
 return {type:'create',parentId:actual.id,titles:entradas.map(e=>e.titulo),ids:[],items,note:nota,
  destino:ruta(destinoReal),cabeceras:Object.freeze(altas.filter(n=>n.parent===raiz.id&&n!==elegida).map(n=>n.title)),
  notas:Object.freeze(entradas.map(e=>e.nota||'')),estructura,
  summary:recorrido?'Voy a organizar el ciclo en «'+raiz.title+'».':
   'Voy a agregar '+nuevos+(nuevos===1?' rama':' ramas')+' en «'+raiz.title+'».'};
}

export function aplicarEstructura(copia,{altas,seleccion,recorrido}){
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
 return porId.get(seleccion||altas[0].id).id;
}
