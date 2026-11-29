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

## Ritmo e continuidade entre poses

Na passada, acompanhe o pé plantado em relação ao chão enquanto o peso do corpo passa sobre ele. O outro pé ganha altura antes do próximo contato. Numa virada interrompida ou numa freada, use a orientação e a fase da passada que o personagem já alcançou. Faça a próxima pose sair desse apoio. A silhueta deve continuar legível com uma única pintura por quadro.

No ataque, marque primeiro o instante em que o motor solta o efeito. Distribua o preparo antes dessa marca, acelere o gesto até a soltura e faça o corpo recuperar o equilíbrio depois. Uma peça flexível pode terminar o movimento depois do corpo se o ponto em que ela se prende continuar acompanhando a mesma pose. Escolha a peça a partir do desenho da forma.

Compare as duas versões lado a lado na velocidade da partida, com o mesmo percurso, direção, equipamento e escala. Se houver um tranco, pause no quadro em que o pé desliza, a peça perde o encaixe ou a orientação salta. No modo de movimento reduzido, confira se o aviso e o contato continuam legíveis com menor balanço e menos efeitos secundários. Guarde a comparação na ficha da forma e registre a ação e os comandos usados.

## Quando reavaliar o 3D

Experimente **3D pré-renderizado para sprites** se produzir e revisar combinações de ações e direções passar a dominar o trabalho. Compare o resultado com a pintura aprovada na escala real da arena e considere o custo dos sprites exportados. Uma futura câmera livre ou iluminação dinâmica indispensável à jogabilidade justificaria avaliar 3D em tempo real.

A aplicação está no [guia de animação do elenco](https://github.com/Matraca130/elgamee/blob/jogo/revisao-do-elenco/docs/decisoes/produzir-animacoes-do-elenco.md) e no [preparo das poses do Gato](https://github.com/Matraca130/elgamee/blob/jogo/revisao-do-elenco/art/elenco/README.md#corrigir-só-as-poses-intermediárias-do-gato).
