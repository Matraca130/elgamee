import {claveCaso,claveSimulacro,claveAula} from './mapa-preguntas-progreso.js';
// Un índice de práctica sobre las colecciones que usa el juego. No lee las
// fichas del estudiante ni modifica los turnos o los resultados de los modos.
import {entradas,cargarTema,temaPersonaje} from './mapa-curso-indice.js';
import {repasos} from './mapa-repaso-datos.js';
import {sistemas} from './mapa-simular-datos.js';
import {bloques} from './mapa-parcial-banco.js';
import {aulas} from './mapa-aulas.js';
import {parciales} from './mapa-cursada.js';

const taenia='taenia-solium-adulto',trichuris='trichuris-trichiura-adulto',
 ascaris='ascaris-lumbricoides-adulto',toxo='toxoplasma-gondii-taquizoito',
 triatoma='triatoma-infestans',aedes='aedes-aegypti',vsr='virus-sincicial-respiratorio',
 flua='influenza-a',flub='influenza-b',fluc='influenza-c',
 vih=['vih-1','vih-2'],hsv1='herpes-simple-1',hsv2='herpes-simple-2',
 hhv6='herpesvirus-humano-6',hhv7='herpesvirus-humano-7',hhv8='herpesvirus-humano-8';
const unicos=ids=>[...new Set(ids)];
// En las comparaciones, la ficha de origen no siempre es el objeto de la
// pregunta. Asociamos los ejes y casos pertinentes, nunca los distractores.
const relacionesEje={
 [triatoma]:{0:['chagas'],1:['chagas']},
 'ancylostoma-duodenale':{0:['uncinarias','necator-americanus']},
 'argasidae':{0:['ixodidae'],2:['vectores']},
 [aedes]:{0:['dengue-1']},
 [fluc]:{0:[flua,flub],2:[flua,flub]},
 [vsr]:{2:['vacunas','inmunologia']},
 'metapneumovirus-humano':{0:[vsr]},
 'vih-2':{0:['vih-1','diagnostico'],1:['vih-1'],2:['vih-1']}
};
const relacionesCaso={
 vector:[triatoma],lesion:[triatoma],sana:[triatoma],ojo:[triatoma],
 [toxo+'-2-0']:vih,
 [trichuris+'-0-1']:['enterobius-vermicularis'],[trichuris+'-0-2']:[ascaris],
 [ascaris+'-2-0']:['loeffler'],
 'enterobius-vermicularis-0-2':[trichuris],
 'necator-americanus-1-2':['loeffler'],
 'necator-americanus-2-1':[ascaris,trichuris],
 'pediculus-humanus-1-2':['pthirus-pubis'],
 'pthirus-pubis-0-1':['pediculus-humanus'],'pthirus-pubis-0-2':['sarcoptes-scabiei'],
 'pulex-irritans-0-1':['pediculus-humanus'],'pulex-irritans-0-2':['ixodidae'],
 'pulex-irritans-1-0':['dipylidium-caninum'],'pulex-irritans-1-2':['vectores','bacterias'],
 'argasidae-2-1':['pediculus-humanus'],'argasidae-2-2':['ixodidae'],
 'dengue-1-2-2':['vacunas','inmunologia'],
 'fiebre-amarilla-1-1':[aedes],'fiebre-amarilla-2-2':['dengue-1'],
 'zika-0-1':['chikungunya'],'zika-0-2':['fiebre-amarilla'],'zika-1-2':[aedes],
 'zika-2-0':['dengue-1'],'zika-2-1':['dengue-1'],
 'influenza-b-0-2':[flua],'influenza-b-1-2':[flua],'influenza-c-2-0':['vacunas'],
 [vsr+'-1-1']:['parainfluenza-1'],
 'parainfluenza-1-2-0':[flua,flub],
 'metapneumovirus-humano-2-0':[vsr],'metapneumovirus-humano-2-1':[vsr],
 'sars-cov-2-2-1':['vacunas'],'hepatitis-b-0-0':['vacunas'],'hepatitis-b-2-1':['vacunas'],
 'vih-1-0-1':['vih-2'],
 [hsv2+'-1-0']:[hsv1],[hsv2+'-1-2']:[hsv1],
 'varicela-zoster-1-0':[hsv1,hsv2],
 [hhv6+'-1-2']:[hhv7,...vih],[hhv7+'-0-1']:[hhv6],[hhv7+'-1-0']:[hhv6],
 [hhv7+'-1-1']:[hsv1],[hhv7+'-1-2']:['varicela-zoster'],[hhv8+'-1-2']:vih
};
const relacionesOral={
 [triatoma]:['chagas'],[trichuris]:[ascaris],
 'ancylostoma-duodenale':['uncinarias','necator-americanus'],'necator-americanus':[trichuris],
 'pediculus-humanus':['ectoparasitos'],'pthirus-pubis':['pediculus-humanus','sarcoptes-scabiei'],
 'pulex-irritans':['dipylidium-caninum'],ixodidae:['ectoparasitos'],argasidae:['pediculus-humanus','vectores'],
 'fiebre-amarilla':[aedes],zika:['dengue-1'],[aedes]:['dengue-1','zika','fiebre-amarilla','chikungunya'],
 [flub]:[flua],[fluc]:[flua,flub],[vsr]:['vacunas','inmunologia'],
 'metapneumovirus-humano':[vsr,'diagnostico'],rinovirus:[vsr],adenovirus:['rinovirus'],
 [hsv2]:[hsv1,'diagnostico'],[hhv7]:[hhv6],[hhv8]:[...vih,'epstein-barr']
};

