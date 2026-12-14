import {entradas,temaPersonaje} from './mapa-curso-indice.js';
import {personajes} from './mapa-estudio.js';
import {identificar} from './mapa-fontes-curso.js?v=pdf-temas-2';
import {formaPorTitulo} from './mapa-seletor.js';

const clave=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
 .replace(/[^a-z0-9]+/g,' ').trim();

// La clave del tema es común a sus formas. Reconocer el título de una página
// libre sólo orienta el contenido, nunca la convierte en una ficha del curso.
const grupos=new Map();
function incluir(grupo,nombres){
 for(const nombre of nombres.split('|'))grupos.set(clave(nombre),grupo);
}
incluir('Virus','Influenza|VIH|Hepatitis|Herpesvirus|Virología|Generalidades de los virus|Respiratórios|Vírus zoonóticos|Arboviroses');
incluir('Parásitos','Parasitología|Intestinais|Tisulares|Parásitos zoonóticos|parásitos|parasitas|parasito|parasita');
incluir('Protozoos','protozoos|protozoarios|apicomplejos|apicomplexa|tripanossomiase|tripanosomiasis|trypanosomiasis');
incluir('Helmintos','helmintos|geohelmintos|nematodos|nematoides|cestodos|cestodes|cestoides|trematodos|trematodes|uncinarias|taenia');
incluir('Ectoparásitos','ectoparásitos');
incluir('Vectores','vectores|vetores');

function identificarTema(titulo,personaje){
 const ficha=personajes.get(personaje)||personajes.get(formaPorTitulo(titulo));
 const alias=/^(?:trypa|tripa|tr[yi]panoss?omias(?:is|e) americana)$/.test(clave(titulo))?'chagas':'';
 const tema=ficha?(temaPersonaje(ficha.id)||formaPorTitulo(ficha.nombre)||ficha.id)
  :alias||identificar(titulo)?.id||clave(titulo);
 const grupo=ficha?.grupo||entradas.get(tema)?.grupo||grupos.get(clave(tema))||'';
 return {grupo,tema:grupo?tema:''};
}
export function perfilTema(page){
 const {grupo,tema}=identificarTema(page?.nodes?.[0]?.title||'',page?.personaje);
 const base=grupo==='Vectores'?['morfologia','ciclo','habitat','transmision']
  :grupo==='Ectoparásitos'?['morfologia','ciclo','clinica','patogenia']
  :grupo?['morfologia','patogenia','clinica','ciclo']:[];
 return {grupo,tema,base};
}

// Primero los nombres de las fichas de mapa-estudio y luego sus equivalentes
// en apuntes y dictados. Los detalles (p. ej. "fase aguda") no son cabeceras.
const etiquetas={
 morfologia:['Morfología','Morfologia','morfo|estructura|estrutura|estructura viral|estrutura viral|formas|formas evolutivas|formas parasitarias|formas morfologicas|caracteristicas morfologicas|aspectos morfologicos|morfologia y estructura|morfologia e estrutura'],
 patogenia:['Patogenia','Patogênese','patogenesis|patogenicidad|patogenicidade|fisiopatologia|patologia|patogenia e fisiopatologia|patogenia y fisiopatologia|mecanismos de dano|mecanismo de dano|mecanismos patogenicos|lesiones|lesoes'],
 clinica:['Clínica','Aspectos clínicos','quadro clinico|cuadro clinico|aspecto clinico|manifestacion clinica|manifestacao clinica|manifestaciones clinicas|manifestacoes clinicas|signos clinicos|sinais clinicos|formas clinicas|signos y sintomas|sinais e sintomas|sintomas|sintomatologia'],
 ciclo:['Ciclo biológico','Ciclo biológico','ciclo|ciclo vital|ciclo de vida|ciclo da vida|ciclo evolutivo|ciclo celular|ciclo viral|ciclo de replicacion|ciclo de replicacao|ciclo replicativo|replicacion|replicacao|replicacion viral|replicacao viral'],
 diagnostico:['Diagnóstico','Diagnóstico','dx|diagnosis|pruebas|examenes|diagnostico de laboratorio|diagnostico laboratorial|metodos diagnosticos|pruebas diagnosticas|testes diagnosticos'],
 epidemiologia:['Epidemiología','Epidemiologia','distribucion|distribuicao|epidemio|aspectos epidemiologicos'],
 prevencion:['Prevención','Prevenção','profilaxis|profilaxia|medidas preventivas|prevencion y control|prevencao e controle'],
 tratamiento:['Tratamiento','Tratamento','terapia|terapeutica|tratamiento especifico|tratamento especifico'],
 transmision:['Transmisión','Transmissão','via de transmision|via de transmissao|vias de transmision|vias de transmissao|mecanismos de transmision|mecanismos de transmissao|contagio'],
 hospedadores:['Hospedadores','Hospedeiros','hospederos|hospedero|huespedes|hospedador|hospedeiro|huesped'],
 habitat:['Hábitat','Habitat','localizacion|localizacao'],
 agentes:['Agentes que transmite','Agentes transmitidos','patogenos transmitidos'],
 genoma:['Genoma y proteínas','Genoma e proteínas','genoma|proteinas|genetica viral|material genetico']
};
export function etiquetaCategoria(id,idioma='es',grupo=''){
 if(!Object.hasOwn(etiquetas,id))return '';
 const pt=/^pt(?:[-_]|$)/i.test(idioma);
 if(id==='ciclo'&&grupo==='Virus')return pt?'Replicação':'Replicación';
 if(id==='patogenia'&&grupo==='Ectoparásitos')return pt?'Lesões':'Lesiones';
 if(id==='epidemiologia'&&grupo==='Vectores')return pt?'Distribuição':'Distribución';
 return etiquetas[id][pt?1:0];
}

