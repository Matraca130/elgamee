# Revalidar os arquivos do Site com ETag

**Aceita · registrada em 17 de dezembro de 2026**

Esta decisão aplica a tarefa 1.1 do plano de performance do Atlas Viral. Ela muda só a entrega dos arquivos: jogabilidade, arte, textos, progresso e endereços continuam iguais.

## Contexto

Até a versão 235, o Worker respondia cada arquivo público com `Cache-Control: private, max-age=0, must-revalidate` e sem validador. O navegador precisava revalidar, mas não tinha como receber um 304, então cada visita baixava tudo de novo: 6,0 MB em `index.html`, 8,6 MB no teste de personagens (`testar-personagem.html`) e 5,1 MB no mapa mental.

Além disso, o Worker decodificava o base64 de cada arquivo a cada pedido com `Uint8Array.from` e uma função de mapeamento. Em `figuras-viradas.webp`, isso custava cerca de 110 ms por pedido.

## Decisão

- **ETag na publicação.** Ao final de `gerarPublicacao`, depois do índice offline e da meta `atlas-edicao`, cada arquivo recebe um `etag`. O valor são os 20 primeiros hexadecimais do SHA-256 dos bytes finais, entre aspas.
- **Revalidação com 304.** O Worker responde os arquivos estáticos com `Cache-Control: no-cache` e `ETag`. Se `If-None-Match` contém o ETag do arquivo, ele devolve 304 sem corpo. A comparação aceita listas separadas por vírgula, o prefixo `W/` e `*`. O 304 mantém `ETag`, `Cache-Control`, o CORS dos `.js` e as proteções de `mapa-vincular.html`.
- **Rotas que não mudam.** `/api/*`, `/mcp`, `/atlas/*`, `Atlas-Plan.zip` e `Atlas-Windows.bat` mantêm os cabeçalhos anteriores e não recebem ETag.
- **Decodificação única.** Cada arquivo é decodificado uma vez por instância do Worker, com um laço sobre `atob`, e guardado em um `Map`. As respostas do Site, o componente do ChatGPT e o ZIP do plano usam esses bytes. Cada resposta leva uma cópia, para que o corpo nunca compartilhe o buffer guardado. Com os 598 arquivos, o `Map` chega a 13,2 MB.
- **Prévia local fiel.** `scripts/preview.mjs` repassa ao Worker os cabeçalhos de GET e HEAD. Assim, `npm run dev` também responde 304. Os demais métodos seguem sem cabeçalhos nem corpo, como antes.

## Consequências

- A segunda visita revalida tudo e recebe 304. Na medição local, `index.html` caiu de 6,01 MB para 0,01 MB transferidos, o teste de personagens de 8,63 MB para 0,02 MB e o mapa de 5,08 MB para 0,07 MB.
- Na primeira visita ao teste de personagens, os arquivos que o `iframe` repete já voltam como 304: o total transferido caiu de 8,63 MB para 6,10 MB.
- Servir `figuras-viradas.webp` passou de cerca de 114 ms para 2 ms por pedido depois do primeiro.
- O `?v=` escrito à mão deixa de ser necessário para invalidar o cache. Isso permite unificar as URLs dos módulos do mapa na tarefa 4.1.
- Sem `private`, um cache compartilhado pode guardar os arquivos públicos, mas precisa revalidá-los a cada uso. Os dados da conta continuam em `/api/*` com `private, no-store`.
- O service worker do mapa continua usando o cache HTTP com `force-cache` e confere o SHA-256 de cada módulo. A instalação offline não muda.

## Arquivos

- `scripts/publicacao-atlas.mjs` calcula os ETags.
- `worker/index.js` decodifica uma vez e responde 304.
- `scripts/preview.mjs` repassa os cabeçalhos na prévia local.
- `tests/worker-cache.test.mjs` cobre ETag, 304, HEAD, 404, rotas preservadas, decodificação única, ZIP e componente do ChatGPT.

## Pendências

- Confirmar no Site oficial os cabeçalhos em produção (tarefa 1.0) e a revalidação depois da publicação.
- A compressão de texto fica para a tarefa 5.1.
