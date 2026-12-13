// La unidad y el conjunto de formas proceden del mismo padrón que la galería.
// Cada familia de casos se importa únicamente cuando el alumno la pide.
import {cursada} from './mapa-cursada.js';
import {formaPorTitulo} from './mapa-seletor.js?v=cursada-1';
const paquetes={
 intestinales:()=>import('./mapa-casos-intestinales.js'),
 artropodos:()=>import('./mapa-casos-artropodos.js'),
 zoonoticos:()=>import('./mapa-casos-zoonoticos.js'),
 respiratorios:()=>import('./mapa-casos-respiratorios.js'),
 hepatitis:()=>import('./mapa-casos-hepatitis.js'),
 herpes:()=>import('./mapa-casos-herpes.js')
};
const firmas={
 intestinales:()=>import('./mapa-firma-intestinales.js'),
 artropodos:()=>import('./mapa-firma-artropodos.js'),
 zoonoticos:()=>import('./mapa-firma-zoonoticos.js'),
 respiratorios:()=>import('./mapa-firma-respiratorios.js'),
 hepatitis:()=>import('./mapa-firma-hepatitis.js'),
 herpes:()=>import('./mapa-firma-herpes.js')
};
export const cargarFirma=nombre=>firmas[nombre]();
function paquete(x){
 if(x.grupo==='Vectores'||x.grupo==='Ectoparásitos')return 'artropodos';
 switch(x.paginas){
  case '125–144':return 'respiratorios';
  case '145–164':case '165–192':return 'hepatitis';
  case '193–211':return 'herpes';
  case '226–239':case '240–246':return 'intestinales';
  default:return 'zoonoticos';
 }
}
const aliases={'echinococcus-granulosus-adulto':'hidatidosis','trypanosoma-cruzi-tripomastigota':'chagas'};
const pregunta={
 'taenia-solium-adulto':'3, 8 y 9','echinococcus-granulosus-adulto':'3, 23 y 24','trichinella-spiralis':'28 y 29',
 'toxoplasma-gondii-taquizoito':'25–27 y 30','trypanosoma-cruzi-tripomastigota':'19–22','triatoma-infestans':'20 y 34',
 'ascaris-lumbricoides-adulto':'10, 11 y 15','trichuris-trichiura-adulto':'10 y 14','ancylostoma-duodenale':'10, 12 y 15',
 'necator-americanus':'10, 12 y 15','strongyloides-stercoralis':'10, 13 y 15','giardia-intestinalis-trofozoito':'6 y 7','enterobius-vermicularis':'1',
 'sarcoptes-scabiei':'31 y 32','pediculus-humanus':'31','pthirus-pubis':'31','pulex-irritans':'31 y 33',ixodidae:'33',argasidae:'33',
 'dengue-1':'62–65 y 99','fiebre-amarilla':'66',zika:'66','virus-andes':'67–69','aedes-aegypti':'62–66',
 'influenza-a':'70–72 y 82','influenza-b':'70–72','influenza-c':'70 y 72','virus-sincicial-respiratorio':'72 y 74',
 'parainfluenza-1':'72 y 74','metapneumovirus-humano':'72',rinovirus:'72 y 81',adenovirus:'61, 72 y 73','sars-cov-2':'72, 75 y 76',
 'hepatitis-a':'42 y 45','hepatitis-b':'38–41','hepatitis-c':'2 y 43','vih-1':'4 y 46–54','vih-2':'46–48',
 'herpes-simple-1':'55, 58 y 61','herpes-simple-2':'55 y 58','varicela-zoster':'55 y 57',citomegalovirus:'55, 59–61',
 'herpesvirus-humano-6':'55','herpesvirus-humano-7':'55','epstein-barr':'55 y 56','herpesvirus-humano-8':'55'
};
// Sólo los temas enumerados en la página 1 tienen un recuento observado.
// La frecuencia de VIH e influenza pertenece al tema, no a cada tipo.
export const destacados=[
 ['hepatitis-b','Hepatitis B',7,'Perfiles y período ventana'],
 ['dengue-1','Dengue',6,'Diagnóstico según el día'],
 ['vih-1','Diagnóstico de VIH',5,'Adultos y menores de 18 meses'],
 ['chagas','Chagas',4,'Fase aguda, crónica y congénita'],
 ['hidatidosis','Hidatidosis',4,'Hospedadores y estadios'],
 ['influenza-a','Influenza',4,'Deriva y salto antigénicos'],
 ['giardia-intestinalis-trofozoito','Giardiasis',3,'Cuadro clínico y ciclo'],
 ['toxoplasma-gondii-taquizoito','Toxoplasmosis',3,'Serología en el embarazo']
];
const porForma=new Map(),porTitulo=new Map();
const normal=t=>t.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f.\s-]/g,'');
export const entradas=new Map();
for(const x of cursada){
 const tema=aliases[x.id]||x.id;
 const familia=x.id.startsWith('influenza-')?'influenza-a':x.id==='vih-2'?'vih-1':tema;
 const destacado=destacados.find(([id])=>id===familia);
 entradas.set(tema,{tema,portada:x.id,titulo:x.nombre,imagenes:x.formas.map(f=>f.id),grupo:x.grupo,
  guia:x.paginas,banco:pregunta[x.id],destacado,paquete:paquete(x)});
 porTitulo.set(normal(x.nombre),tema);
 for(const f of x.formas){porForma.set(f.id,tema);porTitulo.set(normal(f.nombre),tema)}
}
for(const [t,n] of destacados)if(t!=='influenza-a'&&t!=='vih-1')porTitulo.set(normal(n),t);
for(const [alias,id] of Object.entries({giardia:'giardia-intestinalis-trofozoito',toxoplasma:'toxoplasma-gondii-taquizoito',
 ascaris:'ascaris-lumbricoides-adulto',trichuris:'trichuris-trichiura-adulto',triquinosis:'trichinella-spiralis',
 strongyloides:'strongyloides-stercoralis',enterobius:'enterobius-vermicularis',vhb:'hepatitis-b',vha:'hepatitis-a',
 vhc:'hepatitis-c',ebv:'epstein-barr',cmv:'citomegalovirus',vsr:'virus-sincicial-respiratorio',
 vzv:'varicela-zoster',hantavirus:'virus-andes',covid19:'sars-cov-2',vinchuca:'triatoma-infestans'}))porTitulo.set(alias,id);
