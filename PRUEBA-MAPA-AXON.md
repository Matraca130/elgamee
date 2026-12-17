# Prueba: el mapa mental del juego sobre datos de Axon

Página de prueba que abre el mapa mental del juego con un tema armado
como los datos reales de Axon (tema → resúmenes → palabras clave →
subtemas, dominio BKT, conexiones del profesor y flashcards).
Todo pasa por un adaptador, así que más adelante se puede apuntar al
backend real de Axon cambiando sólo la conexión.

## Cómo abrirla

```bash
git switch mapa/axon-simulado
npm run dev
```

Después abrir <http://127.0.0.1:4173/mapa-axon.html>.
No hace falta `npm install`.

- Abajo a la izquierda aparece el estado: "Axon simulado · guardado".
- Los colores de las palabras clave son el dominio, con la misma escala
  del mapa de Axon: verde ≥ 80 %, amarillo ≥ 50 %, rojo < 50 %,
  violeta sin datos.
- "Com anotações" muestra la nota de cada palabra: dominio, flashcards,
  definición y las relaciones del profesor.
- Volver a empezar con los datos de ejemplo:
  `curl -X POST http://127.0.0.1:4173/axon-sim/sim/reset`
  y borrar el almacenamiento del sitio en el navegador.

## Qué es real y qué es simulado

| Parte | Estado |
|---|---|
| Editor del mapa | El mismo del juego (`mapa-mental.js`), sin cambios salvo la clave de guardado |
| Rutas y formas de datos | Las mismas que usa el mapa de Axon: `topic-progress`, `keywords`, `subtopics-batch`, `bkt-states`, `keyword-connections-batch`, `flashcards`, `student-custom-nodes`, `student-custom-edges` |
| Backend | Simulado en `scripts/axon-simulado.mjs`; los datos quedan en `.axon-simulado/estado.json` |
| Nodos y flechas que agrega el estudiante | Se guardan como `student_custom_nodes` / `student_custom_edges`, igual que en Axon |
| Libro completo (posiciones, notas, memoria) | Ruta **propuesta** `/student-topic-maps`; Axon no la tiene todavía |
| Datos de ejemplo | Toxoplasma gondii, inventados para la prueba |

La página no sincroniza con la cuenta del juego ni toca los mapas del
juego: usa otra clave en el navegador (`axon-mapa-v1-<tema>`).

## Tutor

Funcionan "ChatGPT · Copia manual", "IA del navegador" y "Buscar en mis
apuntes". "Mi ChatGPT" necesita abrir la página dentro de ChatGPT, y el
modo PC directo sólo existe en el sitio publicado del juego.

## Archivos

- `dist/mapa-axon.html`, `dist/mapa-axon.js`: página de prueba.
- `dist/mapa-axon-adaptador.js`: lectura y guardado contra Axon.
- `scripts/axon-simulado.mjs`: backend simulado (sólo en `npm run dev`).
- `tests/mapa-axon.test.mjs`: pruebas del adaptador.

## Versión para el celular (sin servidor)

`dist/mapa-axon-navegador.js` corre el mismo backend simulado dentro del
navegador (estado en localStorage). Se activa con
`<meta name="axon-sim-navegador">` en la página. La copia para abrir desde el
celular se armó así, a partir de `dist/`:

```
esbuild mapa-axon.js mapa-disco.js mapa-texturas.js --bundle --format=esm --splitting --target=es2022 --minify-whitespace --minify-syntax --entry-names='[name]' --chunk-names='parte-[hash]' --outdir=<salida>
```

más `index.html` (copia de `mapa-axon.html` con esa meta y un solo `estilo.css`
que junta las hojas de estilo en el mismo orden).
