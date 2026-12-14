import test from 'node:test';
import assert from 'node:assert/strict';
import {pedidoCiclo} from '../dist/mapa-estructura-ciclo.js';

test('un pedido con las fases del ciclo celular conserva el nombre y el cierre en español y portugués',()=>{
 const ciclo={titulo:'Ciclo celular',titulos:['G1','S','G2','M'],cerrado:true};
 for(const pedido of [
  'Armame el ciclo celular: G1 → S → G2 → M ↺',
  'Generá el ciclo celular en el propio mapa: G1 → S → G2 → M → G1',
  '¿Me podrías dibujar el ciclo celular con las fases G1 -> S -> G2 -> M ↻?',
  'Quiero que hagas un ciclo celular cerrado: G1 ⇒ S ⇒ G2 ⇒ M',
  'Faz o ciclo celular no mapa mental: G1 → S → G2 → M ⟲',
  'Por favor, desenhe o ciclo celular com as etapas:\n1. G1\n2. S\n3. G2\n4. M ⟳',
  'Quero que você crie o ciclo celular fechado: G1 ⟶ S ⟶ G2 ⟶ M'
 ])assert.deepEqual(pedidoCiclo(pedido),ciclo,pedido);
});

test('el nombre del ciclo no pasa a formar parte del primer paso',()=>{
 const titulos=['Elegir','Leer','Resumir'];
 for(const [pedido,titulo,cerrado] of [
  ['Creá el ciclo de redacción: Elegir → Leer → Resumir','Ciclo de redacción',false],
  ['Haceme el ciclo del Taller 2 cerrado: Elegir → Leer → Resumir','Ciclo del Taller 2',true],
  ['Monte um ciclo de revisão com os passos: Elegir → Leer → Resumir','Ciclo de revisão',false],
  ['Gere o ciclo da aula no mapa: Elegir → Leer → Resumir → ↻','Ciclo da aula',true],
  ['Armá un ciclo celular abierto: Elegir → Leer → Resumir','Ciclo celular',false]
 ])assert.deepEqual(pedidoCiclo(pedido),{titulo,titulos,cerrado},pedido);
 assert.deepEqual(pedidoCiclo('Dibujá el ciclo: Elegir → Leer → Resumir ↺'),{titulos,cerrado:true});
});

test('no interpreta dudas ni instrucciones sin pasos, tampoco deduce un retorno',()=>{
 for(const frase of [
  'Explicame el ciclo celular: G1 → S → G2 → M',
  '¿El ciclo celular es G1 → S → G2 → M?',
  'Armame el ciclo celular',
  'Generá preguntas del ciclo de redacción: A → B',
  'Me explica como montar o ciclo: A → B',
  'Criar ciclo de revisão para explicar A → B',
  'Quiero estudiar el ciclo de lectura: A → B',
  'Armá el ciclo sobre cómo pasar de A → B',
  'No armes el ciclo celular: A → B'
 ])assert.equal(pedidoCiclo(frase),null,frase);
 assert.deepEqual(pedidoCiclo('Armame un ciclo celular: G1 → S → G2 → M'),
  {titulo:'Ciclo celular',titulos:['G1','S','G2','M'],cerrado:false});
});

test('rechaza retornos contradictorios, repeticiones y títulos inválidos',()=>{
 for(const pedido of [
  'Creá el ciclo celular abierto: G1 → S ↺',
  'Faz o ciclo de revisão aberto: A → B → A',
  'Generá el ciclo: A ↻ → B',
  'Generá el ciclo de redacción: A → B → B ↻',
  'Haceme el ciclo de lectura: A → → B',
  'Armame el ciclo de '+'x'.repeat(112)+': A → B',
  'Dibujá el ciclo de lectura: A → '+'y'.repeat(121)+' ↻'
 ])assert.ok(pedidoCiclo(pedido)?.error,pedido);
});

test('el dictado admite enumeraciones con un límite claro y conserva las consultas abiertas',()=>{
 for(const q of ['Armame el ciclo celular con las fases G1, S, G2 y M','Monte o ciclo celular com as etapas G1, S, G2 e M','Creá el ciclo celular: G1, S, G2, M'])
  assert.deepEqual(pedidoCiclo(q),{titulo:'Ciclo celular',titulos:['G1','S','G2','M'],cerrado:false});
 for(const q of ['Armame el ciclo celular, con sus detalles, en el mapa','Armame el ciclo: A, B, explicame su función','Armame el ciclo según el PDF, con fases y fechas'])
  assert.equal(pedidoCiclo(q),null);
});
