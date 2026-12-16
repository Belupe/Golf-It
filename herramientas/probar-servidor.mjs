// Prueba el servidor de verdad: lo arranca en un puerto libre con una base de datos temporal y hace
// lo mismo que haría el juego (cuenta, ranking, hoyos de la comunidad y una sala con dos jugadores).
//   node herramientas/probar-servidor.mjs
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const WebSocket = createRequire(join(RAIZ, 'servidor/package.json'))('ws');
const PORT = 20000 + Math.floor(Math.random() * 20000), BASE = `http://localhost:${PORT}/api`;
const datos = mkdtempSync(join(tmpdir(), 'h2k-'));
const srv = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', join(RAIZ, 'servidor/src/index.js')], { env: { ...process.env, PORT, DATA_DIR: datos, HOYO_AUSENTE_MS: '1500' }, stdio: ['ignore', 'pipe', 'inherit'] });
let fallos = 0;
const ok = (c, m) => { if (c) console.log('✔ ' + m); else { console.error('✘ ' + m); fallos++; } };
const post = async (p, b) => { const r = await fetch(BASE + p, { method: 'POST', body: JSON.stringify(b) }); return { st: r.status, j: await r.json().catch(() => null) }; };
const fin = (code) => { srv.kill('SIGTERM'); rmSync(datos, { recursive: true, force: true }); process.exit(code); };
setTimeout(() => { console.error('✘ El servidor no ha respondido a tiempo'); fin(1); }, 30000).unref();

