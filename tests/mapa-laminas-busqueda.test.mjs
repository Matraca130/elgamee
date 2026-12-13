import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogo,validar} from '../dist/mapa-laminas-datos.js';
import {buscarLaminas} from '../dist/mapa-laminas-busqueda.js';

const ids=texto=>buscarLaminas(texto,catalogo).map(l=>l.id);

test('buscar por el nombre de cada zona o por ID mantiene las fichas originales',()=>{
 let total=0;
 for(const l of catalogo){
  assert.ok(buscarLaminas(l.id,catalogo).includes(l),l.id);
  for(const [variantes] of l.partes){
   const nombre=variantes.split('|')[0];
   assert.ok(buscarLaminas(nombre,catalogo).includes(l),l.id+' '+nombre);
   total++;
  }
 }
 assert.equal(total,286);
});
test('el dictado, la puntuación y las variantes en portugués recuperan el tema correcto',()=>{
 for(const [q,id] of [
  ['gp 120','vih-virion'],[' VIH ','vih-virion'],['hiv-1','vih-virion'],['VIH 2','vih2-comparacion'],
  ['VIH historia','vih-historia'],['historia del HIV','vih-historia'],['VHB','vhb-matriz'],
  ['hepatitis B','vhb-matriz'],['sorologia da hepatite B','vhb-matriz'],['NS 1','dengue-cronologia'],
  ['dengue','dengue-estructura'],['Taenia solium','taenia-vias'],['cisto hidático','hidatide-corte'],
  ['quiste','hidatide-corte'],['imunização','inmunidad-tipos'],['fEBRE amarela','amarilla-fases']
 ])assert.equal(ids(q)[0],id,q);
 for(const s of ['escólex','es colex','mis colics','proglotes'])assert.deepEqual(ids(s),['eg-adulto','taenia-anatomia']);
 assert.deepEqual(ids('garrapatas'),['ixodidae-dorso','argasidae-dorso']);
 assert.deepEqual(ids('ectoparásitos'),ids('ectoparasitas'));
 assert.equal(ids('ectoparásitos').length,9);
 assert.equal(ids('agrupaciones del parcial').length,14);
});
test('las erratas de una letra se toleran en palabras largas, sin dar aciertos al corregir',()=>{
 for(const q of ['epstien barr','epsten barr','eppstein barr','epstain barr']){
  assert.ok(ids(q).includes('veb-serologia'));
  assert.equal(validar(q,'Epstein-Barr'),false);
 }
 assert.deepEqual(ids('HBsAc'),['vhb-ventana']);
 for(const q of ['gp 121','p42','vhbxyz','VIH 3','anti-HBd','HBsAx','IgZ','pavih','archivO'])assert.deepEqual(ids(q),[],q);
});
test('las siglas, las cifras y los antígenos conservan todos sus caracteres',()=>{
 const fichas=['anti-HBs','anti-HBc','gp120','gp41','p17','p24','IgG','IgM'].map(titulo=>({titulo}));
 for(const [i,q] of ['anti hbs','anti-HBC','gp 120','gp 41','p 17','p24','Ig G','IgM'].entries()){
  assert.deepEqual(buscarLaminas(q,fichas),[fichas[i]],q);
 }
});
test('no modifica ni reordena el original y no indexa texto ajeno al catálogo',()=>{
 const a=Object.freeze({titulo:'Cestodos',note:'privado',laminas:[{id:'secreto'}]});
 const b=Object.freeze({titulo:'Trematodos'});
 const fichas=Object.freeze([a,b]);
 assert.deepEqual(buscarLaminas('   ',fichas),[a,b]);
 assert.deepEqual(buscarLaminas('trem',fichas),[b]);
 for(const q of ['privado','secreto','xyz','!!!'])assert.deepEqual(buscarLaminas(q,fichas),[]);
 assert.deepEqual(fichas,[a,b]);
});
