import test from 'node:test';
import assert from 'node:assert/strict';
import {connect,descendants,find,makeNode,page,readBook,rootOf,setOlvido,uid} from '../dist/mapa-modelo.js';
import {agregarEtapas,cicloCerrado,quitarEtapa} from '../dist/mapa-ciclo-modelo.js';
import {fichaNueva,progreso} from '../dist/mapa-estudio.js';
import {freshStudy,startStudy} from '../dist/mapa-tempo-modelo.js';
import {reagrupar} from '../dist/mapa-reagrupar-modelo.js';

const recargar=p=>readBook({v:1,pages:[structuredClone(p)]}).pages[0];
const nombres=p=>p.nodes.map(n=>n.title);
function rechazar(p,ids,opciones,mensaje){
 const antes=structuredClone(p);
 assert.throws(()=>reagrupar(p,ids,opciones),mensaje);
 assert.deepEqual(p,antes);
}

test('Reagrupar bajo Fértil conserva subárboles, estudio, notas y enlaces independientes',()=>{
 const p=fichaNueva('ascaris-lumbricoides-huevo'),raiz=rootOf(p);
 const tema=p.nodes[1],huevo=makeNode(p,tema,'Huevo');
 const a=makeNode(p,huevo,'Corticado','Mi nota',{dx:74,dy:-13,route:{exit:'left',style:'z'},
  forgot:true,memorySide:1,image:'data:image/png;base64,YQ==',color:6});
 const detalle=makeNode(p,a,'Detalle','',{dx:12,dy:9,route:{exit:'top',style:'curve'}});
 const otro=makeNode(p,huevo,'No fértil');
 const b=makeNode(p,huevo,'Descorticado');
 const fertil=makeNode(p,huevo,'Fértil');
 const previo=makeNode(p,fertil,'Previo');
 for(const n of [raiz,tema,huevo,fertil,a])n.collapsed=true;
 tema.completo=true;
 const avance=progreso(p);
 p.study=freshStudy();
 startStudy(p.study,{mode:'pomo'},1000);
 p.memory.push({id:uid(),text:'Mi tarjeta',topic:a.id});
 setOlvido(p,a,true,'Mi nota');
 connect(p,fertil.id,a.id);
 connect(p,b.id,fertil.id);
 connect(p,detalle.id,otro.id);
 p.links[2].route={exit:'right',style:'straight'};
 const antes=structuredClone(p);
 const destino=reagrupar(p,[b.id,a.id],{destino:fertil.id});
 assert.equal(destino,fertil);
 assert.deepEqual(p.nodes.slice(-6),[otro,fertil,a,detalle,b,previo]);
 assert.ok([raiz,tema,huevo,fertil].every(n=>!n.collapsed));
 assert.equal(find(p,a.id),a);
 const esperado=find(antes,a.id);
 delete esperado.route;
 assert.deepEqual(a,{...esperado,parent:fertil.id,dx:0,dy:0});
 assert.deepEqual(detalle,find(antes,detalle.id));
 assert.equal(b.parent,fertil.id);
 assert.deepEqual(p.links,[antes.links[2]]);
 for(const k of ['memory','olvidos','study','personaje'])assert.deepEqual(p[k],antes[k]);
 const copia=recargar(p);
 assert.deepEqual(nombres(copia),nombres(p));
 assert.deepEqual([...descendants(copia,fertil.id)],[fertil.id,a.id,detalle.id,b.id,previo.id]);
 assert.deepEqual(copia.study,p.study);
 assert.deepEqual(progreso(copia),avance);
 assert.equal(copia.memory[0].topic,a.id);
 assert.deepEqual(copia.olvidos,p.olvidos);
 assert.equal(find(copia,a.id).forgot,true);
 assert.equal(find(copia,a.id).image,a.image);
});

test('Un título nuevo inserta un nivel en la posición original, incluso al añadir otra clasificación',()=>{
 const p=page('Huevo'),h=rootOf(p);
 const a=makeNode(p,h,'Corticado');
 const otro=makeNode(p,h,'No fértil');
 const b=makeNode(p,h,'Descorticado','',{side:1});
 const c=makeNode(p,b,'Detalle');
 const f=reagrupar(p,[b.id,a.id],{titulo:' Fértil '});
 assert.equal(f.parent,h.id);
 assert.equal(otro.parent,h.id);
 assert.ok([f,a,b,c].every(n=>n.side===-1));
 const sub=reagrupar(p,[a.id,b.id],{titulo:'Cubierta'});
 assert.equal(sub.parent,f.id);
 assert.ok([a,b].every(n=>n.parent===sub.id));
 assert.deepEqual(nombres(recargar(p)),['Huevo','Fértil','Cubierta','Corticado','No fértil','Descorticado','Detalle']);
});

