import { toxocaraChapter } from './toxocara.js';
import { formasOocisto } from './morfologia-oocisto.js';
import { pesosRaridade, sortearCartas } from './sorteios.js';

const pergunta = (topic, level, q, answers, note) => ({ topic, level, q, answers, note });
const ambiente = (q, answers, note) => pergunta('Transmissão ambiental', 'Ciclo', q, answers, note);
const tecidos = (q, answers, note) => pergunta('Formas nos tecidos', 'Morfologia', q, answers, note);
const felinos = (q, answers, note) => pergunta('Ciclo nos felinos', 'Ciclo', q, answers, note);
const diagnostico = (q, answers, note) => pergunta('Toxoplasmose congênita', 'Diagnóstico', q, answers, note);

export const perguntasToxo = {
  ambiente: [
    ambiente('Qual forma de Toxoplasma pode ser ingerida com carne malpassada?',
      ['Cisto tecidual com bradizoítos', 'Oocisto recém-eliminado pelo gato', 'Ovo embrionado'],
      'A carne pode conter cistos teciduais. Na água ou no solo contaminados, a forma associada à transmissão é o oocisto esporulado.'),
    ambiente('Qual exposição corresponde à transmissão ambiental de Toxoplasma?',
      ['Ingestão de água com oocistos esporulados', 'Picada de um mosquito', 'Inalação de cistos do músculo'],
      'Oocistos esporulados em material contaminado podem ser ingeridos com água, solo ou alimentos.'),
    ambiente('Como uma ave pode participar do ciclo de Toxoplasma?',
      ['Como hospedeiro intermediário com cistos nos tecidos', 'Como hospedeiro definitivo que elimina oocistos', 'Como vetor obrigatório'],
      'Aves e mamíferos podem abrigar cistos teciduais. Felinos são os hospedeiros definitivos.')
  ],
  felinos: [
    ...formasOocisto['oocisto-i'].questions,
    felinos('Qual forma pode estar nos tecidos de um roedor ingerido por um felino?',
      ['Bradizoítos em cisto tecidual', 'Oocistos dentro de ovos de helminto', 'Tripomastigotas metacíclicos'],
      'O cisto tecidual da presa é uma via pela qual o felino pode adquirir Toxoplasma.'),
    felinos('Por que os felinos são hospedeiros definitivos de Toxoplasma?',
      ['A reprodução sexuada ocorre no intestino do felino', 'Só os felinos podem abrigar cistos teciduais', 'O felino atua como vetor por picada'],
      'A classificação decorre da reprodução sexuada no hospedeiro. O oocisto eliminado amadurece no ambiente.')
  ],
  tecidos: [
    tecidos('Qual forma se multiplica rapidamente na fase aguda da toxoplasmose?',
      ['Taquizoíto', 'Bradizoíto em cisto tecidual', 'Oocisto esporulado'],
      'O taquizoíto está associado à multiplicação rápida. Bradizoítos persistem em cistos teciduais.'),
    tecidos('Que forma está dentro do cisto tecidual de Toxoplasma?',
      ['Bradizoíto', 'Oocisto', 'Ovo embrionado'],
      'Os bradizoítos ficam protegidos pela parede do cisto em tecidos como músculo e cérebro.'),
    tecidos('Qual par de estruturas distingue um oocisto esporulado de um cisto tecidual?',
      ['Esporocistos no oocisto e bradizoítos no cisto tecidual', 'Bradizoítos no oocisto e esporocistos no cisto tecidual', 'Ovos em ambos'],
      'O oocisto esporulado contém dois esporocistos. O cisto tecidual contém bradizoítos.'),
    tecidos('Por qual via Toxoplasma pode passar da gestante ao feto?',
      ['Via transplacentária', 'Picada de inseto', 'Pela pele íntegra do feto'],
      'A transmissão congênita pode ocorrer pela placenta. O diagnóstico da infecção materna e a investigação fetal respondem a perguntas diferentes.')
  ]
};

const pratica = [
  diagnostico('Que sorologia inicia a investigação de suspeita de infecção materna recente por Toxoplasma?',
    ['IgG e IgM específicas', 'IgE total e IgG para rubéola', 'IgA total isolada'],
    'A investigação começa com IgG e IgM específicas. A interpretação depende do momento da coleta e pode exigir confirmação.'),
  diagnostico('Como interpretar IgM anti-Toxoplasma positiva isolada na gestação?',
    ['Interpretar o painel e confirmar conforme o caso', 'Datá-la sempre como infecção recente', 'Confirmar a infecção fetal com esse resultado'],
    'IgM pode persistir depois da infecção. A datação exige interpretação do conjunto de resultados.'),
  diagnostico('Que exame pode investigar a infecção fetal após uma suspeita de infecção materna aguda?',
    ['PCR para Toxoplasma no líquido amniótico', 'IgG materna isolada', 'Exame visual do líquido amniótico'],
    'A PCR procura DNA do parasito no líquido amniótico. A sorologia materna informa sobre a gestante.'),
  diagnostico('Que classes de anticorpos próprias do recém-nascido podem ajudar na investigação de toxoplasmose congênita?',
    ['IgM e IgA específicas', 'IgE total isolada', 'IgG materna isolada'],
    'IgM e IgA não atravessam a placenta. A interpretação neonatal considera idade da coleta, possibilidade de contaminação pelo sangue materno e testes complementares.'),
  pergunta('Toxoplasmose ocular', 'Diagnóstico', 'Que manifestação ocular pode aparecer na toxoplasmose congênita?',
    ['Retinocoroidite', 'Catarata traumática', 'Conjuntivite por irritação'],
    'A retinocoroidite pode surgir mais tarde após transmissão congênita. A toxoplasmose adquirida após o nascimento também pode atingir o olho.')
];

const locais = [
  { name: 'Solo sombreado', task: 'Derrote as defesas e chegue ao marco do solo.', label: 'Marco do solo', banco: 'ambiente' },
  { name: 'Quintal do felino', task: 'Vença as defesas do quintal e alcance a passagem.', label: 'Marco do quintal', banco: 'felinos',
    postoCrescente: { x: 109, y: 225, label: 'Crescente dourado', hint: 'Desafio de ataque · à direita da entrada' } },
  { name: 'Passagem intestinal', task: 'Abra caminho para os tecidos. Cada terceiro disparo libera um pulso.',
    label: 'Marco dos tecidos', banco: 'tecidos',
    postoFelino: { x: 104, y: 224, label: 'Marca do Gato', hint: 'Avatar opcional · à direita da entrada' } }
];

const stages = toxocaraChapter.stages.map(({ question, choices, ...arena }, index) => ({
  ...arena, ...locais[index]
}));

export const toxoplasmoseChapter = {
  id: 'toxoplasmose', title: 'Toxoplasmose', short: 'Toxoplasmose',
  lead: 'Jogue como o Oocisto de Toxoplasma gondii. Acerte as perguntas para equipar as evoluções que saírem no sorteio.',
  stages, stats: toxocaraChapter.stats, bosses: {}, review: {}, practice: pratica,
  win: 'Você completou o percurso de Toxoplasmose. +25 moedas.'
};

export function sortearDesenvolvimentosToxo(cartas, aleatorio = Math.random) {
  return sortearCartas(cartas, 5, carta => pesosRaridade[carta.rarity] *
    (carta.kind === 'parasite-form' ? (carta.level === 1 ? 10 : 16) : 1), aleatorio);
}
