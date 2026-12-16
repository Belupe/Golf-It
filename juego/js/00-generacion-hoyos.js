
// ===================== HOYO 2000 — generación procedural =====================
// Todo lo que hay aquí es determinista: el mismo número de hoyo produce siempre
// el mismo recorrido, así que el hoyo 347 es idéntico para todos los jugadores.

const G = {
  LEVEL_H: 0.6,   // altura de un nivel
  WALL_H: 0.26,   // altura del muro sobre el suelo
  WALL_T: 0.16,   // grosor del muro (muros de piedra gruesos como en el original)
  BALL_R: 0.11,
  HOLE_R: 0.19,
  BASE_Y: -0.3,   // base de los bloques de suelo
  TOTAL: 2700,
  PER_WORLD: 135,
  PER_CAMPO: 9,
  WORLDS: 20
};
G.CAMPOS = Math.ceil(G.TOTAL / G.PER_CAMPO);
G.CAMPOS_PER_WORLD = G.PER_WORLD / G.PER_CAMPO;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hashSeed(n) {
  let h = Math.imul(n + 0x9E3779B9, 2654435761) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
  return h >>> 0;
}

// --------------------------- temas (20 mundos) ---------------------------
const THEMES = [
  { name: 'Isla Tropical',  env: 'ocean', wallStyle: 'stone', floor: '#43b047', floor2: '#2f9a3a', side: '#9c9a92', wall: '#b9b6ae', sky: '#5fb4f0', water: '#1f8fe0', fog: 0.006, props: ['palm', 'palm', 'rock', 'bush'] },
  { name: 'Pradera',        env: 'land',  wallStyle: 'wood',  floor: '#56b84a', floor2: '#41a039', side: '#8a5a32', wall: '#c99a62', sky: '#8ecae6', fog: 0.010, ground: '#6aa84f', props: ['tree', 'tree', 'rock', 'flower', 'bush', 'fence', 'haybale', 'fence'] },
  { name: 'Playa Dorada',   env: 'ocean', wallStyle: 'stone', floor: '#5cbf52', floor2: '#47a843', side: '#d9c08a', wall: '#e8dcc0', sky: '#7cc8ff', water: '#22a6e8', fog: 0.006, props: ['palm', 'umbrella', 'rock', 'buoy'] },
  { name: 'Bosque',         env: 'land',  wallStyle: 'wood',  floor: '#47a845', floor2: '#358f37', side: '#5d4037', wall: '#8a6440', sky: '#9fc5a8', fog: 0.020, ground: '#3e7d3a', props: ['pine', 'pine', 'pine', 'rock', 'bush', 'mushroom', 'log'] },
  { name: 'Desierto',       env: 'land',  wallStyle: 'stone', floor: '#8cc24c', floor2: '#77ab3e', side: '#b0743a', wall: '#d9a56b', sky: '#ffd59e', fog: 0.010, ground: '#e0b36a', props: ['cactus', 'cactus', 'rock', 'mesa', 'barrel'] },
  { name: 'Archipiélago',   env: 'ocean', wallStyle: 'stone', floor: '#3fae4e', floor2: '#2c963f', side: '#8f8d86', wall: '#a9a69e', sky: '#56a8e8', water: '#1a7fd0', fog: 0.006, props: ['palm', 'rock', 'palm', 'lighthouse'] },
  { name: 'Nieve',          env: 'land',  wallStyle: 'ice',   floor: '#e6f4fb', floor2: '#d3eaf5', side: '#90a4ae', wall: '#cfe8f7', sky: '#dfe9f3', fog: 0.016, ground: '#f4f8fb', props: ['snowpine', 'snowpine', 'snowman', 'rock', 'xmastree', 'gift'] },
  { name: 'Jardín Japonés', env: 'land',  wallStyle: 'wood',  floor: '#6aa84f', floor2: '#578f40', side: '#5d4037', wall: '#c62828', sky: '#f8c7d8', fog: 0.012, ground: '#9ccc65', props: ['cherry', 'cherry', 'lantern', 'rock', 'bush', 'torii'] },
  { name: 'Ciudad',         env: 'land',  wallStyle: 'stone', floor: '#4fae4f', floor2: '#3d963f', side: '#78909c', wall: '#9aa5ab', sky: '#b0bec5', fog: 0.012, ground: '#8a979e', props: ['building', 'building', 'lamp', 'tree'] },
  { name: 'Volcán',         env: 'land',  wallStyle: 'stone', floor: '#5f7a52', floor2: '#4d6643', side: '#263238', wall: '#5a5a5a', sky: '#5a3028', fog: 0.020, ground: '#c62828', groundEmissive: '#ff5722', props: ['rock', 'rock', 'crystal', 'pillar', 'torch', 'statue'] },
  { name: 'Pantano',        env: 'land',  wallStyle: 'wood',  floor: '#6f9f3a', floor2: '#5c862f', side: '#33691e', wall: '#6d4c41', sky: '#aab8a8', fog: 0.022, ground: '#55702c', props: ['reed', 'reed', 'deadtree', 'rock', 'tombstone', 'pumpkin', 'tombstone'] },
  { name: 'Cueva',          env: 'void',  wallStyle: 'stone', floor: '#6f8c9a', floor2: '#5d7886', side: '#37474f', wall: '#6b7880', sky: '#0d0d1a', fog: 0.024, ground: '#1a1a2e', props: ['crystal', 'crystal', 'stalagmite', 'cart', 'beam', 'torch'] },
  { name: 'Arrecife',       env: 'ocean', wallStyle: 'stone', floor: '#2fb38a', floor2: '#239b77', side: '#e0d6c0', wall: '#efe7d4', sky: '#81d4fa', water: '#13b5c9', fog: 0.006, props: ['palm', 'buoy', 'rock', 'coral'] },
  { name: 'Jungla',         env: 'land',  wallStyle: 'wood',  floor: '#36913a', floor2: '#2a7a2f', side: '#3e2723', wall: '#8d6e63', sky: '#a5d6a7', fog: 0.022, ground: '#2e5e2a', props: ['tree', 'tree', 'bush', 'bush', 'palm', 'statue', 'stonesphere', 'torch'] },
  { name: 'Ártico',         env: 'ocean', wallStyle: 'ice',   floor: '#e3f2fd', floor2: '#cfe6f8', side: '#90caf9', wall: '#d6ecfb', sky: '#e1f5fe', water: '#4a90c8', fog: 0.012, props: ['iceberg', 'iceberg', 'igloo', 'snowman'] },
  { name: 'Cañón',          env: 'land',  wallStyle: 'stone', floor: '#7cb342', floor2: '#689c36', side: '#a1453a', wall: '#c27a5e', sky: '#ffcc80', fog: 0.010, ground: '#c97b4a', props: ['mesa', 'mesa', 'cactus', 'rock'] },
  { name: 'Castillo',       env: 'land',  wallStyle: 'stone', floor: '#5b9a33', floor2: '#4a842a', side: '#9e9e9e', wall: '#8c8c8c', sky: '#7986cb', fog: 0.012, ground: '#689f38', props: ['tower', 'tower', 'tree', 'rock', 'barrel', 'torch', 'fence'] },
  { name: 'Neón',           env: 'void',  wallStyle: 'neon',  floor: '#2d2d60', floor2: '#25254f', side: '#0f0f23', wall: '#00e5ff', wallEmissive: '#00bcd4', sky: '#050510', fog: 0.016, ground: '#0a0a1a', props: ['neon', 'neon', 'neon', 'building'], stars: true },
  { name: 'Luna',           env: 'void',  wallStyle: 'stone', floor: '#a4a4a4', floor2: '#929292', side: '#616161', wall: '#bdbdbd', sky: '#000000', fog: 0.0, ground: '#757575', props: ['rock', 'rock', 'crater', 'flagpole'], stars: true },
  { name: 'Espacio',        env: 'void',  wallStyle: 'neon',  floor: '#4a2fb0', floor2: '#3d2696', side: '#1a0b4d', wall: '#7c4dff', wallEmissive: '#651fff', sky: '#000011', fog: 0.0, ground: null, props: ['planet', 'planet', 'crystal'], stars: true }
];

// nombres de los campos (deterministas)
const CAMPO_A = ['Cala', 'Bahía', 'Paso', 'Sendero', 'Colina', 'Laguna', 'Atolón', 'Arrecife', 'Faro', 'Muelle', 'Cueva', 'Cumbre', 'Valle', 'Puente', 'Isla', 'Barranco', 'Mirador', 'Rambla', 'Ensenada', 'Ruta', 'Bosquecillo', 'Torre', 'Rincón', 'Escollera', 'Dunas'];
const CAMPO_B = ['del Cangrejo', 'de las Gaviotas', 'Escondida', 'del Coral', 'de la Tortuga', 'del Pirata', 'Serena', 'del Viento', 'de los Cocos', 'Dorada', 'del Delfín', 'de la Luna', 'Perdida', 'del Ancla', 'de la Marea', 'Brava', 'de las Conchas', 'del Faro', 'Tranquila', 'del Tiburón', 'de los Erizos', 'Salvaje', 'del Loro', 'de la Ballena', 'del Tesoro', 'Encantada', 'del Volcán', 'de Cristal', 'del Trueno', 'de las Medusas'];
function campoOf(n) { return Math.floor((n - 1) / G.PER_CAMPO) + 1; }
function worldOfCampo(c) { return Math.floor((c - 1) / G.CAMPOS_PER_WORLD) + 1; }
function campoName(c) {
  const r = mulberry32(hashSeed(55000 + c));
  return CAMPO_A[Math.floor(r() * CAMPO_A.length)] + ' ' + CAMPO_B[Math.floor(r() * CAMPO_B.length)];
}

function worldFeatures(w) {
  return {
    bumper: w >= 1, crate: w >= 2, sand: w >= 2, block: w >= 3, ramp: w >= 3, pit: w >= 3, boost: w >= 4, w2: w >= 4,
    water: w >= 5, jump: w >= 2, ice: w >= 6, traps: w >= 6, mover: w >= 7, drop: w >= 8, spinner: w >= 9, door: w >= 10,
    tele: w >= 11, wind: w >= 12, w1: w >= 13, spinner4: w >= 14,
    // saltos y plataformas
    aerial: w >= 2, longjump: w >= 2, turnjump: w >= 2, tower: w >= 3, cascade: w >= 3, spring: w >= 4,
    bridge: w >= 5, plat: w >= 6, tube: w >= 6
  };
}

function turn(dir, s) { return s > 0 ? [-dir[1], dir[0]] : [dir[1], -dir[0]]; }
function ckey(i, j) { return i + ',' + j; }
// clave canónica de una arista de celda (la comparten las dos celdas vecinas)
function edgeKey(i, j, d) {
  if (d[0] === 1) return 'x:' + (i + 1) + ':' + j;
  if (d[0] === -1) return 'x:' + i + ':' + j;
  if (d[1] === 1) return 'z:' + (j + 1) + ':' + i;
  return 'z:' + j + ':' + i;
}

