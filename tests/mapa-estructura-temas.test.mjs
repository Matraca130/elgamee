import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre} from '../dist/mapa-modelo.js';
import {personajes,fichaNueva} from '../dist/mapa-estudio.js';
import {categoriaConcepto,categoriaTitulo,etiquetaCategoria,perfilTema} from '../dist/mapa-estructura-temas.js';

test('Una ficha, sus formas y los títulos libres comparten tema sin vincular mapas',()=>{
 const chagas={grupo:'Protozoos',tema:'chagas',base:['morfologia','patogenia','clinica','ciclo']};
 for(const titulo of ['T. cruzi','Trypanosoma cruzi','Tripanossoma cruzi','Doença de Chagas','trypa','Chagas · repaso']){
  const p=mapaLibre(titulo),antes=structuredClone(p);
  assert.deepEqual(perfilTema(p),chagas,titulo);
  assert.deepEqual(p,antes);
 }
 const ficha=fichaNueva('trypanosoma-cruzi-tripomastigota');
 ficha.nodes[0].title='Mi repaso';
 assert.deepEqual(perfilTema(ficha),chagas);
 assert.deepEqual(perfilTema(mapaLibre('Mapa de pendientes')),{grupo:'',tema:'',base:[]});
 assert.deepEqual(perfilTema(mapaLibre('Morfología')),{grupo:'',tema:'',base:[]});
});

test('El catálogo reconoce sus propios títulos, formas y secciones sin duplicar categorías',()=>{
 for(const f of personajes.values()){
  const p=fichaNueva(f.id),perfil=perfilTema(p);
  assert.equal(perfil.grupo,f.grupo,f.id);
  assert.ok(perfil.tema,f.id);
  assert.deepEqual(perfilTema(mapaLibre(f.nombre)),perfil,f.nombre);
  assert.deepEqual(perfilTema(mapaLibre(p.nodes[0].title)),perfil,f.id);
  const ids=p.nodes.slice(1).map(n=>categoriaTitulo(n.title));
  assert.ok(ids.every(Boolean),f.id);
  assert.equal(new Set(ids).size,ids.length,f.id);
  for(const id of perfil.base)assert.ok(ids.includes(id),f.id+' '+id);
  for(const id of ids)for(const lang of ['es-AR','pt-BR']){
   const titulo=etiquetaCategoria(id,lang,perfil.grupo);
   assert.equal(categoriaTitulo(titulo),id,titulo);
  }
 }
});

test('Los mapas libres de grupos y virus conservan un nivel de detalle propio',()=>{
 for(const [titulo,grupo,tema] of [
  ['HIV','Virus','VIH'],['VIH-2','Virus','vih-2'],['Hepatite B','Virus','hepatitis-b'],
  ['Cestodos','Helmintos','cestodos'],['Parasitas intestinais','Parásitos','Intestinais'],
  ['Gripe','Virus','Influenza'],['Zika','Virus','zika'],['Vinchuca','Vectores','triatoma-infestans']
 ]){
  const p=perfilTema(mapaLibre(titulo));
  assert.equal(p.grupo,grupo,titulo);
  assert.equal(p.tema,tema,titulo);
 }
 const v=perfilTema(mapaLibre('Aedes aegypti'));
 assert.deepEqual(v.base,['morfologia','ciclo','habitat','transmision']);
 assert.equal(etiquetaCategoria('ciclo','pt-BR','Virus'),'Replicação');
 assert.equal(etiquetaCategoria('ciclo','es','Protozoos'),'Ciclo biológico');
 assert.equal(etiquetaCategoria('morfologia'),'Morfología');
 assert.equal(etiquetaCategoria('constructor'),'');
 assert.equal(etiquetaCategoria('otro'),'');
});

test('Una cabecera se reconoce en ambos idiomas sin tomar una palabra clave por sección',()=>{
 for(const [id,ejemplos] of Object.entries({
  morfologia:['Morfo','1. Morfología','A estrutura','Formas evolutivas','Morfologia do T. cruzi'],
  clinica:['Aspecto clínico','Sinais clínicos','Manifestaciones clínicas','QUADRO CLÍNICO','Sinais e sintomas'],
  patogenia:['Patogénesis','Patogênese','Mecanismos de daño'],
  ciclo:['Ciclo de vida','Ciclo de vida de T. cruzi','Ciclo replicativo','Replicação viral','Ciclo biológico de Ascaris']
 }))for(const texto of ejemplos)assert.equal(categoriaTitulo(texto),id,texto);
 for(const titulo of ['Huevo','Ciclo en humanos','Fase aguda','Morfología del huevo','Mi clínica veterinaria'])
  assert.equal(categoriaTitulo(titulo),'',titulo);
});

test('La palabra clave se asigna a la sección, con prioridad para el proceso descrito',()=>{
 for(const [id,ejemplos] of Object.entries({
  morfologia:['Tripomastigota','Epimastigote','Amastigotas','Taquizoíto','Huevo corticado','Oocisto','Trofozoíto','Escólex','Cinetoplasto','Cápside','Proglótides','la morfo de trypa'],
  patogenia:['Tropismo cardíaco','Invasión celular','Dano tecidual','Inflamación','Fibrose'],
  clinica:['Sinal de Romaña','Fiebre','Síndrome de Löffler','Chagoma','Megacólon','Diarreia'],
  ciclo:['Eclosión del huevo','Migração das larvas','Retrotranscripción del ARN','Gemación'],
  diagnostico:['PCR','IgG e IgM','Teste de Graham','Serología','Método de Strout'],
  transmision:['Vía oral','Vetorial','Fecal-oral'],genoma:['Hemaglutinina','ARN negativo'],
  prevencion:['Vacinação','Profilaxis'],hospedadores:['Hospedador definitivo','Barbeiro'],
  epidemiologia:['Prevalência','Grupos de riesgo'],tratamiento:['Benznidazol']
 }))for(const texto of ejemplos)assert.equal(categoriaConcepto(texto),id,texto);
 for(const texto of ['Notas personales','Dudas','Mi trabajo','Gastado','A',''])assert.equal(categoriaConcepto(texto),'',texto);
});
