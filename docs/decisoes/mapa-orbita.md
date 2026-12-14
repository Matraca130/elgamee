# Ciclos e sequências em órbita

Em **Hablar con IA** ou no Tutor, peça um ciclo com palavras comuns. A proposta mostra **Vista orbital** antes da confirmação. Ao aceitar, o mapa abre o percurso e recolhe os ramos novos que contêm somente etapas. Para uma sequência já existente, use **Órbita** junto ao zoom. O botão aparece quando a página tem um percurso com pelo menos dois passos.

## Leitura e edição

A órbita é uma visualização dos nós. Em percursos longos, até seis etapas resumem os passos consecutivos. O agrupamento usa ramos, locais e hospedeiros quando disponíveis. Toque na etapa para ler os nomes completos, ver notas, entrar em um subciclo e voltar. Use o seletor para mudar de via. **Ver todo** mostra o percurso por extenso, **Reproducir** percorre as etapas e **Practicar** oculta os próximos nomes até a revelação.

**Editar** abre o editor original do ciclo ou o modo **Secuencia**. Tocar no nome de um passo no detalhe localiza a palavra no mapa. O menu da sequência livre permite mudar o nome e indicar se ela volta ao início. A órbita mostra o retorno quando há esse vínculo ou indicação explícita de fechamento. As posições da órbita são calculadas ao abrir. A leitura e a prática dispensam gravar outro mapa.

## Integração

A IA pode propor várias vias com um cabeçalho comum. Em `- Ciclo > Ruta breve: Leer → Escribir → Repasar ↺` e `- Ciclo > Ruta larga: Leer → Escribir → Corregir → Repasar ↺`, os três termos comuns usam os mesmos IDs. Um detalhe ordenado como `- Ciclo > Escribir > Borrador → Revisión` conserva outra sequência. A proposta admite até 120 passos por via e até 160 ações no conjunto. Pedidos maiores podem ser divididos em subciclos.

Confira a prévia isolada, o aceite em uma ação, a seleção de vias, os dados após reabrir e a distribuição no celular com `node --test tests/mapa-orbita*.test.mjs tests/mapa-ciclos-ia.test.mjs tests/mapa-secuencias-datos.test.mjs tests/mapa-tutor-ciclo-edicion.test.mjs`. Para ver um exemplo sem alterar a página atual, abra `mapa-mental.html?orbita=hidatidosis`.
