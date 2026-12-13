import test from 'node:test';
import assert from 'node:assert/strict';
import {tituloDireto} from '../dist/mapa-titulo.js';
import {page,makeNode,rootOf} from '../dist/mapa-modelo.js';

// Campo nativo mínimo para testar o ciclo da edição sem depender de um navegador.
function setup(t){
 const p=page('Tema'),node=makeNode(p,rootOf(p),'Ramo','Nota preservada',{forgot:true});
 let current=p;
 const saves=[],events={},warnings=[];
 const input={
  style:{setProperty(){}},setAttribute(k,v){this[k]=v},
  toggleAttribute(k,on){if(on)this[k]="";else delete this[k]},
  select(){this.selected=true;this.setSelectionRange(0,this.value.length,'none')},
  setSelectionRange(start,end,direction){
   this.selectionStart=start;this.selectionEnd=end;this.selectionDirection=direction;
  },
  focus(options){this.lastFocus=options;this.focusCount++},focusCount:0
 };
 const box={getBoundingClientRect:()=>({left:8,right:600,top:8,width:102,height:24}),classList:{add(){},remove(){}},
  focus(){},addEventListener(){},querySelector(){return box}};
 const env={document:{body:{append(){}},createElement:()=>input,getElementById:()=>box,
   addEventListener:(k,callback)=>events[k]=callback},
   innerHeight:640,window:{addEventListener:(k,callback)=>events[k]=callback},
   getComputedStyle:()=>({fontSize:'17px',getPropertyValue:()=>''})};
 for(const [key,value] of Object.entries(env)){
  const before=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>before?Object.defineProperty(globalThis,key,before):delete globalThis[key]);
 }
 const edit=tituloDireto({page:()=>current,board:box,tabs:box,scale:()=>.4,notify:m=>warnings.push(m),
  save:(n,value,defer)=>{n.title=value;saves.push({value,defer})}});
 const press=(key,isComposing=false)=>input.onkeydown({key,isComposing,preventDefault(){},stopPropagation(){}});
 return {p,node,input,events,edit,press,saves,warnings,switchPage:()=>current=page('Outra página')};
}

test('el borrado doble solo se ofrece en la selección inicial del título guardado',t=>{
 const {edit,node,input,p}=setup(t);
 edit.start(node);
 input.selectionStart=0;input.selectionEnd=input.value.length;
 assert.equal(edit.seleccionInicial(input,node.id),true);
 assert.equal(edit.seleccionInicial(input,rootOf(p).id),false);
 input.selectionStart=1;
 assert.equal(edit.seleccionInicial(input,node.id),false);
 input.selectionStart=0;input.onpointerdown();
 assert.equal(edit.seleccionInicial(input,node.id),false);
 edit.start(node);input.oninput();
 assert.equal(edit.seleccionInicial(input,node.id),false);
 edit.start(node,false,()=>{});
 input.selectionStart=input.selectionEnd=0;
 assert.equal(edit.seleccionInicial(input,node.id),false);
});

test('editar o texto já selecionado confirma uma vez e preserva a anotação e a marca',t=>{
 const {node,input,edit,press,saves}=setup(t);
 edit.start(node);
 assert.equal(input.value,'Ramo');assert.ok(input.selected);
 input.value='  Ciclo  ';press('Enter',true);assert.equal(saves.length,0);
 press('Enter');input.onblur();
 assert.deepEqual(saves,[{value:'Ciclo',defer:false}]);
 assert.equal(node.title,'Ciclo');assert.equal(node.note,'Nota preservada');assert.equal(node.forgot,true);
});
test('um clique dentro mantém o cursor, um clique fora da aba salva sem trocar o alvo do clique',t=>{
 const {p,input,edit,events,saves}=setup(t);
 edit.start(rootOf(p),true);input.value='Palavras';
 events.pointerdown({target:input});assert.equal(saves.length,0);
 events.pointerdown({target:{}});input.onblur();
 assert.equal(rootOf(p).title,'Palavras');assert.deepEqual(saves,[{value:'Palavras',defer:true}]);
});
test('Esc, título vazio e outra página preservam o original',t=>{
 const {node,input,edit,press,saves,switchPage}=setup(t);
 edit.start(node);input.value='Não salvar';press('Escape');
 edit.start(node);input.value='    ';input.onblur();
 edit.start(node);input.value='Rascunho';switchPage();edit.place();input.onblur();
 assert.equal(node.title,'Ramo');assert.equal(saves.length,0);
});
test('um título atualizado em outra aba não é sobrescrito por um rascunho anterior',t=>{
 const {node,input,edit,press,saves,warnings}=setup(t);
 edit.start(node);input.value='Rascunho';node.title='Atualizado';press('Enter');
 assert.equal(node.title,'Atualizado');assert.equal(saves.length,0);assert.equal(warnings.length,1);
});

