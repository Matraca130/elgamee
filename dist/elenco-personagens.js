export const registros = new Map();
export const tracosCorteMucosa = new Map([
 ['ancylostoma-dentes',{nome:'Dentes de Ancylostoma',capsula:'dentes'}],
 ['necator-placas',{nome:'Placas de Necator',capsula:'placas'}],
 ['corpo-base-jejuno',{nome:'Corpo-base no jejuno',capsula:null}]
]);
function registrar(familia, tipo, linhas) {
  for (const [id, nome, aparencia = {}] of linhas) {
    registros.set(id, { id, nome, familia, tipo, aparencia });
  }
}
registrar('Toxoplasmose', 'gato', [
  ['gato', 'Gato final', { gato: 'final' }], ['gato-base', 'Gato', { gato: 'base' }]
]);
registrar('Toxoplasmose', 'oocisto', [
  ['oocisto', 'Oocisto I → II'], ['oocisto-base','Corpo-base',{ nivelMorfologia:0 }],
  ['crescente', 'Oocisto com Crescente', { crescente: true }]
]);
registrar('Toxoplasmose', 'estudo', [
  ['taquizoito', 'Taquizoíto I', { celula: '02-4' }],
  ['taquizoito-ii', 'Taquizoíto II', { celula: '02-5' }],
  ['cisto', 'Cisto tecidual', { celula: '02-3' }]
]);
registrar('Toxocaríase', 'ovo', [
  ['toxocara', 'Ovo no solo · olhos pequenos', { fase: 0, ovo: 'b' }],
  ['ovo-original','Ovo · olhar original',{ fase:0, ovo:'a' }],
  ['ovo-fosco','Ovo · sem olhos',{ fase:0, ovo:'c' }],
  ['ovo-larvado', 'Ovo com larva', { fase: 1, ovo: 'b' }]
]);
registrar('Toxocaríase', 'larva', [
  ['larva', 'Larva', { fase: 2 }], ['larva-folha', 'Larva com Casca de folha', { fase: 2, adaptacao: 'folha' }],
  ['larva-sulco','Larva com Trilha do sulco',{ fase:2, adaptacao:'sulco' }]
]);
registrar('Toxocaríase', 'companheiro', [
  ['farejador', 'Farejador', { nome: 'farejo' }], ['broto', 'Broto do jardim', { nome: 'broto' }]
]);
registrar('Tricuríase', 'trichuris', [['ovo-trichuris', 'Trichuris · ovo embrionado']]);
registrar('Influenza', 'influenza', [
  ['influenza', 'Estilete I · Broto', { crista: 'base' }], ['jade', 'Estilete II · Lâmina', { crista: 'jade', ha: 1, na: 1 }],
  ['expansao', 'Estilete III · Talho', { crista: 'expansao', ha: 1, na: 1 }],
  ['coral', 'Estilete IV · Serrilha', { crista: 'coral', ha: 1, na: 1 }]
]);
registrar('VSR', 'vsr', [
  ['vsr', 'VSR'], ['confluencia', 'VSR com Confluência', { confluence: true }]
]);
registrar('Rancho de Chagasico', 'rancho', [
  ['chagasico', 'Chagasico', { celula: '05-1' }], ['amastigota', 'Amastigota', { celula: '05-2' }],
  ['tripomastigota', 'Tripomastigota', { celula: '05-3' }], ['epimastigota', 'Epimastigota', { celula: '05-4' }],
  ['barbeiro', 'Barbeiro', { celula: '05-5' }], ['senhora', 'Senhora do chinelo', { celula: '05-7' }],
  ['armadilha', 'Armadilha', { celula: '05-9' }]
]);
registrar('Defesas e chefes', 'defesa', [
  ['celula','Célula',{ modelo:'cell' }], ['patrulha','Patrulha',{ modelo:'patrol' }],
  ['vigia','Vigia da mucosa',{ modelo:'watch' }], ['traqueia','Defesa da traqueia',{ modelo:'airway' }],
  ['macrofago','Macrófago alveolar',{ modelo:'lungs' }], ['correntes','Vigia das correntes',{ modelo:'vsrWatch' }],
  ['bronquiolar','Defesa bronquiolar',{ modelo:'vsrBronchi' }]
]);
registrar('Auxiliares da base', 'auxiliar', [
  ['dane','Dane',{ especie:'hbv' }], ['eco','Eco',{ especie:'hmpv' }],
  ['iris','Íris',{ especie:'hiv' }], ['zizi','Zizi',{ especie:'denv' }],
  ['pingo','Pingo',{ especie:'hav' }], ['cora','Cora',{ especie:'hcv' }],
  ['delta','Delta',{ especie:'hdv' }], ['nilo','Nilo',{ especie:'hev' }],
  ['brisa','Brisa',{ especie:'flu' }], ['nimbo','Nimbo',{ especie:'rsv' }],
  ['prisma','Prisma',{ especie:'adeno' }], ['halo','Halo',{ especie:'cov' }]
]);
