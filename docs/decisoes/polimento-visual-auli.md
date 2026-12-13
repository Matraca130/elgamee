# Aplicar o Método de Auli ao polimento visual do jogo

**Aceita · 29 de novembro de 2026**

O criador aprovou o Método de Auli no Gato e pediu para estender o polimento
às animações e transições de todo o Atlas Viral, além da definição gráfica.
A [revisão das 51 opções do elenco](../contexto/revisao-auli-elenco.md)
é o ponto de partida, não um redesenho de todos os personagens.

- **Animação.** Usar o [padrão 2D aprovado](sprites-2d-do-elenco.md).
  Em uma troca de cena ou estado, manter a forma legível: antecipar,
  trocar no momento adequado e recuperar, sem sobrepor rostos/corpos
  incompatíveis. Separar efeitos cosméticos do relógio do jogo.
- **Transições.** Verificar em jogo a passagem entre arenas, a escolha de
  evolução, a troca de forma e a volta ao controle. Cada ajuste deve
  conservar tempos de decisão, entradas e resultados da campanha.
  Respeitar movimento reduzido e conferir o comportamento em tela pequena.
- **Nitidez.** Distinguir o número de pixels da tela, o tamanho real do
  Canvas e a resolução da pintura de origem. Testar em tela inteira com a
  mesma cena, sem tornar o jogo mais pesado que o orçamento de renderização.
  Ampliar um fundo existente não cria detalhe novo; a troca de arte
  precisa preservar o enquadramento e ser verificada separadamente.
- **Fora do escopo:** dano, inimigos ou progressão por motivos cosméticos.
  Após o teste, o criador autorizou substituir a mira manual da arena. O
  [círculo de alcance](testar-visuais-da-mira.md) passa a ser o padrão; o
  retículo anterior e a faixa continuam disponíveis para comparar no treino.

Registrar cada lote, evidência visual, versão publicada e limitações.
Um teste automatizado de lógica não substitui a avaliação dos quadros nem
equivale a um teste com toque num aparelho físico.
