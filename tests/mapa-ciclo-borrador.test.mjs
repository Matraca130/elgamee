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
  let campo,aviso,mapa,dibujos=0,menu;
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
  const anteriores=[];
  const editor=editorCiclo({page:()=>p,paginas:()=>paginas,commit:fn=>{anteriores.push(structuredClone(p));fn()},
   deshacer:()=>Object.assign(p,anteriores.pop()),alSalir:(...args)=>salidas.push(args),escribir:assert.fail,explorar:opciones.explorar});
  editor.abrir(n,opciones.clave,opciones.origen);
  function apuntar(id,tipo='mouse'){
   const tarjeta={
    dataset:{etapa:id},isConnected:true,closest:()=>tarjeta,contains:el=>el===tarjeta,matches:()=>true,
    getBoundingClientRect:()=>({left:10,right:280,top:20,bottom:124}),
    parentElement:{parentElement:mapa,getBoundingClientRect:()=>({top:0}),querySelectorAll:()=>[]},
    insertAdjacentHTML(_,html){
     menu=this.nextElementSibling={html,contains:el=>el===menu,remove(){menu=null},style:{},
      classList:{toggle(){}},getBoundingClientRect:()=>({width:320,height:40})};
    }
   };
   mapa.getBoundingClientRect=()=>({left:0,top:0,bottom:mapa.clientHeight});
   if(tipo==='teclado')eventos.focusin({target:tarjeta});
   else eventos.pointerover({target:tarjeta,pointerType:tipo});
   return {
    salir(){eventos.pointerout({target:tarjeta})},
    alMenu(){eventos.pointerout({target:tarjeta});t.mock.timers.tick(100);eventos.pointerover({target:menu})}
   };
  }
  return {
   apuntar,get menu(){return menu?.html},
   get valor(){return campo.value},get aviso(){return aviso.textContent},get html(){return dialogo.html},
   salidas,get dibujos(){return dibujos},get plano(){return mapa.plano},
   ajustar(w,h){mapa.clientWidth=w;mapa.clientHeight=h;redimensionar()},
   escribir(valor){campo.value=valor;eventos.input({target:campo})},
   clic(dataset){eventos.click({target:{closest:()=>({dataset})}})},
   esc(){let evitado=false;eventos.cancel({preventDefault(){evitado=true}});return evitado},
   plantilla(value){eventos.change({target:{dataset:{bc:'plantillas'},value}})},
   enviar(){eventos.submit({preventDefault(){}})},cerrar(){dialogo.close()}
  };
 }
 return {p,otro:paginas[1],abrir,guardado};
}

test('el menú espera el puntero y conserva selección y borrador hasta que se elige una acción',t=>{
 const {p,abrir}=entorno(t),a=makeNode(p,rootOf(p),'Ciclo');
 const [inicio,fin]=agregarEtapas(p,a,[{titulo:'<origen>'},{titulo:'Fin'}]);
 const form=abrir(a),antes=structuredClone(p);
 form.escribir('Pendiente');
 form.apuntar(inicio,'touch');t.mock.timers.tick(300);assert.equal(form.menu,undefined);
 form.apuntar(inicio).salir();t.mock.timers.tick(300);assert.equal(form.menu,undefined);
 const puntero=form.apuntar(inicio);
 t.mock.timers.tick(269);assert.equal(form.menu,undefined);
 t.mock.timers.tick(1);puntero.alMenu();t.mock.timers.tick(300);
 assert.match(form.menu,/Crear subciclo · &lt;origen&gt;/);
 assert.match(form.menu,/data-bc="conectar"/);
 assert.match(form.html,/Después de 2 · Fin/);
 assert.equal(form.valor,'Pendiente');
 assert.deepEqual(p,antes);
 form.clic({bc:'subciclo',paso:inicio});
 assert.match(form.html,/Subciclo de «&lt;origen&gt;»/);
 form.escribir('Interna');form.enviar();form.clic({bc:'subir'});
 assert.equal(form.valor,'Pendiente');assert.match(form.html,/Después de 2 · Fin/);
 form.apuntar(inicio,'teclado');t.mock.timers.tick(270);
 assert.match(form.menu,/Abrir subciclo/);
 form.clic({bc:'siguiente',paso:inicio});form.enviar();
 assert.deepEqual(a.ciclo.etapas.map(e=>e.id),[inicio,p.nodes.at(-1).id,fin]);
 assert.equal(p.nodes.at(-1).title,'Pendiente');
});

