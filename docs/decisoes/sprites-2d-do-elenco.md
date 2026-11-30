# Usar sprites 2D no elenco do Atlas Viral

**Aceita · 28 de novembro de 2026**

## Contexto

O Atlas Viral usa câmera de ângulo fixo e tem pinturas 2D aprovadas para o elenco. O Gato é a referência para preservar o desenho em viradas, ataques, metamorfoses e combinações de equipamentos. A prioridade é que as poses sejam legíveis na arena e que os controles respondam bem no navegador, inclusive no celular.

## Decisão

- Manter **sprites 2D quadro a quadro com animação por camadas** como padrão. Usar as pinturas aprovadas nas poses principais. Acrescentar quadros onde o apoio, o volume ou a silhueta mudam de modo perceptível, como na arrancada, na virada, no ataque e na metamorfose.
- Interpolar movimentos de peças quando isso preservar o desenho. Reutilizar o corpo para variações de olhos, cauda, asas, manto e outros traços compatíveis. Respeitar encaixes e oclusão em cada vista. Manter a resposta de movimento e mira enquanto o corpo completa a transição, com o efeito do golpe ligado à marca de soltura.
- Usar IA de imagem para propor poses ou retocar um trecho específico, guiada pelas pinturas aprovadas e pelos quadros vizinhos. Conferir proporções, marcas, volume, apoio, pivô e encaixes antes de incorporar o quadro ao atlas. Guardar a referência e identificar a célula corrigida para que outra pessoa consiga repetir o processo.

## Validação e aprendizado

Ao avaliar novos quadros, compare a versão atual e a modificada com a mesma duração, tamanho na arena e sequência de comandos. No Gato, experimente a virada de frente para costas, a inversão no meio da curva e o recuo com mira fixa. Confira o apoio das patas e, quando equipado, se o laser sai da íris visível.

Para avaliar desempenho, repita a comparação em uma arena cheia num celular representativo dos aparelhos mais modestos que queremos atender. Observe o tempo entre toque e primeira resposta, o tempo dos quadros e os engasgos. Os sprites reduzem o trabalho de renderizar o personagem a partir de geometria em tempo real. A quantidade e as dimensões dos quadros carregados influenciam a memória de texturas, e camadas transparentes sobrepostas também custam processamento. Registre o tamanho dos atlas e, quando disponível, a memória medida.

Registre na revisão do personagem a data, a forma e a ação, o commit ou a versão jogável, o aparelho e o navegador, o que mudou, o resultado e o que ficou pendente. Vincule a demonstração quando houver. Use esses resultados para escolher quais ajustes reaproveitar no elenco.

