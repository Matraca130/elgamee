import test from 'node:test';
import assert from 'node:assert/strict';
import {registroParciales,textoParcial,pedidoParciales} from '../dist/mapa-tutor-parciales.js';
import {cargarPreguntas} from '../dist/mapa-preguntas-indice.js';
const local=()=>{const m=new Map();return {setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)}};
const banco=(...ids)=>({tema:'tema',preguntas:ids.map(id=>({id}))});

test('al posponer vuelve después de las demás y el progreso es independiente por mapa y tema',()=>{
 const l=local(),r=registroParciales(l),b=banco('a','b','c');
 const ronda=r.abrir('p',b);
 assert.equal(ronda.aplazar('a'),true);
 assert.equal(ronda.estado().hechas,0);
 assert.equal(ronda.contestar('a'),false);
 assert.equal(ronda.contestar('b'),true);
 assert.equal(ronda.contestar('b'),false);
 ronda.pausar();
 assert.equal(ronda.contestar('c'),false);
 assert.equal(r.leer('p','tema').activo,false);
 const otra=registroParciales(l);
 assert.equal(otra.abrir('p2',b).estado().hechas,0);
 assert.equal(otra.abrir('p',{...b,tema:'otro'}).estado().hechas,0);
 const vuelta=otra.abrir('p',b);
 assert.equal(vuelta.estado().actual.id,'c');
 assert.equal(vuelta.estado().siguiente.id,'a');
 assert.equal(vuelta.contestar('c'),true);
 assert.equal(vuelta.aplazar('a'),false);
 assert.equal(vuelta.estado().completo,false);
 assert.equal(vuelta.contestar('a'),true);
 assert.equal(vuelta.estado().completo,true);
 assert.equal(otra.abrir('p',banco('a','b','d')).estado().actual.id,'d');
 assert.equal(otra.abrir('p',b,true).estado().hechas,0);
});

test('sin banco no hay cierre falso y un error de escritura deja avanzar en memoria',()=>{
 const r=registroParciales({getItem(){throw Error()},setItem(){throw Error()}});
 assert.equal(r.abrir('p',banco()),null);
 const ronda=r.abrir('p',banco('a','b'));
 assert.equal(ronda.estado().guardado,false);
 ronda.contestar('a');
 assert.equal(r.abrir('p',banco('a','b')).estado().actual.id,'b');
});

test('la cola acepta las 309 consignas sin límite de memoria ni pérdida de incisos u opciones',async()=>{
 const preguntas=(await cargarPreguntas()).filter(q=>q.parcial);
 const r=registroParciales(local()).abrir('p',{tema:'prueba',preguntas});
 assert.ok(preguntas.length>=309);
 for(const q of preguntas){
  assert.equal(textoParcial(r.estado().actual),q.pregunta);
  assert.equal(r.estado().completo,false);
  r.contestar(q.id);
 }
 assert.equal(r.estado().completo,true);
 assert.equal(textoParcial({pregunta:'¿Cuál?',opciones:['Una','Otra']}),'¿Cuál?\nA) Una\nB) Otra');
});
test('reconoce pedidos explícitos de repaso y conserva dudas y respuestas',()=>{
 for(const s of ['Repasemos este bicho desde cero','Quiero repasar VIH desde cero','Empecemos de cero'])assert.equal(pedidoParciales(s),'reiniciar');
 for(const s of ['Preguntame todas las preguntas que ya cayeron','Tomame parciales','Retomar el repaso de parciales'])assert.equal(pedidoParciales(s),'retomar');
 assert.equal(pedidoParciales('Pausar el repaso'),'pausar');
 for(const s of ['¿Esa cayó en el parcial?','ARN parcialmente doble','Preguntame sobre morfología','¿Por qué empezar desde cero?'])assert.equal(pedidoParciales(s),'');
});

const orden=r=>r.pendientes().map(q=>q.id);
const incorrecta={estado:'incorrecta',falta:'Comparar los dos casos'};
const incompleta={estado:'incompleta',falta:'Justificar la segunda parte'};

test('incorpora los intentos antiguos después de las pendientes, sin convertirlos en errores ni aciertos',()=>{
 const l=local(),r=registroParciales(l);
 const clave='atlas.tutor.parciales.1:';
 l.setItem(clave+'["p","tema"]',JSON.stringify({activo:true,hechas:['a','b','vieja'],cola:['d','c']}));
 l.setItem(clave+'["p","@"]','chagas');
 assert.equal(r.elegido('p',''),'chagas');
 assert.deepEqual(r.leer('p','tema').hechas,[]);
 assert.equal(r.leer('p','tema').activo,true);
 const b=banco('a','b','c','d','e'),x=r.abrir('p',b);
 assert.deepEqual(orden(x),['d','c','a','b','e']);
 assert.equal(x.estado().errores,0);
 x.contestar('d');
 const y=registroParciales(l).abrir('p',b);
 assert.deepEqual(orden(y),['c','a','b','e']);
 assert.equal(y.estado().hechas,1);
 l.setItem(clave+'["otra","tema"]',JSON.stringify({activo:false,hechas:['a','b'],cola:[]}));
 const z=r.abrir('otra',banco('a','b'));
 assert.equal(z.estado().continuo,false);
 assert.equal(z.estado().hechas,0);
});

