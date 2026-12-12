import {bloquesDeCursada} from './mapa-bloques.js';
import {cursada} from './mapa-cursada.js';
import {personajes} from './mapa-estudio.js';
import {rootOf} from './mapa-modelo.js';

// GP Cursada de Microbiología, índice (pág. 3 del PDF). Los nombres y las
// formas se comparten con Personajes. Los números corresponden a la guía.
const unidades={
 respiratorios:['07','Respiratorios'],hepatitis:['08','Hepatitis'],vih:['09','VIH'],
 herpesvirus:['10','Herpesvirus'],arbovirus:['11','Arbovirosis y zoonosis'],
 intestinales:['12','Intestinales'],tisulares:['13','Tisulares'],
 zoonoticos:['14','Zoonóticos'],ectoparasitos:['15','Ectoparásitos']
};
const bloques=bloquesDeCursada(cursada);
const normalizar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 .replace(/[.·_–-]+/g,' ').trim().replace(/\s+/g,' ');
// Algunos alias de la especie se registraron en una sola ficha. No son
// estadios y no deben desplazar una ficha guardada al buscar por nombre.
const generales=new Set(['com','con','chagasico','lombriga','ascaridiase','tricocefalo','tricuriase']);
const estadios=new Map();
for(const c of cursada){
 if(c.formas.length<2||!['Helmintos','Protozoos'].includes(c.grupo))continue;
 estadios.set(c.id,c.formas.map(f=>({
  f,terminos:normalizar(f.forma+' '+f.busqueda).split(' ').filter(t=>!generales.has(t))
 })));
}

// Una búsqueda por nombre conserva la ficha elegida. Sólo un estadio
// inequívoco cambia el retrato y el destino. «Quiste» no es «ooquiste».
export function formaSolicitada(id,texto){
 const formas=estadios.get(id);
 if(!formas||!texto)return;
 let elegida;
 for(const palabra of normalizar(texto).split(' ')){
  if(palabra.length<3)continue;
  const termino=/^hidatid(osis|ose)$/.test(palabra)?'hidatidico':palabra;
  const candidatas=formas.filter(({terminos})=>terminos.some(t=>t.startsWith(termino)));
  if(candidatas.length!==1)continue;
  if(elegida&&elegida!==candidatas[0].f)return;
  elegida=candidatas[0].f;
 }
 return elegida;
}

export function palabrasDeBusqueda(texto){
 const palabras=normalizar(texto).split(' ').filter(Boolean);
 return palabras.length>1?palabras.filter(t=>t!=='de'&&t!=='del'):palabras;
}
const tituloBase=t=>t.replace(/(?:\s*(?:[·–-]\s*c[oó]pia(?:\s+\d+)?|\(c[oó]pia[^)]*\)))+\s*$/iu,'').trim();

