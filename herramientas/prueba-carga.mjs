// Prueba de carga del servidor: simula muchos jugadores en salas de 6, moviendo la bola y apuntando
// a la vez que se usa el ranking, y mide cuánto tardan en llegar los mensajes y cuánta CPU y RAM gasta.
//
//   node herramientas/prueba-carga.mjs                    (arranca su propio servidor con datos temporales)
//   node herramientas/prueba-carga.mjs --url http://host:puerto --pid 1234   (contra uno ya en marcha)
//   --niveles 60,300,600,1200   jugadores en cada escalón     --seg 15   duración de cada escalón
//
// ¡No la lances contra el servidor publicado! Cuenta como tráfico real.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir, cpus } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const WebSocket = createRequire(join(RAIZ, 'servidor/package.json'))('ws');

// ---------------------------------------------------------------- hilo que simula jugadores
if (!isMainThread) {
  const { url, salas, porSala, seg, hilo } = workerData;
  const lat = [], est = { enviados: 0, recibidos: 0, errores: 0, cierres: 0, conectados: 0 };
  const socks = [];
  const reloj = () => Number(process.hrtime.bigint() / 1000n) % 1e9 / 1000;   // ms con decimales (mismo reloj en todo el proceso)
  for (let s = 0; s < salas; s++) {
    const sala = `C${hilo}X${s}`.slice(0, 8);
    for (let j = 0; j < porSala; j++) {
      const ws = new WebSocket(url.replace(/^http/, 'ws') + '/api/ws?room=' + sala);
      ws.on('open', () => {
        est.conectados++;
        ws.send(JSON.stringify({ t: 'hello', name: 'Robot' + j }));
        if (j === 0) setTimeout(() => ws.send(JSON.stringify({ t: 'start', holes: [5, 6, 7] })), 800);
        // como un jugador cuya bola rueda todo el rato: 20 posiciones y 10 apuntados por segundo
        let k = Math.floor(Math.random() * 2);
        ws.tm = setInterval(() => {
          if (ws.readyState !== 1) return;
          k++;
          ws.send(JSON.stringify({ t: 'pos', x: reloj(), y: 0.11, z: Math.random() * 10, m: 1, vx: 1, vz: 2 })); est.enviados++;
          if (k % 2) { ws.send(JSON.stringify({ t: 'aim', a: 1, p: 0.5, y: 1, pi: 0.6, d: 5 })); est.enviados++; }
        }, 50);
      });
      ws.on('message', (d) => {
        est.paquetes = (est.paquetes || 0) + 1;
        const m = JSON.parse(d), ahora = reloj();
        for (const x of m.t === 'b' ? m.m : [m]) if (x.t === 'pos' && x.id !== ws.miId) { est.recibidos++; lat.push(ahora - x.x); }
        if (m.t === 'welcome') ws.miId = m.id;
      });
      ws.on('error', () => est.errores++);
      ws.on('close', () => { est.cierres++; clearInterval(ws.tm); });
      socks.push(ws);
    }
  }
  setTimeout(() => {
    for (const ws of socks) { clearInterval(ws.tm); try { ws.close(); } catch (e) { } }
    parentPort.postMessage({ lat, est });
  }, seg * 1000);
} else {
  // ---------------------------------------------------------------- hilo principal
  const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
  const niveles = arg('niveles', '60,300,600,1200').split(',').map(Number);
  const seg = +arg('seg', 15);
  let url = arg('url', ''), pid = +arg('pid', 0), srv = null, datos = null;
  if (!url) {
    const port = 21000 + Math.floor(Math.random() * 9000);
    datos = mkdtempSync(join(tmpdir(), 'h2k-carga-'));
    srv = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', join(RAIZ, 'servidor/src/index.js')], { env: { ...process.env, PORT: port, DATA_DIR: datos }, stdio: ['ignore', 'pipe', 'inherit'] });
    await new Promise((r) => srv.stdout.on('data', (d) => { if (String(d).includes('escuchando')) r(); }));
    url = 'http://127.0.0.1:' + port; pid = srv.pid;
  }
  // CPU y RAM del proceso del servidor (Linux: /proc)
  const ticks = () => { try { const f = readFileSync(`/proc/${pid}/stat`, 'utf8').split(') ')[1].split(' '); return +f[11] + +f[12]; } catch (e) { return NaN; } };
  const rssMB = () => { try { return Math.round(+/VmRSS:\s+(\d+)/.exec(readFileSync(`/proc/${pid}/status`, 'utf8'))[1] / 1024); } catch (e) { return NaN; } };
  const pct = (a, p) => a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))].toFixed(1) : '-';
  const hilos = Math.max(1, Math.min(8, cpus().length - 1));
  console.log(`Servidor ${url} · ${hilos} hilos simulando jugadores · ${seg} s por escalón\n`);
  console.log('jugadores  salas  conectados  mensajes/s (entran → posiciones entregadas)  latencia p50 / p95 / p99 (ms)  CPU servidor  RAM servidor  ranking p95 (ms)  errores');
  for (const n of niveles) {
    const salas = Math.ceil(n / 6), porHilo = Math.ceil(salas / hilos);
    const t0 = ticks(), w0 = Date.now();
    // a la vez, alguien mira el ranking 5 veces por segundo
    const rk = []; let rkOn = true;
    (async () => { while (rkOn) { const a = Date.now(); try { await (await fetch(url + '/api/social/rank?by=stars')).json(); rk.push(Date.now() - a); } catch (e) { } await new Promise((r) => setTimeout(r, 200)); } })();
    const res = await Promise.all(Array.from({ length: hilos }, (_, h) => new Promise((ok, mal) => {
      const s = Math.max(0, Math.min(porHilo, salas - h * porHilo));
      if (!s) return ok({ lat: [], est: { enviados: 0, recibidos: 0, errores: 0, cierres: 0, conectados: 0 } });
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: { url, salas: s, porSala: 6, seg, hilo: h } });
      w.once('message', ok); w.once('error', mal);
    })));
    rkOn = false;
    const cpu = (ticks() - t0) / 100 / ((Date.now() - w0) / 1000) * 100;   // % de un núcleo
    const lat = res.flatMap((r) => r.lat).sort((a, b) => a - b), e = res.reduce((a, r) => { for (const k in r.est) a[k] = (a[k] || 0) + r.est[k]; return a; }, {});
    rk.sort((a, b) => a - b);
    console.log(`${String(n).padStart(9)}  ${String(salas).padStart(5)}  ${String(e.conectados).padStart(10)}  ${String(Math.round(e.enviados / seg)).padStart(12)} → ${String(Math.round(e.recibidos / seg)).padEnd(13)}  ${(pct(lat, 0.5) + ' / ' + pct(lat, 0.95) + ' / ' + pct(lat, 0.99)).padEnd(29)}  ${(Math.round(cpu) + ' %').padStart(12)}  ${(rssMB() + ' MB').padStart(12)}  ${pct(rk, 0.95).padStart(16)}  ${e.errores}`);
    await new Promise((r) => setTimeout(r, 3000));    // que se cierren las salas antes del siguiente escalón
  }
  console.log('\nLatencia: lo que tarda la posición de un jugador en llegar a los demás de su sala (incluye la espera de hasta 50 ms del paquete).');
  console.log('CPU: % de un núcleo (100 % = un núcleo entero; Node usa uno para todo el juego).');
  if (srv) { srv.kill('SIGTERM'); rmSync(datos, { recursive: true, force: true }); }
  process.exit(0);
}
