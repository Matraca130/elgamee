// Presentation only: the game changes rooms exactly once, while the canvas is covered.
export const duracaoPassagem = (reduzido) => reduzido ? .32 : 1.19;
const limitar = (t) => Math.max(0, Math.min(1, t));
const suavizar = (t) => t * t * (3 - 2 * t);
const revelarPor = .28;
const inicioCobertura = .50;
const coberturaCompleta = .88;

export function partidaArena(tempo, reduzido = false, passagem = false) {
 const duracao = duracaoPassagem(reduzido);
 const t = limitar(tempo / duracao);
 const movimento = suavizar(limitar(t / coberturaCompleta));
 return {
  completa: tempo >= duracao,
  opacidade: reduzido ? 0 : suavizar(limitar((t - inicioCobertura) / (coberturaCompleta - inicioCobertura))),
  deriva: reduzido || passagem ? 0 : Math.sin(Math.PI * 2 * t) * 16 * movimento,
  avanço: reduzido ? 0 : movimento * (passagem ? 72 : 157),
  rastro: reduzido || passagem ? 0 : suavizar(limitar(t / .19)) * (1 - suavizar(limitar((t - .72) / .16)))
 };
}

export function chegadaArena(idade, reduzido = false) {
 if(reduzido || idade < 0) return 0;
 return 1 - suavizar(limitar(idade / revelarPor));
}