test('El grupo existente se reconoce sin espacios, acentos ni mayúsculas y puede estar seleccionado',()=>{
 const p=page('Huevo'),h=rootOf(p);
 const f=makeNode(p,h,'No fértil','Conservar');
 const a=makeNode(p,h,'A'),b=makeNode(p,h,'B');
 const orden=p.nodes.map(n=>n.id);
 assert.equal(reagrupar(p,[f.id,a.id],{titulo:' NO   FERTIL '}),f);
 assert.equal(reagrupar(p,[b.id],{titulo:'nofértil'}),f);
 assert.equal(f.note,'Conservar');
 assert.deepEqual(p.nodes.map(n=>n.id),orden);
 assert.ok([a,b].every(n=>n.parent===f.id));
});

test('El destino puede estar en otra rama o ser la raíz. Las rutas internas se conservan',()=>{
 const p=page('Mapa'),h=rootOf(p);
 const a=makeNode(p,h,'A','',{completo:true});
 const hijo=makeNode(p,a,'Hijo','',{route:{exit:'left',style:'curve'}});
 const b=makeNode(p,h,'B'),c=makeNode(p,b,'C');
 b.collapsed=true;
 reagrupar(p,[a.id],{destino:c.id});
 assert.equal(b.collapsed,false);
 assert.equal(a.parent,c.id);
 assert.ok([a,hijo].every(n=>n.side===c.side));
 assert.deepEqual(hijo.route,{exit:'left',style:'curve'});
 assert.deepEqual(nombres(recargar(p)),['Mapa','B','C','A','Hijo']);
 reagrupar(p,[a.id],{destino:h.id});
 assert.equal(a.parent,h.id);
 assert.equal(a.completo,true);
 assert.equal(hijo.parent,a.id);
 assert.deepEqual(progreso(recargar(p)),{hechos:1,total:2,estado:'curso'});
});

test('No se desprenden etapas de un ciclo. El ancla se mueve con su ciclo intacto',()=>{
 const p=page('Mapa'),h=rootOf(p);
 const ancla=makeNode(p,h,'Ciclo'),destino=makeNode(p,h,'Tema');
 const [a,b]=agregarEtapas(p,ancla,[{titulo:'A'},{titulo:'B'}],'','cerrado');
 const extra=makeNode(p,ancla,'Extra');
 rechazar(p,[extra.id,a],{titulo:'Grupo'},/Ciclo/);
 rechazar(p,[b],{destino:h.id},/Ciclo/);
 const antes=structuredClone(ancla.ciclo);
 reagrupar(p,[ancla.id],{destino:destino.id});
 assert.deepEqual(find(recargar(p),ancla.id).ciclo,antes);
 assert.ok(cicloCerrado(ancla));
 quitarEtapa(p,ancla,a);
 reagrupar(p,[a],{destino:b});
 assert.equal(find(recargar(p),a).parent,b);
});

test('Operaciones inválidas no modifican la página ni expanden ramas',()=>{
 const p=page('Mapa'),h=rootOf(p),a=makeNode(p,h,'A'),b=makeNode(p,h,'B'),c=makeNode(p,a,'C');
 h.collapsed=a.collapsed=true;
 const d={destino:b.id};
 rechazar(p,[],d,/rama/);
 rechazar(p,[a.id,a.id],d,/distintas/);
 rechazar(p,[h.id],d,/central/);
 rechazar(p,[a.id,c.id],d,/mismo tema/);
 rechazar(p,[a.id,'inexistente'],d,/página/);
 rechazar(p,[a.id],{destino:'inexistente'},/página/);
 rechazar(p,[a.id],{destino:a.id},/otro destino/);
 rechazar(p,[a.id],{destino:h.id},/otro destino/);
 rechazar(p,[a.id],{destino:c.id},/sí misma/);
 rechazar(p,[a.id],{titulo:'  '},/título/);
 rechazar(p,[a.id],{titulo:'a'.repeat(121)},/120/);
 rechazar(p,[a.id],{titulo:'A'},/otro destino/);
 rechazar(p,[a.id],{...d,titulo:'Nuevo'},/destino/);
 rechazar(p,[a.id],{},/destino/);
});

test('El límite de 150 niveles incluye al descendiente más profundo',()=>{
 const p=page('Mapa'),h=rootOf(p);
 const a=makeNode(p,h,'A'),hijo=makeNode(p,a,'Hijo');
 let n=h;
 for(let i=1;i<=148;i++)n=makeNode(p,n,String(i));
 const profundo=makeNode(p,n,'149');
 rechazar(p,[a.id],{destino:profundo.id},/150/);
 reagrupar(p,[a.id],{destino:n.id});
 assert.equal(find(recargar(p),hijo.id).parent,a.id);
 rechazar(p,[a.id],{titulo:'Grupo'},/150/);
});