// Si se pide identificar la especie o el tipo, basta el contexto de la
// familia. Evitamos usar el nombre del hallazgo como pista adicional.
const contextoEje={
 [taenia]:{2:'Cestodos'},[trichuris]:{0:'Nematodos intestinales'},
 'ancylostoma-duodenale':{0:'Uncinarias'},'pediculus-humanus':{1:'Pediculosis'},
 'pthirus-pubis':{0:'Ectoparásitos'},'pulex-irritans':{0:'Ectoparásitos'},
 ixodidae:{0:'Garrapatas'},argasidae:{0:'Garrapatas',2:'Vectores'},
 zika:{0:'Arbovirosis'},[flub]:{0:'Influenza',1:'Influenza'},
 [fluc]:{0:'Influenza',2:'Influenza'},'metapneumovirus-humano':{0:'Virus respiratorios'},
 'vih-2':{0:'VIH',1:'VIH',2:'VIH'},[hhv7]:{1:'Exantemas'}
};
const contextoOral={
 [fluc]:'Influenza',adenovirus:'Virus respiratorios','pthirus-pubis':'Ectoparásitos',
 argasidae:'Vectores',ixodidae:'Garrapatas'
};
function opcion(opciones,correcta,razon){
 const solucion=opciones[correcta].replace(/[.!?]+$/,'');
 return {opciones:[...opciones],correcta,respuesta:solucion+'. '+razon};
}
async function porTema([tema,item]){
 const datos=repasos[tema]||await cargarTema(tema);
 const grupos=datos.grupos||sistemas[tema],lista=[];
 const fuente='GP Cursada, pp. '+item.guia;
 const orales=new Map(datos.escenas.map((e,i)=>[e.pregunta,i]));
 for(const [eje,g] of grupos.entries()){
  const contexto=contextoEje[tema]?.[eje]||item.titulo;
  for(const c of g.casos){
   const consigna=c.pista.trim().endsWith('?')?c.pista:c.pista+' '+g.pregunta;
   // En los temas generados el primer caso de cada eje también aparece en
   // Preguntame. Una ficha conserva ambas procedencias y la misma solución.
   const oral=orales.delete(consigna);
   const temas=[tema,...relacionesEje[tema]?.[eje]||[],...relacionesCaso[c.clave]||[]];
   if(g.nombre==='Diagnóstico'||g.nombre==='Serología')temas.push('diagnostico');
   const texto=c.clave==='humano'?consigna.replace('de esa huerta','de una huerta frecuentada por perros'):consigna;
   lista.push({
    id:claveCaso(c),tipo:'Caso',temas:unicos(temas),oral,
    fuente:(oral?'Simulador y oral':'Simulador')+' · '+g.nombre+' · '+fuente,
    pregunta:contexto+'. '+texto,...opcion(g.opciones,c.correcta,c.razon)
   });
  }
 }
 for(const [pregunta,i] of orales){
  const e=datos.escenas[i],temas=[tema,...relacionesOral[tema]||[]];
  if(tema==='chagas'&&i<2)temas.push(triatoma);
  lista.push({
   id:'oral-'+tema+'-'+i,tipo:'Oral',temas:unicos(temas),oral:true,
   fuente:'Preguntame · '+e.nombre+' · '+fuente,
   pregunta:(contextoOral[tema]||item.titulo)+'. '+pregunta,respuesta:e.respuesta
  });
 }
 return lista;
}