function heightAtPoint(c, x, z) {
  if (c.h0 === c.h1) return c.h0;
  let f;
  if (c.dir[0] === 1) f = x - c.i;
  else if (c.dir[0] === -1) f = (c.i + 1) - x;
  else if (c.dir[1] === 1) f = z - c.j;
  else f = (c.j + 1) - z;
  if (f < 0) f = 0; else if (f > 1) f = 1;
  return c.h0 + (c.h1 - c.h0) * f;
}
function gradAt(c) {
  if (c.h0 === c.h1) return [0, 0];
  const s = c.h1 - c.h0;
  return [c.dir[0] * s, c.dir[1] * s];
}

// --------------------------- hoyo numerado / diario ---------------------------
// variante elegida para cada hoyo (calculada para que no haya dos hoyos parecidos)
const HOLE_ATT = 'ăĄĈĂĀąćĄĂăĉăąąāĄāąĀĄĂāćĂĆĂĈćĀăĉĀĄćăąĆĉĆĉĂĄĄĄĄāāăĂĄąĉăąćĆąĂĄăăĂĀĀăĄćĈąĉĉĄĄąĂāćĆĈăĄĉăĉāąĈĀĂĄĄĈĉĉćāĈąăĉĆĂćăĉćĆāăāĈĈĉĉĉĉĆćĂăĄăĄăĈāĉąăĆāĉąĂĄąĉĄăĄąăĄĉĀĆāĉąććĀăĈĉĆĄćāĂĉćāĂĀąĈćąĂĀāĉĉĀćĉĈĆćĈĆććĄĀąāąăĀāćĂĈĈĉĂĈĀĉĄĀĀąĉĂăĉćĄąĉĄĀāąāĂăĉĈĈāćĈĂăĄĄĀĆććāāĂĀĆĂăććąĉăăāćąĄĀăĀĉććāĀĄććĂćāĄăąĆĄąāĄāĆąĀĀąćăĈąĄĂĈăĄĈĄąĂāăĈāąāāĄĆĀćĆąĉăĉĉąąĉăąăąĉăāćĀĈĈĂćąąĈĀĉąĆĈĈĂąĀĀĉĂĈĈććĄćąąćăĈĄĄććĆććĈĈĀĉāĉĄĂĀĀĉĄąĈĄāĉąĈĉĈĄĂĆĂąĉāĀąĀāąăĆąĀĀĆĄĉąćāĉĆĂĈĉąĉĈąĂĈĈĉāąćāąĆĆāĈćĄāĄĉāăĂĈĀĂććăĄĂăāąĈĂĄĂĄĂĉćĂāĂĉăĄćăĆĂĀĉāăĂĂĉăĂćĄąĆąĉĆĀāĆĆĈăąĆćăĀăĂĆćāĉăĀĉĆćĀćĆĂĄĂĄāĀāĄĄćććĂąăĄĂāĆĂāĈĀĆĉĀĄĄāăăĈĉĄĂĆāąăĉĈĉāăăĆĄāąćĆćăĂĉĂćāćĈĂĈąăăćĉĉćăĉąĀĆĉăćąćăāāāĈĄĀĆĈĀĂąĀĈĈĄćĀĀĄĄćąĂąāĂĈąĆăĈĆĂāĄćăĀĀĆĄāĂĈćĆăāĈćāĀććăćĈāĀĉĂćĉąăĆĈąĈĉćăćĆćĆĈĂąĉĉćĂĂāĈćāāĈĆĀĀăĂćąĄĆĀĀĀąĆąăĉĈĀćăăĉąĄăĆăĉćĆĀĆćĂĂăĀāĀĀĉĄĉąĄąĀĈćĀĉąāĀĄąāĀćĉĂĂĆăĄĄĂĂĀăĉĆĆĉĄćĆĆĈĄāĀąĀĆćĈąĀăąĄĉĄĉĄāĉĄāąăĄĈĂăĆāĉćāăĀĄąĈĉāćĄĆăĆĄąăĄććąĂĈĉĄĈąĀăāĈĈăĂćĄĆĀĉāăĉćāĂĆĀĈĉćĆăĆĄąĄąĄĀĉĂćĀăĀĉĈĈăāĆąąąĄąĈāĄĀĄĂąĆĂćąĈāąĄĈĄāĈćāĀăĈąāĂĄĉăąĂĂĈąāāĄĄąĀĄĄĄąąĉĉĈĉąĂăćĂĀĈĄĆććĀĀĄĄćăĉĄĈĄĂĈĆćăĆćāĆăāĈăĆĉăĆĀĄĉĆăąĄĉĆĂĈąćĂąĉĀăĉĄĈćĀăćĆăăćāăāĀĆāĆĂāĄĂćĄĆćăĉĄĆćĈćăćĄąĆāăćăćāāăĉăăĂĂĄąĂāĈĄĆćāąąĆĂĂāāĄĈĂćĂăĄāĉćĆĆĂĀĄăąĂĂāĉĂĈĆĈĄăĈćĆăĉĄĀĄĀāĄĈĉĈĀąăĉĂćąĈăĂĄāĂąĆăĆąĂĀĈĄĈĉćąĈĂćĆćāĀăĈāąāĄăĈĉāĆĆąĈĄāĄăĈĈĈĀĈĄąăāąĉĄĈĄĉąĈąąĂāĀąĀćăĆĄĉāĆĉĀĆĀĈĄćąćĉĉąĀāăĈāćāĆĄăĂćĂăĄćĉĄąĀĉćĆĂćĆĉĉĆćăąāĀćąĉĂăćāăĆăąĄāĀĈĈĈāĆăĉĂĂĉĂĀćĂĀĆĈĀĄĉćĂąāĂĉĀąćĀĆāĀĄąąĆăĉĉĂĄąĀĄāĀĂĈāąăĉăćĉĂăĉĆąćăćĆăĈĈąĄĄĂāćĀąĄĂĈĉĆĈĉĉĉĉĂāĆąĂĈćąāăąĆĉćāĄĉĄĆăĄĀĀĆĆćăāĀćĆĀĄĈāĄāăĂąąąĉćĈćĂĈćăĄĄĂąĂāāĄĂāĄĄĀĄĀĆĄĆĆąĄĆĀćĆāćĈĈĈĈĆăāāĆĈăĂĉąĉĈĀĀĈĂĈĀćĀĉĆćĂĈĈĆĂĆąĈĂĂĉĀĀćāĂĆĈĈăĈĀĀĄąāĆĉĀĂćĈĉąĈćĂĄĆĄćĉĂćĉąĂĄĆĆąĉāąĆćăāąąĂąĀăĀĄĆĄăĈĆāĈąĆĂĉćāĈĈąĆĄĈĉĆćĂĈĉĄĆĀĉąĄăăąĀāāĂąĄćĄĉĉĂāąĆĈĉĉĀĀĉĄĈĀāćĆąąĀăĈĈĄćāĆĈĉĂćĄĉćĆĉĄăāĉĈĉĆąĂĂĄĈāąāĄĈĄćĂĄĂāĀāăćĄāĂĆăĉĄĆĉĈćĂĉćĄąĆąĉąĈćĉăąĄĄąćĂĆĉĉĀĀĂăĆĂććĈĄąĄĀĂĄĂąćĉĀĈĂāĀćĉĀćĄĀāĆăĈĉĉāĄăĂĂĈćąĈăćąĈāĄĀĉĂĂąĉĀĂĈăĂąąĄĈćĂĀāĉąĂĂĆĈćĄĀĀąćĀćąāăăąĆĀĈĉćĀąĀĈĆĆĈĄĂĆĉććąĄĂĆāĂĀĄąāćĈąĈĀĂăĂĆĈąĈĄĆĈąĈĈāąĄąĄĉĂăĈĉĄĂĂĀĂăăĈĆĂĂĄćĄĈĂĂĈĉăĀĉāāāĆćĂĆćĄąĈăĆĉăĉĆĈĈĂćĀĆąĆĀāĆĈĂāćąāĈąąĂāććĄĉĆăąĉĂăāĉĉćāĄĈāăāĄĄāāĆĄĈĈĉąĈĈĂćĉāĀĈĀććĀĀāąĈĉĆăąĆĈąąĈāĉĈĆăāĄĆćĄăććĄćĂĂĉĉĆĈĀćĆĉĂăĀąāĂĆĀĆĆĈĈĈĆĂĈăĆĀĈćăćąĈĀĉāāĂāĈăąĆĄąĂĈăĀĆĀĂĉĈĈąĄąĆĄćăąąĈĉĆąĈĆĉāĄāăąąććĈāĄĆĂāćĈćāĄĈąāąććĀĀĆĆĈĉĂāĄĆćąĈĄĆĀĄĆāĂąĂćăĉĄĆĆĀāĄĆāĉĉĀĉĂćĀĆăĆĈćĀĉāĄĆĂĀĀăćăĂćąăćććĄĉąāāĀćĄăĆĈăĂĀĆĂĈćĆāĉĈćĈĉĆĆćĉĄāĀĀĆĂāĂāāāĀĈĉāĉĉĉćāăĈĄāĈąĈĉĆĀĂĂăĀĂĀĂĂĀĉĄĉāĂĉĈĄĂăĂĂĉĀćĈāĉĆĄćĈĂĈĈĄąĈĈăĈĄĉĀĉĂĉććăĀćāćĀĂĈĀćĄĀĈąĀĆąĀĀĀćĆăĆĄāĀĆĆĀĀĄĀĉćĂĉăāāĀĄćĉĈĄćąćĄĉĀćĆćĉăćĈăĆĀĂćĈĆĄąĉăĀĆĂąĉāĉĂĂĀĉĉćĉăĆĉąĉąāĆĄćĉăĈāĉăăăąĀĀăĄĈĉĀāąĀĂĉāĄĈąăĀćăĀĈĂăĈĂĄĉĂĈĀąĆąĄĆĈąĄĈĄĂćĂąĂĈĂāĂĂĈăĆććĈāĉĀĄĂĆăāĆćĄāĄĆĈĀĉĉĄĈĂĉąĄāąăĂĀąĆĄąĄĀĆĈĄĂāćăāĂĂĈĈāĀĄăćĀćĀāĆĈĀăąćĄĀĆĀĈĈĈĀąăĈĆāāĉĀąĆăąĄĄĉĀĀĈāćāāĀĉĂĈăāăĂĂąăąāĉćĀąāāĉĉĉăĆĆĉĉĆćăĂāăĉāĄĄĀąĉąĈąăĀĄĈĈĀĈĄĄĈĄĉăąĂĂććĄĉĂĈĀąĀąĉĄĀāĆĆĆāĈĀăĆĉăăĉĆāāāĉĄĀĀććāĈĂąĄăĆĀćąăćĄĂĀĉăąĈāăĈćăĉĀāăāĆĂĈĄāĆąąĈāĂąĉĈĂĆĉćăĂĆąćĀĈĀĉĄąĄććąĂĈćĈćąāĄĆāĆĂąăĂĀĄĆĆāăĀąāćāĀąĆĀąāāāāĀĆĈĉāāĀĀĆĀĆąăĉăĄăāăĆćĉĈāāāĈĆĄĄĆĄćăĆĄāĂĆĀăĆćĉĀĆĆăĉāąĉāāăĈćĂāĀćăĀăāĈąĀĉāćąćăāĆĂĄāĀĆąćĀćāĉĄąāāĆăăćąăĈāĈąăą';
const HOLE_MIN = "āĂăĂăĂăĂĂăĂăĂăăăăăăĂăăăăăăăăăĈĂăĂăăĄăăăăăăąăăăăĄĂĄĂăăĂăĂăăăăăăăĂăĄĂĂĂăăĂĂăĄĂĂăĂăăĂăăăĄĂăăĂăăăăăĂăăăăăĄăăĂăăăăĄăăăăăăăăăĄăĂăăăĂăăăĂăĂĂăĄăăăăăăăăĄĄĂĂĄăăąăĂăăăĄăĂăăĄăăăăăăĂăăĄăăăăăăăăăăăăăĂĄăăąĂăăĄĄăăăăăĄăĂĂăăăăăăăĂĂăăąĂăăăăăăăăĄăĄăăăăăăăĄăĂĄăăăĂăăĂăăĄăăăăăăąăĆăăăăăăĄăăĄĄăăăăăăăăăăăăăăĂĂĂĄăĄăĄąĄĄăĄăăĂăĄăăĂăăĂĄĆĄąăăĄĄăĂăăĄĄĂăăăăĄĂĄăăăăĄăăăăăĄăăĄăĄăĄăĄăăăĄĄăăăĄĄăăăĂĄăăĄĄăăĂĄĄăăĂăĄĂĄăăăĄăăċăăăăĄăĄăăĂăĄĄăăĄăĂăĄăĄăăĂăăăăĂąăăăăăăăĄĄăăĄĄĄăăăąĂĄăăăăăĄăăĄăĄĂĄąĂăăăăĂĄĂĄĄăĄĄăąăăĄĄăĄăăăăăăăĄĄăăăăăĂăăĄăăąąāĄăăĄĄăăĄăĂĄăăĄĄĄĄăăĄĄąăăĄăăăăăăăĄăĄĄăĄĄąăĄĄąăăĄăĄąĄăăĄĄăăĂăĄăĆĄĄĄăĄĄĄĄăĄăăĄĄĄăĄĄĄăăăăĄĄăĄĂĄăĄĄĄĂĄĄĄăĄąĂĄĆăăăĄąăĄĂĄăĄČĄąăĄăĄĄĄăĄĄĄăăĂĄĄăăĄăăĄĄăĄĄăăăĄĄąăĄĄĄăăăăĄĄăĄĄĄĄĄăĄĄĄĄăąĄĄĄĄĄăăăăĄĄăĄĄĄăĄĄăăăąăĄăĄĄăĄĄąăĄĄĄăĄĄăĄĄăăĄĄĄăăĄĄąăĄăĄĄĆăăĄĄĄăĄĄăąăąĄăĄăĄĄĂăĄĂăĄăĄĄĂĄąăĄăăĄąĆąăĄĄĄĄĄăăąĄĄăĄąĄĄĄĄĄĄăĈăąĄĄăĄăĄăąĄĄăĆĆąăĄăĄĄąĂĄĂĄĄąąĄĄĄĆĈĄăąĄĄăĄąĄăĄăĄąăąąĄăĄĄăĄĄĄĂĄăĄĄąăĄĄăăăąąĄĂąăĄĄĆĄĄĄĄăĄĄĄăăăăąąăĄĄąĄĈĄąąăăĄĄăąĄăĆăăĄĄĄĄĄĄĄăĄąćĄăąąąąąĄąĀąăĄăăĄĂăĄăĄĄąĄąĄĄăĂĄąąĄăąăăăĄĄąĄăĄĄąĉĄăĄăĄăĂăĄĄăăăĄăĄąĄăĂĄăĄăąąăĄĄĆĄĄăĄąăĄĆĄĄĄăăąąăąĄĄĄăăăĄĄąąąăăĄĄĄăĄąĄĄăĄĄąāăąĄĄĄĆĄĄĄăĄĂĄăăăăĄĄĄăăăăĄąĄăĄĄăăćĄăąĄąĂĄĆĂĄăăĆćĄąĄĄăĄăĄĄąąĄąąāăăăĄąăĄąĄăĄĄăĆăăăąĄĄĆĄąąĄăăąĄĄăĄąăăĂĄĆĄĄĄĄĄĄĄăăăĄĄăăĄĄĄĄăĄĄĄĄĄăăĄĄąąąąąĆĄĄąĄăĄĄăăăąĄĆăĄĄĄĄĄĄăĄĄĄąąăĄąăĄąăąĄĄăĄăąąĄąĄĂĄĄĆĂĄăĄĄąĄąăăĄĄăĄĄăĄĄĄĄąăăĄĄćĆĄĄăĄĄąąĄĄąąăĄăăĄĄăĄĄĆăĄąĄćąăăąĄąąĄăĄĄăąąĄĄĂąćĄĄąăĄăĄąĄĄĄăąĄĂĂĂĆąĄĄāąĄăăĄąąĄąąăĆąĄĄĄĄĄąąĄĄĄĄąĄĂćąăąĄĄĄąăąĄĄĄąąĄąąćĄăĄąĄąĄĄąĄăĄăăĄĄĄĆăĄăăąĄąĄăąĄąĄĄĄĄăąąąĄăąĄĄĄăąĄĄĄćĄąăĆĄĄąăąăăĄąąĄĄąĄĄĄąĄăĄĄąĄĄăąăăąĄăąăăĄĄĄĄĆąąĆĄĄąċăĆĄĄĄąăąĄĄăĄĄĄĄăĄąăăĄăĄăĄąĄąĄĆĄăăĄĄąĄąăąăĄĄĄĄĄăăĄĂăăĄĄăăąĄĂăĄąĄĄĄĆĄąąĄąăăăĄąąĄĄąăăĄăĄąĄĄĄĄĆăĄąąăĄăăĄćĄąĄĄąăĄĄąąąĄĄĆăĄĄąĄąąĄăąĄąĄĄąąĈĄąăąąĄąĄĄĄĄąĄĄĄąąĄąąĄĄąĄĄĄĆĄăąĄĄăĄăąąăĄăąĆąĄąĄĄąĄąąąąąăăĄĄąĄąąĆąĄĄĄĄĄĄąăĆąĄąąĄĄĄĆąąĄąăĄĄăĄăćĄĄăĄăĄąĄĄąąĄăăĄąĄĀąąĄąăąăĄĂĄąąąăĆąąąĄąąăąĄąćĄĄąăąĄĄąăąąĄăćĄĄĄĄĄĄĆąĄĄćąĄĄĆĄąĄąĈćąĄĄąąĄąąąąĄĆąĄćăąąąąĄąĄĄĄąąąĄĄąĄĄąĄĄąąĄćąĄĄĄąăąĄąăĄĄăĆăĄąąĆĂĄĄąĄăĄĄąĆĆąĄăĄĆĂĄĄăąĄĄĄćĈĄĆąăąĄąĄąĆĄąąĆĄąĆąĄĄĄĄĂąąćąĆĄąćąąĄąĄąąĄĄąĄąĆĄĆĄĄăĄąąĄąąăąĆăĄĄĆĆăĄĆăĄĆććĄąĄąĄąąĄąĄĄąĄĆąćąąĄăĄĄąąĄăĄąćĄĄĈăăĆĆĄĆĄĆĄĆĄąąąąĄĆĄĄĄĄąąĄĄąĄăąąąąĄąĄąąĄĄĆććąĄćĆĄąąąĄąąąĄąĄąĆĄĄĄĄććĄĆăĄĆĆĆĆćąĂąĄąĆĄĄąąąĄĄąĆĄĆĄąĄąĄąĄąĆĄąąĆăąĄąąĄććăĉĄćăĄĄĄąąąăąĆĆĆąĆĄąĆĆĆĄĄĆĆąąĄćąĄąąĄąąąăĂĆăąăĄĄąąĄĆċČĆĄĆĆĆĄĄĄĄąĄăćĆąąăĆĆąĄĆćąĆĄąĆĄĄĆăĆĄąąĈĈąąăćąĆĄććĉąĈĈĄąĆĆĆćăąąąąĄĄąąćąĆąąĆĄăĄćąĄĆąĄćĄĄąćĆąĆąĆćĆćĆĆąĄąĄąćĄąĄĄĆćĆąąąĆĈąĈĆąĆĆĄĆĆąĆćĆĆąąĆĈąĆąćąąăĄĄĆĄąĆĆąćąĄąĄĈĄąĆćąĄĆąćąąĆĄĆąĆąĆĆĄąĄĆĄąćĆąąĆĆĆĄćąąĆĄĆąĄąĄĄąąăĉĆĆĄĆąćąąąćĀĈĆąĈąĆĄąćĆąĆĆĆćąąĈĆĆąĀĄąćĆąĆąąĆąĄąĆĄĆĆąćĄĆĆĆĆąĄąćĆĆĉąććĆąąĈĈĄąćąąĈąĆćąććĄąćĊąĆĆćăćĄćĈĆĊĈĆąąćĄĆĆĆĆĆąĉąąąĉćĈĄĈĈĄćĄĄąĆććĆąĆąąĈććĈććąĆąćąĄććąĆąąąćąĉĆĄĆąĆąĆĆĆċčąĆĉąčĆĆĆĆĆĆĆąĆĆćĆĆąąĆąĉĄĆćĆĈąĈąąąĈąąąąćĆąĆĆĆĆĆĊĉĄĆćăĆĆąąąąććĆĈćăĈĈĆĉąĊĈĀąĆćąĄććĆĉćććĂąąćąąĈĆĆĈĆąĆąąćĆćČĄąąĆĆććĉąĈććąĊąĄĆćąĈąąĉĆĉĈĄĈćąĆĆćĈćĆćĄĆĊąĄĈČćĄĈĆĈćċććĈąąĉćąĆĄĈćććĄĉĈąĄąąćąĆąććĊćĆĈąćĈććĈąĈććąććĄćąćĈććĈĀĈąĊĉĈćĉĆĆććććĉąąĉ";
const HOLE_SRC = 'ΩĪՁťъРʛѠȎȸ̈ŶʅЯ̟ʐΙƳҎʝߧԷШĻǮ׼ݡʣĤޔޑȀ΂єԴЎлǵ֎؀ՙǀॸƲ͹࠮хҬǰȽı֙ͮɼզࢤۃǾॏҳɩۮܚ࠶ݴ΁ףĳȴȶԌҒŀݰʩʵ॰Ȝ̳ѥʼЂԞˢҹݺ۸ˋϺ۪ͣכѠѳ࠙ԌǮЧ࢖हˁডܞӡֳ̒֩҈Ϭױ٧ЈԻ॓ȉȬ̭·ǐɷݼεʋࡱזૌؘ҂˷ӢіϽώ֔ݹ̚ҌՈƨӃ׎ʚञͮҼދʫߜ˕Іٟ΂߯М࠰છϧʩߺʜНͭׄǬ׃उԖǯॸݙϽͺ̙Ӣ̝ࠪʮͬɜॱܹ߭։Ϊ״фז॰ޛٓх͉λ঎޹˾ՕТոɴבʢ˙Ϧʧ͑ՏћࢌѽםȊٍՊ԰ؖظةײЯФ܋তȏ׹ܞب׳ʻ̾՟߇ݢڑࡽӾݺюƦʄ̖Ս֝ο޶ɱʍǨޢъ֐Ƚ۴͛ʕڵיঋݳШڠڲॹѹ࡬࠾ϒ˃ԫѦ׳गҝٷէ˒ܢƼԤҊώ߾͹ԛеА͛ࠅǠۿࣹࣘТܴঁχࢣઞҭ֑ਚ̨ғ؞˟Ϧێ୲ވϙङ՛ԃ࢐ݤࢃݗЍ٧࣭ࠧϳֵϠ޵ਂˊչࠇАΈۺɓǭݔԢؑާǉǆмՖओʈϨݖҖۤבБϹਭ̫܀͉Ѿʁ҃ղݫ˶߼߀࠶֞ͳԢֆ͕߬э;ࣰ̬ࡤ׿̔Ͱِ˥͓ࠬѵՌˁՍՖʇगܓ̎ɘچࡻࡰʻ˜ǎޮգɉؐը̦ࠧ֩ʔۯ࠵ԫѾ࠙ճڒԙ՘ݿࡤҮՉШӇ؉ۑǞࠪ߭ࡰڐ̩Ҏ৺ܕ͆϶ؗڼࡥ؎ԌӅЇऐƧղշѸ͛हРߺોРӞة˕ԆޭǺԼ̾߬ϛǓঢ়ߤࠏଟȔ׉ԅܛȫʎ́ߘܟޢՄࢊˤ֚ϦʺুքӇجРٟ֗݋ݦऀफ़ЎࢦࡅΧޗʨϝӼڟיޠЦ׶ࡃގ΢ࡃ਩ҀϤ߼̩ࠚّ͈؍ҚՐযऄߚ׺ғӽ஁׬ࢿЕ͙ࢂࣗӓݯՆॣ࡬П৵͆֒਎ܟ·ξރϵқޫͼॺٻڥগٴԳࣥӐळǻͥҨʇੌȅӠ߁ঊࡎȋϪӜӁҌߎαОԭਕমυ࡫ӆؚݡ޺̒ଇɳݵԽީࡵক੺͈୛҂٭ȭցझ̔ܬԺ̭զࠄυ֛ށИջՏ҃ࡱݹਂࡣ͇ۓΛ̈ठԦȔࢢߔݟږԪəɜːڋࠤ̎Ϲͥࡺʋࠓɍԉݠֲ঻ղԫ͵ۏѵЙࣱпմمȲࡴےࢹפڑࠏ߶ǶԽ׸ࢁگ׼۝ߥ܊֫׭ͪ˪ଉۇͨऄǙїЊȞࠒ԰˔ॶʣ̮חߟݣূѢݱॾƢԽʍކۄشՇখঊѢݰثƧݢॲϲߙњƨ͉ԡ؀ࢗїԋࠪʛљ׫фଣՈ؃ष࠯֯ऻѫऎ٢ҏўؑͦݱऎˏٳࡥɨଐۣؓπծնࢧеࡒॕЛցܯߥࣿҪ̦Ӊ߽ܲࠟє΀এ઀ƫρڔǇ҇·۫ड़ԈࡧਕՒؿ՗ȝ׫ېϙԎ॑ਘઓݮࣕߛɼਘͷҦݿְբ۶˿մࠍঙ؄ࡘ܂ݥਓӇૼ߂ςԕ޺ֵফओƮা࣋ݘ࣒֔ΛઊРʷܑаࢩࢥЌ࣏ۯڔҕڳʬ޺ि̦লਮսڝ६৿ࣚΤցԀ֓ש߅ʅ஁ٵˡ׊ѕӕַঝʦۏ؁ܜ०˾ণۇ࣭Ցঅɠٔࡓݡغىࠨ঄߮ґਞ߳ԝߤ׃਀ֺ̟ߡࢧѵԣ߀ٌިծϚіؕǅޏࣩƳ޽ҕڜৼӆਆܥڑ΃১ܹࠒࣾЯਹॿژࢎ࠺ˆࢻԐࢩટɳЊۥޘ϶ાʦড؉פਤ੠ϻিވәڥ׍ܤތմ޴աБۦਾضԿާۧގߕޢުցԣּؕΎࣵ֝ޝΐ׌ࠕЕѴ٬سӓݾހΨՔਫ਼݊औˇ৕ਂڞगऑޒ٢છ؀ࢾחژ࠮৽˃कবӜࢇ܁Ҩ࡚ʸ੆ϓЎԯ݉Жय़ࡨ֍ʁًࡿ߹ݭҳࠇ̒ޘऋݚُѪʒ੎ऍԩӓջב঒प߯ࢎऐ˅ѱкڸנھ૓࢙әࡔͻࠄ܏ࣹǠࡄॿǲࢽࡲىړߩӢୈΖ͹্ȹࢆݨܶާ੨ջݻӶӲ܂બ̶টۄٍϦुԜߕحދ࢔װ঎ࠬԒઍמҠজ઩׭ࠝڨު͹ϴեࠃܒϧલؔ৞लҍءܹЀͫݏڣ۶࣭ۀ̂֋׏קРޡࢵҏ֕ޟ؂ࢦܫԗޚ٪֊ߎ׼ࡁঊ࠹छદӤޞپɋʐࡏ׺࡝ेԫਉঃְ̕ڠশ߆ЁӫΙȭ֚ݟҝۺڒ֏ֵଊל਋ޣȾߠ࠶৸઴ܴބ̡̓ݭܤࡅҤеܣۘײࡣޏҬऊѭ҃әԱӖҮࡐࠉࡷ܋Ȅચਔިࢷୄࡑ׀ҢՁ۳̪؅ъӶܡ߱͐૥ߞֵֽخڛࢭ޸ƫډԷ˞қۀήۤ΂ΦߞԘڟࡩۘޘϢͲࠁԑ׳ֶ̖ҚߍݎଊЀ࡫ࠟখϬ߮۱ڈحࣴДਨ͉ιݕডѭЧऱѺݶկބЇ݁ઓࣙψާмǑक़ӔНઆ߽খЋ׎Сਲ਼͂ϩࢦͶѡҥԑόऺՙ݀ਭ̸߼૏ܖ਀ܐ̺঳Ӏۿ֘Ʈց߽Աࡼޞثফإʉ਽׉׮يҠٙ࢕Жઞਓمॣભ޷ࢵࢵۯ܄ऒǣԷߋܾߘ਩۾ਬ֚ଉϵЎלঢࣲ࣐́׆৿֜ѬनࣨથࡆઆʐࠋѿڕɶݮԄकߪਏ੤ࣃ৻ࢿ̢׹ॹՂ࣊ীكਁۺɽ֐ؔܣࠖǟ܁द՘ଃӮ࣓Ϫڌ˓֬ࣼҟۜ׽ࢬࢃږࡈऔϞࣰѸيख़੥ݲخޚϺђࢭӋۉ߷ପҬ֮҃ঋΝਘ৽ǭօࡸںࡂ॰ɪত׶ࢼࠍȸܮӗܱ׏࣡ɷۄࢆܮࠈʍ˖Չࡅߎ־ҶϿݐǼॷޘκ঳ߋՋϒবٝ҉ऌӑو৽ԬޱΫ֢ࣳʜ֛ࣥ֫֜ࡢ঱ࡊݞࠡয়ࠝ̃ېࠗȅЪԀ߸אः߮ݩнݫόۊϪଣ՗੿ރ৏ेҌҟॐ৚࣪ࢎت΅Բضکॷ৔ঝࡖяࢡশҦҊࢢਫХѡભ؛́ॱ޷ܜࡇੵϲڛऱװܤિ΍ছ۳ˣஇ܂ିऐ֌ड़ٛ՛࢈ٺݮڕृͯشޤշԤ৊֊ߏݛہ৖փঈ׋дࣃ۞׋ވࢲнࠊঌǽ΋جЇਗؿ߽Իۚࡰܦ˼ટݿ٣ࠣৗʆ৫঎ӕওࡽюਨݼߌ֑׻ۨथݡݍҺ؃ਢਧǬएި՘ࡏބ׌ࠟࡃ૧৅ً۳ދ̴ধ઩ߔݚࣈ̻ܛଠƠرԂݪг޻ੜڃࠥه৛ोঽ঑׺߈ۤׄઌۤਇ࡙ߢࢋ࣍ߍ׶ޚ΄֓ୖϑࠬ଴ॽ઼ࠝ؋ݢ݅਌ठѾևીݷࠁࣻԚ্਷गੴءਆࠑڣॐު૜ટߣۄࠅਔଦࢣ׸ۨרঢ়س࠸੖ҕގڪӊޝݧۍۣতЛৈԩࢴ֔ξՔޟ͟ࢫ਱ߑڎҘڡ଑ࣸ؆ߑ܄ʿދउ৓ݙ਍঴৘ݸضݹप଼ڿ֕ࣂࡦւठࡄ઻ؒ˸ࠃ਷Ջ߰߆֩୯ސ࠴ृँचઌݭܙـ६ݷ܆ہਹঽֈळࠛתЀଦє࢏॒॑ثोॡࢆ॔শّȈऐסّऄॷ঺ݷ৓࡛ԛ੧ۼ஁ਇޫघࠕޫࣉࠏࠔ୞फ़णұѼਈࠋ੣࠾ܘՆਜ̵଼ਣՠ੐঒ॾԮڡޤחܛ߮ਗ਼ਟॆऒૹ࠻ީஊࠅܼߵݠঘࣛࣞॱղ୿खস੊টݺҤیץहપІিԑծ੊؎׷ࣿܤ݉׎ࣱٓ۵ס૮୅ۡਞ઺ۻݝؒ޼څࡶࣃࣂӴԥષۊݗܕࢴ࣒઄Ԁ୑ࣃݜ࣑৽׹Ւލ֗୎ޡ଒׵ॢؗ׬ߍ୘ઊঔ୾ݜܺࢳ۶ޖ੉ڪӢ߽܄঒वԝߙ৕॰ׯ୷૙ٺࢭ݄Ա૑ߪऻࢁԉ੻Пট࣯ύـेऍࠔডࠖ੘ूঽਈॾҞঀ࠵૵ړ਑ٜ঍ԄषܻرਧڀՖळڼࣞ୘ଳॳࣙٮطאܹٜٿՉָࠖΠफ৉੍ି੃ࠖަଓ਼ܾষ૎ۆঘ֞ݚߦࣺଗٲু݊܆Үॲߥ৙ࣀুڽ١ਭߢե਷ଚઇࠕৌ࠽ҍࠁ࡮࣮નڈ੕ਝࣤіࢿ੝࣡ਗ਼ԥॻࢀ଺ਫ૬ਅ৷৬৬ଣߌ۞ਫ਼ࠁѺ੄ݛਞ৆ࡢकਙৗঝࢳଌૂ৔঳૔੥ભછ࣯ݓ߅଎ࢿࢱޮ੡ࠗࣼ૶ऍٓ੒Ըޣࣨޛࢣ࢔߲؀ކ֨঒۹ॳ਀߾طߔࢉીଡޮ࠰੺४ܩे॑ࢂࢬঔࢺ܄ڢ଒ڴ֏৯׏ܴޣଢ୺ۦ੔ੇ৶ࠤ࠙ࢠ੸૗ࣿ࢞आ૆ࡉ݇଒ݝભਭڟ୆૷ଞ़ণ੟ૢࡆઞॕܵरࠑ޺ऻ۫Ӵ୺ृݍऺ॓ࡕূॸ઺֦֙ܗ૞਺େଘݝۇ੒२ੋࢶ؜ࡗ઎ࢮૃ߿ਛۍݷऑ঎ଭڼୗୀࠚ૕ঽߨڮ৆কઝܧণݿ৭۩ૉ୿ࢧਡિࠔ߿૟࢕फ़્ૌଖଊۂ४ࣆߕভતୟॢ঒࡞१ڋ੾૩ஃ୳୤ࡸઙଁ঱ୄ਻ڸोਐݓ॥ધ୫਩૰୨િࢺࢩ߰হࡊࣀޗ୭࠷ࣧࢫਣ࢟୔ଋतध઒਒୻ݵ৓ଚଅࠝࢹ߃৶ع৐૥ࡕܹ஀ࡼࢧଝએࠨਇࣟࣨࣜଈફࡢظડ੅ࠜ۳ॢ୵߃ࡎ਩ୡࣙࡄࣆࣜॠ੖থ૷ੀৢ਎ॆۻਣ઒਻ਦ୭র૱ৣ૰শझएৃ஄૟श݋ਜ੢؂ग़إ઻૥ੲૼੌ৬૧૓੯ۂࢪॉફ૖ࡘୀਨओ੽ॽੁଝਵ୯ਈঁ્ࡀ؉૨गଲਲ଍ઋ૱ઉ਎ॹߦଌੑ࣒ॄ੦࣠୤঒֤০ଈ५ଡ଼૬ॻ૎२੮ु२୭஁ञ੡ଆ੒୵੶੡੸૔ࣈޮஉષ૮੹ର૧ଝଡ଼୪ࡃ୙ਰ੤ஃ੘ऀߐ४੭୫੓੶ଣࠗੌࢩࡷয୪ਬ୎ਘ৭੣୸ࠏ੩ੳ਎ߊੇએ࡟ਤअ੏ی୭ੂ੸઩࢏ਫ਼૩૆ࢗਅ૭૵ଢ଼ଆࡨ࣢ଯ૛৭૘ખ੎૬୫୼ય୓ୟॉ୯ਹߗ୑ਹࢩࠆ਻ڌଙ੪ଢপެଡ଼୤ઍત୶੤୾૖୾ਵ੭઼ି଼ऄࣅଇੳ୷޶૎੹૪ୢੈ޹਺੹୐୪૩૆ૠૢ৅૊இॄय़ࡌ੻୑ܹୄૻ૥૾୊ਖଶૡހ୭ଐھ଑ੴ૮૤ࣥஊଃ૩ॸ୲৛୯୴تૺੴஃ୼ஊৱન૲஀ଃ୥૤ਚࣔஆੈਓ୚୼࣐ଵ઻৔૾୷ਜ਼੺';
// HOLE_SRC ordena los hoyos de más fácil a más difícil: el hoyo n se construye con la receta m
function holeSource(n) { return HOLE_SRC.length >= n ? HOLE_SRC.charCodeAt(n - 1) - 256 : n; }
function generateRaw(m, att, themeWorld) {
  const world = Math.floor((m - 1) / G.PER_WORLD) + 1;
  const tl = ((m - 1) % G.PER_WORLD) / (G.PER_WORLD - 1);
  const tg = (m - 1) / (G.TOTAL - 1);
  const d = Math.min(1, tg * 0.85 + tl * 0.15);
  const seed = att ? hashSeed(m * 7919 + att * 104729 + 13) : hashSeed(m);
  const tw = themeWorld || world;
  return generateCourse({ seed, n: m, world: tw, d, features: worldFeatures(world), theme: THEMES[tw - 1], themeIndex: tw - 1 });
}
function generateHole(n) {
  if (arguments.length > 1) { const c = generateRaw(n, arguments[1]); c.campo = campoOf(n); c.campoName = campoName(c.campo); c.inCampo = ((n - 1) % G.PER_CAMPO) + 1; return c; }
  const m = holeSource(n), world = Math.floor((n - 1) / G.PER_WORLD) + 1;
  const att = (HOLE_ATT.charCodeAt((HOLE_SRC ? n : m) - 1) || 256) - 256;   // con HOLE_SRC, la variante va por casilla
  const c = generateRaw(m, att, world);
  c.n = n; c.src = m;
  // par = mínimo de golpes (calculado por el robot) + 2
  const mn = HOLE_MIN.length >= n ? HOLE_MIN.charCodeAt(n - 1) - 256 : 0;
  if (mn > 0) { c.minStrokes = mn; c.par = mn + 2; }
  c.campo = campoOf(n); c.campoName = campoName(c.campo); c.inCampo = ((n - 1) % G.PER_CAMPO) + 1;
  return addCritters(c, world, n * 131 + 5);
}
// ---------------------------------------------------------------- máquinas del recorrido (looping, molino, péndulo)
// Se añaden DESPUÉS de generar el hoyo y con su propio generador aleatorio, así que el recorrido, las casillas,
// el par y el resto de obstáculos de cada hoyo siguen exactamente igual que antes.
// Mundo 2+: looping · mundo 4+: molino · mundo 6+: péndulo.
function addCritters(c, world, seed) {
  c.critters = [];
  if (world < 2 || !c.segs) return c;
  const rng = mulberry32(hashSeed(seed));
  const kinds = ['loop']; if (world >= 4) kinds.push('windmill'); if (world >= 6) kinds.push('pendulum');
  // ~12 %: unos 180 de los 2700 hoyos, repartidos al azar
  let want = rng() < 0.12 ? 1 : 0; if (want && world >= 8 && rng() < 0.3) want = 2;
  if (!want) return c;
  const busy = [c.start, c.hole].concat(c.bumpers, c.spinners, c.blocks.map((b) => ({ x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 })),
    (c.teles || []).reduce((a, t) => a.concat([t.in, t.out]), []), (c.plats || []).map((p) => ({ x: (p.x0 + p.x1) / 2, z: (p.z0 + p.z1) / 2 })));
  const cands = [];
  for (const seg of c.segs) {
    if (seg.bridge || seg.len < 5) continue;
    for (let r = 2; r <= seg.len - 3; r++) {
      if (seg.lc && r >= seg.lc.k - 1 && r <= seg.lc.k + (seg.lc.S || 1) + 1) continue;
      const row = seg.offs.map((o) => c.cells.get(ckey(seg.start[0] + seg.dir[0] * r + seg.perp[0] * o, seg.start[1] + seg.dir[1] * r + seg.perp[1] * o)));
      if (row.some((x) => !x || x.type !== 'grass' || x.h0 !== x.h1 || x.h0 !== row[0].h0)) continue;
      const mid = (seg.offs[0] + seg.offs[seg.offs.length - 1]) / 2;
      // el looping ocupa también media casilla antes y después: esas filas tienen que ser llanas y a la misma altura
      const vecina = (dr) => seg.offs.every((o) => { const q = c.cells.get(ckey(seg.start[0] + seg.dir[0] * (r + dr) + seg.perp[0] * o, seg.start[1] + seg.dir[1] * (r + dr) + seg.perp[1] * o)); return q && q.type === 'grass' && q.h0 === q.h1 && q.h0 === row[0].h0; });
      const llano = vecina(-1) && vecina(1);
      const x = seg.start[0] + seg.dir[0] * r + seg.perp[0] * mid + 0.5, z = seg.start[1] + seg.dir[1] * r + seg.perp[1] * mid + 0.5;
      cands.push({ seg, r, x, z, y: row[0].h0, w: seg.offs.length, mid, llano });
    }
  }
  for (let k = cands.length - 1; k > 0; k--) { const q = Math.floor(rng() * (k + 1)); const t = cands[k]; cands[k] = cands[q]; cands[q] = t; }
  for (const cd of cands) {
    if (c.critters.length >= want) break;
    if (busy.some((b) => b && Math.hypot(b.x - cd.x, b.z - cd.z) < 2.2)) continue;
    const kind = kinds[Math.floor(rng() * kinds.length)], seg = cd.seg;
    const along = seg.dir[0] !== 0 ? 'x' : 'z', across = along === 'x' ? 'z' : 'x';
    if (kind === 'loop') {
      if (!cd.llano || cd.w > 3) continue;
      c.critters.push({ kind, x: cd.x, z: cd.z, y: cd.y, fx: seg.dir[0], fz: seg.dir[1], r: 0.75, W: cd.w });
    } else if (kind === 'pendulum') {
      if (cd.w > 3) continue;
      c.critters.push({ kind, x: cd.x, z: cd.z, y: cd.y, axis: across, half: cd.w / 2, L: 1.2, amp: Math.asin(Math.min(0.95, (cd.w / 2 - 0.12) / 1.2)), speed: 1.6 + rng() * 0.8, phase: rng() * 6.283 });
    } else {
      // el molino ocupa una casilla (la del centro de la fila) y se pasa por el túnel de abajo
      const o0 = Math.round(cd.mid), cx = seg.start[0] + seg.dir[0] * cd.r + seg.perp[0] * o0 + 0.5, cz = seg.start[1] + seg.dir[1] * cd.r + seg.perp[1] * o0 + 0.5;
      addWindmill(c, { x: cx, z: cz, y: cd.y, fx: seg.dir[0], fz: seg.dir[1], speed: 1.1 + rng() * 0.6, phase: rng() * 6.283 });
    }
    busy.push(cd);
  }
  return c;
}
// molino: dos pilares sólidos (bloques normales) con un túnel en medio y unas aspas delante que a ratos tapan el túnel
function addWindmill(c, m) {
  const TW = 0.24, HALF = 0.45, H = 0.8;      // medio ancho del túnel, medio lado de la torre, altura de los pilares
  const alongX = m.fx !== 0;
  for (const s of [-1, 1]) {
    const a0 = s < 0 ? -HALF : TW, a1 = s < 0 ? -TW : HALF;     // de un lado del túnel al borde de la torre
    if (alongX) c.blocks.push({ x0: m.x - HALF, x1: m.x + HALF, z0: m.z + a0, z1: m.z + a1, y0: m.y - 0.05, y1: m.y + H, kind: 'mill' });
    else c.blocks.push({ x0: m.x + a0, x1: m.x + a1, z0: m.z - HALF, z1: m.z + HALF, y0: m.y - 0.05, y1: m.y + H, kind: 'mill' });
  }
  c.critters.push(Object.assign({ kind: 'windmill', tw: TW, half: HALF, hub: 0.95, blade: 0.9 }, m));
}