// Sólo coincidencias de título completo para páginas anteriores. Una búsqueda
// parcial sí puede usar los alias más amplios del catálogo.
const alias={
 'trypanosoma-cruzi-tripomastigota':['Chagas','Tripanosoma cruzi','T. cruzi'],
 'triatoma-infestans':['Vinchuca','Barbeiro'],
 'toxoplasma-gondii-taquizoito':['Toxoplasma','Toxo','Toxoplasmosis','Toxoplasmose','T. gondii'],
 'ascaris-lumbricoides-adulto':['Ascaris','Ascariasis','Ascaridíase','A. lumbricoides'],
 'trichuris-trichiura-adulto':['Trichuris','Trichuriasis','T. trichiura'],
 'strongyloides-stercoralis':['Strongyloides','Estrongiloides','Estrongiloidiasis'],
 'ancylostoma-duodenale':['Ancylostoma','Ancilostoma duodenale'],
 'necator-americanus':['Necator'],
 'giardia-intestinalis-trofozoito':['Giardia','Giardia lamblia','Giardia duodenalis','Giardiasis','Giardíase'],
 'enterobius-vermicularis':['Enterobius','Oxiuro','Oxiuros','Enterobiasis'],
 'trichinella-spiralis':['Trichinella','Triquinelosis','Triquinosis'],
 'echinococcus-granulosus-adulto':['Echinococcus','Hidatidosis','Hidatidose'],
 'taenia-solium-adulto':['Tenia solium','T. solium','Cisticercosis'],
 'sarcoptes-scabiei':['Sarcoptes','Escabiosis','Sarna'],
 'pediculus-humanus':['Pediculus'],'pthirus-pubis':['Pthirus','Phthirus pubis'],
 'pulex-irritans':['Pulex','Pulga'],
 'virus-sincicial-respiratorio':['VSR','VRS','RSV','Sincicial respiratorio'],
 'metapneumovirus-humano':['Metapneumovirus','Metaneumovirus','hMPV'],
 'sars-cov-2':['COVID-19','COVID'],
 'hepatitis-a':['VHA','HAV','Hepatite A'],'hepatitis-b':['VHB','HBV','Hepatite B'],
 'hepatitis-c':['VHC','HCV','Hepatite C'],
 'vih-1':['HIV 1','VIH1','HIV1'],'vih-2':['HIV 2','VIH2','HIV2'],
 'herpes-simple-1':['HSV 1','VHS 1','HSV1','HHV 1'],'herpes-simple-2':['HSV 2','VHS 2','HSV2','HHV 2'],
 'varicela-zoster':['Varicela','VZV','VVZ','HHV 3'],'citomegalovirus':['CMV','HHV 5'],
 'epstein-barr':['EBV','VEB','HHV 4'],'herpesvirus-humano-6':['HHV 6'],
 'herpesvirus-humano-7':['HHV 7'],'herpesvirus-humano-8':['HHV 8'],
 'virus-andes':['Hantavirus','Hanta','Andes'],'fiebre-amarilla':['Febre amarela','VFA','YFV']
};
// Los temas colectivos son mapas propios. Nunca se les asigna una especie
// arbitraria (p. ej. Uncinarias abarca Ancylostoma y Necator).
const temas={
 intestinales:['Uncinarias','Uncinaria','Geohelmintos','Parásitos intestinales','Parasitos intestinais','Parasitas intestinais','Intestinais'],
 tisulares:['Parásitos tisulares','Parasitos teciduais','Teciduais','Cestodos','Taenia','Teniasis'],
 zoonoticos:['Parásitos zoonóticos','Parasitas zoonóticos'],ectoparasitos:['Garrapatas','Pediculosis','Ectoparasitas'],
 respiratorios:['Influenza','Gripe','Coronavirus','Virus respiratorios'],
 hepatitis:['Hepatitis virales','Hepatites'],vih:['HIV','VIH/SIDA','SIDA'],
 herpesvirus:['Herpes','Virus herpes','Alfaherpesvirus','Betaherpesvirus','Gammaherpesvirus'],
 arbovirus:['Arbovirus','Arbovirosis','Virus zoonóticos']
};
// Otras fichas ya guardadas que también aparecen en las guías.
const complementos={
 'hepatitis-d':'hepatitis','hepatitis-e':'hepatitis','taenia-saginata':'tisulares',
 'chikungunya':'arbovirus','virus-de-la-rabia':'arbovirus','virus-junin':'arbovirus'
};
const porForma=new Map(),porTitulo=new Map(),porTema=new Map();
for(const b of bloques){
 for(const c of b.clases){
  const nombres=[c.nombre,...(alias[c.id]||[])];
  for(const f of c.formas){
   porForma.set(f.id,c.id);
   nombres.push(f.nombre,f.nombre+' · '+f.forma,f.id);
  }
  for(const nombre of nombres)porTitulo.set(normalizar(nombre),c.id);
 }
 for(const t of [b.titulo,unidades[b.id][1],...temas[b.id]])porTema.set(normalizar(t),b.id);
}
for(const f of personajes.values()){
 if(!porForma.has(f.id)&&!porTitulo.has(normalizar(f.nombre)))porTitulo.set(normalizar(f.nombre),f.id);
}

export function formaPorTitulo(titulo){
 const base=tituloBase(titulo)||titulo;
 return porTitulo.get(normalizar(base))||porTitulo.get(normalizar(base.split(/\s+[·•|–—-]\s+|:\s+/)[0]));
}

