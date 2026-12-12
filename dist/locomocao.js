// Distância no chão para a mesma pata (ou forma do corpo) completar um ciclo.
export const comprimentosPassada = Object.freeze({
  gato: 56, oocisto: 64, ovo: 78, larva: 68, flutuante: 86
});

export function criarLocomocao() {
  return {
    fase: 0, faseAssinada: 0, intensidade: 0, impulsoVisual: 0, andando: false, vista: 'perfil',
    lado: 1, ladoVisual: 1, setorVisual: 0, giro: 0,
    direcaoX: 1, direcaoY: 0, olharX: 1, olharY: 0,
    alvoOlharX: 1, alvoOlharY: 0, rastroX: 1, rastroY: 0,
    frente: 1, lateral: 0, recuando: false
  };
}

const setores = 24;
const larguraSetor = 2*Math.PI/setores;
const margemDeSetor = Math.PI/120; // 1,5° de histerese em torno de cada troca.
const velocidadeAngular = 5 * Math.PI; // Uma vista de 15° por quadro a 60 Hz.
const amortecimento = .035;
const anguloCurto = a => Math.atan2(Math.sin(a), Math.cos(a));

// Freio exponencial na chegada e velocidade limitada nas inversões de 180°.
// Integramos os dois trechos do giro para a mesma virada durar igual em 30 ou 60 Hz.
function atualizarOlhar(estado, x, y, dt, reduzido) {
  const destino = Math.atan2(y,x);
  const atual = Math.atan2(estado.olharY,estado.olharX);
  let diferenca = anguloCurto(destino-atual);
  if (Math.abs(diferenca) > Math.PI - .02 && diferenca*estado.giro < 0) {
    diferenca += Math.sign(estado.giro)*2*Math.PI;
  }
  const restante = Math.abs(diferenca);
  const limite = velocidadeAngular*amortecimento;
  const constante = Math.min(dt,Math.max(0,(restante-limite)/velocidadeAngular));
  const falta = reduzido ? 0 : (restante-velocidadeAngular*constante)*Math.exp(-(dt-constante)/amortecimento);
  const angulo = destino - Math.sign(diferenca)*falta;
  estado.giro = Math.sign(diferenca)*Math.min(1,falta/(Math.PI/2));
  estado.olharX = Math.cos(angulo);
  estado.olharY = Math.sin(angulo);
  const desdeSetor = anguloCurto(angulo-estado.setorVisual*larguraSetor);
  if (Math.abs(desdeSetor) > larguraSetor/2 + margemDeSetor) {
    const setoresCruzados = Math.round((desdeSetor-Math.sign(desdeSetor)*margemDeSetor)/larguraSetor);
    estado.setorVisual = (estado.setorVisual+setoresCruzados+setores)%setores;
  }
  if (Math.abs(estado.olharX) > .24) estado.ladoVisual = Math.sign(estado.olharX);
}

// dx e dy são medidos depois de resolver paredes e colisões. A direção física
// do dash e a origem dos golpes continuam pertencendo ao motor da arena.
export function atualizarLocomocao(estado, dx, dy, dt, {
  comprimento = comprimentosPassada.gato, velocidade = 160, mira, suspenso = false, reduzido = false
} = {}) {
  if (!(dt > 0)) return estado;
  const distancia = Math.hypot(dx, dy);
  const andando = !suspenso && distancia > .001;
  estado.andando = andando;
  const amplitude = andando ? Math.min(1, distancia / (dt * velocidade)) : 0;
  estado.impulsoVisual += ((amplitude-estado.intensidade) - estado.impulsoVisual) * -Math.expm1(-dt * 22);
  estado.intensidade += (amplitude - estado.intensidade) * -Math.expm1(-dt * 21);
  if (!andando && estado.intensidade < .005) estado.intensidade = 0;
  if (andando) {
    estado.direcaoX = dx / distancia;
    estado.direcaoY = dy / distancia;
  }

  const moduloMira = mira ? Math.hypot(mira.x, mira.y) : 0;
  // O companheiro passa de um ombro ao outro aos poucos quando o jogador inverte.
  const atraso = -Math.expm1(-dt * 10);
  estado.rastroX += (estado.direcaoX - estado.rastroX) * atraso;
  estado.rastroY += (estado.direcaoY - estado.rastroY) * atraso;
  if (moduloMira || andando) {
    estado.alvoOlharX = moduloMira ? mira.x / moduloMira : estado.direcaoX;
    estado.alvoOlharY = moduloMira ? mira.y / moduloMira : estado.direcaoY;
  }
  const x = estado.alvoOlharX, y = estado.alvoOlharY;
  // Um intervalo próximo à diagonal conserva a vista anterior. Assim a mira
  // analógica pode oscilar nos 45 graus sem alternar dois desenhos inteiros.
  const eixo = Math.abs(y) - Math.abs(x);
  if (eixo > .14 || (eixo >= -.14 && estado.vista !== 'perfil')) {
    estado.vista = y < 0 ? 'costas' : 'frente';
  } else {
    estado.vista = 'perfil';
  }
  if (Math.abs(x) > .24) estado.lado = x < 0 ? -1 : 1;
  atualizarOlhar(estado,x,y,dt,reduzido);
  if (andando) {
    estado.frente = x * estado.direcaoX + y * estado.direcaoY;
    estado.lateral = x * estado.direcaoY - y * estado.direcaoX;
    if (estado.frente < -.32) estado.recuando = true;
    else if (estado.frente > -.12) estado.recuando = false;
    const passo = distancia / comprimento;
    estado.fase = (estado.fase + passo) % 1;
    const assinada = estado.faseAssinada + (estado.recuando ? -passo : passo);
    estado.faseAssinada = assinada - Math.floor(assinada);
  }
  return estado;
}
