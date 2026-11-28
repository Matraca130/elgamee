export const pesosRaridade = { common: 3, rare: 1, epic: .55, legendary: .22 };

export function sortearCartas(cartas, quantidade, peso, aleatorio = Math.random) {
  const disponiveis = [...new Map(cartas.map(carta => [carta.id, carta])).values()]
    .map(carta => ({ carta, peso: peso(carta) }))
    .filter(item => item.peso > 0);
  const sorteadas = [];
  while (disponiveis.length && sorteadas.length < quantidade) {
    const total = disponiveis.reduce((soma, item) => soma + item.peso, 0);
    let escolha = aleatorio() * total;
    const indice = disponiveis.findIndex(item => (escolha -= item.peso) < 0);
    sorteadas.push(disponiveis.splice(indice, 1)[0].carta);
  }
  return sorteadas;
}
