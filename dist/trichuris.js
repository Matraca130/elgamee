const especie = 'Trichuris trichiura';

export const perguntasIniciaisTrichuris = [
  {
    id: 'trichuris-ovo', especie, pagina: 3, level: 'Básica', topic: 'Morfologia',
    q: 'Ao microscópio, qual formato aponta para um ovo de Trichuris trichiura?',
    answers: ['Casca alongada com um tampão em cada extremidade.', 'Casca com uma face plana e outra convexa.', 'Casca irregular e grossa, coberta de saliências.'],
    note: 'O ovo lembra um barril pequeno. Os dois tampões polares aparecem nas extremidades da casca.'
  },
  {
    id: 'trichuris-ingestao', especie, pagina: 3, level: 'Básica', topic: 'Transmissão',
    q: 'Qual forma de Trichuris inicia a infecção ao chegar pela boca?',
    answers: ['O ovo embrionado, com a larva no interior.', 'O ovo recém-eliminado nas fezes.', 'O verme adulto.'],
    note: 'O ovo sai nas fezes ainda sem embrião. Ele se desenvolve no solo e chega ao próximo hospedeiro já embrionado.'
  },
  {
    id: 'trichuris-fezes', especie, pagina: 8, level: 'Intermediária', topic: 'Diagnóstico',
    q: 'Qual achado é típico de tricuríase em um exame de fezes?',
    answers: ['Ovos com dois tampões polares.', 'Larvas rabditoides.', 'Cistos com quatro núcleos.'],
    note: 'Na tricuríase, o exame de fezes costuma encontrar ovos. A larva rabditoide é o achado típico de Strongyloides stercoralis.'
  }
];

const eclosao = {
  id: 'trichuris-eclosao', especie, pagina: 3, level: 'Básica', topic: 'Ciclo biológico',
  q: 'O ovo foi deglutido. Em que região a larva sai da casca?',
  answers: ['No intestino delgado.', 'Na boca.', 'Nos pulmões.'],
  note: 'A boca é a porta de entrada. A larva eclode no intestino delgado e depois segue ao intestino grosso. O adulto vive principalmente no ceco.'
};

export const trichurisChapter = {
  id: 'trichuris', title: 'Tutorial de parasitos', short: 'Tutorial',
  group: 'Atlas Viral · Parasitos intestinais',
  lead: 'Acerte uma pergunta inicial para desbloquear o ovo de Trichuris e atravesse a boca.',
  stats: { hp: 100, speed: 182, attack: 19, interval: .61, delay: .55, dash: .19, cooldown: 2.1, damageTaken: 1 },
  entryQuestions: perguntasIniciaisTrichuris,
  practice: [...perguntasIniciaisTrichuris, eclosao],
  stages: [{
    name: 'Boca', form: 'Ovo embrionado', label: 'Deglutição',
    task: 'Atravesse a língua até a garganta. Use o dash para passar pela saliva.',
    caption: 'Role sobre a língua até a garganta.',
    spawn: { x: 0, y: 502 }, x: 0, y: 277, tone: '#a34a59',
    rx: 253, ry: 149, checkpointRadius: 29,
    targets: [], patrols: false,
    mucus: [{ x: 0, y: 394, rx: 97, ry: 24 }],
    surface: { speedFactor: .64, label: 'Saliva · movimento mais lento' },
    question: eclosao
  }],
  bosses: {}, review: {}, winCoins: 0,
  win: 'O ovo sai da boca inteiro. A larva eclode no intestino delgado. No ceco, a forma jovem prende a ponta fina na mucosa enquanto amadurece. Esse gesto inspira Alinhavar.'
};
