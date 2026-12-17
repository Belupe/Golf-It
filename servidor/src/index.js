// Hoyo 2000 — servidor (Node.js). Sirve la web y la API en el mismo dominio:
//   /                 el juego (carpeta dist/, se crea con «npm run build»)
//   /api/...          ranking, cuentas, comunidad, torneo, retos (SQLite)
//   /api/ws?room=X    salas en línea (WebSocket)
// Variables de entorno: PORT (8080), DATA_DIR (./datos), STATIC_DIR (../dist)
import http from 'node:http';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Community, abrirBaseDeDatos } from './comunidad.js';
import { getRoom, salasAbiertas, setBuild } from './salas.js';
import { readFileSync } from 'node:fs';
import { crearApi } from './api.js';
import { cargarEstaticos, servirEstatico } from './estaticos.js';

const AQUI = dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.PORT || 8080;
const DATA_DIR = process.env.DATA_DIR || join(AQUI, '..', 'datos');
const STATIC_DIR = process.env.STATIC_DIR || join(AQUI, '..', '..', 'dist');
const MAX_BODY = 1024 * 1024;

const sql = abrirBaseDeDatos(process.env.DB_FILE || join(DATA_DIR, 'hoyo2000.sqlite'));
const api = crearApi(new Community(sql));
let estaticos = cargarEstaticos(STATIC_DIR);
// versión de la web (la escribe herramientas/construir.mjs). Los jugadores con otra versión recargan la página.
const leerVersion = () => { try { return JSON.parse(readFileSync(join(STATIC_DIR, 'version.json'), 'utf8')).build || ''; } catch (e) { return ''; } };
let BUILD = leerVersion(); setBuild(BUILD);
console.log(`Web: ${estaticos.size} archivos de ${STATIC_DIR}`);

// detrás de Cloudflare o de un proxy, la IP real viene en una cabecera
const ipDe = (req) => String(req.headers['cf-connecting-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket.remoteAddress || 'x').trim();

async function leerCuerpo(req) {
  const trozos = []; let n = 0;
  for await (const t of req) { n += t.length; if (n > MAX_BODY) throw Object.assign(new Error('demasiado grande'), { status: 413 }); trozos.push(t); }
  return Buffer.concat(trozos);
}

const server = http.createServer(async (req, res) => {
  try {
    const path = req.url.split('?')[0];
    if (path === '/healthz') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, salas: salasAbiertas(), version: BUILD })); return; }
    if (path === '/api/version') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify({ build: BUILD })); return; }
    if (DEV && path === '/__recarga') { res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); res.write(': hola\n\n'); oyentes.add(res); req.on('close', () => oyentes.delete(res)); return; }
    if (!path.startsWith('/api')) return servirEstatico(estaticos, req, res);
    const body = req.method === 'POST' || req.method === 'PUT' ? await leerCuerpo(req) : undefined;
    const r = await api(new Request('http://' + (req.headers.host || 'localhost') + req.url, { method: req.method, headers: { 'content-type': req.headers['content-type'] || '' }, body }), ipDe(req));
    const cab = Object.fromEntries(r.headers); cab['cache-control'] = cab['cache-control'] || 'no-store';
    const buf = Buffer.from(await r.arrayBuffer());
    res.writeHead(r.status, cab); res.end(buf);
  } catch (e) {
    if (!e.status) console.error(e);
    if (!res.headersSent) res.writeHead(e.status || 500, { 'content-type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
    res.end(e.status ? e.message : 'Error del servidor');
  }
});

// WebSocket de las salas
const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024, perMessageDeflate: false });
server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname !== '/api/ws') { socket.destroy(); return; }
  const room = (url.searchParams.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (!room) { socket.write('HTTP/1.1 400 Bad Request\r\n\r\n'); socket.destroy(); return; }
  const protocolVersion = Math.max(1, Math.min(20, Math.round(+url.searchParams.get('prog') || 1)));
  wss.handleUpgrade(req, socket, head, (ws) => {
    ws.vivo = true; ws.on('pong', () => { ws.vivo = true; });
    getRoom(room, protocolVersion).join(ws, protocolVersion);
  });
});
// cierra las conexiones muertas (móvil que pierde la cobertura, pestaña cerrada de golpe…)
setInterval(() => { for (const ws of wss.clients) { if (!ws.vivo) { ws.terminate(); continue; } ws.vivo = false; try { ws.ping(); } catch (e) { } } }, 10000).unref();

// Modo desarrollo (npm run dev): herramientas/dev.mjs reconstruye la web y avisa con la señal SIGUSR2;
// el servidor la vuelve a leer y recarga las pestañas abiertas.
const DEV = process.env.HOYO_DEV === '1', oyentes = new Set();
if (DEV) process.on('SIGUSR2', () => { estaticos = cargarEstaticos(STATIC_DIR); BUILD = leerVersion(); setBuild(BUILD); for (const r of oyentes) r.write('data: recarga\n\n'); });

server.listen(PORT, () => console.log(`Hoyo 2000 escuchando en http://localhost:${PORT}`));

const cerrar = () => { console.log('Cerrando…'); wss.clients.forEach((ws) => ws.close(1001, 'reinicio')); server.close(() => { sql.close(); process.exit(0); }); setTimeout(() => process.exit(0), 3000).unref(); };
process.on('SIGTERM', cerrar); process.on('SIGINT', cerrar);