test('o ramo novo recebe o cursor sem selecionar o título provisório e continua no próximo campo',t=>{
 const {edit,node,input,press,saves}=setup(t);
 const words=[];
 const create=(text,key,defer)=>{
  words.push([text,key,defer]);
  if(text)edit.start(node,false,create);
 };
 edit.start(node,false,create);
 assert.equal(input['aria-label'],'Palavra-chave');
 assert.equal(input.value,'');
 assert.equal(input.hidden,false);
 input.value='Ciclo';press('Tab');
 assert.equal(input.value,'');assert.equal(input.hidden,false);
 input.value='A';press('Enter');
 input.value='B';press('Escape');
 assert.deepEqual(words,[['Ciclo','Tab',false],['A','Enter',false],['','Escape',false]]);
 assert.equal(input.hidden,true);
 assert.equal(saves.length,0);
});
test('sair do ramo com um clique confirma a palavra uma única vez antes da próxima ação',t=>{
 const {edit,node,input,events}=setup(t);
 const words=[];
 edit.start(node,false,(...args)=>words.push(args));
 input.value='  Forma  ';
 events.pointerdown({target:{}});
 input.onblur();
 assert.deepEqual(words,[['Forma','',true]]);
});
test('abrir Efeitos ou ampliar a miniatura durante a digitação mantém o rascunho até a confirmação',t=>{
 const {edit,node,input,events,press}=setup(t),words=[];
 edit.start(node,false,(...args)=>words.push(args));
 input.value='Para';
 for(const caminho of ['#bar-more','#bar-options','#fx-open','#fx-panel','.mt-canto']){
  const target={closest:selector=>selector.includes(caminho)?target:null};
  events.pointerdown({target});input.onblur({relatedTarget:target});
 }
 assert.equal(input.hidden,false);
 assert.equal(words.length,0);
 input.value+='sito';press('Enter');
 assert.deepEqual(words,[['Parasito','Enter',false]]);
});
test('se puede continuar desde los botones de escritura con un solo guardado por paso',t=>{
 const {node,input,edit,events}=setup(t),words=[];
 edit.start(node,false,(...args)=>words.push(args));
 input.value='Paso siguiente';
 for(const control of ['[data-do=otra]','[data-do=teclas-nodo]','#teclas-nodo']){
  const target={closest:selector=>selector.includes(control)?target:null};
  events.pointerdown({target});
  assert.equal(input.hidden,false);
  assert.equal(words.length,0);
 }
 edit.finish(true,false,'Enter');
 input.onblur();
 assert.deepEqual(words,[['Paso siguiente','Enter',false]]);
});

