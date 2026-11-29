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

## Quando reavaliar o 3D

Experimente **3D pré-renderizado para sprites** se produzir e revisar combinações de ações e direções passar a dominar o trabalho. Compare o resultado com a pintura aprovada na escala real da arena e considere o custo dos sprites exportados. Uma futura câmera livre ou iluminação dinâmica indispensável à jogabilidade justificaria avaliar 3D em tempo real.

A aplicação está no [guia de animação do elenco](https://github.com/Matraca130/elgamee/blob/jogo/revisao-do-elenco/docs/decisoes/produzir-animacoes-do-elenco.md) e no [preparo das poses do Gato](https://github.com/Matraca130/elgamee/blob/jogo/revisao-do-elenco/art/elenco/README.md#corrigir-só-as-poses-intermediárias-do-gato).