test('los atajos usan la etapa indicada y se ocultan en conexión, repaso y plantillas',t=>{
 const {p,abrir}=entorno(t),a=makeNode(p,rootOf(p),'Ciclo');
 const [inicio]=agregarEtapas(p,a,[{titulo:'A'}]);
 const form=abrir(a);
 form.apuntar(inicio);t.mock.timers.tick(270);
 assert.doesNotMatch(form.menu,/data-bc="conectar"/);
 form.escribir('B');form.enviar();
 const fin=p.nodes.at(-1).id;
 form.clic({bc:'rama',paso:inicio});form.escribir('C');form.enviar();
 const rama=p.nodes.at(-1).id;
 assert.deepEqual(a.ciclo.enlaces.map(e=>[e.de,e.a]),[[inicio,fin],[inicio,rama]]);
 form.clic({bc:'conectar',paso:fin});
 form.apuntar(rama);t.mock.timers.tick(300);assert.equal(form.menu,undefined);
 form.clic({etapa:rama});
 assert.deepEqual(a.ciclo.enlaces.at(-1),{de:fin,a:rama,texto:''});
 form.clic({bc:'repaso'});
 form.apuntar(inicio);t.mock.timers.tick(300);assert.equal(form.menu,undefined);
 form.clic({bc:'repaso'});form.plantilla('chagas');
 form.apuntar(inicio);t.mock.timers.tick(300);assert.equal(form.menu,undefined);
});

test('8 pasos, un subciclo en el 7 y retorno al mismo punto, incluso desde el mapa',t=>{
 const {p,abrir}=entorno(t),a=makeNode(p,rootOf(p),'Ciclo');
 const ids=agregarEtapas(p,a,Array.from({length:8},(_,i)=>({titulo:'Paso '+(i+1)})),'','cerrado');
 const septima=find(p,ids[6]),antes=structuredClone(p);
 const form=abrir(a);
 form.clic({etapa:septima.id});form.escribir('Pendiente');
 form.clic({bc:'subciclo'});
 assert.match(form.html,/Volver a la etapa 7/);
 assert.doesNotMatch(form.html,/Plantillas|Conectar en orden/);
 assert.equal(form.valor,'');
 assert.deepEqual(p,antes);
 form.escribir('Entrada → Transición → Salida');form.enviar();
 assert.equal(form.aviso,undefined);
 assert.match(form.html,/Cerrado · 3 etapas/);
 assert.deepEqual(a.ciclo,antes.nodes[1].ciclo);
 assert.deepEqual(septima.ciclo.etapas.map(e=>find(p,e.id).title),['Entrada','Transición','Salida']);
 form.escribir('Detalle');form.clic({bc:'subir'});
 assert.match(form.html,/Después de 7 · Paso 7/);
 assert.match(form.plano,/Abrir subciclo de Paso 7 · 3 etapas/);
 assert.equal(form.valor,'Pendiente');
 form.clic({bc:'subciclo',id:septima.id});
 assert.equal(form.valor,'Detalle');
 assert.ok(form.esc());assert.equal(form.valor,'Pendiente');
 form.cerrar();assert.deepEqual(form.salidas,[[undefined,septima.id,true]]);
 assert.match(abrir(septima,p,{origen:'etapa'}).html,/Después de 7 · Paso 7/);
 const directo=abrir(septima);
 assert.match(directo.html,/Volver a la etapa 7/);
 directo.clic({bc:'subir'});assert.match(directo.html,/Después de 7 · Paso 7/);
});

test('crear desde el mapa, reutilizar hijos y deshacer sin tocar el ciclo de origen',t=>{
 const {p,abrir}=entorno(t),a=makeNode(p,rootOf(p),'Ciclo');
 const [inicio]=agregarEtapas(p,a,[{titulo:'<origen>'},{titulo:'Fin'}]);
 const paso=find(p,inicio),nota=makeNode(p,paso,'Existente','Datos');
 const inicial=structuredClone(p);
 const form=abrir(paso,p,{origen:'subciclo'});
 assert.match(form.html,/&lt;origen&gt;/);
 form.clic({bc:'usar',id:nota.id});
 form.escribir('Final');form.enviar();
 assert.match(form.html,/Cerrar subciclo/);
 form.clic({bc:'cerrar'});
 assert.equal(paso.ciclo.enlaces[1].a,nota.id);
 form.clic({bc:'subir'});
 for(let i=0;i<3;i++)form.clic({bc:'deshacer'});
 assert.deepEqual(p,inicial);
 assert.doesNotMatch(form.plano,/bc-atajo/);
});

