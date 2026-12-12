import test from 'node:test';
import assert from 'node:assert/strict';
import {conexionesPalabra,preguntaPalabra,explorarPalabra} from '../dist/mapa-explorar.js';
import {page,rootOf,makeNode,connect} from '../dist/mapa-modelo.js';
import {ejemplo,plantillas} from '../dist/mapa-ciclo-plantillas.js';
import {conectarEtapas,desconectarEtapas} from '../dist/mapa-ciclo-modelo.js';

const ids=rutas=>rutas.map(r=>r.nodo.id);

test('Un tema no implica un paso, aunque tenga nombre de ciclo o ramas plegadas',()=>{
 const p=page('Mi ficha'),raiz=rootOf(p);
 const tema=makeNode(p,raiz,'Ciclo biológico');
 const larva=makeNode(p,tema,'Larvas','Mi apunte',{route:{hidden:true}});
 const adulto=makeNode(p,tema,'Adulto');
 tema.collapsed=true;
 const inicial=structuredClone(p);
 const t=conexionesPalabra(p,tema.id);
 assert.equal(t.padre,raiz);
 assert.deepEqual(ids(t.temas),[larva.id,adulto.id]);
 assert.match(preguntaPalabra(t),/subtemas/);
 const ruta=conexionesPalabra(p,larva.id);
 assert.equal(ruta.padre,tema);
 assert.equal(ruta.nodo.note,'Mi apunte');
 assert.deepEqual(ruta.despues,[]);
 assert.deepEqual(ruta.antes,[]);
 assert.match(preguntaPalabra(ruta),/pertenece/);
 assert.deepEqual(p,inicial);
});

test('Las secuencias entre temas respetan la dirección y no saltan pasos',()=>{
 const p=page('Ficha');
 const [a,b,c,d]=['A','B','C','D'].map(title=>makeNode(p,rootOf(p),title).id);
 p.secuencias=[{ids:[a,b,c]},{ids:[b,d]},{ids:[a,b,c]}];
 connect(p,b,c);
 const ini=structuredClone(p);
 const r=conexionesPalabra(p,b);
 assert.deepEqual(ids(r.antes),[a]);
 assert.deepEqual(ids(r.despues),[c,d]);
 assert.deepEqual(r.despues[0].relaciones,[{tipo:'Secuencia',detalle:'Paso 3 de 3'}]);
 assert.deepEqual(ids(r.libres),[c]);
 assert.match(preguntaPalabra(r),/caminos/);
 assert.deepEqual(ids(conexionesPalabra(p,c).libres),[b]);
 assert.deepEqual(conexionesPalabra(p,c).despues,[]);
 assert.deepEqual(p,ini);
});

test('Una relación libre es simétrica y no se interpreta como una causa',()=>{
 const p=page('Tema'),a=makeNode(p,rootOf(p),'Uno'),b=makeNode(p,rootOf(p),'Dos');
 connect(p,a.id,b.id);
 for(const [origen,destino] of [[a,b],[b,a]]){
  const r=conexionesPalabra(p,origen.id);
  assert.deepEqual(ids(r.libres),[destino.id]);
  assert.match(preguntaPalabra(r),/relacionaste/);
  assert.equal(r.antes.length+r.despues.length,0);
 }
});