function generateDaily(dayIdx) {
  const r = mulberry32(hashSeed(777000 + dayIdx));
  const world = 6 + Math.floor(r() * 15);          // 6..20
  const themeIndex = Math.floor(r() * THEMES.length);
  const d = 0.35 + r() * 0.5;
  const c = generateCourse({ seed: hashSeed(900000 + dayIdx), n: 0, daily: dayIdx, world, d, features: worldFeatures(world), theme: THEMES[themeIndex], themeIndex });
  c.campoName = 'Reto diario'; return addCritters(c, world, 555000 + dayIdx);
}

// --------------------------- núcleo ---------------------------
function generateCourse(p) {
  const rng = mulberry32(p.seed);
  const F = p.features;
  const d = p.d;
  const W = G.WALL_T;
  const cells = new Map();
  const segs = [];
  const openEdges = new Set();
  const gapCells = new Set();

  const nSegTarget = Math.max(1, Math.min(8, 1 + Math.floor(d * 5.5 + rng() * 4)));
  // estilo del hoyo: cambia la forma general para que no haya dos iguales
  const STY = ['clasico', 'variado', 'ancho', 'estrecho', 'plaza', 'mixto'];
  const style = STY[Math.floor(rng() * STY.length)];
  let w = 3;
  if (F.w2 && rng() < 0.12 + 0.45 * d) w = 2;
  if (F.w1 && rng() < 0.15 * d) w = 1;
  if (style === 'ancho') w = rng() < 0.5 ? 4 : 5;
  if (style === 'estrecho') w = F.w1 && rng() < 0.4 ? 1 : 2;
  const OFFS = { 1: [0], 2: [0, 1], 3: [-1, 0, 1], 4: [-1, 0, 1, 2], 5: [-2, -1, 0, 1, 2] };
  const pickW = () => {
    if (style === 'variado' || style === 'mixto') { const pool = F.w1 ? [1, 2, 3, 3, 4, 5] : [2, 3, 3, 4, 5]; return pool[Math.floor(rng() * pool.length)]; }
    return w;
  };
  const plazaEnd = style === 'plaza' || (style !== 'estrecho' && rng() < 0.22);
  const plazaStart = style === 'plaza' ? rng() < 0.5 : rng() < 0.1;
  const cutCorners = rng() < 0.6;
  // 1 de cada 3 hoyos (desde el mundo 2) es "aéreo": islas, saltos, alturas, puentes…
  const aerial = !!F.aerial && rng() < 0.34;
  const links = [], plats = [], gapList = [];
  let prevW = w, prevOffs = OFFS[w];

  let pos = [0, 0], dir = [0, 1], level = aerial ? 1 + (F.tower && rng() < 0.4 ? 1 : 0) : 0;
  for (let s = 0; s < nSegTarget; s++) {
    let placed = false;
    for (let att = 0; att < 24 && !placed; att++) {
      const ndir = s === 0 ? dir : turn(dir, rng() < 0.5 ? 1 : -1);
      const perp = [-ndir[1], ndir[0]];
      const isLast = s === nSegTarget - 1, isFirst = s === 0;
      let sw = (isLast && plazaEnd) || (isFirst && plazaStart) ? 5 : (isFirst ? w : pickW());
      const bridge = aerial && F.bridge && !isFirst && !isLast && rng() < 0.3;
      if (bridge) sw = 1;
      const offs = OFFS[sw];
      let len = 3 + Math.floor(rng() * (3 + 5 * d));
      if (aerial) len += 2 + Math.floor(rng() * 3);
      if (bridge) len = 5 + Math.floor(rng() * 3);
      if ((isLast && plazaEnd) || (isFirst && plazaStart)) len = 5 + Math.floor(rng() * 2);
      // un tramo debe ser lo bastante largo para que el siguiente no choque con el anterior
      len = Math.max(len, sw + 2, prevW + 2);
      if (isFirst || isLast) len = Math.max(len, 4);
      const cut = cutCorners && sw >= 5 && ((isLast && plazaEnd) || (isFirst && plazaStart));
      const list = [];
      for (let r = 0; r < len; r++) for (const o of offs) {
        if (cut && Math.abs(o) === 2 && ((isLast && r === len - 1) || (isFirst && r === 0))) continue;
        list.push({ i: pos[0] + ndir[0] * r + perp[0] * o, j: pos[1] + ndir[1] * r + perp[1] * o, row: r, off: o });
      }
      if (s > 0) {
        const pp = [-dir[1], dir[0]];
        for (const a of prevOffs) for (const b of offs) {
          const ji = pos[0] + pp[0] * a + perp[0] * b, jj = pos[1] + pp[1] * a + perp[1] * b;
          if ((perp[0] * dir[0] + perp[1] * dir[1]) * b < 0 && !cells.has(ckey(ji, jj))) continue;
          list.push({ i: pos[0] + pp[0] * a + perp[0] * b, j: pos[1] + pp[1] * a + perp[1] * b, row: 0, off: b }); }
      }
      let ok = true;
      for (const c of list) {
        const ex = cells.get(ckey(c.i, c.j));
        if ((ex && ex.seg !== s - 1) || gapCells.has(ckey(c.i, c.j))) { ok = false; break; }
        for (let di = -1; di <= 1 && ok; di++) for (let dj = -1; dj <= 1; dj++) {
          if (!di && !dj) continue;
          const nx = cells.get(ckey(c.i + di, c.j + dj));
          if (nx && nx.seg < s - 1) { ok = false; break; }
        }
        if (!ok) break;
      }
      if (!ok) continue;

      // cambio de nivel dentro del tramo
      let lc = null;
      if (len >= 6 && !bridge) {
        const kinds = [];
        if (F.ramp) kinds.push('ramp', 'ramp');
        if (F.drop) kinds.push('drop');
        if (F.jump && !aerial && F.ramp) kinds.push('jump');
        if (aerial) {
          kinds.push('jump', 'jump', 'jump');
          if (F.tower) kinds.push('ramp2', 'ramp2');
          if (F.cascade && level >= 1) kinds.push('cascade', 'cascade');
          if (F.spring) kinds.push('spring', 'spring');
          if (F.plat && sw >= 2) kinds.push('plat', 'plat');
        }
        if (kinds.length && rng() < (aerial ? 0.88 : 0.3 + 0.35 * d)) {
          const kind = kinds[Math.floor(rng() * kinds.length)];
          let g = 0, S = 1, post = 2, delta = 0, turnJ = false, steps = 0, vy = 0;
          if (kind === 'jump') {
            g = aerial ? 1 + Math.floor(rng() * (F.longjump ? 4 : 2)) : (d > 0.6 && rng() < 0.4 ? 2 : 1);
            S = 1 + g; delta = rng() < 0.35 ? -1 : (aerial && rng() < 0.2 ? 1 : 0);
            if (delta === 1 && g > 2) delta = 0;
            if (aerial && F.turnjump && !isLast && rng() < 0.4) { turnJ = true; post = 1; }
          } else if (kind === 'ramp') { S = 2; delta = (level <= 0 || rng() < 0.6) ? 1 : -1; }
          else if (kind === 'ramp2') { S = 4; delta = level >= 3 ? -2 : 2; }
          else if (kind === 'drop') { delta = -1; }
          else if (kind === 'cascade') { steps = Math.min(level, 2 + Math.floor(rng() * 2)); S = steps * 2 - 1; delta = -steps; }
          else if (kind === 'spring') { delta = level >= 4 ? -1 : (level <= 2 && rng() < 0.35 ? 2 : 1); vy = delta === 2 ? 6.3 : 5.1; if (delta < 0) { vy = 0; } }
          else if (kind === 'plat') { g = 2; S = 1 + g; }
          if (level + delta < 0) delta = kind === 'ramp' ? 1 : (kind === 'cascade' ? -level : 0);
          if (level + delta > 4) delta = kind === 'ramp2' ? -2 : -1;
          const kmax = len - post - S;
          let kmin = 2;
          if (s > 0) { const sg = (-dir[1]) * ndir[0] + dir[0] * ndir[1]; kmin = Math.max(2, 1 + Math.max(...prevOffs.map(a => a * sg))); }
          if (kmax >= kmin && !(kind === 'drop' && delta === 0) && !(kind === 'spring' && delta <= 0) && !(kind === 'cascade' && steps < 2)) {
            const k = turnJ ? kmax : kmin + Math.floor(rng() * (kmax - kmin + 1));
            lc = { kind, k, g, delta, S, steps, vy, turnJ };
          }
        }
      }

      const seg = { index: s, dir: ndir, perp, start: pos.slice(), len, w: sw, offs, level, lc, rows: [], plaza: cut || sw >= 5, bridge };
      for (let r = 0; r < len; r++) seg.rows.push([]);
      const yA = level * G.LEVEL_H;
      const yB = lc ? (level + lc.delta) * G.LEVEL_H : yA;
      for (const c of list) {
        const k = ckey(c.i, c.j);
        if (cells.has(k)) { if (seg.rows[c.row].indexOf(k) < 0) seg.rows[c.row].push(k); continue; }
        const cell = { i: c.i, j: c.j, seg: s, row: c.row, off: c.off, type: 'grass', h0: yA, h1: yA, dir: ndir };
        if (lc) {
          const r = c.row, L = G.LEVEL_H;
          if (lc.kind === 'ramp') {
            if (r === lc.k) { cell.h0 = yA; cell.h1 = (yA + yB) / 2; }
            else if (r === lc.k + 1) { cell.h0 = (yA + yB) / 2; cell.h1 = yB; }
            else if (r > lc.k + 1) { cell.h0 = cell.h1 = yB; }
          } else if (lc.kind === 'ramp2') {
            const q = r - lc.k;
            if (q >= 0 && q < 4) { cell.h0 = yA + (yB - yA) * q / 4; cell.h1 = yA + (yB - yA) * (q + 1) / 4; }
            else if (q >= 4) { cell.h0 = cell.h1 = yB; }
          } else if (lc.kind === 'drop') {
            if (r >= lc.k) { cell.h0 = cell.h1 = yB; }
          } else if (lc.kind === 'cascade') {
            let n = 0; for (let m = 0; m < lc.steps; m++) if (r >= lc.k + 2 * m) n++;
            cell.h0 = cell.h1 = yA - n * L;
          } else if (lc.kind === 'jump') {
            if (r === lc.k) cell.type = 'jump';
            if (r > lc.k && r <= lc.k + lc.g) { gapCells.add(k); continue; }   // hueco
            if (r > lc.k + lc.g) { cell.h0 = cell.h1 = yB; }
            if (lc.g >= 3 && r === lc.k - 1) { cell.type = 'boost'; cell.bdir = ndir; }
          } else if (lc.kind === 'spring') {
            if (r === lc.k) { cell.type = 'spring'; cell.spring = lc.vy; }
            if (r > lc.k) { cell.h0 = cell.h1 = yB; }
          } else if (lc.kind === 'plat') {
            if (r > lc.k && r <= lc.k + lc.g) { gapCells.add(k); continue; }   // hueco con plataforma móvil
          }
        }
        if (bridge && c.row > 0 && c.row < len - 1) cell.type = 'bridge';
        cells.set(k, cell);
        seg.rows[c.row].push(k);
      }
      const at = (row, o) => [pos[0] + ndir[0] * row + perp[0] * o, pos[1] + ndir[1] * row + perp[1] * o];
      const openRows = (rA, rB) => {
        for (const o of offs) {
          const ca = at(rA, o), cb = at(rB, o);
          openEdges.add(edgeKey(ca[0], ca[1], ndir));
          openEdges.add(edgeKey(cb[0], cb[1], [-ndir[0], -ndir[1]]));
        }
      };
      const linkRows = (rA, rB) => { for (const o of offs) { const a = at(rA, o), b = at(rB, o); if (cells.has(ckey(a[0], a[1])) && cells.has(ckey(b[0], b[1]))) links.push([ckey(a[0], a[1]), ckey(b[0], b[1])]); } };
      if (lc) {
        if (lc.kind === 'drop') openRows(lc.k - 1, lc.k);
        else if (lc.kind === 'jump' || lc.kind === 'plat') { openRows(lc.k, lc.k + 1); linkRows(lc.k, lc.k + lc.g + 1); for (const o of offs) gapList.push({ a: at(lc.k, o), dir: ndir, g: lc.g }); }
        else if (lc.kind === 'cascade') for (let m = 0; m < lc.steps; m++) openRows(lc.k + 2 * m - 1, lc.k + 2 * m);
        else if (lc.kind === 'spring') { openRows(lc.k, lc.k + 1); linkRows(lc.k, lc.k + 1); }
        if (lc.kind === 'plat') {
          // plataforma que va y viene de lado a lado sobre el hueco
          const mid = at(lc.k + 1 + (lc.g - 1) / 2, 0);
          let cxp = mid[0] + 0.5, czp = mid[1] + 0.5;
          if (sw % 2 === 0) { cxp += perp[0] * 0.5; czp += perp[1] * 0.5; }
          const hl = lc.g / 2 + 0.02, hw = sw >= 3 ? 0.8 : 0.62;
          const ax = ndir[0] !== 0 ? 'z' : 'x';
          const hx = ax === 'z' ? hl : hw, hz = ax === 'z' ? hw : hl;
          plats.push({ x0: cxp - hx, x1: cxp + hx, z0: czp - hz, z1: czp + hz, y: yA, axis: ax, amp: Math.max(0.3, sw / 2 - hw + 0.1), speed: 0.75 + 0.6 * d + rng() * 0.3, phase: rng() * 6.283 });
        }
      }
      if (bridge) {
        // puente estrecho sin barandillas
        for (let r = 1; r < len - 1; r++) {
          const c0 = at(r, 0);
          for (const sd of [perp, [-perp[0], -perp[1]]]) if (!cells.has(ckey(c0[0] + sd[0], c0[1] + sd[1]))) openEdges.add(edgeKey(c0[0], c0[1], sd));
        }
      }
      if (lc) level += lc.delta;
      segs.push(seg);
      pos = [pos[0] + ndir[0] * (len - 1), pos[1] + ndir[1] * (len - 1)];
      dir = ndir; prevW = sw; prevOffs = offs;
      placed = true;
    }
    if (!placed) break;
  }

  // borde de aterrizaje de cada hueco: el primer suelo que haya al otro lado (puede ser de otro tramo)
  for (const gp of gapList) for (let q = 1; q <= gp.g + 2; q++) {
    const x = gp.a[0] + gp.dir[0] * q, y = gp.a[1] + gp.dir[1] * q;
    if (cells.has(ckey(x, y))) { openEdges.add(edgeKey(x, y, [-gp.dir[0], -gp.dir[1]])); break; }
  }
  // salida y hoyo
  const seg0 = segs[0], segL = segs[segs.length - 1];
  const pickOff = (seg, row) => {
    const ok = seg.offs.filter(o => cells.has(ckey(seg.start[0] + seg.dir[0] * row + seg.perp[0] * o, seg.start[1] + seg.dir[1] * row + seg.perp[1] * o)));
    if (!ok.length || rng() < 0.45) return 0;
    return ok[Math.floor(rng() * ok.length)];
  };
  const so = pickOff(seg0, 0);
  const sc = cells.get(ckey(seg0.start[0] + seg0.perp[0] * so, seg0.start[1] + seg0.perp[1] * so)) || cells.get(ckey(seg0.start[0], seg0.start[1]));
  const hRow = segL.bridge ? segL.len - 1 : segL.len - 1 - (rng() < (segL.plaza ? 0.5 : 0.25) ? 1 : 0);
  const ho = pickOff(segL, hRow);
  let hc = cells.get(ckey(segL.start[0] + segL.dir[0] * hRow + segL.perp[0] * ho, segL.start[1] + segL.dir[1] * hRow + segL.perp[1] * ho));
  if (!hc || hc.h0 !== hc.h1) hc = cells.get(ckey(segL.start[0] + segL.dir[0] * (segL.len - 1), segL.start[1] + segL.dir[1] * (segL.len - 1)));
  const start = { x: sc.i + 0.5, z: sc.j + 0.5, y: sc.h0, dir: seg0.dir };
  const hole = { x: hc.i + 0.5, z: hc.j + 0.5, y: hc.h0, i: hc.i, j: hc.j };

  // filas donde se pueden poner obstáculos
  const elig = [];
  for (const seg of segs) {
    const rmin = seg.index === 0 ? 2 : 1;
    const rmax = seg.index === segs.length - 1 ? seg.len - 3 : seg.len - 2;
    for (let r = rmin; r <= rmax; r++) {
      if (seg.lc) {
        const k = seg.lc.k, S = seg.lc.S || 1;
        if (r >= k - 1 && r <= k + S + 1) continue;
      }
      if (seg.bridge && seg.w === 1 && r > 0 && r < seg.len - 1 && rng() < 0.6) continue;
      elig.push({ seg, r });
    }
  }
  const pObs = Math.min(0.8, 0.16 + 0.55 * d);
  const used = new Set();
  const counts = { solid: 0, floor: 0, hazard: 0 };
  const bumpers = [], blocks = [], spinners = [], teles = [];
  // celdas de una fila, indexadas por su desplazamiento respecto al eje del tramo actual
  const rowMap = (e) => {
    const m = {};
    for (const o of e.seg.offs) {
      const c = cells.get(ckey(e.seg.start[0] + e.seg.dir[0] * e.r + e.seg.perp[0] * o, e.seg.start[1] + e.seg.dir[1] * e.r + e.seg.perp[1] * o));
      if (c) m[o] = c;
    }
    return m;
  };
  const rowCells = (e) => Object.values(rowMap(e));
  const byOff = (e) => rowMap(e);
  const center = (c) => ({ x: c.i + 0.5, z: c.j + 0.5, y: c.h0 });
  const alongDir = (seg) => seg.dir[0] !== 0; // true si el tramo avanza en x

  for (let ei = 0; ei < elig.length; ei++) {
    if (used.has(ei)) continue;
    if (rng() > pObs) continue;
    const e = elig[ei];
    const seg = e.seg;
    const cs = rowCells(e);
    if (!cs.length) continue;
    const bo = byOff(e);
    const opts = [];
    const push = (name, wt) => { for (let q = 0; q < wt; q++) opts.push(name); };
    if (F.bumper && seg.w >= 2) push('bumper', 3);
    if (F.crate && seg.w >= 2) push('crate', 3);
    if (F.pit && seg.w >= 3) push('pit', 2);
    if (F.traps) push('traps', 2);
    if (F.door) push('door', 2);
    if (F.sand) push('sand', 3);
    if (F.block && seg.w >= 2) push('block', 2);
    if (F.boost) push('boost', 2);
    if (F.water && seg.w >= 2) push('water', 2);
    if (F.ice) push('ice', 2);
    if (F.mover && seg.w >= 2) push('mover', 2);
    if (F.spinner && seg.w >= 3) push('spinner', 2);
    if (F.wind) push('wind', 2);
    if (F.tele) push('tele', 1);
    if (F.tube) push('tube', aerial ? 3 : 1);
    if (seg.w >= 4) push('island', 4);
    if (seg.w >= 4 && F.sand) push('pond', 2);
    if (!opts.length) continue;
    let f = opts[Math.floor(rng() * opts.length)];
    used.add(ei);

    if (f === 'tele' || f === 'tube') {
      let ej = -1;
      for (let q = ei + 3; q < elig.length; q++) {
        if (used.has(q)) continue;
        if (byOff(elig[q])[0]) { ej = q; break; }
      }
      if (ej < 0 || !bo[0]) f = 'sand';
      else if (bo[0].type !== 'grass' || byOff(elig[ej])[0].type !== 'grass') f = 'sand';
      else {
        used.add(ej);
        const outC = byOff(elig[ej])[0];
        bo[0].type = 'tele'; bo[0].tele = teles.length;
        outC.type = 'teleout'; outC.tele = teles.length;
        const o = center(outC);
        teles.push({ in: center(bo[0]), out: { x: o.x, z: o.z, y: o.y, dir: elig[ej].seg.dir }, tube: f === 'tube' });
        links.push([ckey(bo[0].i, bo[0].j), ckey(outC.i, outC.j)]);
        counts.solid++;
        continue;
      }
    }
    if (f === 'crate') {
      const side = seg.offs[Math.floor(rng() * seg.offs.length)];
      const c = bo[side]; if (!c) continue;
      const sz = 0.22 + rng() * 0.06;
      const cx = c.i + 0.5 + (rng() - 0.5) * 0.2, cz = c.j + 0.5 + (rng() - 0.5) * 0.2;
      blocks.push({ x0: cx - sz, x1: cx + sz, z0: cz - sz, z1: cz + sz, y0: c.h0 - 0.05, y1: c.h0 + sz * 2, kind: 'crate', rot: Math.floor(rng() * 4) });
      counts.solid++; continue;
    }
    if (f === 'pit') {
      bo[0].type = 'pit'; counts.hazard++; continue;
    }
    if (f === 'traps') {
      for (const c of cs) c.type = 'traps';
      counts.hazard++; continue;
    }
    if (f === 'door') {
      // puerta automática que sube y baja ocupando todo el ancho de la fila
      const c0 = cs[0];
      const mid = cs.reduce((a, c) => [a[0] + c.i + 0.5, a[1] + c.j + 0.5], [0, 0]).map(v => v / cs.length);
      const halfW = cs.length / 2, halfT = 0.07;
      const hx = alongDir(seg) ? halfT : halfW, hz = alongDir(seg) ? halfW : halfT;
      blocks.push({ x0: mid[0] - hx, x1: mid[0] + hx, z0: mid[1] - hz, z1: mid[1] + hz, y0: c0.h0 - 0.4, y1: c0.h0 + 0.36, kind: 'door', door: { base: c0.h0, h: 0.36, speed: 1.1 + d, phase: rng() * 6.283 } });
      counts.solid++; continue;
    }
    if (f === 'sand' || f === 'ice') {
      for (const c of cs) c.type = f;
      counts.floor++;
      if (rng() < 0.5 && ei + 1 < elig.length && !used.has(ei + 1) && elig[ei + 1].seg === seg && elig[ei + 1].r === e.r + 1) {
        for (const c of rowCells(elig[ei + 1])) c.type = f;
        used.add(ei + 1);
      }
      continue;
    }
    if (f === 'boost') {
      for (const c of cs) { c.type = 'boost'; c.bdir = seg.dir; }
      counts.floor++; continue;
    }
    if (f === 'wind') {
      const sgn = rng() < 0.5 ? 1 : -1;
      for (const c of cs) { c.type = 'wind'; c.bdir = [seg.perp[0] * sgn, seg.perp[1] * sgn]; }
      counts.floor++; continue;
    }
    if (f === 'water') {
      let targets = [];
      if (seg.w >= 3) {
        const m = Math.floor(rng() * 4);
        if (m === 0) targets = [bo[-1]]; else if (m === 1) targets = [bo[1]]; else if (m === 2) targets = [bo[-1], bo[1]]; else targets = [bo[0]];
      } else targets = [bo[rng() < 0.5 ? 0 : 1]];
      for (const c of targets) if (c) c.type = 'water';
      counts.hazard++; continue;
    }
    if (f === 'bumper') {
      let ts = [];
      if (seg.w >= 3) ts = rng() < 0.3 ? [bo[seg.offs[0]], bo[seg.offs[seg.offs.length - 1]]] : [bo[seg.offs[Math.floor(rng() * seg.offs.length)]]];
      else ts = [bo[rng() < 0.5 ? 0 : 1]];
      for (const c of ts) if (c) bumpers.push({ x: c.i + 0.5, z: c.j + 0.5, y: c.h0, r: 0.22 });
      counts.solid++; continue;
    }
    if (f === 'block') {
      // tamaño: medio ancho a lo largo del perpendicular (hp) y a lo largo del avance (hd)
      let c, hp, hd, shift = 0;
      if (seg.w >= 3 && rng() < 0.5) { c = bo[0]; hp = 0.25; hd = 0.4; }
      else {
        const side = rng() < 0.5 ? seg.offs[0] : seg.offs[seg.offs.length - 1];
        c = bo[side]; hp = 0.3; hd = 0.4;
        // pegado al muro exterior
        shift = side > 0 || (seg.w === 2 && side === 1) ? 0.2 : -0.2;
      }
      if (!c) continue;
      const cx = c.i + 0.5 + seg.perp[0] * shift, cz = c.j + 0.5 + seg.perp[1] * shift;
      const hx = alongDir(seg) ? hd : hp, hz = alongDir(seg) ? hp : hd;
      blocks.push({ x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, y0: c.h0 - 0.05, y1: c.h0 + G.WALL_H });
      counts.solid++; continue;
    }
    if (f === 'mover') {
      if (!bo[0] || (seg.w === 2 && !bo[1])) continue;
      let cx, cz, amp;
      if (seg.w >= 3) { cx = bo[0].i + 0.5; cz = bo[0].j + 0.5; amp = 1.0; }
      else { cx = (bo[0].i + bo[1].i) / 2 + 0.5; cz = (bo[0].j + bo[1].j) / 2 + 0.5; amp = 0.5; }
      const y = cs[0].h0;
      blocks.push({
        x0: cx - 0.25, x1: cx + 0.25, z0: cz - 0.25, z1: cz + 0.25, y0: y - 0.05, y1: y + G.WALL_H,
        mover: { axis: alongDir(seg) ? 'z' : 'x', cx, cz, amp, speed: 0.9 + 0.9 * d, phase: rng() * 6.283 }
      });
      counts.solid++; continue;
    }
    if (f === 'island') {
      // islote de piedra en medio de una zona ancha: obliga a elegir lado
      const c = bo[0]; if (!c) continue;
      const big = seg.w >= 5 && rng() < 0.5;
      const hp = big ? 0.9 : 0.42, hd = 0.42 + rng() * 0.08;
      const cx = c.i + 0.5, cz = c.j + 0.5;
      const hx = alongDir(seg) ? hd : hp, hz = alongDir(seg) ? hp : hd;
      blocks.push({ x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, y0: c.h0 - 0.05, y1: c.h0 + G.WALL_H });
      counts.solid++; continue;
    }
    if (f === 'pond') {
      const c = bo[0]; if (!c) continue;
      c.type = 'water'; if (seg.w >= 5 && rng() < 0.5) { if (bo[-1]) bo[-1].type = 'water'; }
      counts.hazard++; continue;
    }
    if (f === 'spinner') {
      const c = bo[0]; if (!c) continue;
      if (Math.abs(c.i - hc.i) + Math.abs(c.j - hc.j) < 2) continue;   // que las aspas no barran el hoyo
      spinners.push({ x: c.i + 0.5, z: c.j + 0.5, y: c.h0, half: 1.15, arms: (F.spinner4 && rng() < 0.5) ? 4 : 2, speed: (1.0 + 1.3 * d) * (rng() < 0.5 ? 1 : -1), phase: rng() * 6.283 });
      counts.solid++; continue;
    }
  }

  // par
  let totalLen = 0, lcs = 0;
  for (const s of segs) { totalLen += s.len; if (s.lc) lcs += (s.lc.kind === 'jump' && s.lc.g >= 3) || s.lc.kind === 'plat' ? 2 : 1; if (s.bridge) lcs++; }
  // nota de dificultad del hoyo (sirve para que cada hoyo sea igual o más difícil que el anterior)
  let narrow = 0; for (const s of segs) if (s.w <= 2) narrow += s.len;
  const diff = 1.3 + 0.55 * segs.length + totalLen * 0.04 + counts.solid * 0.25 + counts.floor * 0.12 + counts.hazard * 0.2 + lcs * 0.35 + narrow * 0.015 + spinners.length * 0.1 + plats.length * 0.15;
  let par = Math.max(2, Math.min(8, Math.round(diff)));

  // muros
  const walls = buildWalls(cells, openEdges);

  // límites
  let minI = Infinity, maxI = -Infinity, minJ = Infinity, maxJ = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const c of cells.values()) {
    if (c.i < minI) minI = c.i; if (c.i > maxI) maxI = c.i;
    if (c.j < minJ) minJ = c.j; if (c.j > maxJ) maxJ = c.j;
    const lo = Math.min(c.h0, c.h1), hi = Math.max(c.h0, c.h1);
    if (lo < minY) minY = lo; if (hi > maxY) maxY = hi;
  }
  const bounds = { x0: minI, x1: maxI + 1, z0: minJ, z1: maxJ + 1, y0: minY, y1: maxY };

  // decoración alrededor del recorrido
  const cand = new Map();
  for (const c of cells.values()) {
    for (let di = -3; di <= 3; di++) for (let dj = -3; dj <= 3; dj++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) < 2) continue;
      const k = ckey(c.i + di, c.j + dj);
      if (!cells.has(k) && !cand.has(k)) cand.set(k, { i: c.i + di, j: c.j + dj });
    }
  }
  const props = [];
  for (const q of cand.values()) {
    if (Math.abs(q.i + 0.5 - start.x) < 3.5 && Math.abs(q.j + 0.5 - start.z) < 3.5) continue;
    let adjacent = false;
    for (let di = -1; di <= 1 && !adjacent; di++) for (let dj = -1; dj <= 1; dj++) if (cells.has(ckey(q.i + di, q.j + dj))) { adjacent = true; break; }
    if (adjacent) continue;
    if (rng() < 0.2) {
      const type = p.theme.props[Math.floor(rng() * p.theme.props.length)];
      props.push({ type, x: q.i + 0.5 + (rng() - 0.5) * 0.5, z: q.j + 0.5 + (rng() - 0.5) * 0.5, s: 0.7 + rng() * 0.7, rot: rng() * 6.283 });
      if (props.length >= 90) break;
    }
  }

  return {
    n: p.n, daily: p.daily, world: p.world, theme: p.theme, themeIndex: p.themeIndex, par, width: w,
    cells, segs, start, hole, walls, bumpers, blocks, spinners, teles, bounds, props, openEdges, links, plats, aerial, diff,
    stats: { segments: segs.length, cells: cells.size, solid: counts.solid, floor: counts.floor, hazard: counts.hazard, levelChanges: lcs }
  };
}

