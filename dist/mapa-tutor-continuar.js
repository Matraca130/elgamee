import {preguntaEco} from './mapa-tutor-resposta.js?v=orden-4';
import {escolherPergunta,lecturaTutor,caminhoTutor,origemTutor,temaTutor} from './mapa-tutor-estudo.js?v=parciales-2';
import {perguntaDoNo} from './mapa-tutor-nos.js?v=parciales-2';
import {practicaVacunas} from './mapa-tutor-vacunas.js?v=parciales-2';
import {preguntaPertinente} from './mapa-tutor-foco.js?v=parciales-2';
import {objetivo,repetida,siguienteTurno,variarPergunta} from './mapa-tutor-rotacao.js?v=parciales-2';
import {comparteConcepto} from './mapa-tutor-orientar.js?v=orden-4';
import {normalizar} from './mapa-preguntas-indice.js';

// La tarjeta y el turno al abrirla deben referirse al mismo inciso. No
// gastar un ID, registrar ni consultar al plan por una mera sugerencia.
export function elegirPunto(p,no,tema,vez,op,datos){
 const {banco,usadas,marca,memoria}=datos;
 const lectura=lecturaTutor(p,no,op.pedidoFoco);
 const vacunacion=tema==='vacunas';
 const vista=op.repasar?()=>false:memoria.filtro(p,no,!vacunacion&&!op.pedidoFoco);
 const historico=op.historico??(op.repasar||op.pedidoFoco||op.pedidoVacunal?[]:memoria.recentes(p,no));
 const usada=s=>vista(s)||repetida(s,historico,!vacunacion);
 if(vacunacion){
  const camino=caminhoTutor(p,no);
  if(op.pedidoVacunal)camino.push({title:op.pedidoVacunal,pedido:true});
  const probadas=new Set();
  let resultado;
  for(let paso=vez;paso<vez+32;paso++){
   const opcion=practicaVacunas(camino,banco,paso,usadas);
   resultado={lectura,opcion,historico,vista,vez:paso};
   if(op.valor||op.volta||!opcion.vacunas.variantes.some(usada))return resultado;
   if(probadas.has(opcion.pergunta))break;
   probadas.add(opcion.pergunta);
  }
  return {...resultado,agotadas:true};
 }
 const params={p:lectura.p,no:lectura.no,tema,banco,vez,usadas,marca,ejeInicial:op.base?.eje,vistos:op.vistos,ultimaTentativa:op.ultimaTentativa};
 const vistaParcial=op.repasar?()=>false:memoria.filtro(p,no,false);
 const aceptar=item=>{
  const texto=perguntaDoNo({...item,no:lectura.no,tema,vez,titulo:lectura.no.title,pergunta:item.q.pregunta});
  // Dos consignas pueden empezar con el mismo verbo y pedir datos
  // distintos. Para las históricas comparar el texto y su ID de origen.
  return item.q.parcial?!vistaParcial(texto,item.q.id)&&!repetida(texto,historico,false):!usada(texto);
 };
 let opcion=escolherPergunta({...params,aceitar:aceptar});
 if(!opcion.q&&opcion.revisadas?.length){
  // El mismo parcial puede tener otro inciso pendiente.
  const otra=escolherPergunta({...params,usadas:new Set(),aceitar:item=>
   (!historico.length||item.paso?.pendiente)&&aceptar(item)});
  if(otra.q)opcion=otra;
 }
 // Una plantilla local sobre otro rótulo no es una buena transición.
 // Alterná la tarea de las últimas preguntas cuando haya otra opción.
 const recientes=!opcion.q&&!op.repasar&&!op.pedidoFoco?memoria.recentes(p).slice(-3).map(r=>r.objetivo).filter(Boolean):[];
 return {lectura,opcion,historico,vista:opcion.q?.parcial?vistaParcial:vista,vez,recientes,params:{...params,aceitar:aceptar}};
}

export function enunciado(punto,t){
 const {lectura,vista,agotadas}=punto;
 if(agotadas){
  t.esgotado=true;
  return 'Ya vimos estas preguntas. Elegí otra vacuna o tocá «Repasar».';
 }
 if(punto.recientes?.length&&!t.historico?.length&&!t.q&&!t.vacunas){
  const rotar=s=>vista(s)||punto.recientes.includes(objetivo(s));
  const prueba={...t};
  const texto=variarPergunta(lectura.p,lectura.no,prueba,rotar);
  if(!prueba.esgotado){t.objetivo=prueba.objetivo;return texto}
 }
 return variarPergunta(lectura.p,lectura.no,t,vista);
}

// El recorrido sugiere un único destino. La selección es local y nunca
// activa la lectura de todo el mapa. No heredar la solución del otro nodo.
export function proponerPaso(p,t,destino,datos){
 const no=destino||t.no,cambia=no.id!==t.no.id;
 const tema=cambia?(datos.temaManual==='-'?'':datos.temaManual||temaTutor(p,no)):t.tema;
 const op=cambia?{}:{...siguienteTurno(t),pedidoFoco:t.pedidoFoco,pedidoVacunal:t.pedidoVacunal};
 const punto=elegirPunto(p,no,tema,cambia?0:t.vez+1,op,datos);
 const {opcion,vez,historico}=punto;
 const turno={...opcion,...op,no,titulo:no.title,tema,vez,historico,pergunta:opcion.pergunta||opcion.q?.pregunta||''};
 const texto=enunciado(punto,turno);

 return {no,tema,vez,op,punto,texto:turno.esgotado?'':texto,objetivo:turno.objetivo,cambia};
}

export function preguntaPropuesta(paso,propuesta){
 if(!paso||!propuesta||paso.tema==='vacunas'||preguntaEco(propuesta,paso.op?.ultimaTentativa))return false;
 const {opcion,historico,vista}=paso.punto;
 if(!preguntaPertinente({...opcion,tema:paso.tema,aporte:paso.op?.ultimaTentativa},propuesta)||vista(propuesta)||repetida(propuesta,historico))return false;
 // Una propuesta libre puede preparar el próximo inciso o profundizar
 // lo que dijo el alumno. El tema por sí solo no justifica un desvío.
 if(opcion.q?.parcial&&!opcion.foco?.detalle&&!opcion.foco?.eje&&
    !comparteConcepto(propuesta,[opcion.inciso||opcion.q.pregunta,paso.op?.ultimaTentativa].join(' '),paso.tema))return false;
 if(paso.cambia&&!opcion.foco?.eje&&(!opcion.foco?.detalle||!paso.tema)){
  const s=normalizar(propuesta);
  if(!normalizar(paso.no.title).split(' ').some(x=>x.length>2&&s.includes(x)))return false;
 }
 return true;
}

// Una pregunta nueva del plan no se califica con la solución del parcial.
// Se conserva su referencia para que el alumno pueda revisar el original.
export function conPregunta(paso,texto){
 const {opcion}=paso.punto;
 const base=paso.op.base||(opcion.q?{qid:opcion.q.id,origen:origemTutor(opcion.q),texto:(opcion.inciso||opcion.q.pregunta).slice(0,550)}:undefined);
 const propia={total:opcion.total,foco:opcion.foco,pergunta:texto};
 return {...paso,texto,ia:true,objetivo:undefined,op:{...paso.op,base},punto:{...paso.punto,opcion:propia}};
}
