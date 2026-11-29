import { modeloOvoToxocara } from './arte-toxocara.js';

const contorno = '#351722';

export const modeloOvoTrichuris = {
  ...modeloOvoToxocara,
  pontos: { disparo: [32, 0] },
  frenteNoPlano: 0,
  pontoOrientado: undefined,
  desenharCamadas(ctx, pose, { guarda = 0 } = {}) {
    // Os tampões formam parte da silhueta em todos os quadros.
    for (const x of [-26, 26]) {
      ctx.beginPath();
      ctx.ellipse(x, 0, 7, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffdc9e';
      ctx.fill();
      ctx.strokeStyle = contorno;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    const casca = ctx.createLinearGradient(0, -16, 0, 16);
    casca.addColorStop(0, '#f8ce79');
    casca.addColorStop(.5, '#bc702f');
    casca.addColorStop(1, '#62313c');
    ctx.beginPath();
    ctx.moveTo(-24, -7);
    ctx.bezierCurveTo(-14, -20, 14, -20, 24, -7);
    ctx.quadraticCurveTo(27, 0, 24, 7);
    ctx.bezierCurveTo(14, 20, -14, 20, -24, 7);
    ctx.quadraticCurveTo(-27, 0, -24, -7);
    ctx.closePath();
    ctx.fillStyle = casca;
    ctx.fill();
    ctx.strokeStyle = contorno;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 10.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#733d38';
    ctx.fill();
    ctx.strokeStyle = '#f2ae62';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // A marca clara no interior é a larva enrolada.
    ctx.beginPath();
    ctx.moveTo(11, -4);
    ctx.bezierCurveTo(18, 5, 0, 9, -10, 4);
    ctx.bezierCurveTo(-20, -2, -8, -9, 2, -3 + pose.curva);
    ctx.strokeStyle = guarda > .6 ? '#fff6e4' : '#f4d192';
    ctx.lineWidth = 3.2;
    ctx.stroke();
  }
};

export function pintarCenarioBoca(ctx, arte, tamanho) {
  const altura = tamanho * arte.naturalHeight / arte.naturalWidth;
  ctx.fillStyle = '#39162a';
  ctx.fillRect(-tamanho / 2, 0, tamanho, tamanho);
  ctx.drawImage(arte, -tamanho / 2, (tamanho - altura) / 2, tamanho, altura);
}