test('Repasar guarda los aciertos del padre, no adelanta respuestas y permite bajar dos niveles',t=>{
 const {p,abrir}=entorno(t),a=makeNode(p,rootOf(p),'Ciclo');
 const [uno]=agregarEtapas(p,a,[{titulo:'Principal'},{titulo:'Siguiente'}]);
 const [dos]=agregarEtapas(p,find(p,uno),[{titulo:'Medio'},{titulo:'Otro'}]);
 agregarEtapas(p,find(p,dos),[{titulo:'Fondo'}]);
 const form=abrir(a),antes=structuredClone(p);
 form.clic({bc:'repaso'});
 for(const titulo of ['Principal','Medio']){
  assert.doesNotMatch(form.plano,/bc-atajo|Principal|Medio|Fondo/);
  form.clic({bc:'revelar'});assert.match(form.plano,new RegExp('Abrir subciclo de '+titulo));
  form.clic({bc:'subciclo'});
 }
 assert.match(form.html,/0 de 1 reveladas/);
 assert.ok(form.esc());assert.match(form.html,/<h3>Medio<\/h3>/);
 assert.ok(form.esc());assert.match(form.html,/1 de 2 reveladas/);
 assert.match(form.html,/<h3>Principal<\/h3>/);
 form.clic({bc:'avanzar'});assert.match(form.html,/Etapa 2/);
 assert.deepEqual(p,antes);
});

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

test('Rama libre conserva el ciclo cerrado y el subciclo, y cada lote se deshace de una vez',t=>{
 const {p,abrir}=entorno(t),tema=makeNode(p,rootOf(p),'Ciclo celular');
 const [a,b,c]=agregarEtapas(p,tema,[{titulo:'A'},{titulo:'B',texto:'Paso a C'},{titulo:'C'}],'','cerrado');
 const paso=find(p,b);
 agregarEtapas(p,paso,[{titulo:'Interna 1'},{titulo:'Interna 2'}],'','cerrado');
 const antes=structuredClone(p),form=abrir(tema);
 assert.match(form.html,/Ciclo celular/);
 form.apuntar(b);t.mock.timers.tick(270);
 assert.match(form.menu,/data-bc="libre"/);
 form.clic({bc:'libre',paso:b});
 form.escribir('Detalle uno\nDetalle dos → Detalle tres');form.enviar();
 const ramas=p.nodes.slice(antes.nodes.length);
 assert.deepEqual(ramas.map(n=>[n.title,n.parent]),[['Detalle uno',b],['Detalle dos',b],['Detalle tres',b]]);
 assert.deepEqual(tema.ciclo,find(antes,tema.id).ciclo);
 assert.deepEqual(paso.ciclo,find(antes,b).ciclo);
 assert.deepEqual(p.links,antes.links);
 assert.equal(p.secuencias,undefined);
 assert.match(form.html,/Cerrado · 3 etapas/);
 assert.match(form.html,/Sin secuencia desde 2 · B/);
 assert.match(form.plano,/3 ramas libres/);
 assert.match(form.plano,/Abrir subciclo de B · 2 etapas/);
 assert.equal((form.html.match(/data-rama-id=/g)||[]).length,3);
 assert.doesNotMatch(form.html,/Interna 1|Interna 2/);
 const conRamas=structuredClone(p);
 form.clic({bc:'siguiente'});form.escribir('Intermedia');form.enviar();
 const nueva=p.nodes.at(-1).id;
 assert.deepEqual(tema.ciclo.etapas.map(e=>e.id),[a,b,nueva,c]);
 assert.deepEqual(tema.ciclo.enlaces.map(e=>[e.de,e.a]),[[a,b],[b,nueva],[c,a],[nueva,c]]);
 assert.equal(tema.ciclo.enlaces[1].texto,'Paso a C');
 assert.deepEqual(paso.ciclo,find(antes,b).ciclo);
 form.clic({bc:'deshacer'});assert.deepEqual(p,conRamas);
 form.clic({bc:'deshacer'});assert.deepEqual(p,antes);
});

test('recuperar el borrador conserva el modo libre y su origen, y Ver en mapa localiza solo sus ramas',t=>{
 const {p,abrir,guardado}=entorno(t),tema=makeNode(p,rootOf(p),'Ciclo');
 const [a,b]=agregarEtapas(p,tema,[{titulo:'Inicio'},{titulo:'Final'}]);
 const antes=structuredClone(p),form=abrir(tema);
 form.clic({bc:'libre',paso:a});form.escribir('Pista <uno>');form.cerrar();
 const vuelta=abrir(tema);
 assert.deepEqual(p,antes);
 assert.equal(vuelta.valor,'Pista <uno>');
 assert.match(vuelta.html,/Sin secuencia desde 1 · Inicio/);
 vuelta.enviar();
 assert.equal(guardado.size,0);
 const hija=p.nodes.at(-1);
 assert.equal(hija.parent,a);
 assert.match(vuelta.html,/Pista &lt;uno&gt;/);
 vuelta.escribir('Pista dos');vuelta.enviar();
 assert.equal(p.nodes.at(-1).parent,a);
 assert.deepEqual(tema.ciclo,find(antes,tema.id).ciclo);
 assert.match(vuelta.plano,/2 ramas libres/);
 vuelta.clic({bc:'repaso'});
 assert.match(vuelta.html,/0 de 2 reveladas/);
 for(const vista of [vuelta.html,vuelta.plano])assert.doesNotMatch(vista,/Pista|ramas libres|bc-cantidad-libre|data-rama-id/i);
 vuelta.clic({bc:'revelar'});
 for(const vista of [vuelta.html,vuelta.plano])assert.doesNotMatch(vista,/Pista|ramas libres|bc-cantidad-libre|data-rama-id/i);
 vuelta.clic({bc:'repaso'});
 vuelta.clic({bc:'ver-rama',ramaId:b});
 assert.deepEqual(vuelta.salidas,[]);
 vuelta.clic({bc:'ver-rama',ramaId:hija.id});
 assert.deepEqual(vuelta.salidas,[[hija.id,tema.id,true]]);
});