export const temaPersonaje=id=>porForma.get(id);
export const temaTitulo=t=>porForma.get(formaPorTitulo(t))||porTitulo.get(normal(t));
export const temaEnlace=id=>entradas.has(id)?id:porForma.get(id)||temaTitulo(String(id||''));
const frase=s=>s.replace(/[.?!]+$/,'');
export function prepararTema(item,datos){
 const grupos=datos.ejes.map(([nombre,variable,pregunta,opciones,filas],escena)=>{
  const casos=filas.map(([entrada,pista,medio,salida,correcta,razon,origen,destino],i)=>{
   const matices={};
   opciones.forEach((_,j)=>{
    if(j===correcta)return;
    const pareja=filas.find(f=>f[4]===j);
    if(pareja)matices[j]='Esa opción encaja en «'+pareja[0]+'».';
   });
   return {clave:item.tema+'-'+escena+'-'+i,entrada,pista,medio,salida,escena,correcta,razon,matices,origen,destino};
  });
  return {nombre,variable,pregunta,opciones,casos,contraste:opciones.map(()=>'')};
 });
 const escenas=grupos.map(g=>{
  const caso=g.casos[0];
  const pregunta=caso.pista.trim().endsWith('?')?caso.pista:caso.pista+' '+g.pregunta;
  return {nombre:g.nombre,titulo:caso.entrada+' → '+caso.salida,texto:caso.razon,
   pregunta,respuesta:frase(g.opciones[caso.correcta])+'. '+caso.razon,caso};
 });
 const [nombre,pregunta,respuesta,origen,destino]=datos.oral;
 escenas.push({nombre,titulo:pregunta,pregunta,texto:respuesta,respuesta,caso:{
  clave:item.tema+'-oral',entrada:nombre,medio:'Integración',salida:'',origen,destino,razon:respuesta,oral:true
 }});
 // El vector y el parásito mantienen sus fichas separadas. Las tres
 // formas de T. cruzi aparecen sólo en la comparación dentro del simulador.
 const imagenes=item.tema==='triatoma-infestans'?[...item.imagenes,...entradas.get('chagas').imagenes]:item.imagenes;
 return {...item,imagenes,especie:datos.subtitulo,fuentes:datos.fuentes,grupos,escenas};
}
export async function cargarTema(tema){
 const item=entradas.get(tema);
 if(!item||tema==='chagas'||tema==='hidatidosis')return;
 const {cursos}=await paquetes[item.paquete]();
 return prepararTema(item,cursos[item.portada]);
}
