import { criarAlvo, criarMundo, normalizar, passoFixo, passoMundo } from './mundo.js';

const roteiros = {
  trichinella:[
    ['Punho de fibra','A espiral se comprime antes de empurrar o alvo.',[],[401,288],[[477,288]],3.0],
    ['Pernas de fibra','A arrancada carrega o soco seguinte.',['pernas'],[357,288],[[515,288]],3.25],
    ['Dois punhos em leque','Braço extra e fibra elástica alcançam dois alvos no mesmo golpe.',['pernas','braco-extra','fibra-elastica'],[400,288],[[512,252],[512,324]],3.55]
  ],
  taenia:[
    ['Uma proglote dispara','A placa ganha cor antes de soltar a lâmina.',[],[419,280],[[555,277]],2.65],
    ['Mais proglotes','A fita cresce. Duas placas disparam de pontos diferentes.',['proglotes'],[413,303],[[558,282],[561,317]],3.15],
    ['Lâminas de retorno e laço','As lâminas voltam. Fechar a volta permite recolher a fita.',['proglotes','retorno'],[525,280],[[478,280],[589,247],[567,347]],4.55]
  ],
  echinococcus:[
    ['Disparo rápido','Um toque separa o pequeno orbe do corpo de olhos azuis.',[],[394,287],[[527,283]],2.4],
    ['Vesículas-filhas','Segure para carregar. As vesículas se formam dentro da esfera.',['vesiculas'],[391,292],[[572,280],[579,314]],3.15],
    ['Ruptura comandada','Parede e vesículas combinam a onda com os disparos secundários.',['vesiculas','parede'],[388,289],[[553,284],[551,249],[558,320]],3.7]
  ]
};

export function tomadas(forma) {return roteiros[forma.id];}
export function criarTomada(forma, indice = 0, reduzido = false) {
  const [titulo,nota,tracos,[x,y],posicoes,duracao] = tomadas(forma)[indice];
  const alvos = posicoes.map(([ax,ay],i) => criarAlvo(ax,ay,i,420));
  const equipados = forma.id === 'taenia' && indice === 1 ? [] : tracos;
  return {forma, indice, titulo, nota, duracao,
    mundo:criarMundo(forma,{tracos:equipados,x,y,alvos,reduzido,modo:'demonstracao'}), quadro:0};
}

function aproximar(j,x,y,fator = 1) {
  const dir = normalizar(x-j.x,y-j.y);
  return dir && Math.hypot(x-j.x,y-j.y)>1.4 ? {x:dir.x*fator,y:dir.y*fator} : {x:0,y:0};
}

export function rodarTomada(t) {
  const m = t.mundo, j = m.jogador, q = t.quadro, s = q * passoFixo;
  const i = t.indice;
  let mov, mira = {x:1,y:0}, atacando = false, dash = false, especial = false;
  if (t.forma.id === 'trichinella') {
    if (i === 0) {
      if (s < .38) mov = aproximar(j,416,288,.42);
      atacando = (q >= 34 && q < 41) || (q >= 85 && q < 92);
      if (s > 2.10) {mov = aproximar(j,407,271,.46);mira = {x:.65,y:-.76};}
    } else if (i === 1) {
      if (s > .2 && s < 1.25) mov = aproximar(j,448,288,.65);
      dash = q === 39;
      atacando = q >= 58 && q < 67 || q >= 111 && q < 121;
      if (s > 2.23) {mov = aproximar(j,417,314,.68);mira = {x:.9,y:-.42};}
    } else {
      if (s < .43) mov = aproximar(j,416,288,.5);
      atacando = q >= 43 && q < 51 || q >= 107 && q < 116;
      especial = q === 95;
      if (q > 140 && q < 164) mov = aproximar(j,443,288,.6);
      if (q >= 165 && q < 173) atacando = true;
    }
  } else if (t.forma.id === 'taenia') {
    if (i === 1 && q === 12) m.tracos.add('proglotes');
    if (i === 2) {
      const raio = 47, cx = 478, cy = 280;
      if (s >= .24 && s <= 2.65) {
        const ang = Math.min(2*Math.PI,(s-.24)*2*Math.PI/2.20);
        mov = aproximar(j,cx+raio*Math.cos(ang+.045),cy+raio*Math.sin(ang+.045));
      }
      mira = {x:1,y:-.13};
      atacando = q >= 27 && q < 34 || q >= 87 && q < 94 || q >= 204 && q < 212;
      especial = q === 151;
    } else {
      if (s < .68) mov = aproximar(j,i===0?439:451,i===0?280:286,.55);
      mira = {x:1,y:i===0?-.025:.035};
      atacando = q >= 31 && q < 38 || q >= 96 && q < 103;
    }
  } else {
    const alvo = m.alvos[0];
    mira = {x:alvo.x-j.x,y:alvo.y-j.y};
    if (i === 0) {
      atacando = q >= 35 && q < 39 || q >= 83 && q < 87;
      if (s > 1.88) {mov = aproximar(j,379,277,.46);mira = {x:-.76,y:-.65};}
    } else {
      if (s < .75) mov = aproximar(j,412,282,.46);
      atacando = q >= 25 && q < 95;
      especial = i === 2 && q === 113;
      if (s > 2.65) {mov = aproximar(j,398,300,.48);mira = {x:.55,y:.84};}
    }
  }
  passoMundo(m,{mov,mira,atacando,dash,especial});
  t.quadro++;
}