function buildWalls(cells, openEdges) {
  const W = G.WALL_T;
  const raw = [];
  const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const cell of cells.values()) {
    const { i, j } = cell;
    for (const d of sides) {
      if (openEdges.has(edgeKey(i, j, d))) continue;
      const nb = cells.get(ckey(i + d[0], j + d[1]));
      let axis, cpos, s0, s1, pA, pB;
      if (d[0] !== 0) { axis = 'x'; cpos = d[0] > 0 ? i + 1 : i; s0 = j; s1 = j + 1; pA = [cpos, j]; pB = [cpos, j + 1]; }
      else { axis = 'z'; cpos = d[1] > 0 ? j + 1 : j; s0 = i; s1 = i + 1; pA = [i, cpos]; pB = [i + 1, cpos]; }
      const hA = heightAtPoint(cell, pA[0], pA[1]), hB = heightAtPoint(cell, pB[0], pB[1]);
      if (!nb) {
        const off = (d[0] + d[1]) > 0 ? 1 : -1;
        let ext0, ext1;
        if (axis === 'x') { ext0 = cells.has(ckey(i, j - 1)) ? 0 : W; ext1 = cells.has(ckey(i, j + 1)) ? 0 : W; }
        else { ext0 = cells.has(ckey(i - 1, j)) ? 0 : W; ext1 = cells.has(ckey(i + 1, j)) ? 0 : W; }
        raw.push({ axis, c: cpos, s0, s1, off, y0: G.BASE_Y, y1: Math.max(hA, hB) + G.WALL_H, tA: hA + G.WALL_H, tB: hB + G.WALL_H, ext0, ext1 });
      } else {
        if (d[0] < 0 || d[1] < 0) continue;
        const nA = heightAtPoint(nb, pA[0], pA[1]), nB = heightAtPoint(nb, pB[0], pB[1]);
        if (Math.abs(hA - nA) < 1e-4 && Math.abs(hB - nB) < 1e-4) continue;
        const top = Math.max(hA, hB, nA, nB) + G.WALL_H;
        raw.push({ axis, c: cpos, s0, s1, off: 0, y0: G.BASE_Y, y1: top, tA: top, tB: top, ext0: 0, ext1: 0 });
      }
    }
  }
  const walls = [];
  const groups = new Map();
  const finalize = (r) => {
    let x0, x1, z0, z1;
    const half = r.off === 0 ? W / 2 : 0;
    if (r.axis === 'x') {
      x0 = r.off > 0 ? r.c : (r.off < 0 ? r.c - W : r.c - half); x1 = x0 + W;
      z0 = r.s0 - r.ext0; z1 = r.s1 + r.ext1;
    } else {
      z0 = r.off > 0 ? r.c : (r.off < 0 ? r.c - W : r.c - half); z1 = z0 + W;
      x0 = r.s0 - r.ext0; x1 = r.s1 + r.ext1;
    }
    return { x0, x1, z0, z1, y0: r.y0, y1: r.y1, axis: r.axis, tA: r.tA, tB: r.tB };
  };
  for (const r of raw) {
    if (Math.abs(r.tA - r.tB) > 1e-6) { walls.push(finalize(r)); continue; }
    const gk = [r.axis, r.c, r.off, r.y1.toFixed(3)].join('|');
    if (!groups.has(gk)) groups.set(gk, []);
    groups.get(gk).push(r);
  }
  for (const arr of groups.values()) {
    arr.sort((a, b) => a.s0 - b.s0);
    let cur = arr[0];
    for (let q = 1; q < arr.length; q++) {
      const nx = arr[q];
      if (Math.abs(cur.s1 - nx.s0) < 1e-6) { cur.s1 = nx.s1; cur.ext1 = nx.ext1; }
      else { walls.push(finalize(cur)); cur = nx; }
    }
    walls.push(finalize(cur));
  }
  return walls;
}

function dayIndex(date) {
  const d = date || new Date();
  return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 86400000);
}

if (typeof module !== 'undefined') module.exports = { addCritters, addWindmill, G, THEMES, generateHole, generateDaily, generateCourse, heightAtPoint, gradAt, ckey, dayIndex, mulberry32, buildWalls, campoOf, campoName, worldOfCampo, hashSeed };

