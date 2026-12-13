import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formas, fichas } from '../../../dist/tisulares/catalogo.js';
import { carregarCena, pintarMundo } from '../../../dist/tisulares/cena.js';
import { criarTomada, rodarTomada } from '../../../dist/tisulares/demonstracao.js';
import { cameraArena } from '../../../dist/tisulares/camera.js';

const requireCanvas = process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES ?
  createRequire(resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'package.json')) : createRequire(import.meta.url);
const { createCanvas, Image, loadImage } = requireCanvas('@napi-rs/canvas');
globalThis.Image = class extends Image {
  set src(url) {super.src = url.startsWith('file:') ? fileURLToPath(url) : url;}
  get src() {return super.src;}
};

const saida = resolve(process.argv[2] || 'Atlas-Viral-Tisulares-1080p60.mp4');
await mkdir(dirname(saida),{recursive:true});
const w = 1920, h = 1080, chao = 868, fps = 60;
const tela = createCanvas(w,h), ctx = tela.getContext('2d');
const anterior = createCanvas(w,chao), cxAntes = anterior.getContext('2d');
ctx.imageSmoothingQuality = 'high';
const ffmpeg = spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba',
  '-s',w+'x'+h,'-r',String(fps),'-i','pipe:0','-an','-c:v','libx264','-preset','veryfast',
  '-threads','4','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',saida],{stdio:['pipe','inherit','inherit']});
const fim = once(ffmpeg,'exit');
let numero = 0;
for (const forma of formas) {
  const f = fichas[forma.id], recursos = await carregarCena(forma,u => loadImage(fileURLToPath(u)));
  for (let i = 0; i < 3; i++) {
    const t = criarTomada(forma,i), m = t.mundo, n = Math.round(t.duracao * fps);
    const cam = cameraArena(m,w/chao,true);
    const panoramica = createCanvas(w,h), sobre = panoramica.getContext('2d');
    sobre.fillStyle = '#211c23';sobre.fillRect(0,chao,w,h-chao);
    sobre.fillStyle = f.cor;sobre.fillRect(56,chao+41,5,105);
    sobre.fillStyle = '#e4d1bf';sobre.font = '600 21px sans-serif';sobre.fillText(f.local.toLocaleUpperCase('pt-BR'),85,chao+63);
    sobre.font = 'italic 52px serif';sobre.fillStyle = '#fff1df';sobre.fillText(f.nome,82,chao+129);
    sobre.fillStyle = '#fff0df';sobre.font = '600 40px sans-serif';sobre.fillText(t.titulo,880,chao+73);
    sobre.fillStyle = '#d5c6c7';sobre.font = '26px sans-serif';sobre.fillText(t.nota,881,chao+122,977);
    sobre.fillStyle = '#473c45';sobre.fillRect(0,h-6,w,6);
    const nivel = sobre.createLinearGradient(0,chao-100,0,chao);
    nivel.addColorStop(0,'rgba(36,23,31,0)');nivel.addColorStop(1,'rgba(33,28,35,.25)');
    sobre.fillStyle = nivel;sobre.fillRect(0,chao-101,w,101);
    for (let j = 0; j < n; j++) {
      rodarTomada(t);
      ctx.save();ctx.beginPath();ctx.rect(0,0,w,chao);ctx.clip();
      ctx.setTransform(w/cam.w,0,0,chao/cam.h,-cam.x*w/cam.w,-cam.y*chao/cam.h);
      pintarMundo(ctx,m,recursos);ctx.restore();
      if (numero && j < 9) {
        ctx.globalAlpha = (9-j)/10;ctx.drawImage(anterior,0,0);ctx.globalAlpha = 1;
      }
      if (j === n - 1) cxAntes.drawImage(tela,0,0,w,chao,0,0,w,chao);
      ctx.drawImage(panoramica,0,0);
      ctx.fillStyle = f.cor;ctx.fillRect(0,h-6,w*(numero+(j+1)/n)/9,6);
      if (!ffmpeg.stdin.write(tela.data())) await once(ffmpeg.stdin,'drain');
    }
    numero++;
    console.log(f.nome,'·',t.titulo,'·',n,'quadros ·',m.acertos,'acertos');
  }
}
ffmpeg.stdin.end();
const [codigo] = await fim;
if (codigo !== 0) throw Error('FFmpeg terminou com código ' + codigo);