export function indiceDeMapas(paginas){
 const areas=[{id:'virus',titulo:'Virus',unidades:[]},{id:'parasitos',titulo:'Parásitos',unidades:[]}];
 const porUnidad=new Map(),porId=new Map(),otros=[];
 const libres=[],ultimoPorNombre=new Map();
 function agregar(unidad,id,nombre,ficha,texto){
  const item={id,nombre,ficha,paginas:[],texto:normalizar([nombre,unidad?.titulo,unidad?.numero,texto].join(' '))};
  (unidad?.items||otros).push(item);porId.set(id,item);
  return item;
 }
 for(const b of bloques){
  const [numero,titulo]=unidades[b.id];
  const rango=b.clases.flatMap(c=>c.paginas.split('–').map(Number));
  const u={id:b.id,numero,titulo,referencia:'GP Cursada · PDF '+Math.min(...rango)+'–'+Math.max(...rango),items:[]};
  areas[b.area==='Virología'?0:1].unidades.push(u);porUnidad.set(u.id,u);
  for(const c of b.clases)agregar(u,c.id,c.nombre,c.id,
   [b.area,b.titulo,...(alias[c.id]||[]),...c.formas.map(f=>f.busqueda)].join(' '));
 }
 for(const p of paginas){
  const titulo=rootOf(p).title;
  // Un mapa creado como libre conserva su propia entrada incluso al llamarse
  // igual que una ficha. El número distingue homónimos sin alterar el título.
  if(p.libre===true){
   const texto=normalizar(titulo);
   const item={id:'mapa-libre-'+p.id,nombre:titulo,ficha:null,paginas:[p],texto};
   const anterior=ultimoPorNombre.get(texto);
   if(anterior){
    anterior.numero??=1;
    item.numero=anterior.numero+1;
   }
   ultimoPorNombre.set(texto,item);
   libres.push(item);
   continue;
  }
  const base=tituloBase(titulo)||titulo,clave=normalizar(base);
  // Las notas con subtítulo conservan su texto propio bajo la misma entrada.
  const cabecera=normalizar(base.split(/\s+[·•|–—-]\s+|:\s+/)[0]);
  const forma=personajes.has(p.personaje)?p.personaje:porTitulo.get(clave)||porTitulo.get(cabecera);
  let item=porId.get(porForma.get(forma));
  if(!item){
   const f=personajes.get(forma),id=f?'extra-'+f.id:'libre-'+clave;
   const unidad=porUnidad.get(f?complementos[f.id]:porTema.get(clave)||porTema.get(cabecera));
   item=porId.get(id)||agregar(unidad,id,f?.nombre||base,null,f?.busqueda||'');
  }
  item.paginas.push(p);
  item.texto+=' '+normalizar(titulo);
 }
 const items=[];
 for(const area of areas)for(const u of area.unidades){
  // Mostrar primero los mapas del estudiante, en el orden de la unidad.
  u.items.sort((a,b)=>Number(!a.paginas.length)-Number(!b.paginas.length));
  items.push(...u.items);
 }
 return {areas,otros,libres,items:libres.concat(items,otros)};
}

export function buscarEnIndice(indice,texto){
 const palabras=palabrasDeBusqueda(texto);
 return palabras.length?indice.items.filter(x=>palabras.every(p=>x.texto.includes(p)))
  .map(x=>{
   const f=formaSolicitada(x.id,texto);
   if(!f)return x;
   const paginas=x.paginas.filter(p=>(p.personaje||formaSolicitada(x.id,rootOf(p).title)?.id)===f.id);
   return {...x,ficha:f.id,forma:f.forma,paginas};
  })
  .sort((a,b)=>Number(!a.paginas.length)-Number(!b.paginas.length)):[];
}

// La barra y Mis mapas comparten el mismo índice. La barra también permite
// empezar unidades nuevas. Mis mapas sólo ofrece unidades con páginas guardadas.
export function gruposDelIndice(indice){
 const grupos=[];
 if(indice.libres.length)grupos.push({id:'libres',titulo:'Mapas libres',area:'',items:indice.libres,
  paginas:indice.libres.map(item=>item.paginas[0])});
 for(const area of indice.areas){
  for(const unidad of area.unidades)grupos.push({...unidad,area:area.titulo,
   paginas:unidad.items.flatMap(item=>item.paginas)});
 }
 if(indice.otros.length)grupos.push({id:'otros',titulo:'Otros mapas',area:'',items:indice.otros,
  paginas:indice.otros.flatMap(item=>item.paginas)});
 return grupos;
}
