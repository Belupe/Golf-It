// Comprobaciones rápidas que se ejecutan en GitHub en cada pull request (y que puedes lanzar tú: node herramientas/comprobar.js)
// 1) el juego se puede juntar  2) el código no tiene errores de sintaxis  3) los hoyos se siguen generando igual
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..');
const orden = fs.readFileSync(path.join(R, 'herramientas/orden.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
let fallos = 0;
const mal = (m) => { console.error('✘ ' + m); fallos++; };
for (const f of orden) if (!fs.existsSync(path.join(R, f))) mal('No existe ' + f + ' (está en herramientas/orden.txt)');
const js = fs.readdirSync(path.join(R, 'juego/js')).filter(f => f.endsWith('.js')).map(f => 'juego/js/' + f);
for (const f of js) if (!orden.includes(f)) mal(f + ' no está en herramientas/orden.txt, así que no entra en el juego');
const codigo = orden.filter(f => f.startsWith('juego/js/')).map(f => fs.readFileSync(path.join(R, f), 'utf8')).join('');
try { new vm.Script(codigo, { filename: 'juego.js' }); console.log('✔ El código del juego no tiene errores de sintaxis'); }
catch (e) {
  // traduce la línea del código juntado al archivo y línea reales
  const m = /juego\.js:(\d+)/.exec(e.stack || ''); let donde = '';
  if (m) { let ln = +m[1]; for (const f of orden.filter(f => f.startsWith('juego/js/'))) { const n = fs.readFileSync(path.join(R, f), 'utf8').split('\n').length - 1; if (ln <= n) { donde = ` (${f}, línea ${ln})`; break; } ln -= n; } }
  mal('Error de sintaxis en el juego: ' + e.message + donde + '. Ojo: a veces el fallo real está un poco antes, por ejemplo una llave sin cerrar.');
}
for (const f of ['servidor/src/index.js', 'web/functions/api/_router.js']) {
  const tmp = path.join(require('os').tmpdir(), 'h2k-' + path.basename(f, '.js') + '.mjs');
  fs.copyFileSync(path.join(R, f), tmp);
  const r = require('child_process').spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
  if (r.status) mal('Error de sintaxis en ' + f + ':\n' + r.stderr.split('\n').slice(0, 5).join('\n')); else console.log('✔ ' + f + ' no tiene errores de sintaxis');
}
// los hoyos tienen que seguir siendo los mismos para todos los jugadores
try {
  const gen = require(path.join(R, 'juego/js/00-generacion-hoyos.js'));
  const huella = [];
  for (const n of [1, 2, 9, 50, 151, 500, 1000, 2000, gen.G.TOTAL]) { const c = gen.generateHole(n); huella.push(n + ':' + c.par + ':' + (c.cells.size || Object.keys(c.cells).length)); }
  const ref = path.join(R, 'herramientas/huella-hoyos.txt'), txt = huella.join('\n') + '\n';
  if (!fs.existsSync(ref)) { fs.writeFileSync(ref, txt); console.log('✔ Huella de los hoyos creada'); }
  else if (fs.readFileSync(ref, 'utf8').replace(/\r/g, '') !== txt) mal('Los hoyos generados han cambiado. Si es a propósito, borra herramientas/huella-hoyos.txt y vuelve a ejecutar esto.\nAntes:\n' + fs.readFileSync(ref, 'utf8') + 'Ahora:\n' + txt);
  else console.log('✔ Los hoyos se generan igual que antes (' + gen.G.TOTAL + ' hoyos)');
} catch (e) { mal('No se pudieron generar los hoyos: ' + e.message); }
if (fallos) { console.error('\n' + fallos + ' problema(s).'); process.exit(1); }
console.log('\nTodo bien.');