test('sin etapas, una entrada libre solo crea hijos del título y deja comenzar la secuencia después',t=>{
 const {p,abrir}=entorno(t),form=abrir();
 form.clic({bc:'libre'});form.escribir('Norte\nSur');form.cerrar();
 const vuelta=abrir();
 assert.match(vuelta.html,/Sin secuencia desde/);
 assert.equal(vuelta.valor,'Norte\nSur');
 vuelta.enviar();
 const [,tema,norte,sur]=p.nodes;
 assert.equal(p.nodes.length,4);
 assert.equal(tema.parent,rootOf(p).id);
 assert.deepEqual([norte.parent,sur.parent],[tema.id,tema.id]);
 assert.equal(tema.ciclo,undefined);
 assert.equal(p.secuencias,undefined);
 assert.deepEqual(p.links,[]);
 assert.match(vuelta.html,/Ramas libres · 2/);
 assert.equal(vuelta.dibujos,0);
 vuelta.clic({bc:'siguiente'});vuelta.escribir('A → B');vuelta.enviar();
 assert.deepEqual(tema.ciclo.etapas.map(e=>find(p,e.id).title),['A','B']);
 assert.equal(tema.ciclo.enlaces.length,1);
 assert.equal(p.nodes.length,6);
});

test('el primer lote libre de una etapa no dispara el cierre automático de un subciclo',t=>{
 const {p,abrir}=entorno(t),tema=makeNode(p,rootOf(p),'Ciclo');
 const [a]=agregarEtapas(p,tema,[{titulo:'A'},{titulo:'B'}],'','cerrado');
 const antes=structuredClone(p),paso=find(p,a),form=abrir(paso,p,{origen:'subciclo'});
 form.clic({bc:'libre'});form.escribir('Uno → Dos');form.enviar();
 assert.equal(paso.ciclo,undefined);
 assert.deepEqual(tema.ciclo,find(antes,tema.id).ciclo);
 assert.deepEqual(p.nodes.slice(antes.nodes.length).map(n=>n.parent),[a,a]);
 form.clic({bc:'subir'});
 assert.match(form.plano,/2 ramas libres/);
 assert.doesNotMatch(form.plano,/Abrir subciclo de A/);
 form.clic({bc:'deshacer'});
 assert.deepEqual(p,antes);
});

test('un lote libre inválido mantiene el texto y no crea el título ni ramas parciales',t=>{
 const {p,abrir}=entorno(t),antes=structuredClone(p),form=abrir();
 form.clic({bc:'libre'});
 const largo='Primera\n'+'x'.repeat(121);
 form.escribir(largo);form.enviar();
 assert.match(form.aviso,/120/);
 assert.deepEqual(p,antes);
 assert.equal(form.valor,largo);
 form.escribir('  →  ');form.enviar();
 assert.match(form.aviso,/al menos una rama/);
 assert.deepEqual(p,antes);
 form.cerrar();
 assert.deepEqual(form.salidas,[[undefined,undefined,false]]);
});

test('el tema central Ciclo celular admite ramas antes de la secuencia y conserva el modo libre al cambiar de fase',t=>{
 const {p,abrir}=entorno(t),centro=rootOf(p);
 centro.title='Ciclo celular';
 const form=abrir();
 assert.match(form.html,/G1 → S → G2 → M/);
 form.clic({bc:'libre'});form.escribir('Apunte general');form.enviar();
 assert.equal(p.nodes.at(-1).parent,centro.id);
 assert.equal(centro.ciclo,undefined);
 form.clic({bc:'siguiente'});form.escribir('G1 → S → G2 → M');form.enviar();
 form.clic({bc:'cerrar'});
 const ciclo=structuredClone(centro.ciclo);
 form.clic({bc:'libre'});
 for(const {id} of ciclo.etapas.slice(0,2)){
  form.clic({etapa:id});form.escribir('Una nota');form.enviar();
  assert.equal(p.nodes.at(-1).parent,id);
 }
 assert.deepEqual(centro.ciclo,ciclo);
 assert.match(form.html,/Cerrado · 4 etapas/);
});
