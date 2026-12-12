const segmentos=typeof Intl.Segmenter==='function'?new Intl.Segmenter('es',{granularity:'grapheme'}):null;

// setRangeText mide los índices en unidades UTF-16, igual que selectionStart.
export function cambioTecla(valor,inicio,fin,tecla,limite=-1){
 let texto=tecla;
 if(tecla==='borrar'){
  texto='';
  if(inicio===fin){
   if(!inicio)return null;
   const previo=valor.slice(0,inicio);
   inicio=segmentos?segmentos.segment(previo).containing(inicio-1).index:inicio-Array.from(previo).at(-1).length;
  }
 }else if(limite>=0&&valor.length-(fin-inicio)+texto.length>limite)return null;
 return {inicio,fin,texto};
}

const letras=['qwertyuiop','asdfghjklñ','zxcvbnm','áéíóúü,.'];
const signos=['1234567890','+-=/%()*²³','¿?¡!:;#','@_"–.,&$'];

export function tecladoRaton({host,words,speech,onSend,onNext}){
 const campos=[words,speech].filter(Boolean);
 let campo=words,mayus=false,numeros=false;
 const modos=new Map();
 host.setAttribute('role','group');
 host.setAttribute('aria-label','Teclado en pantalla');
 host.lang='es';
 const fila=()=>{
  const row=document.createElement('div');
  host.append(row);
  return row;
 };
 function tecla(row,texto,nombre,accion,clase=''){
  const b=document.createElement('button');
  b.type='button';b.textContent=texto;b.className=clase;
  if(nombre){b.title=nombre;b.setAttribute('aria-label',nombre)}
  // El clic en una tecla no desplaza la selección en el área de texto.
  b.addEventListener('pointerdown',e=>e.preventDefault());
  b.addEventListener('click',accion);
  row.append(b);
  return b;
 }
 function escribir(tecla){
  campo.focus({preventScroll:true});
  const cambio=cambioTecla(campo.value,campo.selectionStart,campo.selectionEnd,tecla,campo.maxLength);
  if(!cambio)return;
  const {inicio,fin,texto}=cambio;
  campo.setRangeText(texto,inicio,fin,'end');
  if(campo.selectionEnd===campo.value.length)campo.scrollTop=campo.scrollHeight;
  const inputType=tecla==='borrar'?'deleteContentBackward':tecla==='\n'?'insertLineBreak':'insertText';
  campo.dispatchEvent(new InputEvent('input',{bubbles:true,inputType,data:texto||null}));
 }
 const botones=[];
 let shift;
 for(const [i,letrasFila] of letras.entries()){
  const row=fila();
  if(i===2){
   shift=tecla(row,'⇧','Mayúsculas',()=>{mayus=!mayus;actualizar()},'especial');
  }
  botones[i]=Array.from(letrasFila,c=>{
   const b=tecla(row,c,'',()=>escribir(b.textContent));
   return b;
  });
  if(i===2)tecla(row,'⌫','Borrar',()=>escribir('borrar'),'especial');
 }
 const acciones=fila();
 const modo=tecla(acciones,'123','Números y símbolos',()=>{numeros=!numeros;actualizar()},'especial');
 tecla(acciones,'Espacio','',()=>escribir(' '),'espacio');
 const otra=onNext&&tecla(acciones,'Otra','Guardar y continuar',onNext,'especial');
 if(!otra)tecla(acciones,'↵','Nueva línea',()=>escribir('\n'),'especial');
 const enviar=tecla(acciones,otra?'Listo':'Al mapa','',()=>{
  onSend(campo);
  elegir(campo);
 },'enviar');
 function actualizar(){
  const filas=numeros?signos:letras;
  botones.forEach((row,i)=>row.forEach((b,j)=>{
   const c=filas[i][j];
   b.textContent=mayus?c.toUpperCase():c;
  }));
  shift.disabled=numeros;
  shift.setAttribute('aria-pressed',String(mayus&&!numeros));
  modo.textContent=numeros?'ABC':'123';
  modo.title=numeros?'Letras':'Números y símbolos';
  modo.setAttribute('aria-label',modo.title);
 }
 function elegir(field){
  campo=field;
  enviar.title=otra?'Guardar palabra':campo===words?'Agregar palabras clave':'Organizar la explicación';
  enviar.disabled=!campo.value.trim();
  if(otra)otra.disabled=enviar.disabled;
 }
 for(const field of campos){
  field.addEventListener('focus',()=>{if(!host.hidden)elegir(field)});
  field.addEventListener('input',()=>{if(!host.hidden&&campo===field)elegir(field)});
 }
 function open(field=words){
  for(const el of campos){
   if(!modos.has(el))modos.set(el,el.getAttribute('inputmode'));
   el.setAttribute('inputmode','none');
  }
  host.hidden=false;
  elegir(campos.includes(field)?field:words);
  campo.focus({preventScroll:true});
  host.scrollIntoView({block:'nearest'});
 }
 function close(){
  host.hidden=true;
  for(const [el,valor] of modos){
   if(valor===null)el.removeAttribute('inputmode');
   else el.setAttribute('inputmode',valor);
  }
  modos.clear();mayus=numeros=false;actualizar();
 }
 actualizar();
 return {open,close,isOpen:()=>!host.hidden};
}