await new Promise((res) => srv.stdout.on('data', (d) => { if (String(d).includes('escuchando')) res(); }));
try {
  ok((await (await fetch(BASE + '/ping')).text()) === 'ok', '/api/ping');
  // cuentas
  const reg = await post('/social/acc_register', { user: 'Prueba_1', pass: 'secreto1', save: '{"coins":5}' });
  ok(reg.st === 200 && reg.j.session, 'crear cuenta');
  ok((await post('/social/acc_register', { user: 'prueba_1', pass: 'secreto1' })).st === 409, 'no deja repetir usuario');
  ok((await post('/social/acc_login', { user: 'Prueba_1', pass: 'mal-mal' })).st === 403, 'contraseña incorrecta');
  const log = await post('/social/acc_login', { user: 'Prueba_1', pass: 'secreto1' });
  ok(log.st === 200 && log.j.save === '{"coins":5}', 'entrar y recuperar la partida');
  ok((await post('/social/acc_save', { session: log.j.session, save: '{"coins":9}', at: Date.now() })).j.ok, 'guardar la partida');
  ok((await post('/social/acc_load', { session: log.j.session })).j.save === '{"coins":9}', 'cargar la partida');
  // ranking
  const pid = 'a'.repeat(24), token = 'b'.repeat(20);
  const me = await post('/social/me', { pid, token, name: 'Ana', stars: 30, hio: 2, holes: 12 });
  ok(me.st === 200 && /^[A-Z0-9]{6}$/.test(me.j.code), 'registrar jugador en el ranking');
  ok((await post('/social/me', { pid, token: 'x'.repeat(20) })).st === 403, 'la clave del jugador se comprueba');
  const rank = await (await fetch(`${BASE}/social/rank?by=stars&pid=${pid}`)).json();
  ok(rank.top.length === 1 && rank.top[0].v === 30 && rank.me.pos === 1, 'ranking de estrellas');
  // comunidad
  const data = Buffer.from('HOYO20' + 'x'.repeat(40)).toString('base64');
  const add = await post('/holes', { title: 'Mi hoyo', author: 'Ana', par: 3, robot: 2, theme: 1, data });
  ok(add.st === 200 && add.j.id, 'publicar un hoyo');
  ok((await post('/holes', { title: 'Mi hoyo', author: 'Ana', par: 3, robot: 2, theme: 1, data })).st === 409, 'no deja publicar el mismo hoyo dos veces');
  const list = await (await fetch(BASE + '/holes')).json();
  ok(list.holes.length === 1, 'lista de hoyos');
  ok((await (await fetch(BASE + '/holes/' + add.j.id)).json()).data === data, 'descargar un hoyo');
  ok((await post('/career/check', { code: 'NO-ES' })).st === 403, 'el código de administrador se comprueba');
  // sala en línea con dos jugadores
  const { room } = await (await fetch(BASE + '/new')).json();
  const abrir = () => new Promise((res, rej) => {
    const ws = new WebSocket(`ws://localhost:${PORT}/api/ws?room=${room}`), cola = [], esperas = [];
    ws.on('message', (d) => { const m = JSON.parse(d); const i = esperas.findIndex((e) => e.t === m.t); if (i >= 0) esperas.splice(i, 1)[0].res(m); else cola.push(m); });
    ws.espera = (t) => { const i = cola.findIndex((m) => m.t === t); if (i >= 0) return Promise.resolve(cola.splice(i, 1)[0]); return new Promise((r2) => esperas.push({ t, res: r2 })); };
    ws.mandar = (o) => ws.send(JSON.stringify(o));
    ws.on('open', () => res(ws)); ws.on('error', rej);
  });
  const a = await abrir(), b = await abrir();
  const ida = (await a.espera('welcome')).id, idb = (await b.espera('welcome')).id;
  ok(ida && idb && ida !== idb, 'dos jugadores entran en la sala');
  a.mandar({ t: 'hello', name: 'Ana' }); b.mandar({ t: 'hello', name: 'Bea' });
  a.mandar({ t: 'start', holes: [5, 6] });
  ok((await b.espera('begin')).holes.join() === '5,6', 'el anfitrión empieza la partida');
  // alguien entra con la partida empezada: espera al siguiente hoyo y no hace esperar a nadie
  const cc = await abrir(); await cc.espera('welcome'); cc.mandar({ t: 'hello', name: 'Cris' });
  let stc; do stc = await cc.espera('state'); while (!stc.players.some((p) => p.name === 'Cris'));
  ok(stc.players.find((p) => p.name === 'Cris').waiting === true && stc.t0 > 0, 'quien entra a mitad de hoyo espera al siguiente');
  cc.close(); await new Promise((r) => setTimeout(r, 300));
  a.mandar({ t: 'bump', to: idb, vx: 3, vz: -1 });
  const bump = await b.espera('bump');
  ok(bump.vx === 3 && bump.vz === -1 && bump.id === ida, 'el choque entre bolas llega al otro jugador');
  a.mandar({ t: 'ping', c: 123 });
  ok((await a.espera('pong')).c === 123, 'el latido (ping) responde');
  a.mandar({ t: 'holed', strokes: 2 }); b.mandar({ t: 'holed', strokes: 4 });
  const he = await a.espera('holeEnd');
  ok(he.players.find((p) => p.id === idb).scores[0] === 4, 'acaba el hoyo con las puntuaciones');
  // un jugador que deja de responder (móvil bloqueado, sin red) no hace esperar a los demás
  let bg; do bg = await a.espera('begin'); while (bg.idx !== 1);
  a.mandar({ t: 'holed', strokes: 3 });
  const t0 = Date.now(), fin = await a.espera('holeEnd');
  ok(Date.now() - t0 < 6000 && fin.players.find((p) => p.id === idb).scores[1] >= 2, 'un jugador ausente no hace esperar al resto');
  a.close(); b.close();
  // web
  const web = await fetch(`http://localhost:${PORT}/`);
  ok(web.status === 200 || web.status === 404, 'la web responde' + (web.status === 404 ? ' (sin construir: ejecuta npm run build)' : ''));
} catch (e) { console.error(e); fallos++; }
console.log(fallos ? `\n${fallos} problema(s).` : '\nServidor: todo bien.');
fin(fallos ? 1 : 0);
