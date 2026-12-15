// Modo desarrollo: npm run dev
//  - construye el juego sin comprimir y arranca el servidor en http://localhost:8080
//  - al guardar cualquier archivo de juego/ se reconstruye y la pestaña del navegador se recarga sola
//  - al guardar algo de servidor/src/ se reinicia el servidor
// Los datos (cuentas, ranking…) van a servidor/datos-dev/, separados de los de verdad.
import { watch } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { construir } from './construir.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = process.env.PORT || 8080;
const RECARGA = "new EventSource('/__recarga').onmessage=()=>location.reload()";

let srv = null;
function arrancar() {
  srv = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', join(RAIZ, 'servidor/src/index.js')], {
    stdio: 'inherit', env: { ...process.env, PORT, HOYO_DEV: '1', DATA_DIR: join(RAIZ, 'servidor/datos-dev'), STATIC_DIR: join(RAIZ, 'dist') }
  });
}
async function reconstruir(porque) {
  try {
    const r = await construir({ dev: true, recarga: RECARGA });
    console.log(`↻ ${porque ? porque + ' · ' : ''}reconstruido en ${r.ms} ms`);
    if (srv) srv.kill('SIGUSR2');
  } catch (e) { console.error('✘ ' + e.message); }
}
// agrupa varios cambios seguidos (el editor a veces guarda dos veces)
const conPausa = (fn, ms = 120) => { let t = null, ult = ''; return (n) => { ult = n || ult; clearTimeout(t); t = setTimeout(() => fn(ult), ms); }; };

await reconstruir();
arrancar();
const rehacer = conPausa((f) => reconstruir(f));
watch(join(RAIZ, 'juego'), { recursive: true }, (_, f) => rehacer(f && f.replace(/\\/g, '/')));
watch(join(RAIZ, 'herramientas/orden.txt'), () => rehacer('orden.txt'));
watch(join(RAIZ, 'servidor/src'), { recursive: true }, conPausa((f) => { console.log(`↻ ${f || 'servidor'} · reiniciando el servidor`); srv.once('exit', arrancar); srv.kill('SIGTERM'); }));
console.log(`\nAbre http://localhost:${PORT}  (Ctrl+C para salir)\n`);
process.on('SIGINT', () => { srv && srv.kill('SIGTERM'); process.exit(0); });
