// Construye el juego. No publica nada: solo crea archivos en este ordenador.
//
//   npm run build            -> dist/            (la web que sirve el servidor: comprimida y con caché)
//                               salida/hoyo2000.html (todo en un archivo, para abrirlo sin servidor)
//   node herramientas/construir.mjs --dev   -> igual, pero sin comprimir el código (más rápido y fácil de depurar)
//
// El orden de los archivos está en herramientas/orden.txt (el mismo que usa CONSTRUIR.bat).
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { brotliCompressSync, gzipSync, constants as Z } from 'node:zlib';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (r) => readFileSync(join(RAIZ, r), 'utf8');
const huella = (t) => createHash('sha256').update(t).digest('hex').slice(0, 10);

export async function construir({ dev = false, recarga = '' } = {}) {
  const t0 = Date.now();
  const orden = leer('herramientas/orden.txt').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  for (const f of orden) if (!existsSync(join(RAIZ, f))) throw new Error('No existe ' + f + ' (está en herramientas/orden.txt)');

  // 1) un solo archivo, igual que CONSTRUIR.bat
  mkdirSync(join(RAIZ, 'salida'), { recursive: true });
  writeFileSync(join(RAIZ, 'salida/hoyo2000.html'), orden.map(leer).join(''));

  // 2) la web: HTML + CSS + three.js + código del juego en archivos aparte con huella en el nombre
  const de = (pre) => orden.filter((f) => f.startsWith(pre));
  const html = (n) => leer(orden.find((f) => f.endsWith(n)));
  const css = de('juego/css/').map(leer).join('\n');
  const three = de('juego/librerias/').map(leer).join('\n');
  let js = de('juego/js/').map(leer).join('');
  // versión de esta construcción: el servidor la manda al entrar en una sala y, si no coincide, el juego se recarga solo
  const build = huella(js + css + three);
  js = js.replace("'__BUILD__'", JSON.stringify(build));
  if (!dev) {
    const { transform } = await import('esbuild');
    js = (await transform(js, { minify: true, target: 'es2019', legalComments: 'none', charset: 'utf8' })).code;
  }
  const dist = join(RAIZ, 'dist');
  rmSync(dist, { recursive: true, force: true }); mkdirSync(dist, { recursive: true });
  const nombres = {};
  for (const [n, ext, txt] of [['estilos', 'css', css], ['three-r160', 'js', three], ['juego', 'js', js]]) {
    nombres[n] = `${n}.${huella(txt)}.${ext}`;
    writeFileSync(join(dist, nombres[n]), txt);
  }
  let index = html('01-cabecera.html') +
    `<link rel="stylesheet" href="${nombres.estilos}">\n` +
    html('02-pantallas.html') +
    `<script src="${nombres['three-r160']}"></script>\n<script src="${nombres.juego}"></script>\n` +
    (recarga ? `<script>${recarga}</script>\n` : '') +
    html('03-final.html');
  writeFileSync(join(dist, 'index.html'), index);
  writeFileSync(join(dist, 'version.json'), JSON.stringify({ build }));
  for (const f of readdirSync(join(RAIZ, 'juego/publico'))) copyFileSync(join(RAIZ, 'juego/publico', f), join(dist, f));

  // 3) versiones comprimidas (el servidor manda la que acepte el navegador)
  if (!dev) {
    for (const f of readdirSync(dist)) {
      if (!/\.(html|js|css|webmanifest|svg)$/.test(f)) continue;
      const buf = readFileSync(join(dist, f));
      writeFileSync(join(dist, f + '.br'), brotliCompressSync(buf, { params: { [Z.BROTLI_PARAM_QUALITY]: 11, [Z.BROTLI_PARAM_SIZE_HINT]: buf.length } }));
      writeFileSync(join(dist, f + '.gz'), gzipSync(buf, { level: 9 }));
    }
  }
  const kb = (n) => Math.round(readFileSync(join(dist, n)).length / 1024);
  return { ms: Date.now() - t0, juegoKB: kb(nombres.juego), brKB: dev ? 0 : kb(nombres.juego + '.br') };
}

if (process.argv[1] && basename(process.argv[1]) === 'construir.mjs') {
  const dev = process.argv.includes('--dev');
  construir({ dev }).then((r) => {
    console.log(`Hecho en ${r.ms} ms: dist/ (código ${r.juegoKB} KB${r.brKB ? `, ${r.brKB} KB comprimido` : ''}) y salida/hoyo2000.html`);
  }).catch((e) => { console.error('✘ ' + e.message); process.exit(1); });
}