test('al abrir una animación se conserva el borrador y se restaura la selección hacia atrás',t=>{
 const {node,input,edit,events,press}=setup(t),words=[];
 edit.start(node,false,(...args)=>words.push(args));
 input.value='Quiste con bradizoítos';input.oninput();
 input.setSelectionRange(11,input.value.length,'backward');
 // El pointerdown de la miniatura ocurre antes de que su clic suspenda el campo.
 const mini={closest:s=>s.includes('[data-digitar]')?mini:null};
 events.pointerdown({target:mini});
 input.onblur({relatedTarget:mini});
 assert.equal(input.hidden,false);
 const volver=edit.suspender();
 input.onblur({relatedTarget:null});
 events.pointerdown({target:{}});
 input.onblur({relatedTarget:{}});
 assert.deepEqual(words,[]);
 assert.equal(input.hidden,false);
 input.setSelectionRange(0,0,'none');
 volver();
 assert.equal(input.focusCount,2);
 assert.deepEqual(input.lastFocus,{preventScroll:true});
 assert.equal(input.value,'Quiste con bradizoítos');
 assert.deepEqual([input.selectionStart,input.selectionEnd,input.selectionDirection],[11,input.value.length,'backward']);
 assert.deepEqual(words,[]);
 press('Enter');input.onblur();
 assert.deepEqual(words,[['Quiste con bradizoítos','Enter',false]]);
});

test('después de cerrar el simulador, el clic fuera del editor confirma una sola vez',t=>{
 const {node,input,edit,events,saves}=setup(t);
 edit.start(node);input.value='Graham';input.oninput();input.setSelectionRange(3,3,'none');
 const volver=edit.suspender();
 events.pointerdown({target:{}});input.onblur();
 assert.equal(node.title,'Ramo');
 input.select();volver();
 assert.deepEqual([input.selectionStart,input.selectionEnd],[3,3]);
 assert.deepEqual(saves,[]);
 events.pointerdown({target:{}});input.onblur();
 assert.deepEqual(saves,[{value:'Graham',defer:true}]);
});

test('al cambiar de página con el caso abierto no se enfoca ni se escribe el título anterior',t=>{
 const {node,input,edit,events,saves,switchPage}=setup(t);
 edit.start(node);input.value='Quiste';input.setSelectionRange(1,4,'forward');
 const volver=edit.suspender();input.onblur();
 switchPage();input.setSelectionRange(0,0,'none');volver();
 assert.equal(input.focusCount,1);
 assert.deepEqual([input.selectionStart,input.selectionEnd],[0,0]);
 edit.place();events.pointerdown({target:{}});input.onblur();
 assert.equal(input.hidden,true);
 assert.equal(node.title,'Ramo');assert.deepEqual(saves,[]);
});

test('el cierre tardío de una animación no altera el editor reciclado para otra palabra',t=>{
 const {p,node,input,edit,saves,press}=setup(t);
 edit.start(node);input.value='Ascaris';input.setSelectionRange(0,5,'forward');
 const cerrarAnterior=edit.suspender();
 edit.finish(false);edit.start(rootOf(p));
 input.value='Nuevo tema';input.setSelectionRange(2,2,'none');
 cerrarAnterior();
 assert.equal(input.focusCount,2);
 assert.deepEqual([input.selectionStart,input.selectionEnd],[2,2]);
 press('Escape');
 assert.equal(rootOf(p).title,'Tema');assert.equal(node.title,'Ramo');
 assert.deepEqual(saves,[]);
});

test('El editor deja las animaciones de palabras activas al salir del título de un mapa libre',t=>{
 const {edit,node,input,p}=setup(t);
 p.libre=true;
 edit.start(rootOf(p));
 assert.ok(Object.hasOwn(input,'data-titulo-libre'));
 edit.start(node);
 assert.ok(!Object.hasOwn(input,'data-titulo-libre'));
 p.libre=false;
 edit.start(rootOf(p));
 assert.ok(!Object.hasOwn(input,'data-titulo-libre'));
});

test('el campo de respuesta del tutor usa español y la siguiente edición recupera el idioma del mapa',t=>{
 const {edit,node,input,press}=setup(t);
 edit.start(node,false,()=>{},true);
 assert.equal(input.lang,'es-AR');
 assert.equal(input.placeholder,'Palabra clave');
 assert.equal(input['aria-label'],'Palabra clave');
 assert.match(input.title,/Enter crea otro nodo/);
 press('Escape');
 edit.start(node,false,()=>{});
 assert.equal(input.lang,'pt-BR');
 assert.equal(input.placeholder,'Palavra-chave');
});