O [piloto de retoque das viradas do Gato final](https://github.com/Matraca130/elgamee/pull/27) já registrou como corrigir setores específicos e validar a mira na arena. A comparação controlada de quadros extras e resposta ao toque em aparelho físico continua pendente.

## Fórmula aprovada no Gato final (29 de novembro de 2026)

**Método de Auli. Padrão obrigatório para todo novo personagem do Atlas Viral** e referência para o polimento do elenco existente. O criador
aprovou o Gato corrigido em [PR #30](https://github.com/Matraca130/elgamee/pull/30)
e no [treino oficial](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html?arma=laser&asas=1&manto=1#gato)
(Site v28). Reaproveite o método, não a arte, o número de ângulos ou a anatomia do Gato.

1. Comece pelas poses-chave 2D nítidas da arte aprovada: frente, perfil, costas
   e três-quartos nas direções que a forma realmente usa. Preserve identidade,
   volume, apoios e pivôs entre elas.
2. **Uma pose coerente por quadro.** Nas viradas, projete uma única pintura
   coerente ou desenhe uma pose intermediária própria. Pode interpolar posição
   e movimento de partes que preservam seu contorno; nunca use mistura de duas
   pinturas para esconder olhos, focinhos ou silhuetas duplicados. Se a forma
   perder leitura, corrija o desenho que falhou antes de gerar mais quadros.
3. Separe corpo, equipamentos e efeitos. Cada olho visível tem marca e máscara
   na pose ativa. A cor vem do traço equipado e não muda com direção ou fase:
   no Gato, o laser deixa toda íris visível vermelha, e o disparo só muda o brilho.
   Um olho ocluído não deve aparecer. Valide a cor e a origem do disparo como
   requisitos separados. Aplique o mesmo princípio a outras marcas de estado.
4. Antes de publicar, compare a sequência quadro a quadro e em movimento,
   no tamanho real da arena em tela pequena, com traços desligados, isolados
   e combinados. Confira as duas direções, as fases da passada, a virada e o
   ataque. Use pixels renderizados no navegador para verificar cor e oclusão,
   além dos testes de lógica; um tiro que acerta não aprova a arte. Registre o
   resultado e o que não foi testado fisicamente.

O [ensaio em Canvas usado no piloto](https://github.com/Matraca130/elgamee/blob/e20aa92a92e6fc8302196e76ae166c9de82cb28a/tests/gato-rosto-render.html)
validou 128 amostras de cor nas íris em ambos os lados e nas oito fases relevantes.
Ele é um modelo de teste, não uma exigência de copiar a contagem para outros personagens.

Na revisão do elenco existente, priorize uma falha observável por forma e
registre o que foi comparado, corrigido ou mantido. Diferencie uma defesa
que deve ficar fixa de um personagem ou efeito que parou por erro. Para
experimentar mira ou ataque, mantenha a referência atual disponível e
apresente as variações como opções de teste até a escolha do criador.

## Replay da arena

O criador aprovou as animações das três formas tisulares na v54. As nove tomadas executam o mesmo passo de simulação, desenho e combate do treino. [PR #74](https://github.com/Matraca130/elgamee/pull/74) · [Arena](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/tisulares.html?modo=demonstracao)

1. **Fixe uma sequência executável.** Guarde o estado inicial, com forma, estágio, evoluções e posições do personagem e dos alvos. Fixe a semente quando houver sorteio. Registre os comandos por passo da simulação, com percurso, mira, ataque, esquiva e soltura quando fizerem parte da ação. Escolha uma sequência que passe da locomoção à ação e volte à locomoção ou ao repouso. Repita com o golpe básico, um traço isolado e a combinação quando existirem.
2. **Compare a pintura na partida.** Rode a mesma sequência antes e depois, pela câmera do jogo, na mesma escala. Confira a leitura em velocidade normal e, quadro a quadro, o apoio dos pés ou da sombra, a continuidade da silhueta na virada e o encaixe da peça que atinge ou dispara. Guarde a prévia aprovada renderizada pelo motor.
3. **Confira o resultado no mesmo roteiro.** Verifique as marcas relevantes para a ação, como o passo e o ponto de soltura ou contato, o alvo e a quantidade de acertos. No movimento reduzido, compare também o resultado do combate. Na ficha, vincule a revisão aprovada, o roteiro, o teste e a prévia. Confirme em controle livre as transições em que o jogador pode mudar de ideia.

| Exemplo da v54 | Marca conferida |
| --- | --- |
| Trichinella | O soco básico toca aos 150 ms, com o punho estendido. O golpe elástico duplo alcança dois alvos no mesmo passo e conta um contato quando os dois punhos encontram o mesmo alvo. |
| Tênia adulta | A lâmina volta à proglote de origem. O laço fechado atinge a defesa cercada. |
| Echinococcus | Com as duas evoluções da terceira tomada, ocorre um ricochete antes da ruptura comandada, que lança três vesículas. |

O [roteiro das nove tomadas](https://github.com/Matraca130/elgamee/blob/184d879fffe9a3c2c878be095c679c3a63182004/dist/tisulares/demonstracao.js) fixa as posições, os traços e os comandos de cada tomada. Os [testes da arena](https://github.com/Matraca130/elgamee/blob/184d879fffe9a3c2c878be095c679c3a63182004/tests/tisulares-arena.test.mjs) executam o roteiro e conferem os acertos, a vida dos alvos e as marcas de cada combinação. Use os tempos e os limites próprios da forma que está animando.

## Quando reavaliar o 3D

Experimente **3D pré-renderizado para sprites** se produzir e revisar combinações de ações e direções passar a dominar o trabalho. Compare o resultado com a pintura aprovada na escala real da arena e considere o custo dos sprites exportados. Uma futura câmera livre ou iluminação dinâmica indispensável à jogabilidade justificaria avaliar 3D em tempo real.

A aplicação está no [guia de animação do elenco](https://github.com/Matraca130/elgamee/blob/jogo/revisao-do-elenco/docs/decisoes/produzir-animacoes-do-elenco.md) e no [preparo das poses do Gato](https://github.com/Matraca130/elgamee/blob/jogo/revisao-do-elenco/art/elenco/README.md#corrigir-só-as-poses-intermediárias-do-gato).
