import test from 'node:test';
import assert from 'node:assert/strict';
import {editorCiclo} from '../dist/mapa-ciclo.js';
import {page,rootOf,makeNode,find} from '../dist/mapa-modelo.js';
import {agregarEtapas,quitarEtapa} from '../dist/mapa-ciclo-modelo.js';

// Simular solo el formulario y los controles. El ciclo y el libro son reales.
function entorno(t){
 const guardado=new Map(),paginas=[page('Mapa'),page('Otro')];
 let p=paginas[0],dialogo,redimensionar;
 function instalar(k,value){
  const previo=Object.getOwnPropertyDescriptor(globalThis,k);
  t.after(()=>previo?Object.defineProperty(globalThis,k,previo):delete globalThis[k]);
  Object.defineProperty(globalThis,k,{value,configurable:true});
 }
 class Observer{observe(){}disconnect(){}}
 instalar('MutationObserver',Observer);
 instalar('ResizeObserver',class extends Observer{constructor(fn){super();redimensionar=fn}});
 instalar('innerWidth',1000);
 instalar('sessionStorage',{
  getItem:k=>guardado.get(k)??null,setItem:(k,v)=>guardado.set(k,v),removeItem:k=>guardado.delete(k)
 });
 instalar('document',{createElement:()=>dialogo,getElementById:()=>null,body:{append(){}}});
 t.mock.timers.enable({apis:['setTimeout']});
 function abrir(n,pagina=p,opciones={}){
  p=pagina;
  const eventos={};
  let campo,aviso,mapa,dibujos=0;
  const salidas=[];
  dialogo={setAttribute(){},addEventListener:(k,fn)=>eventos[k]=fn,
   showModal(){this.open=true},replaceChildren(){},close(){this.open=false;eventos.close()},
   set innerHTML(html){
    this.html=html;
    mapa=html.includes('class="bc-mapa"')?{
     clientWidth:924,clientHeight:526,set innerHTML(value){this.plano=value;dibujos++}
    }:null;
    campo=html.includes('id="bc-nueva"')?{id:'bc-nueva',dataset:{},value:'',focus(){}}:null;
    aviso={hidden:true};
   },
   querySelector:s=>s==='#bc-nueva'?campo:s==='.bc-aviso'?aviso:s==='.bc-mapa'?mapa:
    ['.bc-cuerpo','.bc-lateral'].includes(s)?{scrollTop:0}:null
  };
  const editor=editorCiclo({page:()=>p,paginas:()=>paginas,commit:fn=>fn(),alSalir:(...args)=>salidas.push(args),escribir:assert.fail,explorar:opciones.explorar});
  editor.abrir(n,opciones.clave);
  return {
   get valor(){return campo.value},get aviso(){return aviso.textContent},get html(){return dialogo.html},
   salidas,get dibujos(){return dibujos},get plano(){return mapa.plano},
   ajustar(w,h){mapa.clientWidth=w;mapa.clientHeight=h;redimensionar()},
   escribir(valor){campo.value=valor;eventos.input({target:campo})},
   clic(dataset){eventos.click({target:{closest:()=>({dataset})}})},
   plantilla(value){eventos.change({target:{dataset:{bc:'plantillas'},value}})},
   enviar(){eventos.submit({preventDefault(){}})},cerrar(){dialogo.close()}
  };
 }
 return {p,otro:paginas[1],abrir,guardado};
}

test('las vistas previas permiten practicar sin editar y solo se aplican por elección expresa',t=>{
 const {p,abrir}=entorno(t);
 rootOf(p).title='Hidatidosis';
 const antes=structuredClone(p);
 let sesion;
 const form=abrir(null,p,{clave:'chagas',explorar:(pagina,id)=>{sesion={pagina,id}}});
 assert.match(form.html,/Vista previa/);
 assert.match(form.html,/Recorrer y predecir/);
 form.clic({bc:'recorrer'});
 assert.equal(find(sesion.pagina,sesion.id).title,'Tripomastigota metacíclico');
 form.plantilla('hidatidosis');
 assert.match(form.html,/Usar en esta ficha/);
 form.clic({bc:'recorrer'});
 const larvas=sesion.pagina.nodes.find(n=>n.title==='Larvas');
 form.clic({etapa:larvas.id});
 form.clic({bc:'recorrer'});
 assert.equal(sesion.id,larvas.id);
 assert.deepEqual(p,antes);
 form.clic({bc:'aplicar'});
 assert.equal(p.nodes[1].ciclo.enlaces.length,11);
 assert.ok(!find(p,larvas.id));
 const ciclo=structuredClone(p);
 form.plantilla('hidatidosis');
 assert.match(form.html,/Abrir mi ciclo/);
 form.clic({bc:'aplicar'});
 assert.deepEqual(p,ciclo);
});

test('volver de otra plantilla mantiene el borrador y la etapa de inserción del ciclo original',t=>{
 const {p,abrir}=entorno(t),a=makeNode(p,rootOf(p),'Ciclo');
 const [inicio,fin]=agregarEtapas(p,a,[{titulo:'A'},{titulo:'B'}]);
 const form=abrir(find(p,inicio)),antes=structuredClone(p);
 form.escribir('Intermedia');
 form.plantilla('hidatidosis');
 form.plantilla('chagas');
 form.clic({bc:'volver'});
 assert.deepEqual(p,antes);
 assert.equal(form.valor,'Intermedia');
 form.enviar();
 assert.deepEqual(a.ciclo.etapas.map(e=>e.id),[inicio,p.nodes.at(-1).id,fin]);
});