const cabeceras=new Map();
for(const [id,[es,pt,variantes]] of Object.entries(etiquetas)){
 for(const nombre of [es,pt,...variantes.split('|')])cabeceras.set(clave(nombre),id);
}
export function categoriaTitulo(texto){
 const s=clave(texto).replace(/^\d+ /,'').replace(/^(?:la|el|a|o) /,'');
 const directa=cabeceras.get(s);
 if(directa)return directa;
 // Admitir "Morfología de Chagas" sin confundir "Morfología del huevo"
 // con la sección de morfología completa.
 const partes=s.match(/^(.+) (?:de|del|da|do) (.+)$/);
 const id=partes&&cabeceras.get(partes[1]);
 return id&&identificarTema(partes[2]).grupo?id:'';
}

// Las acciones o procesos tienen prioridad sobre el objeto que mencionan.
// Así "eclosión del huevo" va al ciclo y "huevo corticado" a morfología.
const pistas=[
 ['diagnostico',/\b(?:diagnosticos?|serologia|sorologia|elisa|pcr|igg|igm|avidez|microscopia|coproparasitologico|graham|strout|xenodiagnostico|tamizaje|triagem|hemocultivo|hemocultura|hbsag|anti hbs|anti hbc|ns1|examen directo|exame direto|periodo ventana|janela imunologica)\b/],
 ['prevencion',/\b(?:prevencion|prevencao|profilaxis|profilaxia|vacunas?|vacinas?|vacunacion|vacinacao|inmunizacion|imunizacao|saneamiento|saneamento|control vectorial|controle vetorial)\b/],
 ['tratamiento',/\b(?:tratamiento|tratamento|terapia|antivirales|antivirais|antiparasitarios|benznidazol|nifurtimox|albendazol|mebendazol)\b/],
 ['transmision',/\b(?:transmision|transmissao|contagio|fecal oral|oral fecal|via oral|via sexual|vectorial|vetorial|transplacentaria|congenita|transfusional|aerosoles|aerossois|goticulas|gotas respiratorias)\b/],
 ['epidemiologia',/\b(?:epidemiologia|incidencia|prevalencia|endemia|epidemia|pandemia|brotes?|surtos?|distribucion geografica|distribuicao geografica|grupos? de (?:riesgo|risco))\b/],
 ['ciclo',/\b(?:ciclo|replicacion|replicacao|eclosion|eclosao|migracion|migracao|mudas?|maduracion|maturacao|metaciclogenesis|metaciclogenese|esporulacion|esporulacao|multiplicacion|multiplicacao|reproduccion|reproducao|retrotranscripcion|retrotranscricao|transcripcion|transcricao|integracion|integracao|ensamblaje|montagem|gemacion|brotamento|desnudamiento|desnudamento|fusion|fusao|etapas|pasos|passos|etapa \d+|paso \d+|passo \d+)\b/],
 ['patogenia',/\b(?:patogenia|patogenesis|patogenese|patogenicidad|patogenicidade|fisiopatologia|patologia|tropismo|invasion|invasao|inflamacion|inflamacao|fibrosis|fibrose|necrosis|necrose|citopatia|citolis[ei]s?|efecto citopatico|efeito citopatico|dano|lesion tisular|lesao tecidual|evasion|evasao|ade|inmunosupresion|imunossupressao)\b/],
 ['clinica',/\b(?:clinic[oa]s?|sintomas?|signos?|sinais|sindrome|loeffler|loffler|romana|chagoma|fiebre|febre|febricula|diarrea|diarreia|tos|tosse|disnea|dispneia|prurito|prurido|anemia|exantema|mialgias?|cefalea|cefaleia|ictericia|cardiomiopatia|miocardiopatia|megacolon|megaesofago|fase aguda|fase cronica|asintomatic[ao]|assintomatic[ao]|dolor|dor abdominal)\b/],
 ['hospedadores',/\b(?:hospedador(?:es)?|hospedeiros?|huesped(?:es)?|reservorios?|reservatorios?|vector(?:es)?|vetor(?:es)?|vinchuca|barbeiro|triatoma|aedes|definitiv[oa]s?|intermediari[oa]s?)\b/],
 ['genoma',/\b(?:genoma|adn|dna|arn|rna|proteinas?|gen|genes|gp120|gp41|p24|gag|pol|env|hemaglutininas?|neuraminidasa|neuraminidase|segmentos?|polaridad|polaridade)\b/],
 ['morfologia',/\b(?:morfo(?:logia)?|estructura|estrutura|formas? evolutivas?|morfologic[oa]s?|tamano|tamanho|flagelos?|cinetoplast[oa]s?|nucleos?|(?:nucleo)?capsid[aeo]s?|envoltura|envoltorio|envelope|virion|viriao|(?:tr[yi]po|a|epi|pro)mastigot[aeo]s?|(?:taqui|bradi|trofo|esporo|mero)zoit[ao]s?|(?:oo)?quistes?|(?:oo)?cistos?|huevos?|ovos?|larvas?|adultos?|proglotides?|proglotes?|escolex|escolice|oncosfera|cisticercos?|ventosas?|ganchos?|corticados?|descorticados?)\b/]
];
export function categoriaConcepto(texto){
 const cabecera=categoriaTitulo(texto);
 if(cabecera)return cabecera;
 const s=clave(texto);
 return pistas.find(([,re])=>re.test(s))?.[0]||'';
}