test('los reintentos se espacian, sobreviven al cierre y solo un acierto elimina el refuerzo',()=>{
 const l=local(),r=registroParciales(l),b=banco('a','b','c','d','e','f');
 const x=r.abrir('p',b);
 assert.equal(x.reintentar('b',incorrecta),false);
 assert.equal(x.reintentar('a',{estado:'duda'}),false);
 assert.equal(x.reintentar('a',incorrecta),true);
 assert.equal(x.reintentar('b',incompleta),true);
 assert.deepEqual(orden(x),['c','d','a','e','b','f']);
 assert.equal(x.estado().hechas,0);
 assert.equal(x.estado().errores,2);
 assert.equal(x.estado().revision,null);
 x.contestar('c');
 x.pausar();
 assert.equal(x.priorizar('a'),false);
 assert.equal(x.reintentar('d',incorrecta),false);
 assert.equal(Object.keys(r.leer('p','tema').revisiones).length,2);
 assert.equal(r.abrir('otra',b).estado().errores,0);
 assert.equal(r.abrir('p',{...b,tema:'otro'}).estado().errores,0);
 const y=registroParciales(l).abrir('p',b);
 assert.deepEqual(orden(y),['d','a','e','b','f']);
 assert.equal(y.contestar('d'),true);
 assert.deepEqual(y.estado().revision,{...incorrecta,intentos:1});
 assert.equal(y.reintentar('a',incompleta),true);
 assert.deepEqual(y.revision('a'),{...incompleta,intentos:2});
 assert.equal(y.estado().errores,2);
 assert.equal(y.estado().hechas,2);
 assert.equal(y.priorizar('c'),false);
 assert.equal(y.priorizar('nueva'),false);
 assert.equal(y.priorizar('f'),true);
 assert.deepEqual(orden(y),['f','e','b','a']);
 assert.equal(y.priorizar('b'),true);
 assert.deepEqual(y.estado().revision,{...incompleta,intentos:1});
 assert.equal(y.aplazar('b'),true);
 assert.equal(y.estado().errores,2);
 for(const id of ['f','e','a'])assert.equal(y.contestar(id),true);
 assert.equal(y.revision('a'),null);
 assert.equal(y.estado().errores,1);
 assert.equal(y.estado().hechas,5);
 assert.equal(y.reintentar('b',incorrecta),true);
 assert.equal(y.estado().actual.id,'b');
 assert.equal(y.estado().continuo,false);
 assert.equal(y.contestar('b'),true);
 assert.equal(y.estado().errores,0);
 assert.equal(y.estado().hechas,6);
 assert.equal(y.estado().continuo,true);
});

test('una sucesión de errores no bloquea las preguntas nuevas ni duplica la cola',()=>{
 const b=banco(...Array.from({length:86},(_,i)=>'q'+i));
 const x=registroParciales(local()).abrir('p',b),vistos=new Set();
 for(let i=0;i<2*b.preguntas.length;i++){
  const id=x.estado().actual.id;
  vistos.add(id);
  x.reintentar(id,i%2?incorrecta:incompleta);
  assert.equal(new Set(orden(x)).size,b.preguntas.length);
  assert.equal(x.estado().hechas,0);
 }
 assert.equal(vistos.size,b.preguntas.length);
 assert.equal(x.estado().errores,b.preguntas.length);
 for(const q of x.pendientes())x.contestar(q.id);
 assert.ok(x.estado().continuo);
 assert.equal(x.estado().extra,0);
});

