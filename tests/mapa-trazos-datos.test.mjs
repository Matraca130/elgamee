import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,connect,copyBranch,copyPage,readRoute,readBook,uid} from '../dist/mapa-modelo.js';
import {createMapSync,mergeBooks} from '../dist/mapa-sync.js';
import {importarPaginas} from '../dist/mapa-unificar.js';
import {studyBackup} from '../dist/mapa-tempo-paginas.js';

const book=p=>({v:1,pages:[p],current:p.id});
function exemplo(){
 const p=page('Ascaris'),m=makeNode(p,rootOf(p),'Morfología');
 const h=makeNode(p,m,'Huevo'),a=makeNode(p,h,'Corticado'),b=makeNode(p,h,'Descorticado');
 m.route={exit:'left',style:'curve'};
 a.route={exit:'top',style:'z'};
 b.route={exit:'bottom',style:'straight'};
 connect(p,b.id,a.id);
 p.links[0].route={exit:'right',style:'auto'};
 return p;
}

test('la ruta solo conserva salidas y trazos válidos y omite el modo automático',()=>{
 for(const raw of [null,undefined,1,'z',[],{}, {exit:'auto',style:'auto'}, {exit:'__proto__',style:'other'}])
  assert.equal(readRoute(raw),undefined);
 assert.deepEqual(readRoute({exit:'left',style:'bad',svg:'extra'}),{exit:'left',style:'auto'});
 assert.deepEqual(readRoute({exit:42,style:'z'}),{exit:'auto',style:'z'});
 const p=exemplo();
 rootOf(p).route={exit:'top'};
 p.nodes[2].route={exit:'auto'};
 p.links[0].route={style:'invalid'};
 const [q]=readBook(book(p)).pages;
 for(const item of [rootOf(q),q.nodes[2],q.links[0]])assert.ok(!('route' in item));
});

test('las rutas se restauran sin cambiar el origen de un enlace ni duplicar páginas idénticas',()=>{
 const p=exemplo(),raw=book(p),backup=JSON.parse(JSON.stringify(studyBackup(raw)));
 const saved=readBook(backup);
 assert.deepEqual(saved.pages[0].links,p.links);
 assert.deepEqual(saved.pages[0].nodes.map(n=>n.route),p.nodes.map(n=>n.route));
 assert.deepEqual(readBook(saved),saved);
 assert.equal(importarPaginas(raw,backup).ignoradas,1);
 backup.pages[0].links[0].route.style='z';
 assert.equal(importarPaginas(raw,backup).novas.length,1);
});

test('al copiar una rama, página o plantilla se conservan rutas propias e independientes',()=>{
 const src=exemplo(),dest=page('Repaso');
 copyBranch(src,src.nodes[1].id,dest,rootOf(dest));
 for(const p of [dest,copyPage(src,'Copia','all')]){
  assert.deepEqual(p.nodes.map(n=>n.route),src.nodes.map(n=>n.route));
  assert.deepEqual(p.links,[{a:p.nodes[4].id,b:p.nodes[3].id,route:src.links[0].route}]);
  assert.notEqual(p.links[0].route,src.links[0].route);
  assert.notEqual(p.nodes[3].route,src.nodes[3].route);
 }
 const model=copyPage(src,'Plantilla','template');
 assert.deepEqual(model.nodes[1].route,src.nodes[1].route);
 assert.notEqual(model.nodes[1].route,src.nodes[1].route);
 assert.equal(model.links.length,0);
});

test('la sincronización combina el trazo de una rama con el de un enlace sin crear otra página',async t=>{
 let local=readBook(book(exemplo())),remote=structuredClone(local),revision=1;
 const prev=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 t.after(()=>prev?Object.defineProperty(globalThis,'localStorage',prev):delete globalThis.localStorage);
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null,setItem(){}}});
 t.mock.method(globalThis,'fetch',async (_,opts)=>{
  if(opts.method!=='PUT')return Response.json({userId:'test',book:remote,revision});
  remote=JSON.parse(opts.body).book;
  return Response.json({revision:++revision});
 });
 const sync=createMapSync({getBook:()=>local,setBook:b=>{local=b},readBook,uid,hadLocal:true,status(){},notice:assert.fail});
 await sync.syncNow();
 local.pages[0].nodes[3].route.exit='bottom';
 remote.pages[0].links[0].route.style='straight';
 revision++;
 await sync.syncNow();
 assert.equal(sync.status(),'account');
 assert.equal(local.pages.length,1);
 assert.equal(local.pages[0].nodes[3].route.exit,'bottom');
 assert.equal(local.pages[0].links[0].route.style,'straight');
 assert.deepEqual(readBook(remote),local);
 await sync.syncNow();
 assert.equal(revision,3);
 // Ocultar una línea en un equipo y cambiar su trazado en otro.
 local.pages[0].nodes[4].route.hidden=true;
 remote.pages[0].nodes[4].route.style='curve';
 local.pages[0].nodes[3].route.style='straight';
 local.pages[0].links[0].route.exit='left';
 remote.pages[0].nodes[3].route.exit='right';
 remote.pages[0].nodes[3].note='Nota guardada';
 remote.pages[0].links[0].route.style='curve';
 revision++;
 await sync.syncNow();
 assert.equal(local.pages.length,1);
 assert.equal(local.pages[0].nodes[3].note,'Nota guardada');
 assert.deepEqual(local.pages[0].nodes[4].route,{exit:'bottom',style:'curve',hidden:true});
 assert.deepEqual(remote.pages[0].nodes[4].route,local.pages[0].nodes[4].route);
 assert.deepEqual(local.pages[0].nodes[3].route,{exit:'right',style:'straight'});
 assert.deepEqual(local.pages[0].links[0].route,{exit:'left',style:'curve'});
 delete local.pages[0].nodes[3].route;
 delete local.pages[0].links[0].route;
 remote.pages[0].nodes[3].route.style='z';
 remote.pages[0].links[0].route.exit='top';
 revision++;
 await sync.syncNow();
 assert.equal(local.pages.length,1);
 assert.equal(local.pages[0].nodes[3].route,undefined);
 assert.equal(local.pages[0].links[0].route,undefined);
 assert.deepEqual(readBook(remote),local);
});

test('sin base común, cambiar solo los trazos no crea otra ficha ni otra sesión',()=>{
 const p=exemplo(),local=readBook(book(p)),remote=structuredClone(local);
 remote.pages[0].nodes[3].route.exit='right';
 remote.pages[0].links[0].route.style='curve';
 const merged=mergeBooks({},local,remote,uid);
 assert.equal(merged.conflicts,0);
 assert.deepEqual(merged.book,local);
});