test('seis etapas conservan sus botones en notificaciones repetidas y Ver en mapa sale una sola vez',t=>{
 const {p,abrir}=entorno(t),form=abrir();
 form.escribir('A → B → C → D → E → F');form.enviar();
 const ancla=p.nodes[1],id=ancla.ciclo.etapas[5].id;
 assert.equal(form.dibujos,1);
 assert.equal((form.plano.match(/data-etapa=/g)||[]).length,6);
 for(let i=0;i<30;i++)form.ajustar(924,526);
 assert.equal(form.dibujos,1);
 assert.match(form.plano,/height:526px/);
 form.ajustar(390,218);form.ajustar(390,218);
 assert.equal(form.dibujos,2);
 assert.equal((form.plano.match(/height:104px/g)||[]).length,6);
 form.clic({bc:'localizar'});
 assert.deepEqual(form.salidas,[[id,ancla.id,true]]);
 const vuelta=abrir(ancla);vuelta.cerrar();
 assert.deepEqual(vuelta.salidas,[[undefined,ancla.id,false]]);
});

test('el primer borrador sobrevive a la reapertura sin crear ramas y se borra al crear el ciclo',t=>{
 const {p,abrir,guardado}=entorno(t);
 const antes=structuredClone(p),form=abrir();
 assert.equal(form.aviso,undefined);
 form.escribir('\nUno → Dos');form.cerrar();
 const vuelta=abrir();
 assert.equal(vuelta.valor,'\nUno → Dos');
 assert.match(vuelta.aviso,/Borrador recuperado/);
 assert.deepEqual(p,antes);
 vuelta.enviar();
 assert.deepEqual(p.nodes.slice(2).map(n=>n.title),['Uno','Dos']);
 assert.equal(p.nodes[1].ciclo.enlaces.length,1);
 assert.equal(guardado.size,0);
 assert.equal(abrir().valor,'');
});

test('cada mapa y cada ciclo recuperan su texto, el punto de inserción y el modo de rama',t=>{
 const {p,otro,abrir}=entorno(t);
 const a=makeNode(p,rootOf(p),'A'),b=makeNode(p,rootOf(p),'B');
 const [inicio,fin]=agregarEtapas(p,a,[{titulo:'1'},{titulo:'2'}]);
 agregarEtapas(p,b,[{titulo:'3'}]);
 const antes=structuredClone(p);
 const form=abrir(a);
 form.escribir('Desvío');form.clic({etapa:inicio});form.clic({bc:'rama'});form.cerrar();
 const otroCiclo=abrir(b);
 assert.equal(otroCiclo.valor,'');
 otroCiclo.escribir('Al final');otroCiclo.cerrar();
 const otraPagina=abrir(null,otro);
 assert.equal(otraPagina.valor,'');
 otraPagina.escribir('Otro texto');otraPagina.cerrar();
 const vuelta=abrir(a,p);
 assert.deepEqual(p,antes);
 assert.equal(vuelta.valor,'Desvío');
 assert.match(vuelta.html,/Rama desde 1/);
 vuelta.enviar();
 assert.deepEqual(a.ciclo.enlaces.map(e=>[e.de,e.a]),[[inicio,fin],[inicio,p.nodes.at(-1).id]]);
 assert.equal(abrir(b).valor,'Al final');
 assert.equal(abrir(null,otro).valor,'Otro texto');
});

test('si el origen desapareció se conserva el texto y se desactiva la ramificación',t=>{
 const {p,abrir}=entorno(t),a=makeNode(p,rootOf(p),'Ciclo');
 const [inicio,fin]=agregarEtapas(p,a,[{titulo:'A'},{titulo:'B'}]);
 const form=abrir(find(p,inicio));
 form.clic({bc:'rama'});form.escribir('Texto');form.cerrar();
 quitarEtapa(p,a,inicio,true);
 const vuelta=abrir(a);
 assert.equal(vuelta.valor,'Texto');
 assert.match(vuelta.aviso,/Revisá/);
 assert.match(vuelta.html,/Después de 1 · B/);
 vuelta.enviar();
 assert.deepEqual(a.ciclo.enlaces.map(e=>[e.de,e.a]),[[fin,p.nodes.at(-1).id]]);
});

test('un envío inválido conserva el texto y vaciar el campo descarta el borrador',t=>{
 const {abrir,p,guardado}=entorno(t),form=abrir();
 const antes=structuredClone(p);
 form.escribir('| línea incompleta');form.enviar();
 assert.deepEqual(p,antes);
 const vuelta=abrir();
 assert.equal(vuelta.valor,'| línea incompleta');
 vuelta.escribir('  ');
 assert.equal(guardado.size,0);
 assert.equal(abrir().aviso,undefined);
});

test('repasar no cambia la etapa de inserción, incluso con almacenamiento bloqueado',t=>{
 const {p,abrir}=entorno(t),a=makeNode(p,rootOf(p),'Ciclo');
 const [inicio,medio,fin]=agregarEtapas(p,a,[{titulo:'A'},{titulo:'B'},{titulo:'C'}]);
 t.mock.method(sessionStorage,'setItem',()=>{throw Error('Sin espacio')});
 const form=abrir(find(p,medio));
 form.escribir('Intermedia');
 form.clic({bc:'repaso'});form.clic({bc:'repaso'});
 assert.equal(form.valor,'Intermedia');
 assert.match(form.html,/Después de 2 · B/);
 form.enviar();
 assert.deepEqual(a.ciclo.etapas.map(e=>e.id),[inicio,medio,p.nodes.at(-1).id,fin]);
});
