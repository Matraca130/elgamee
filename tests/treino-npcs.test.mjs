import test from 'node:test';
import assert from 'node:assert/strict';
import { criarTreinoNpc, figurasTreino } from '../dist/treino-npc-modelo.js';
import { evolucoesToxocara } from '../dist/toxocara.js';

const criar=(id,opcoes={})=>criarTreinoNpc(id,{companheiros:evolucoesToxocara,...opcoes});
const avancar=(modelo,quadros,entrada)=>{for(let i=0;i<quadros;i++)modelo.avancar(1/60,entrada);};

test('os estudos e a célula têm habilidades manuais experimentais e diferenciam a estocada dupla',()=>{
  assert.equal(Object.keys(figurasTreino).length,24);
  for (const [id,total] of [['celula',1],['taquizoito',1],['taquizoito-ii',2],['cisto',2]]){
    const modelo=criar(id);modelo.usar();avancar(modelo,40);
    assert.equal(modelo.experimental,true,id);assert.equal(modelo.s.total,total,id);
    modelo.reiniciar();assert.equal(modelo.s.total,0);
  }
});

test('a patrulha só acerta ao tocar o alvo e não pontua duas vezes no mesmo contato',()=>{
  const modelo=criar('patrulha');
  modelo.usar();avancar(modelo,10);assert.equal(modelo.s.total,0);
  avancar(modelo,28);assert.equal(modelo.s.total,1);assert.equal(modelo.s.alvos[0].hp,52);
});

test('o macrófago solta a onda após a preparação, alterna para o campo e permite interromper com a esquiva',()=>{
  const bosses={lungs:{rank:3,speed:53,wave:125,pressure:{duration:2.6,speedFactor:.74}}};
  const m=criar('macrofago',{bosses});
  m.usar();avancar(m,45);assert.equal(m.s.total,0);
  m.esquivar({x:-1,y:0});avancar(m,220);assert.equal(m.s.total,0);assert.equal(m.s.tipoSoltura,null);
  m.reiniciar();m.usar();avancar(m,51);
  assert.equal(m.s.alvos[0].hp,41);assert.equal(m.s.ondas,1);assert.equal(m.s.tipoSoltura,'pulso');
  avancar(m,190);m.usar();avancar(m,51);
  assert.equal(m.s.ondas,2);assert.equal(m.s.tipoSoltura,'campo');assert.equal(m.s.campos[0].fator,.74);assert.ok(m.s.alvos[0].lento);
  assert.equal(m.s.alvos[0].hp,41);avancar(m,158);assert.equal(m.s.campos.length,0);
});

test('auxiliares de escolta e Farejador conservam os alcances reais e o Broto absorve um impacto por ensaio',()=>{
  const recruta=criar('dane'),veterano=criar('dane',{patente:3}),farejador=criar('farejador');
  assert.equal(recruta.alcance,80);assert.equal(veterano.alcance,95);assert.equal(farejador.alcance,95);
  avancar(recruta,90);assert.ok(recruta.s.total>=3);recruta.usar();assert.equal(recruta.s.fragmentos.length,9);
  const broto=criar('broto');
  for(let i=0;i<2;i++){broto.usar();avancar(broto,70);}
  assert.equal(broto.s.total,1);assert.equal(broto.s.escudo,false);
  broto.reiniciar();assert.equal(broto.s.escudo,true);assert.equal(broto.s.total,0);
});
