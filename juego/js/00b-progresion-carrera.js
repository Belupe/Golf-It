// Progresión determinista de carrera. Los retos diarios y hoyos compartidos conservan el generador original.
const PROG = (() => {
  const VERSION = 3;
  const WORLDS = [
    { name: 'Rebotes y carambolas', sig: 'rebotes' },
    { name: 'Rampas y desniveles', sig: 'rampas' },
    { name: 'Molinos y obstáculos móviles', sig: 'moviles' },
    { name: 'Troncos huecos y portales', sig: 'tuneles' },
    { name: 'Dunas y búnkeres', sig: 'arena', friction: 1.15 },
    { name: 'Agua, puentes y fosos', sig: 'agua' },
    { name: 'Hielo', sig: 'hielo', friction: 0.78, bounce: 1.06 },
    { name: 'Calles estrechas', sig: 'precision' },
    { name: 'Cintas transportadoras', sig: 'cinta' },
    { name: 'Cascadas y lava', sig: 'cascadas' },
    { name: 'Barro y troncos', sig: 'barro', friction: 1.2 },
    { name: 'Saltos en la oscuridad', sig: 'aereo' },
    { name: 'Corrientes', sig: 'viento', friction: 1.08 },
    { name: 'Aspas y lianas', sig: 'aspas' },
    { name: 'Témpanos a la deriva', sig: 'tempanos', friction: 0.82 },
    { name: 'Saltos con giro', sig: 'giro' },
    { name: 'Puertas y rastrillos', sig: 'rastrillo' },
    { name: 'Imanes', sig: 'iman' },
    { name: 'Gravedad lunar', sig: 'lunar', gravity: 0.52 },
    { name: 'Agujeros negros', sig: 'pozo', gravity: 0.68 }
  ];
  const FAMILY = {
    rebotes: { keys: ['bumper', 'crate', 'block'] },
    rampas: { keys: ['ramp', 'drop', 'jump', 'spring'] },
    moviles: { keys: ['mover', 'spinner'], critters: ['windmill', 'loop'] },
    tuneles: { keys: ['tube', 'tele'], partner: 'rebotes' },
    arena: { keys: ['sand'] },
    agua: { keys: ['water', 'bridge', 'pit'] },
    hielo: { keys: ['ice'] },
    precision: { keys: ['w1', 'w2'] },
    cinta: { keys: ['boost'], post: 'belt' },
    cascadas: { keys: ['ramp', 'drop', 'aerial', 'tower', 'cascade', 'traps'] },
    barro: { post: 'mud', critters: ['pendulum'], partner: 'rampas' },
    aereo: { keys: ['aerial', 'jump', 'longjump', 'spring', 'plat'] },
    viento: { keys: ['wind'] },
    aspas: { keys: ['spinner', 'spinner4'], critters: ['pendulum', 'loop'] },
    tempanos: { keys: ['ice', 'water', 'aerial', 'plat'] },
    giro: { keys: ['aerial', 'jump', 'longjump', 'turnjump'] },
    rastrillo: { keys: ['door', 'mover'] },
    iman: { post: 'magnet', partner: 'rampas' },
    lunar: { keys: ['aerial', 'jump', 'spring', 'longjump'] },
    pozo: { keys: ['spinner', 'tube'], post: 'well', partner: 'rebotes' }
  };
  const clampP = (v, a, b) => Math.max(a, Math.min(b, v));
  const slot = (n) => {
    const k = (n - 1) % G.PER_WORLD, field = Math.floor(k / G.PER_CAMPO) + 1, hole = k % G.PER_CAMPO + 1;
    const role = k === 0 ? 'estreno' : k === G.PER_WORLD - 1 ? 'jefe' : hole === G.PER_CAMPO ? 'minijefe' :
      field === 1 ? 'presentacion' : field <= 3 ? 'mezcla' : field <= 12 ? 'combinacion' : 'maestria';
    return { n, w: Math.floor((n - 1) / G.PER_WORLD) + 1, k, field, hole, role };
  };
  function familiesFor(s) {
    const prior = WORLDS.slice(0, s.w - 1).map(x => x.sig), sig = WORLDS[s.w - 1].sig;
    if (s.role === 'estreno' || s.role === 'presentacion' || !prior.length) {
      const partner = FAMILY[sig].partner;
      return partner && prior.includes(partner) ? [sig, partner] : [sig];
    }
    if (s.role === 'mezcla') return [sig, prior[(s.field * 7 + s.hole * 3) % prior.length]];
    return [sig, ...prior];
  }
  function featuresFor(s) {
    const flags = {};
    for (const fam of familiesFor(s)) for (const key of FAMILY[fam].keys || []) flags[key] = true;
    if (s.w >= 8 && s.role !== 'estreno' && s.role !== 'presentacion') flags.w1 = flags.w2 = true;
    return flags;
  }
  function physicsFor(w) {
    const world = WORLDS[w - 1] || WORLDS[0], gravity = world.gravity || 1;
    return { gravity, friction: world.friction || 1, bounce: world.bounce || 1, jump: Math.sqrt(gravity) };
  }
  function targetFor(s) {
    const base = 2.25 + (s.w - 1) * 0.22, ramp = 1.45 * (s.field - 1) / 14;
    if (s.role === 'estreno') return base + 0.4;
    if (s.role === 'jefe') return base + ramp + 1.0;
    return base + ramp + [0, -0.08, 0.05, 0.12, -0.04, 0.16, 0.02, 0.19, 0.4][s.hole - 1];
  }
  function describeFamilies(h) {
    const found = new Set(), types = new Set();
    for (const c of h.cells.values()) types.add(c.type);
    if (h.bumpers.length || h.blocks.some(b => b.kind === 'crate' || (!b.kind && !b.mover))) found.add('rebotes');
    if (h.segs.some(s => s.lc) || [...h.cells.values()].some(c => c.h0 !== c.h1)) found.add('rampas');
    if (h.blocks.some(b => b.mover || b.door) || h.spinners.length || h.critters.length) found.add('moviles');
    if (h.teles.length) found.add('tuneles');
    if (types.has('sand')) found.add('arena');
    if (types.has('water') || types.has('bridge') || types.has('pit')) found.add('agua');
    if (types.has('ice')) found.add('hielo');
    if (h.segs.some(s => s.w === 1)) found.add('precision');
    if (types.has('belt')) found.add('cinta');
    if (types.has('traps') || h.segs.some(s => s.lc && (s.lc.kind === 'cascade' || s.lc.kind === 'ramp2'))) found.add('cascadas');
    if (types.has('mud')) found.add('barro');
    if (h.aerial || h.plats.length) found.add('aereo');
    if (types.has('wind')) found.add('viento');
    if (h.spinners.some(s => s.arms === 4) || h.critters.some(c => c.kind === 'pendulum')) found.add('aspas');
    if (h.segs.some(s => s.lc && s.lc.turnJ)) found.add('giro');
    if (h.blocks.some(b => b.door)) found.add('rastrillo');
    if (h.magnets.length) found.add('iman');
    if (h.wells.length) found.add('pozo');
    if (types.has('ice') && (types.has('water') || h.plats.length)) found.add('tempanos');
    if (h.aerial || types.has('spring')) found.add('lunar');
    return found;
  }
  function statsOf(h) {
    let length = 0, width = 0, narrow = 0;
    for (const s of h.segs) { length += s.len; width += s.w * s.len; if (s.w < 3) narrow += s.len; }
    const st = h.stats || {};
    let special = 0;
    for (const c of h.cells.values()) if (c.type !== 'grass' && c.type !== 'bridge') special++;
    return Math.max(1.3, 1.35 + h.segs.length * 0.19 + length * 0.035 - (width / Math.max(1, length)) * 0.18 +
      narrow * 0.009 + (st.solid || 0) * 0.012 + (st.hazard || 0) * 0.07 + (st.levelChanges || 0) * 0.055 +
      Math.min(3, h.teles.length) * -0.22 + h.spinners.length * 0.16 + h.plats.length * 0.18 + special * 0.004 +
      h.magnets.length * 0.12 + h.wells.length * 0.2);
  }
  function freeRows(h, minWidth, busy) {
    const rows = [];
    for (const seg of h.segs) {
      if (seg.bridge || seg.w < minWidth) continue;
      for (let r = 1; r < seg.len - 1; r++) {
        if (seg.lc && r >= seg.lc.k - 1 && r <= seg.lc.k + (seg.lc.S || 1) + 1) continue;
        const cells = seg.offs.map(o => h.cells.get(ckey(seg.start[0] + seg.dir[0] * r + seg.perp[0] * o, seg.start[1] + seg.dir[1] * r + seg.perp[1] * o)));
        if (!cells.length || cells.some(c => !c || c.type !== 'grass' || c.h0 !== c.h1)) continue;
        const x = cells.reduce((v, c) => v + c.i + 0.5, 0) / cells.length, z = cells.reduce((v, c) => v + c.j + 0.5, 0) / cells.length;
        if (busy.some(p => Math.hypot(p.x - x, p.z - z) < 1.8)) continue;
        rows.push({ seg, r, cells, x, z, y: cells[0].h0 });
      }
    }
    return rows;
  }
  function addPostMechanic(h, kind, count, rng, role, occupied) {
    if (!count) return;
    const rows = freeRows(h, kind === 'well' || kind === 'magnet' ? 2 : 1, occupied);
    for (let i = rows.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [rows[i], rows[j]] = [rows[j], rows[i]]; }
    let placed = 0;
    for (const row of rows) {
      if (placed >= count) break;
      if (kind === 'belt' || kind === 'mud') {
        const against = kind === 'belt' && role !== 'estreno' && role !== 'presentacion' && rng() < 0.35;
        for (const c of row.cells) { c.type = kind; if (kind === 'belt') c.bdir = (against ? [-row.seg.dir[0], -row.seg.dir[1]] : row.seg.dir).slice(); }
        if (kind === 'mud' && rng() < 0.45) {
          for (const off of row.seg.offs) {
            const c = h.cells.get(ckey(row.seg.start[0] + row.seg.dir[0] * (row.r + 1) + row.seg.perp[0] * off, row.seg.start[1] + row.seg.dir[1] * (row.r + 1) + row.seg.perp[1] * off));
            if (c && c.type === 'grass' && c.h0 === c.h1) c.type = 'mud';
          }
        }
      } else if (kind === 'magnet') {
        const side = rng() < 0.5 ? -1 : 1, extent = Math.max(Math.abs(row.seg.offs[0]), Math.abs(row.seg.offs[row.seg.offs.length - 1])) + 0.55;
        h.magnets.push({ x: row.x + row.seg.perp[0] * extent * side, z: row.z + row.seg.perp[1] * extent * side,
          y: row.y, r: 1.6, k: 2 + rng(), period: 2.5 + rng(), phase: rng() * Math.PI * 2 });
      } else if (kind === 'well') h.wells.push({ x: row.x, z: row.z, y: row.y, r: 1.8, k: 3 + rng(), core: 0.16 });
      occupied.push(row); placed++;
    }
  }
  function build(n, attempt) {
    const s = slot(n), world = WORLDS[s.w - 1], fams = familiesFor(s), jitter = (((attempt * 17 + n * 13) % 9) - 4) * 0.045;
    const target = targetFor(s), d = clampP((target - 1.75) / 4.9 + jitter, 0.04, 1.28);
    const h = generateCourse({ seed: hashSeed(n * 7919 + (attempt + 1) * 104729 + 900001), n, world: s.w, d, features: featuresFor(s), theme: THEMES[s.w - 1], themeIndex: s.w - 1 });
    const rng = mulberry32(hashSeed(131 * n + 977 * attempt + 55001));
    h.critters = []; h.magnets = []; h.wells = [];
    if (fams.some(f => FAMILY[f].critters) && (s.role === 'jefe' || rng() < 0.55)) addCritters(h, s.w, 131 * n + 977 * attempt);
    const occupied = [h.start, h.hole].concat(h.bumpers, h.spinners, h.blocks.map(b => ({ x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 })));
    for (const fam of fams) {
      const post = FAMILY[fam].post; if (!post) continue;
      const count = fam === world.sig ? (s.role === 'jefe' ? 3 : (s.role === 'estreno' || s.role === 'presentacion' ? 2 : 1 + (rng() < 0.5 ? 1 : 0))) : (rng() < 0.35 ? 1 : 0);
      addPostMechanic(h, post, count, rng, s.role, occupied);
    }
    const speed = s.role === 'jefe' ? 1.24 : (s.role === 'minijefe' || s.role === 'maestria' ? 1.12 : 1);
    for (const b of h.blocks) { if (b.mover) b.mover.speed *= speed; if (b.door) b.door.speed *= speed; }
    for (const o of [...h.spinners, ...h.plats, ...h.critters]) if (Number.isFinite(o.speed)) o.speed *= speed;
    Object.assign(h, { n, world: s.w, role: s.role, sig: world.sig, worldName: world.name, progression: { world: s.w, field: campoOf(n), difficulty: target, name: world.name, role: s.role }, physics: physicsFor(s.w), progVersion: VERSION });
    h.campo = campoOf(n); h.campoName = campoName(h.campo); h.inCampo = s.hole; h.target = target; h.families = describeFamilies(h);
    h.predMin = statsOf(h);
    h.par = clampP(Math.round(h.predMin) + (s.w < 4 || s.role === 'estreno' || s.role === 'presentacion' ? 2 : 1), 2, 12);
    return h;
  }
  const cache = new Map();
  function generate(n) {
    if (!Number.isInteger(n) || n < 1 || n > G.TOTAL) return null;
    if (cache.has(n)) return cache.get(n);
    const s = slot(n); let best = null, bestScore = Infinity;
    for (let attempt = 0; attempt < 10; attempt++) {
      const h = build(n, attempt);
      const hasSignature = h.families.has(sigOf(s));
      const signature = FAMILY[sigOf(s)];
      let score = Math.abs(h.predMin - h.target) + (hasSignature ? 0 : (signature.post || (signature.keys && signature.keys.length) ? 1.6 : 0.6));
      if (h.teles.length > 3) score += (h.teles.length - 3) * 0.7;
      if (s.role === 'jefe') score -= Math.min(3, h.families.size) * 0.12;
      if (score < bestScore) { best = h; bestScore = score; }
    }
    if (cache.size > 96) cache.delete(cache.keys().next().value);
    cache.set(n, best);
    return best;
  }
  function sigOf(s) { return WORLDS[s.w - 1].sig; }
  return { VERSION, WORLDS, FAMILY, slot, targetFor, featuresFor, physicsFor, generate };
})();

function applyCareerProgression(course, n) {
  if (!course || !Number.isInteger(n) || n < 1 || n > G.TOTAL) return course;
  if (course.progVersion === PROG.VERSION) return course;
  const s = PROG.slot(n), world = PROG.WORLDS[s.w - 1];
  course.progression = { world: s.w, field: campoOf(n), difficulty: PROG.targetFor(s), name: world.name, role: s.role };
  course.physics = PROG.physicsFor(s.w);
  course.progVersion = PROG.VERSION;
  return course;
}