const temasSimulacro={
 'enterobiasis-y-tricuriasis':['enterobius-vermicularis',trichuris,'diagnostico'],
 'uncinarias-y-estrongiloidiasis':['uncinarias','ancylostoma-duodenale','necator-americanus','strongyloides-stercoralis'],
 giardiasis:['giardia-intestinalis-trofozoito','diagnostico'],
 'ascariasis-y-loffler':[ascaris,'loeffler'],
 'taenia-solium':[taenia,'diagnostico'],hidatidosis:['hidatidosis','diagnostico'],
 'chagas-congenito':['chagas','diagnostico'],'toxoplasmosis-gestacional':[toxo,'diagnostico'],
 'hepatitis-b':['hepatitis-b','diagnostico','vacunas'],'hepatitis-c':['hepatitis-c','diagnostico'],
 'diagnostico-del-vih':[...vih,'diagnostico'],'genes-y-proteinas-del-vih':vih,
 dengue:['dengue-1','diagnostico'],'epstein-barr':['epstein-barr','diagnostico'],
 influenza:[flua,flub],'varicela-y-zoster':['varicela-zoster'],
 'inmunizacion-perinatal':['hepatitis-b','vacunas','inmunologia'],
 'contraindicaciones-vacunales':['vacunas','sarampion','rubeola','parotiditis'],
 'inmunidad-activa-y-pasiva':['inmunologia','vacunas'],'eficacia-y-efectividad':['vacunas']
};
function simulacro(c){
 const clave=claveSimulacro(c.tema),id=clave.slice('simulacro-'.length);
 return {
  id:clave,tipo:'Simulacro',temas:[...temasSimulacro[id]],
  fuente:'Simulacro de parcial · '+c.fuente,
  pregunta:c.situacion+' '+c.consigna,respuesta:c.criterios.join('\n')
 };
}