test('El ciclo conserva datos, textos de las flechas, bifurcaciones y vuelta sin deducir conexiones del orden',()=>{
 const {p,ancla}=ejemplo(plantillas.ascaris);
 const pasos=ancla.ciclo.etapas;
 const [a,b,c,d]=pasos.map(e=>e.id);
 conectarEtapas(ancla,b,d,'Otra ruta');
 p.secuencias=[{ids:[b,c]}];
 const inicial=structuredClone(p);
 const ficha=conexionesPalabra(p,ancla.id);
 assert.match(preguntaPalabra(ficha),/etapas/);
 assert.deepEqual(ids(ficha.temas),pasos.map(e=>e.id));
 const r=conexionesPalabra(p,b);
 assert.equal(r.etapa.lugar,'Suelo');
 assert.equal(r.etapa.hospedador,'Ambiente');
 assert.equal(r.etapa.infectante,true);
 assert.equal(conexionesPalabra(p,a).etapa.diagnostica,true);
 assert.deepEqual(ids(r.despues),[c,d]);
 assert.deepEqual(r.despues[0].relaciones.map(o=>o.tipo),['Ciclo','Secuencia']);
 assert.equal(r.despues[0].relaciones[0].detalle,'Ingestión y eclosión');
 assert.equal(r.despues[1].relaciones[0].detalle,'Otra ruta');
 assert.deepEqual(ids(conexionesPalabra(p,a).antes),[pasos.at(-1).id]);
 assert.deepEqual(p,inicial);
 desconectarEtapas(ancla,a,b);
 assert.deepEqual(conexionesPalabra(p,a).despues,[]);
 assert.deepEqual(conexionesPalabra(p,b).antes,[]);
});

test('Una palabra sola no genera respuestas, ni se muestran destinos que ya no existen',()=>{
 const p=page('Larvas');
 p.links=[{a:rootOf(p).id,b:'ausente'}];
 assert.equal(conexionesPalabra(p,'ausente'),null);
 assert.equal(preguntaPalabra(conexionesPalabra(p,rootOf(p).id)),'');
});

test('Anticipar oculta las notas y las salidas en cada paso. Volver y cerrar conservan el mapa',t=>{
 // Sustituto mínimo del diálogo. Los botones de los destinos los crea el propio explorador.
 let dialogo,simulaciones=0;
 class Elemento{
  hijos=[];
  partes=new Map();
  append(...hijos){this.hijos.push(...hijos)}
  replaceChildren(...hijos){this.hijos=hijos}
  get childElementCount(){return this.hijos.length}
  setAttribute(k,v){this[k]=v}
  querySelector(s){
   if(!this.partes.has(s))this.partes.set(s,new Elemento());
   return this.partes.get(s);
  }
  focus(){}
  showModal(){this.open=true}
  close(){this.onclose()}
  remove(){dialogo=null}
 }
 const anterior=globalThis.document;
 globalThis.document={getElementById:()=>dialogo,createElement:()=>new Elemento(),body:{append:d=>{dialogo=d}}};
 t.after(()=>{if(anterior)globalThis.document=anterior;else delete globalThis.document});
 const p=page('Ficha');
 const a=makeNode(p,rootOf(p),'Larvas','Apunte reservado');
 const b=makeNode(p,rootOf(p),'Adultos');
 p.secuencias=[{ids:[a.id,b.id]}];
 const ini=structuredClone(p);
 explorarPalabra({pagina:p,id:a.id,animar:false,arte:()=>'<svg/>',repaso:()=>simulaciones++});
 const actual=dialogo;
 explorarPalabra({pagina:p,id:b.id});
 assert.equal(actual,dialogo);
 const el=s=>dialogo.querySelector(s),rutas=el('.xp-rutas');
 assert.equal(el('.xp-repetir').hidden,true);
 assert.equal(rutas.hijos[0].hijos[0].textContent,a.note);
 el('.xp-modo').onclick();
 assert.equal(rutas.childElementCount,1);
 assert.equal(rutas.hijos[0].className,'xp-reto');
 assert.equal(rutas.hijos[0].hijos[0].textContent,'¿Qué paso sigue?');
 rutas.hijos[0].hijos[1].onclick();
 const siguientes=rutas.hijos[1].hijos.find(e=>e.className.includes('xp-despues'));
 siguientes.hijos[1].onclick();
 assert.equal(el('#xp-titulo').textContent,'Adultos');
 assert.equal(rutas.hijos[0].className,'xp-reto');
 el('.xp-volver').onclick();
 assert.equal(el('#xp-titulo').textContent,'Larvas');
 assert.equal(el('.xp-volver').hidden,true);
 el('.xp-simulador').onclick();
 assert.equal(simulaciones,1);
 el('.xp-cerrar').onclick();
 assert.equal(dialogo,null);
 assert.deepEqual(p,ini);
});
