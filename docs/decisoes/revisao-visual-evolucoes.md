# Consultar e aprovar evoluções visuais

**Fluxo aceito · 28 de novembro de 2026**

O criador pediu que a equipe consulte decisões anteriores e mostre o que muda no avatar antes de aplicar uma evolução. Uma peça pode modificar forma, quantidade ou posição das antenas. As escolhas de arte e de progressão voltam para a memória do projeto.

## Revisão antes de implementar

1. Consulte o MemPalace com `npm run contexto -- semantica "tema"` e confira as decisões originais. Se o índice semântico estiver indisponível, use `npm run contexto -- buscar "tema"` e `npm run contexto -- retomar "tema"`.
2. Identifique a revisão jogável e a aparência atual. Mostre o avatar de base ao lado da alternativa aplicada e compare as duas no tamanho da arena. Em uma troca de peças, mostre o momento em que a peça antiga sai e a nova aparece.
3. Confirme com o criador a opção visual antes de implementá-la. Leve ao criador divergências que mudem uma decisão anterior. Registre a referência aprovada, a vaga, o que a peça substitui ou acrescenta e o momento da partida em que ela entra.
4. Atualize a decisão versionada e as instruções vigentes quando uma regra mudar. O corpus do MemPalace incorpora esses documentos e reindexa quando o conteúdo muda.

## Autorização de registro

Quando o criador pedir para gravar uma decisão no MemPalace, o pedido autoriza registrar a decisão e publicar o registro e as instruções correspondentes em pull request no repositório público Matraca130/elgamee.

## Direção visual aprovada e opções de teste

O criador aprovou a direção apresentada nas duas pranchas. A escolha exata do rosto, das peças equipadas e do timing deve ser confirmada na comparação na escala de jogo.

- **Ovo de Toxocara.** Na prancha “Atlas Viral · A Referência, B Olhar Menor, C Sem Olhos”, A reinterpreta o olhar atual ao lado de B, olhos menores, e C, casca sem olhos. Em B, testar também uma pálpebra neutra e brilho mais fosco. A casca e a paleta permanecem comparáveis. A animação proposta para B usa apoio, impulso, giro e pouso, com pouca deformação na casca. Avaliar a leitura na arena antes de escolher o rosto.
- **Avatar viral.** Na prancha “Base, Troca, Expansão, Reconfiguração”, a base tem três hastes. Troca mantém os pontos de encaixe e muda o formato das pontas. Expansão acrescenta duas hastes laterais curtas a uma variante equipada. Reconfiguração troca o conjunto por duas lâminas coral e funciona como alternativa. A quantidade de hastes representa o desenho da peça. Raridade e quantidade de vagas seguem as regras de jogo aplicáveis.
- **Progressão proposta.** Na oferta de evolução da arena, mostrar lado a lado o estado equipado e o resultado da carta. A troca substitui uma peça na mesma vaga. Uma melhoria posterior pode acrescentar encaixes visuais nessa peça. A configuração com duas lâminas é uma escolha alternativa. A peça facetada retoma a proposta visual já mostrada para hepatite A. Essas formas e suas animações são recursos fictícios de jogo.
- **Animação proposta.** Reutilizar o controlador `Personagem2D` da revisão com personagens articulados. Criar um clipe curto para a troca, a partir da pose atual, com preparação, recolhimento, encaixe e acomodação. Marcar o encaixe como evento do clipe para sincronizar a troca da camada e o brilho localizado. Acompanhar o movimento do ovo pelo giro e pela sombra de contato. Revisar no estúdio e na arena com teclado e mouse e com dois toques.

Referências de produção na revisão dos protótipos. [Padrão de personagens](https://github.com/Matraca130/elgamee/blob/99bf977f3bd517908cba0023e6651ebcc15714a3/docs/decisoes/criacao-de-personagens.md) · [Animação da influenza](https://github.com/Matraca130/elgamee/blob/99bf977f3bd517908cba0023e6651ebcc15714a3/docs/decisoes/animacao-influenza.md)

## Pranchas originais

- [Atlas egg expressions and movement study.png](../arte/referencias/ovo-toxocara-expressoes-e-movimento.png)
- [Atlas Mascot Crest Variations.png](../arte/referencias/influenza-antenas-intercambiaveis.png)
