import {validar,rotulo,buscar} from './mapa-laminas-datos.js';

// Estado de la sesión. Un cambio de modalidad no consume el intento de la otra.
export const claveIntento=(n,l)=>JSON.stringify([n,l.id,l.validarSignos?'construir':'interpretar']);
export const nuevaPractica=l=>({hecho:l.partes.map(()=>false),zona:l.inicial?-1:0,inicio:!l.inicial,
 escritos:{},ronda:0,primeras:0,intentos:{},ayudas:{},reveladas:{}});
// El orden es el de la lámina, aunque se hayan respondido zonas a voluntad.
// La clave de una segunda vuelta es propia, aun si repite la misma zona.
export function repasarDificiles(l,estadoCompletado){
 const claves=[...(l.inicial?['-1']:[]),...l.partes.map((_,i)=>String(i)),
  ...(l.extra||[]).map((_,i)=>'extra'+i)];
 const seleccion=claves.filter(k=>estadoCompletado.intentos[k]>1||estadoCompletado.ayudas[k]);
 if(!seleccion.length)return null;
 const e={...nuevaPractica(l),seleccion,paso:0};
 e.hecho=l.partes.map((_,i)=>!seleccion.includes(String(i)));
 situarRepaso(l,e);
 return e;
}

function situarRepaso(l,e){
 const k=e.seleccion[e.paso];
 e.inicio=k!=='-1';
 if(k===undefined){
  e.ronda=l.extra?.length||0;
  e.zona=-1;
 }else if(k.startsWith('extra')){
  e.ronda=Number(k.slice(5));
  e.zona=l.extra[e.ronda].zona;
 }else e.zona=Number(k);
}
export const segunda=(l,e)=>e.inicio&&e.hecho.every(Boolean)?l.extra?.[e.ronda]:undefined;
// Las zonas fuera del repaso cuentan para avanzar, pero no son aciertos.
// Dejar sus rótulos en blanco mantiene visibles los datos de la consigna.
export function trazosPractica(l,e){
 if(!e.seleccion||e.paso>=e.seleccion.length||segunda(l,e))return e.hecho;
 return e.hecho.map((ok,j)=>ok&&e.seleccion.includes(String(j)));
}
export const clavePregunta=(l,e)=>segunda(l,e)?'extra'+e.ronda:String(e.zona);
export function consigna(l,e){
 const extra=segunda(l,e);
 if(extra)return [extra.respuesta,'',extra.pregunta,'',extra.pista];
 if(!e.inicio)return [l.inicial[0],'',l.inicial[1],'',l.inicial[2]];
 return l.partes[e.zona];
}
export function pistaUsada(l,e,revelar=false){
 const k=clavePregunta(l,e);
 e.ayudas[k]=true;
 if(revelar){
  e.reveladas[k]=true;
  delete e.escritos[k];
 }
}
export function corregir(l,e,nombre,rasgo=''){
 const p=consigna(l,e),extra=segunda(l,e),k=clavePregunta(l,e);
 if(!p||e.reveladas[k])return {correcto:false};
 e.escritos[k]=[nombre,rasgo];
 const a=extra?.validar?extra.validar(nombre):l.validarSignos&&!extra?l.validarSignos(nombre,e.zona):validar(nombre,p[0]);
 const b=!p[1]||validar(rasgo,p[1]);
 e.intentos[k]=(e.intentos[k]||0)+1;
 if(!a||!b)return {correcto:false,nombre:a,rasgo:b,otraZona:!a&&!extra&&e.inicio&&!l.validarSignos&&l.partes.some(q=>q!==p&&validar(nombre,q[0]))};
 if(!e.ayudas[k]&&e.intentos[k]===1)e.primeras++;
 delete e.escritos[k];
 const zona=e.zona;
 if(extra)e.ronda++;
 else if(!e.inicio)e.inicio=true;
 else e.hecho[zona]=true;
 if(e.seleccion){e.paso++;situarRepaso(l,e)}
 else e.zona=segunda(l,e)?.zona??e.hecho.indexOf(false);
 return {correcto:true,fin:e.zona===-1,zona,extra:!!extra};
}
export function descripcion(p){
 return rotulo(p[0])+' · '+(p[6]||rotulo(p[1]));
}
// Una única edición es una propuesta, nunca suma puntos. Sin abreviaturas,
// cifras, polaridad, negación o palabras que identifiquen otra zona.
export function errata(l,valor,variantes){
 const a=buscar(valor);
 if(!/^[a-z]{6,}$/.test(a)||l.partes.some(p=>p.slice(0,2).some(x=>validar(valor,x))))return;
 for(const nombre of variantes.split('|')){
  const b=buscar(nombre);
  if(!/^[a-z]{6,}$/.test(b)||Math.abs(a.length-b.length)>1||a===b)continue;
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.slice(i+1)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||a.slice(i)===b.slice(i+1)||
   (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)))return nombre;
 }
}
