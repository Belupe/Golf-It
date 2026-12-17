// Comprobaciones rápidas que se ejecutan en GitHub en cada pull request (y que puedes lanzar tú: npm run check)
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
for (const f of fs.readdirSync(path.join(R, 'servidor/src')).filter(f => f.endsWith('.js')).map(f => 'servidor/src/' + f)) {
  const r = require('child_process').spawnSync(process.execPath, ['--check', path.join(R, f)], { encoding: 'utf8' });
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
try {
  const portability = require(path.join(R, 'juego/js/04b-portabilidad.js'));
  const original = { name: 'Ana', coins: 25, holes: { 1: { st: 3 } }, pid: 'private-id', ptoken: 'private-token', pcode: 'private-code', savedAt: 123 };
  const archive = portability.create(original, new Date(0));
  const payload = JSON.parse(archive);
  if (payload.save.pid || payload.save.ptoken || payload.save.pcode || payload.save.savedAt) mal('La copia exportada incluye datos privados de cuenta');
  const restored = portability.parse(archive, { pid: 'current-id', ptoken: 'current-token' }, x => x, new Date(1000));
  if (restored.coins !== 25 || restored.holes[1].st !== 3 || restored.pid !== 'current-id' || restored.ptoken !== 'current-token' || restored.savedAt !== 1000) mal('La copia no se importa conservando la identidad de cuenta actual');
  const polluted = '{"format":"hoyo2000-save","version":1,"save":{"coins":1,"holes":{},"__proto__":{"polluted":true}}}';
  const safe = portability.parse(polluted, {}, x => x, new Date(0));
  if ({}.polluted || Object.prototype.hasOwnProperty.call(safe, '__proto__')) mal('La importación no filtró una propiedad peligrosa');
  console.log('✔ Las copias de partida exportan/importan progreso sin credenciales');
} catch (e) { mal('Error en las pruebas de copia de partida: ' + e.message); }
try {
  const gen = require(path.join(R, 'juego/js/00-generacion-hoyos.js'));
  const source = fs.readFileSync(path.join(R, 'juego/js/00b-progresion-carrera.js'), 'utf8');
  const apply = vm.runInNewContext(source + '\napplyCareerProgression;', { G: gen.G });
  const make = () => ({ blocks: [{ mover: { speed: 1 } }], spinners: [], plats: [], critters: [] });
  const easy = apply(make(), 1), advanced = apply(make(), 10), lunar = apply(make(), 2431);
  if (!(advanced.blocks[0].mover.speed > easy.blocks[0].mover.speed) || !(lunar.physics.gravity < easy.physics.gravity)) mal('La progresión no ajusta la dificultad y la física por mundo');
  const repeat = apply(make(), 10);
  if (repeat.blocks[0].mover.speed !== advanced.blocks[0].mover.speed || repeat.physics.gravity !== advanced.physics.gravity) mal('La progresión no es determinista');
  console.log('✔ La progresión por mundo es determinista y ajusta motores/física');
} catch (e) { mal('Error en las pruebas de progresión: ' + e.message); }
if (fallos) { console.error('\n' + fallos + ' problema(s).'); process.exit(1); }
console.log('\nTodo bien.');