// Los pasos de una clase comparativa no preguntan siempre por todos los
// integrantes de la clase. Se vinculan por paso para no sumar coincidencias
// incidentales, por ejemplo una pregunta exclusiva sobre VHA bajo VHC.
const temasPaso={
 loffler:[[ascaris],['loeffler',ascaris,'ancylostoma-duodenale','necator-americanus','strongyloides-stercoralis'],[ascaris]],
 geohelmintos:[[trichuris,ascaris],[ascaris,'uncinarias','ancylostoma-duodenale','necator-americanus'],
  ['uncinarias','necator-americanus','ancylostoma-duodenale'],['strongyloides-stercoralis']],
 enterobius:[['enterobius-vermicularis',trichuris]],
 trichinella:[['trichinella-spiralis',taenia]],
 platelmintos:[['cestodos',taenia,'taenia-saginata','hidatidosis','hymenolepis-nana','dipylidium-caninum'],
  ['trematodos','fasciola-hepatica','schistosoma'],['trematodos','fasciola-hepatica','schistosoma']],
 toxoplasma:{3:[toxo,'chagas',triatoma]},
 apicomplejos:[[toxo,'plasmodium','protozoos'],[toxo,'plasmodium','plasmodium-falciparum','cryptosporidium','cyclospora-cayetanensis','protozoos'],
  ['cryptosporidium','cyclospora-cayetanensis','protozoos'],['cyclospora-cayetanensis','protozoos']],
 amebas:[['naegleria','protozoos'],['acanthamoeba','protozoos'],['acanthamoeba','balamuthia','protozoos']],
 flavivirus:[[aedes,'dengue-1','zika','fiebre-amarilla'],['zika'],['fiebre-amarilla',aedes]],
 ectos:[['sarcoptes-scabiei'],['pthirus-pubis'],['pulex-irritans'],['ixodidae','argasidae']],
 vinchuca:[[triatoma],[triatoma],[triatoma],[triatoma,'chagas']],
 influenza:[[flua],[flua,flub],[flua,flub,fluc]],
 respiratorios:[['rinovirus'],['parainfluenza-1'],[vsr,'metapneumovirus-humano'],['sars-cov-2']],
 herpesvirus:[[hsv1,hsv2,'varicela-zoster'],[hhv6,'citomegalovirus',hhv7],[hhv8,'epstein-barr'],[hsv1,'varicela-zoster']],
 oculares:[['adenovirus'],[hsv1],['citomegalovirus',...vih]],
 'hepatitis-ac':[['hepatitis-a'],['hepatitis-b','vacunas'],['hepatitis-c']],
 vih:[['htlv-1','htlv-2',...vih]],
 inmunidad:[['vacunas','inmunologia'],['vacunas','inmunologia','hepatitis-b'],['vacunas','inmunologia']],
 'genes-vih':[['vih-1','diagnostico'],['vih-1'],['vih-1']]
};
const contextoPaso={'toxo-serologia':'Toxoplasmosis','genes-vih':'VIH-1'};
function clase(a){
 return a.passos.map((p,i)=>{
  const temas=temasPaso[a.id]?.[i]||a.fichas.map(temaPersonaje);
  const contexto=contextoPaso[a.id];
  return {
   id:claveAula(a.id,i),tipo:'Aula',temas:[...temas],
   fuente:'Clase · '+a.titulo+' · '+p.nome,pregunta:(contexto?contexto+'. ':'')+p.pergunta,
   ...opcion(p.opcoes,p.correta,p.porque)
  };
 });
}
const grupos={
 cestodos:['cestodos'],trematodos:['trematodos'],apicomplejos:['protozoos'],libres:['protozoos'],
 geohelmintos:['geohelmintos'],loffler:['loeffler'],ectos:['ectoparasitos'],monoxenos:['helmintos'],
 eosinofilia:['helmintos'],hanta:['virus-andes'],triatominos:['vectores','chagas']
};
function agrupacion(p){
 const temas=[...grupos[p.id]||[]];
 for(const n of p.nombres){
  for(const id of [n.base||n.id,...n.otras||[]]){
   if(id&&!id.startsWith('genero-')&&!id.startsWith('andes-'))temas.push(temaPersonaje(id)||id);
  }
 }
 const detalle=['geohelmintos','loffler','heteroxenos','monoxenos','ectos'].includes(p.id)?' con género y especie':'';
 return {
  id:'grupo-'+p.id,tipo:'Agrupación',temas:unicos(temas),fuente:p.fuente,
  pregunta:'Nombrá '+p.cantidad+' '+p.titulo+detalle+'.',
  respuesta:'Ejemplos posibles · '+p.nombres.map(n=>n.nombre).join(', ')+'.'+(p.nota?' '+p.nota:'')
 };
}

export async function preguntasJuego(){
 const resultados=await Promise.all(Array.from(entradas,porTema));
 return [...resultados.flat(),...bloques.flat().map(simulacro),...aulas.flatMap(clase),...parciales.map(agrupacion)];
}
