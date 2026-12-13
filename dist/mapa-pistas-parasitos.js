// Solo se usa información del enunciado, nunca la opción correcta. La pista
// vive en el mismo lienzo y comparte reloj, pausa y posición con la figura.
import {dibujarPista} from './mapa-firma-pistas.js';

const especiales={
 chagas:[[['lupa'],['reloj'],['bebe']],[],[null,null,['ojo']]],
 hidatidosis:[
  [['perro'],['oveja'],['cabeza']],
  [['carne'],['barrera'],['agua']],
  [['higado','lupa'],['muestra','anticuerpo'],['perro','heces']]
 ]
};
// Las pistas con una misma viñeta de entrada se distinguen por su contexto.
// Las series que ya tienen siluetas diferentes conservan su tamaño completo.
const indicios={
 'taenia-solium-adulto':{
  'Criadero':['cerdo','huevo'],'Extremo anterior':['lupa'],'Cubierta estriada':['lupa','huevo'],
  'Especie en duda':['muestra','lupa']
 },
 'trichinella-spiralis':{
  'Brote familiar':['chacinados','cabeza'],'Cambio de IgG':['reloj','igg']
 },
 'toxoplasma-gondii-taquizoito':{
  'Semana 9':['calendario','igg'],'Semana 10':['calendario','igm']
 },
 'ascaris-lumbricoides-adulto':{'Distensión y vómitos':['intestino']},
 'trichuris-trichiura-adulto':{
  'Relieve externo':['lupa'],'Carga baja':['muestra','lupa'],'Fijación del adulto':['tejido']
 },
 'ancylostoma-duodenale':{'Primer contacto':['tejido','vasos'],'Pies descalzos':['piel','suelo']},
 'necator-americanus':{
  'Contacto con tierra':['suelo','piel'],'Intestino delgado':['intestino'],
  'Piel del pie':['piel','larva'],'Calzado protector':['suelo','barrera'],'Alvéolos':['pulmon']
 },
 'strongyloides-stercoralis':{
  'En el huésped':['intestino','larva'],'Con adultos libres':['suelo','pareja'],
  'Sin adultos libres':['suelo','larva'],'Tras corticoides':['alerta'],'Otros órganos':['vasos']
 },
 'giardia-intestinalis-trofozoito':{
  'Absorción de grasas':['intestino','gotas'],'Un solo negativo':['muestra','lupa']
 },
 'enterobius-vermicularis':{'Durante la noche':['luna'],'Antes de la puesta':['intestino']},
 'sarcoptes-scabiei':{'Surco con huevos':['piel','huevo'],'Tras la eliminación':['piel','reloj']},
 'pthirus-pubis':{
  'Cuerpo alargado':['cabeza','lupa'],'Cuerpo redondeado':['piel','lupa'],
  'Estructura inmóvil':['pelo','lupa'],'Contacto íntimo':['mano','piel'],'Contenido intestinal':['sangre']},
 'triatoma-infestans':{'Última muda':['vector']},
 'pulex-irritans':{'Sobre el huésped':['piel'],'En el capullo':['suelo','lupa']},
 ixodidae:{
  'Ambas afuera':['suelo','suelo'],'Solo la segunda':['garrapata','suelo'],
  'Ambas en el animal':['garrapata','garrapata'],'Debilidad ascendente':['nervio'],
  'Eritema migratorio':['erupcion']
 },
 argasidae:{'B. burgdorferi':['erupcion','lupa'],'Mudas sucesivas':['garrapata','reloj'],'Placa dorsal':['lupa','piel']}
};

function indicio(tema,eje,indice,caso){
 if(Object.hasOwn(especiales,tema))return especiales[tema][eje]?.[indice];
 if(!caso||tema==='aedes-aegypti')return;
 if(eje===0){
  if(tema==='trichuris-trichiura-adulto'&&indice!==2)return;
  if(tema==='toxoplasma-gondii-taquizoito'||tema==='ascaris-lumbricoides-adulto')return;
 }
 return indicios[tema]?.[caso.entrada]||[caso.origen];
}
export function conIndicio({tema,eje,caso:indice,firma},caso){
 const iconos=indicio(tema,eje,indice,caso);
 if(!iconos)return firma;
 const detalle={iconos};
 return (c,t)=>dibujarPista(c,tema,t,detalle,()=>firma(c,t));
}