test('la práctica continúa con el banco completo, reintenta errores y cede prioridad a nuevos parciales',()=>{
 const l=local(),inicial=banco('a','b');
 const b={...inicial,historicas:inicial.preguntas,practica:banco('x','y','z').preguntas};
 const x=registroParciales(l).abrir('p',b);
 x.contestar('a');
 x.contestar('b');
 assert.equal(x.estado().completo,true);
 assert.equal(x.estado().activo,true);
 assert.equal(x.estado().actual,b.practica[0]);
 assert.deepEqual(orden(x),['x','y','z','a','b']);
 for(let i=0;i<20;i++)assert.equal(x.contestar(x.estado().actual.id),true);
 assert.equal(x.estado().extra,20);
 assert.equal(x.estado().hechas,2);
 x.reintentar('x',incorrecta);
 assert.equal(x.aplazar('y'),true);
 assert.equal(x.estado().errores,1);
 assert.equal(x.estado().extra,21);
 const registro=registroParciales(l);
 const datos=registro.leer('p','tema');
 assert.equal(datos.continuo,true);
 assert.equal(datos.activo,true);
 assert.deepEqual(datos.revisiones.x,{...incorrecta,intentos:1});
 const y=registro.abrir('p',b);
 assert.deepEqual(orden(y),orden(x));
 assert.equal(y.estado().extra,21);
 const nuevas=banco('a','b','c').preguntas;
 const z=registro.abrir('p',{...b,historicas:nuevas,preguntas:nuevas});
 assert.equal(z.estado().continuo,false);
 assert.deepEqual(orden(z),['c']);
 assert.equal(z.estado().hechas,2);
 assert.equal(z.estado().errores,0);
 assert.equal(z.estado().extra,21);
 z.reintentar('c',incompleta);
 const vuelta=registroParciales(l).abrir('p',{...b,historicas:nuevas,preguntas:nuevas});
 assert.deepEqual(vuelta.estado().revision,{...incompleta,intentos:1});
 vuelta.contestar('c');
 assert.equal(vuelta.estado().hechas,3);
 assert.equal(vuelta.estado().errores,1);
 assert.deepEqual(orden(vuelta),[...orden(y),'c']);
 vuelta.priorizar('x');
 assert.deepEqual(vuelta.estado().revision,{...incorrecta,intentos:1});
 vuelta.contestar('x');
 assert.equal(vuelta.estado().extra,22);
 assert.equal(vuelta.estado().errores,0);
 assert.equal(vuelta.estado().total,3);
 vuelta.pausar();
 assert.equal(registro.leer('p','tema').activo,false);
 const cero=registro.abrir('p',b,true);
 assert.equal(cero.estado().extra,0);
 assert.equal(cero.estado().hechas,0);
 assert.equal(cero.estado().continuo,false);
 assert.deepEqual(orden(cero),['a','b']);
});

test('con una sola consigna se puede seguir indefinidamente incluso sin almacenamiento',()=>{
 const r=registroParciales(null),b=banco('a'),x=r.abrir('p',b);
 x.reintentar('a',incorrecta);
 assert.equal(x.estado().guardado,false);
 assert.equal(r.abrir('p',b).estado().errores,1);
 assert.equal(x.contestar('a'),true);
 for(let i=0;i<30;i++){
  assert.equal(x.estado().actual.id,'a');
  assert.equal(x.estado().activo,true);
  assert.equal(x.estado().continuo,true);
  assert.equal(x.estado().hechas,1);
  assert.equal(x.estado().extra,i);
  assert.equal(x.aplazar('a'),false);
  if(i%2)x.contestar('a');
  else x.reintentar('a',incompleta);
 }
 assert.equal(r.abrir('p',b).estado().extra,30);
});

test('persiste solo el motivo breve y descarta el contenido privado y los campos ajenos a la evaluación',()=>{
 const l=local(),r=registroParciales(l),b=banco('a','b');
 b.preguntas[0].pregunta='Texto íntegro de la pregunta';
 const x=r.abrir('p',b);
 x.reintentar('a',{estado:'incompleta',falta:'    Falta   el\nsegundo inciso '+'.'.repeat(300),
  respuesta:'Respuesta del usuario',pdf:'Pasaje del apunte',intentos:300});
 const literal=l.getItem('atlas.tutor.parciales.2:["p","tema"]');
 assert.doesNotMatch(literal,/Respuesta del usuario|Texto íntegro|Pasaje del apunte/);
 const v=registroParciales(l).leer('p','tema').revisiones.a;
 assert.equal(v.intentos,1);
 assert.match(v.falta,/^Falta el segundo inciso /);
 assert.equal(v.falta.length,140);
});

test('incorpora la práctica nueva antes de empezar la extensión y retiene sus fallos si el banco queda sin red',()=>{
 const l=local(),historicas=banco('a','b').preguntas,practica=banco('x','y').preguntas;
 const datos={tema:'tema',preguntas:historicas,historicas,practica};
 const inicial=registroParciales(l).abrir('p',{...datos,practica:[]});
 inicial.contestar('a');
 const completa=registroParciales(l).abrir('p',datos);
 completa.contestar('b');
 assert.deepEqual(orden(completa),['x','y','a','b']);
 completa.reintentar('x',incorrecta);
 const sinRed=registroParciales(l).abrir('p',{...datos,fuente:'reconstruido',practica:[]});
 assert.deepEqual(orden(sinRed),['a','b']);
 sinRed.contestar('a');
 const vuelta=registroParciales(l).abrir('p',datos);
 assert.deepEqual(vuelta.revision('x'),{...incorrecta,intentos:1});
 assert.equal(vuelta.estado().extra,2);
 assert.equal(vuelta.estado().errores,1);
});
