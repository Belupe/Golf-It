// Sirve la web ya construida (carpeta dist/). Usa las versiones .br/.gz creadas al construir si el navegador las acepta.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2'
};

// Carga todo en memoria al arrancar (la web pesa poco) para responder sin tocar el disco
export function cargarEstaticos(dir) {
  const archivos = new Map();
  if (!existsSync(dir)) return archivos;
  const recorrer = (d) => {
    for (const n of readdirSync(d)) {
      const f = join(d, n);
      if (statSync(f).isDirectory()) { recorrer(f); continue; }
      if (n.endsWith('.br') || n.endsWith('.gz')) continue;
      const ruta = '/' + relative(dir, f).split(sep).join('/');
      const cuerpo = readFileSync(f);
      const a = { cuerpo, tipo: TIPOS[extname(n)] || 'application/octet-stream', etag: '"' + createHash('sha1').update(cuerpo).digest('base64url').slice(0, 20) + '"' };
      if (existsSync(f + '.br')) a.br = readFileSync(f + '.br');
      if (existsSync(f + '.gz')) a.gz = readFileSync(f + '.gz');
      // los archivos con huella en el nombre (juego.3fa9c1.js) no cambian nunca: caché de un año
      a.cache = /\.[0-9a-f]{8,}\.(js|css)$/.test(n) ? 'public, max-age=31536000, immutable'
        : /\.(png|ico|svg|woff2)$/.test(n) ? 'public, max-age=604800' : 'no-cache';
      archivos.set(ruta, a);
    }
  };
  recorrer(dir);
  return archivos;
}

export function servirEstatico(archivos, req, res) {
  let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (ruta.endsWith('/')) ruta += 'index.html';
  let a = archivos.get(ruta);
  if (!a && !extname(ruta)) a = archivos.get('/index.html');      // cualquier ruta sin extensión -> el juego
  if (!a) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); res.end('No existe'); return; }
  const cab = { 'content-type': a.tipo, 'cache-control': a.cache, etag: a.etag, vary: 'Accept-Encoding', 'x-content-type-options': 'nosniff' };
  if (req.headers['if-none-match'] === a.etag) { res.writeHead(304, cab); res.end(); return; }
  const acepta = String(req.headers['accept-encoding'] || '');
  let cuerpo = a.cuerpo;
  if (a.br && /\bbr\b/.test(acepta)) { cuerpo = a.br; cab['content-encoding'] = 'br'; }
  else if (a.gz && /\bgzip\b/.test(acepta)) { cuerpo = a.gz; cab['content-encoding'] = 'gzip'; }
  cab['content-length'] = cuerpo.length;
  res.writeHead(200, cab);
  res.end(req.method === 'HEAD' ? undefined : cuerpo);
}
