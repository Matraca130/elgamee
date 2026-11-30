import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { arquivosPublicos } from './arquivos-publicos.mjs';
import { fileURLToPath } from 'node:url';

const [, , destination] = process.argv;
if (!destination) throw new Error('Informe o diretório de saída para o GitHub Pages.');
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const output = resolve(destination);
if (output === resolve(dist, '..') || (output + '/').startsWith(dist)) {
  throw new Error('Exporte para um diretório separado do código do jogo.');
}
await mkdir(output, { recursive: true });
for (const file of await arquivosPublicos(dist)) {
  const from = join(dist, file);
  const to = join(output, file);
  await mkdir(dirname(to),{recursive:true});
  if (extname(file) === '.html') {
    const page = await readFile(from, 'utf8');
    await writeFile(to, page.replace('</head>', '<meta name="atlas-progresso-local">\n</head>'));
  } else {
    await copyFile(from, to);
  }
}
await copyFile(
  new URL('../docs/arte/elenco/dane-pulso-hd.mp4', import.meta.url),
  join(output, 'dane-pulso-hd.mp4'),
);
await writeFile(join(output, '.nojekyll'), '');
