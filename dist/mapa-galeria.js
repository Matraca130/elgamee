import {personajes,progreso} from './mapa-estudio.js';
import {rootOf} from './mapa-modelo.js';
import {icon} from './mapa-icones.js';

export const normalizar=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f.-]/g,'');
const escapar=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const portada={
 intestinales:[1,0,5],tisulares:[1,2,0],zoonoticos:[1,0,2],ectoparasitos:[1,0,3],
 respiratorios:[4,0,7],hepatitis:[0,1,2],vih:[0,1],herpesvirus:[2,0,6],arbovirus:[1,0,4]
};

export function galeriaTemas(bloques,simular=false){
 const areas=new Map();
 for(const {id,area,titulo,clases} of bloques){
  const cantidad=clases.length,saben=clases.filter(x=>x.sabe).length;
  const retratos=portada[id].map(i=>clases[i]).filter(Boolean);
  const arte=(retratos.length>=2?retratos:clases.slice(0,3)).map(x=>
   '<img alt="" draggable="false" src="./'+personajes.get(x.ficha).imagen+'" width="106" height="106">').join('');
  if(!areas.has(area))areas.set(area,[]);
  areas.get(area).push(`<button type="button" class="ce-tema" data-bloque="${id}">
   <span class="ce-arte">${arte}</span>
   <strong>${titulo}</strong>
   <span class="ce-avance">${simular?cantidad+' temas · '+cantidad*9+' casos':(saben===cantidad?icon('check'):'')+saben+' de '+cantidad+' aprendidos'}</span>
  </button>`);
 }
 return [...areas].map(([area,tarjetas],i)=>`<section class="ce-area">
  <div class="ce-cabecera"><h3>${area}</h3>${i===0?'<button type="button" data-bloque="todas">Ver '+(simular?'todos los simuladores':'todas las fichas')+'</button>':''}</div>
  <div class="ce-temas">${tarjetas.join('')}</div>
 </section>`).join('');
}

// Cada tarjeta abre la página encontrada por su ID, incluso si el alumno
// cambió el título o si la coincidencia pertenece a otra versión.
export function buscarMapas(abas,query){
 const palabras=normalizar(query).trim().split(/\s+/);
 const resultados=[];
 for(const {p,versoes} of abas){
  const f=personajes.get(p.personaje);
  const coincide=q=>{
   const n=rootOf(q),texto=normalizar([n.title,n.note,f?.busqueda,f?.nombre,f?.forma].join(' '));
   return palabras.every(t=>texto.includes(t));
  };
  const elegida=coincide(p)?p:versoes.find(coincide);
  if(elegida)resultados.push({p:elegida,cantidad:versoes.length});
 }
 return resultados;
}

export function tarjetaMapa({p,cantidad},actual,retrato,numero){
 const {hechos,total,estado}=progreso(p);
 const ficha=personajes.has(p.personaje),abierto=p.id===actual;
 const detalle=ficha?hechos+' de '+total+' temas':(p.nodes.length-1)+(p.nodes.length===2?' tópico':' tópicos');
 const libre=p.libre?'Mapa libre'+(numero?' '+numero:'')+' · ':'';
 const completa=ficha&&estado==='completo';
 return `<button type="button" class="ce-ficha ce-mapa${completa?' completo':''}" data-mapa="${escapar(p.id)}" ${abierto?'aria-current="page"':''}>
  ${retrato(p)}<strong>${escapar(rootOf(p).title)}</strong>
  <span>${libre}${detalle}${cantidad>1?' · '+cantidad+' versiones':''}</span>
  <small>${completa?icon('check'):''}${abierto?'Abierto':completa?'Completado':'Abrir mapa'}</small>
 </button>`;
}
