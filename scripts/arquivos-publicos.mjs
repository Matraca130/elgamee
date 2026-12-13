import { readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';

const extensoes = new Set(['.html','.css','.js','.webp']);

// Só as pastas de conteúdo público são percorridas. O Worker compilado também
// reside em dist/ e não deve entrar na sua própria tabela de arquivos.
export async function arquivosPublicos(dist, pasta = '') {
  const arquivos = [];
  for (const entrada of await readdir(join(dist,pasta),{withFileTypes:true})) {
    const nome = pasta ? pasta + '/' + entrada.name : entrada.name;
    if (entrada.isFile() && extensoes.has(extname(nome))) arquivos.push(nome);
    if (entrada.isDirectory() && (nome === 'personajes-estudio' || nome === 'tisulares' || pasta.startsWith('tisulares'))) {
      arquivos.push(...await arquivosPublicos(dist,nome));
    }
  }
  return arquivos.sort();
}
