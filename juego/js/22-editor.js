  // ================================================================ EDITOR DE HOYOS
  const ED_W = 24, ED_H = 24;
  const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const TOOLS = [
    { h: 'Terreno' },
    { id: 'grass', name: 'Césped', col: '#43b047' }, { id: 'sand', name: 'Arena', col: '#e8cf92' }, { id: 'ice', name: 'Hielo', col: '#cfeefe' },
    { id: 'water', name: 'Agua', col: '#2f8fd8' }, { id: 'boost', name: 'Acelerador', col: '#ff9800', ic: '⏫' }, { id: 'wind', name: 'Viento', col: '#9fd8f5', ic: '💨' },
    { id: 'jump', name: 'Rampa de salto', col: '#ffb04a', ic: '◎' }, { id: 'spring1', name: 'Trampolín (sube 1 piso)', col: '#a5e88a', ic: '⏏️' }, { id: 'spring', name: 'Trampolín alto (sube 2 pisos)', col: '#8be36a', ic: '⏫' }, { id: 'bridge', name: 'Puente sin barandilla', col: '#b9844b', ic: '🪵' }, { id: 'traps', name: 'Agujeros trampa', col: '#5a7a3a', ic: '⚫' }, { id: 'pit', name: 'Foso', col: '#3a6fb0', ic: '◯' },
    { h: 'Salida y hoyo' }, { id: 'start', name: 'Salida', col: '#ffffff', ic: '🟢' }, { id: 'hole', name: 'Hoyo', col: '#ffffff', ic: '⛳' },
    { h: 'Altura' }, { id: 'up', name: 'Subir altura', col: '#7e57c2', ic: '⬆️' }, { id: 'down', name: 'Bajar altura', col: '#5e35b1', ic: '⬇️' }, { id: 'ramp', name: 'Rampa (1 casilla)', col: '#8d6e63', ic: '📐' }, { id: 'ramp2', name: 'Rampa suave (2 casillas)', col: '#a1887f', ic: '📐' }, { id: 'ramp4', name: 'Rampa larga (4 casillas)', col: '#bcaaa4', ic: '📐' },
    { h: 'Paredes' }, { id: 'nowall', name: 'Quitar/poner paredes (toda la casilla)', col: '#90a4ae', ic: '🚧' }, { id: 'nowall1', name: 'Quitar/poner pared de un lado', col: '#b0bec5', ic: '▕' },
    { h: 'Obstáculos' }, { id: 'crate', name: 'Caja', col: '#b07a3e', ic: '📦' }, { id: 'bumper', name: 'Tope', col: '#e53935', ic: '🔴' }, { id: 'spin', name: 'Aspa', col: '#ffb300', ic: '✳️' }, { id: 'spin4', name: 'Aspa de 4 brazos', col: '#ff8f00', ic: '✴️' }, { id: 'door', name: 'Puerta que sube y baja', col: '#6d4c41', ic: '🚪' }, { id: 'mover', name: 'Bloque que se mueve', col: '#78909c', ic: '↔️' }, { id: 'loop', name: 'Looping (se entra en la dirección que apunta)', col: '#29b6f6', ic: '➰' }, { id: 'pendulum', name: 'Péndulo (se balancea hacia donde apunta)', col: '#e53935', ic: '🔨' }, { id: 'windmill', name: 'Molino (el túnel va hacia donde apunta)', col: '#fff3e0', ic: '🌬️' },
    { h: 'Piezas especiales' }, { id: 'tubeIn', name: 'Tubo (entrada)', col: '#43a047', ic: '🟩' }, { id: 'tubeOut', name: 'Tubo (salida)', col: '#1e88e5', ic: '🟦' }, { id: 'portalIn', name: 'Portal (entrada)', col: '#ab47bc', ic: '🌀' }, { id: 'portalOut', name: 'Portal (salida)', col: '#7e57c2', ic: '🔮' }, { id: 'plat', name: 'Plataforma móvil (en un hueco)', col: '#c98a4b', ic: '🟫' },
    { h: 'Decoración' }, { id: 'deco', name: 'Decoración (fuera del campo)', col: '#2e7d32', ic: '🌳' },
    { h: 'Borrar' }, { id: 'erase', name: 'Borrar casilla', col: '#333333', ic: '🧽' }, { id: 'eraseObj', name: 'Quitar obstáculo', col: '#555555', ic: '✖️' }
  ];
  let ed = null, edTool = 'grass', edDir = 0, edPaint = false, edPlaying = null;
  function edNew() { return { title: 'Mi hoyo', par: 3, cells: {} }; }
  function openEditor() {
    if (edv.verifying) return;
    if (typeof auto !== 'undefined') auto.stop();
    closeModal(); state = 'menu'; mode = 'career'; screen('editor');
    if (!ed) ed = save.edDraft || edNew();
    $('#edTitle').value = ed.title; $('#edPar').value = ed.par;
    const ts = $('#edTheme'); if (ts && !ts.options.length) { THEMES.forEach((t, i) => { const o = document.createElement('option'); o.value = i; o.textContent = `Mundo ${i + 1} · ${t.name}`; ts.appendChild(o); }); ts.onchange = () => { ed.theme = +ts.value; save.edDraft = ed; persist(); edv.dirty = true; }; }
    if (ts) ts.value = ed.theme || 0;
    if (renderMode !== 'edit') { renderMode = 'edit'; edv.dirty = true; edEnsure(); }
    const left = $('#edLeft'); left.innerHTML = '';
    for (const t of TOOLS) {
      if (t.h) { const h = document.createElement('h4'); h.textContent = t.h; left.appendChild(h); continue; }
      const b = document.createElement('button'); b.className = 'tool' + (t.id === edTool ? ' on' : '');
      b.innerHTML = `<span class="sw" style="background:${t.col}">${t.ic || ''}</span>${t.name}`;
      b.onclick = () => { Snd.click(); edTool = t.id; openEditor(); };
      left.appendChild(b);
    }
    const d = document.createElement('div'); d.style.cssText = 'margin-top:10px;font-size:12px;font-weight:700;color:#bcd3ff';
    d.innerHTML = `Dirección: <b>${['↓', '→', '↑', '←'][edDir]}</b> <button class="gbtn" id="edRot" style="padding:4px 8px;font-size:12px">↻ Girar (R)</button><br><br>🖱️ Clic izquierdo: pintar (puedes arrastrar)<br>🖱️ Clic derecho: borrar<br>🖱️ Arrastrar con clic derecho: girar la vista<br>🖱️ Rueda: acercar / alejar<br>⌨️ Q / E girar · W / S inclinar · Flechas mover`;
    left.appendChild(d);
    $('#edRot').onclick = () => { edDir = (edDir + 1) % 4; openEditor(); };
    careerBar();
    requestAnimationFrame(edDraw);
  }
  function edCellAt(e) {
    const cv = $('#edCv'), r = cv.getBoundingClientRect(), sz = Math.min(r.width / ED_W, r.height / ED_H);
    const ox = (r.width - sz * ED_W) / 2, oy = (r.height - sz * ED_H) / 2;
    const i = Math.floor((e.clientX - r.left - ox) / sz), j = Math.floor((e.clientY - r.top - oy) / sz);
    return (i >= 0 && j >= 0 && i < ED_W && j < ED_H) ? [i, j] : null;
  }
  function edApply(i, j, erase) {
    const k = i + ',' + j; let c = ed.cells[k];
    const tool = erase ? 'erase' : edTool;
    if (tool === 'erase') { delete ed.cells[k]; }
    else if (tool === 'eraseObj') { if (c) delete c.o; }
    else if (['grass', 'sand', 'ice', 'water', 'boost', 'wind', 'jump', 'traps', 'pit', 'spring', 'spring1', 'bridge'].includes(tool)) { if (c && c.deco) c = null; c = ed.cells[k] = Object.assign(c || { lv: 0 }, { t: tool, d: edDir }); delete c.plat; if (c.ramp) { delete c.ramp; delete c.rk; delete c.rq; } }
    else if (tool === 'nowall' || tool === 'nowall1') { if (!c || c.plat || c.deco) return; const bit = tool === 'nowall' ? 15 : (1 << edDir); if (edv.nwMode == null) edv.nwMode = ((c.nw || 0) & bit) === bit ? 'on' : 'off'; c.nw = edv.nwMode === 'off' ? (c.nw || 0) | bit : (c.nw || 0) & ~bit; if (!c.nw) delete c.nw; }
    else if (tool === 'ramp2' || tool === 'ramp4') {
      // rampa de varias casillas seguidas en la dirección elegida: sube un piso en total
      const n = tool === 'ramp2' ? 2 : 4, dv = DIRS[edDir], base = c && !c.plat && !c.deco ? (c.lv || 0) : 0;
      for (let q = 0; q < n; q++) { const kk = (i + dv[0] * q) + ',' + (j + dv[1] * q); const o = ed.cells[kk] && !ed.cells[kk].plat && !ed.cells[kk].deco ? ed.cells[kk] : {}; ed.cells[kk] = Object.assign(o, { t: 'grass', lv: base, ramp: true, d: edDir, rk: n, rq: q }); delete ed.cells[kk].s; }
    }
    else if (tool === 'deco') { if (c && !c.deco) { toast('La decoración va en casillas vacías, fuera del campo'); return; } ed.cells[k] = { deco: true, lv: 0, p: c && c.deco ? ((c.p || 0) + 1) % 8 : (i * 7 + j * 3) % 8 }; }
    else if (tool === 'start' || tool === 'hole') {
      for (const kk in ed.cells) if (ed.cells[kk].s === tool) delete ed.cells[kk].s;
      c = ed.cells[k] = c || { t: 'grass', lv: 0 }; c.s = tool; c.t = 'grass'; delete c.ramp; delete c.plat; delete c.o; delete c.p;
    }
    else if (tool === 'up' || tool === 'down') { if (c && c.deco) return; c = ed.cells[k] = c || { t: 'grass', lv: 0 }; c.lv = clamp((c.lv || 0) + (tool === 'up' ? 1 : -1), 0, 10); }
    else if (tool === 'ramp') { if (c && c.deco) c = null; c = ed.cells[k] = c || { t: 'grass', lv: 0 }; c.ramp = true; c.d = edDir; c.t = 'grass'; delete c.s; delete c.rk; delete c.rq; }
    else if (['crate', 'bumper', 'spin', 'spin4', 'door', 'mover', 'loop', 'pendulum', 'windmill'].includes(tool)) { if (c && c.deco) c = null; c = ed.cells[k] = c || { t: 'grass', lv: 0 }; if (c.plat) return; c.o = tool; c.d = edDir; }
    else if (tool === 'tubeIn' || tool === 'tubeOut' || tool === 'portalIn' || tool === 'portalOut') {
      if (c && c.deco) c = null;
      c = ed.cells[k] = c || { t: 'grass', lv: 0 }; if (c.plat) return;
      const all = Object.values(ed.cells), inId = tool.startsWith('tube') ? 'tubeIn' : 'portalIn', outId = tool.startsWith('tube') ? 'tubeOut' : 'portalOut';
      if (tool === inId) { let id = 0; while (all.some(e => e.o === inId && e.p === id)) id++; c.o = inId; c.p = id; }
      else { const free = all.filter(e => e.o === inId && !all.some(f => f.o === outId && f.p === e.p)).map(e => e.p).sort((a, b) => a - b); if (!free.length) { toast(inId === 'tubeIn' ? 'Pon primero la entrada del tubo' : 'Pon primero la entrada del portal'); return; } c.o = outId; c.p = free[0]; c.d = edDir; }
      c.t = 'grass';
    }
    else if (tool === 'plat') {
      // plataforma móvil: va en una casilla vacía (hueco) y se mueve en la dirección elegida
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => ed.cells[(i + d[0]) + ',' + (j + d[1])]).find(e => e && !e.plat && !e.deco);
      ed.cells[k] = { plat: true, lv: c && !c.plat && !c.deco ? (c.lv || 0) : (near ? near.lv || 0 : 0), d: edDir };
    }
    ed.title = $('#edTitle').value || 'Mi hoyo'; ed.par = clamp(+$('#edPar').value || 3, 1, 20);
    save.edDraft = ed; persist();
    edDraw();
  }
  function edDraw() {
    if (!ed) return;
    edv.dirty = true;
    const v = edValidate();
    $('#edInfo').innerHTML = `<div class="${v.start ? 'ok' : 'no'}">${v.start ? '✔' : '✘'} Exactamente 1 salida</div><div class="${v.hole ? 'ok' : 'no'}">${v.hole ? '✔' : '✘'} Exactamente 1 hoyo</div><div class="${v.n >= 7 ? 'ok' : 'no'}">${v.n >= 7 ? '✔' : '✘'} Al menos 7 casillas (${v.n})</div>`;
  }
  function edValidate(data) {
    data = data || ed;
    let s = 0, h = 0, n = 0;
    for (const k in data.cells) { const e = data.cells[k]; if (e.plat || e.deco) continue; n++; if (e.s === 'start') s++; if (e.s === 'hole') h++; }
    return { start: s === 1, hole: h === 1, n, ok: s === 1 && h === 1 && n >= 7 };
  }
  function edgeKeyOf(i, j, d) { if (d[0] === 1) return 'x:' + (i + 1) + ':' + j; if (d[0] === -1) return 'x:' + i + ':' + j; if (d[1] === 1) return 'z:' + (j + 1) + ':' + i; return 'z:' + j + ':' + i; }
  function edToCourse(data) {
    const cells = new Map(); let start = null, hole = null;
    for (const k in data.cells) {
      const [i, j] = k.split(',').map(Number), e = data.cells[k], lv = e.lv || 0;
      if (e.plat || e.deco) continue;
      const cell = { i, j, seg: 0, row: 0, off: 0, type: e.s ? 'grass' : (e.t === 'spring1' ? 'spring' : (e.t || 'grass')), h0: lv * G.LEVEL_H, h1: lv * G.LEVEL_H, dir: [0, 1] };
      if (e.ramp) { const rk = e.rk || 1, rq = e.rq || 0; cell.dir = DIRS[e.d]; cell.h0 = (lv + rq / rk) * G.LEVEL_H; cell.h1 = (lv + (rq + 1) / rk) * G.LEVEL_H; }
      if (e.t === 'boost' || e.t === 'wind') cell.bdir = DIRS[e.d];
      if (e.t === 'jump' || e.t === 'spring' || e.t === 'spring1') cell.dir = DIRS[e.d] || [0, 1];
      if (e.t === 'spring') cell.spring = 6.3; if (e.t === 'spring1') cell.spring = 5.1;
      cells.set(ckey(i, j), cell);
      if (e.s === 'start') start = { x: i + 0.5, z: j + 0.5, y: cell.h0, dir: [0, 1] };
      if (e.s === 'hole') hole = { x: i + 0.5, z: j + 0.5, y: cell.h0, i, j };
    }
    if (start && hole) { const dx = hole.x - start.x, dz = hole.z - start.z; start.dir = Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx), 0] : [0, Math.sign(dz) || 1]; }
    const blocks = [], bumpers = [], spinners = [], critters = [];
    for (const k in data.cells) {
      const [i, j] = k.split(',').map(Number), e = data.cells[k], y = (e.lv || 0) * G.LEVEL_H;
      if (e.o === 'crate') blocks.push({ x0: i + 0.27, x1: i + 0.73, z0: j + 0.27, z1: j + 0.73, y0: y - 0.05, y1: y + 0.41, kind: 'crate' });
      if (e.o === 'bumper') bumpers.push({ x: i + 0.5, z: j + 0.5, y, r: 0.22 });
      if (e.o === 'spin') spinners.push({ x: i + 0.5, z: j + 0.5, y, half: 0.9, arms: 2, speed: 1.6, phase: 0 });
      if (e.o === 'spin4') spinners.push({ x: i + 0.5, z: j + 0.5, y, half: 0.9, arms: 4, speed: -1.3, phase: 0 });
      if (e.o === 'door') { const dv = DIRS[e.d || 0], along = dv[0] !== 0, hx = along ? 0.07 : 0.5, hz = along ? 0.5 : 0.07; blocks.push({ x0: i + 0.5 - hx, x1: i + 0.5 + hx, z0: j + 0.5 - hz, z1: j + 0.5 + hz, y0: y - 0.4, y1: y + 0.36, kind: 'door', door: { base: y, h: 0.36, speed: 1.4, phase: (i * 5 + j * 3) % 6 } }); }
      if (e.o === 'snail' || e.o === 'pendulum' || e.o === 'windmill' || e.o === 'loop') {
        const dv = DIRS[e.d || 0], axis = dv[0] !== 0 ? 'x' : 'z', ph = (i * 5 + j * 3) % 6;
        if (e.o === 'loop') critters.push({ kind: 'loop', x: i + 0.5, z: j + 0.5, y, fx: dv[0], fz: dv[1], r: 0.75, W: 1 });
        else if (e.o === 'snail') critters.push({ kind: 'snail', x: i + 0.5, z: j + 0.5, y, axis, amp: 0.7, speed: 0.5, phase: ph });
        else if (e.o === 'pendulum') critters.push({ kind: 'pendulum', x: i + 0.5, z: j + 0.5, y, axis, half: 0.5, L: 1.2, amp: Math.asin((0.5 - 0.12) / 1.2), speed: 2.0, phase: ph });
        else addWindmill({ blocks, critters }, { x: i + 0.5, z: j + 0.5, y, fx: dv[0], fz: dv[1], speed: 1.3, phase: ph });
      }
      if (e.o === 'mover') { const dv = DIRS[e.d || 0], cx = i + 0.5, cz = j + 0.5; blocks.push({ x0: cx - 0.25, x1: cx + 0.25, z0: cz - 0.25, z1: cz + 0.25, y0: y - 0.05, y1: y + G.WALL_H, mover: { axis: dv[0] !== 0 ? 'x' : 'z', cx, cz, amp: 1.0, speed: 1.2, phase: (i * 7 + j * 3) % 6 } }); }
    }
    // tubos (entrada y salida con el mismo número) y plataformas móviles
    const teles = [], plats = [];
    for (const k in data.cells) {
      const e = data.cells[k]; if (e.o !== 'tubeIn' && e.o !== 'portalIn') continue;
      const outO = e.o === 'tubeIn' ? 'tubeOut' : 'portalOut';
      const ko = Object.keys(data.cells).find(q => data.cells[q].o === outO && data.cells[q].p === e.p); if (!ko) continue;
      const ci = cells.get(k), co = cells.get(ko); if (!ci || !co) continue;
      ci.type = 'tele'; ci.tele = teles.length; co.type = 'teleout'; co.tele = teles.length;
      const od = DIRS[data.cells[ko].d || 0] || [0, 1];
      teles.push({ in: { x: ci.i + 0.5, z: ci.j + 0.5, y: ci.h0 }, out: { x: co.i + 0.5, z: co.j + 0.5, y: co.h0, dir: od }, tube: e.o === 'tubeIn' });
    }
    for (const k in data.cells) {
      const e = data.cells[k]; if (!e.plat) continue;
      const [i, j] = k.split(',').map(Number), d = DIRS[e.d || 0], ax = d[0] !== 0 ? 'x' : 'z';
      plats.push({ x0: i + 0.04, x1: i + 0.96, z0: j + 0.04, z1: j + 0.96, y: (e.lv || 0) * G.LEVEL_H, axis: ax, amp: 1.5, speed: 1.1, phase: (i * 7 + j * 3) % 6 });
    }
    // bordes abiertos: delante de las rampas de salto y trampolines, en el aterrizaje y a los lados de los puentes
    const open = new Set(), links = [];
    for (const c of cells.values()) {
      if (c.type === 'jump' || c.type === 'spring') {
        open.add(edgeKeyOf(c.i, c.j, c.dir));
        for (let q = 1; q <= 6; q++) { const t = cells.get(ckey(c.i + c.dir[0] * q, c.j + c.dir[1] * q)); if (t) { open.add(edgeKeyOf(t.i, t.j, [-c.dir[0], -c.dir[1]])); links.push([ckey(c.i, c.j), ckey(t.i, t.j)]); break; } }
      }
      if (c.type === 'bridge') for (const d of DIRS) if (!cells.has(ckey(c.i + d[0], c.j + d[1]))) open.add(edgeKeyOf(c.i, c.j, d));
    }
    // casillas sin pared (en todos los lados o en uno): se quita el muro del borde y el escalón con las casillas de al lado
    for (const k in data.cells) {
      const e = data.cells[k]; if (!e.nw || e.plat || e.deco) continue;
      const [i, j] = k.split(',').map(Number);
      for (let q = 0; q < 4; q++) if (e.nw & (1 << q)) open.add(edgeKeyOf(i, j, DIRS[q]));
    }
    // alrededor de las plataformas móviles no hay muro: hay que poder subir y bajar de ellas
    for (const k in data.cells) { const e = data.cells[k]; if (!e.plat) continue; const [i, j] = k.split(',').map(Number); for (const d of DIRS) { const nb = cells.get(ckey(i + d[0], j + d[1])); if (nb) open.add(edgeKeyOf(nb.i, nb.j, [-d[0], -d[1]])); } }
    let minI = 1e9, maxI = -1e9, minJ = 1e9, maxJ = -1e9, minY = 1e9, maxY = -1e9;
    for (const c of cells.values()) { minI = Math.min(minI, c.i); maxI = Math.max(maxI, c.i); minJ = Math.min(minJ, c.j); maxJ = Math.max(maxJ, c.j); minY = Math.min(minY, c.h0, c.h1); maxY = Math.max(maxY, c.h0, c.h1); }
    const ti = clamp(data.theme || 0, 0, THEMES.length - 1);
    const props = [];
    for (const k in data.cells) { const e = data.cells[k]; if (!e.deco) continue; const [i, j] = k.split(',').map(Number), pl = THEMES[ti].props || []; if (!pl.length) continue; props.push({ type: pl[(e.p || 0) % pl.length], x: i + 0.5, z: j + 0.5, s: 1, rot: (i * 1.7 + j) % 6.28 }); }
    return { n: 0, custom: true, title: data.title, campoName: data.title, theme: THEMES[ti], themeIndex: ti, world: ti + 1, par: data.par, width: 3, cells, segs: [], start, hole, walls: buildWalls(cells, open), links, plats, bumpers, blocks, spinners, critters, teles, bounds: { x0: minI, x1: maxI + 1, z0: minJ, z1: maxJ + 1, y0: minY, y1: maxY }, props, openEdges: open };
  }
  // convierte un hoyo de la carrera (generado) en un hoyo del editor
  function courseToEd(c, n) {
    const L = G.LEVEL_H, cells = {}, dIdx = (v) => { const k = DIRS.findIndex(d => d[0] === Math.sign(Math.round(v[0])) && d[1] === Math.sign(Math.round(v[1]))); return k < 0 ? 0 : k; };
    for (const cell of c.cells.values()) {
      const k = cell.i + ',' + cell.j, e = { t: 'grass', lv: 0, d: 0 };
      if (Math.abs(cell.h1 - cell.h0) > 1e-4) {
        let dir = cell.dir, a = cell.h0, b = cell.h1;
        if (b < a) { dir = [-dir[0], -dir[1]]; const t = a; a = b; b = t; }
        const span = (b - a) / L, rk = span > 0.75 ? 1 : (span > 0.375 ? 2 : 4), lo = a / L;
        e.lv = Math.max(0, Math.floor(lo + 1e-4)); e.ramp = true; e.d = dIdx(dir);
        if (rk > 1) { e.rk = rk; e.rq = Math.max(0, Math.min(rk - 1, Math.round((lo - e.lv) * rk))); }
      } else e.lv = Math.max(0, Math.round(cell.h0 / L));
      const ty = cell.type;
      if (ty === 'tele' || ty === 'teleout') { const tp = c.teles[cell.tele]; e.o = (tp && tp.tube ? 'tube' : 'portal') + (ty === 'tele' ? 'In' : 'Out'); e.p = cell.tele; if (ty === 'teleout' && tp) e.d = dIdx(tp.out.dir || [0, 1]); }
      else if (ty === 'spring') { e.t = cell.spring && cell.spring < 6 ? 'spring1' : 'spring'; e.d = dIdx(cell.dir); }
      else if (ty === 'jump') { e.t = 'jump'; e.d = dIdx(cell.dir); }
      else if (ty === 'boost' || ty === 'wind') { e.t = ty; e.d = dIdx(cell.bdir || cell.dir); }
      else if (ED_TYPES.includes(ty)) e.t = ty;
      cells[k] = e;
    }
    const at = (x, z) => cells[Math.floor(x) + ',' + Math.floor(z)];
    if (c.start) { const e = at(c.start.x, c.start.z); if (e) { e.s = 'start'; e.t = 'grass'; delete e.o; delete e.ramp; } }
    if (c.hole) { const e = at(c.hole.x, c.hole.z); if (e) { e.s = 'hole'; e.t = 'grass'; delete e.o; delete e.ramp; } }
    // bordes sin pared
    for (const key of (c.openEdges || [])) {
      const [ax, a, b] = key.split(':'), A = +a, B = +b;
      const pair = ax === 'x' ? [[A - 1, B, 1], [A, B, 3]] : [[B, A - 1, 0], [B, A, 2]];
      for (const [i, j, q] of pair) { const e = cells[i + ',' + j]; if (e) e.nw = (e.nw || 0) | (1 << q); }
    }
    const putObj = (x, z, o, extra) => { const e = at(x, z); if (e && !e.o && !e.s) Object.assign(e, { o }, extra || {}); };
    for (const b of c.blocks) {
      if (b.mover) putObj(b.mover.cx, b.mover.cz, 'mover', { d: b.mover.axis === 'x' ? 1 : 0 });
      else if (b.kind === 'door') { const thinX = (b.x1 - b.x0) < (b.z1 - b.z0); if (thinX) for (let z = Math.floor(b.z0 + 0.01); z < b.z1 - 0.01; z++) putObj((b.x0 + b.x1) / 2, z + 0.5, 'door', { d: 1 }); else for (let x = Math.floor(b.x0 + 0.01); x < b.x1 - 0.01; x++) putObj(x + 0.5, (b.z0 + b.z1) / 2, 'door', { d: 0 }); }
      else if (b.kind === 'crate') putObj((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, 'crate');
    }
    for (const b of c.bumpers) putObj(b.x, b.z, 'bumper');
    for (const sp of c.spinners) putObj(sp.x, sp.z, sp.arms >= 4 ? 'spin4' : 'spin');
    for (const cr of (c.critters || [])) {
      const d = cr.kind === 'windmill' || cr.kind === 'loop' ? Math.max(0, DIRS.findIndex(v => v[0] === cr.fx && v[1] === cr.fz)) : (cr.axis === 'x' ? 1 : 0);
      putObj(cr.x, cr.z, cr.kind, { d });
    }
    for (const pl of (c.plats || [])) { const i = Math.floor((pl.x0 + pl.x1) / 2), j = Math.floor((pl.z0 + pl.z1) / 2); if (!cells[i + ',' + j]) cells[i + ',' + j] = { plat: true, lv: Math.max(0, Math.round(pl.y / L)), d: pl.axis === 'x' ? 1 : 0 }; }
    const tp = (c.theme && c.theme.props) || [];
    for (const pr of (c.props || [])) { const i = Math.floor(pr.x), j = Math.floor(pr.z); if (!cells[i + ',' + j]) cells[i + ',' + j] = { deco: true, lv: 0, p: Math.max(0, tp.indexOf(pr.type)) }; }
    return { title: 'Hoyo ' + n, par: c.par || 4, theme: c.themeIndex || 0, cells, careerN: n };
  }
  function edTest(data) {
    data = data || ed;
    const v = edValidate(data); if (!v.ok) { toast('Necesitas 1 salida, 1 hoyo y al menos 7 casillas'); return; }
    mode = 'test';
    startPlay(edToCourse(data), { title: data.title || 'Mi hoyo', sub: `Par ${data.par}` });
  }
  function editorTestDone() {
    state = 'result'; msEv('edTests'); msAfter();
    modal(`<h2>¡Hoyo completado!</h2><div class="center" style="font-size:18px;font-weight:800">${strokes} golpe${strokes === 1 ? '' : 's'} · Par ${course.par}</div>`, [{ label: '⛳ Volver al editor', cls: 'y', fn: () => openEditor() }, { label: '↺ Repetir', fn: () => edTest(edPlaying || ed) }, { label: '🏠 Menú', cls: 'dark', fn: openMenu }], true);
  }
  // ================================================================ editor en 3D
  const edv = { ext: null, yaw: 0.75, pitch: 0.95, dist: 26, tx: ED_W / 2, tz: ED_H / 2, dirty: true, grid: null, board: null, cursor: null, hover: null, keys: {} };
  function edEnsure() {
    if (edv.grid) return;
    edv.grid = new THREE.GridHelper(ED_W, ED_W, 0xffffff, 0xffffff); edv.grid.material.transparent = true; edv.grid.material.opacity = 0.22; edv.grid.material.depthWrite = false;
    edv.grid.position.set(ED_W / 2, G.BASE_Y + 0.012, ED_H / 2); scene.add(edv.grid);
    edv.board = new THREE.Mesh(new THREE.PlaneGeometry(ED_W, ED_H), new THREE.MeshBasicMaterial({ color: 0x1a3a6a, transparent: true, opacity: 0.35, depthWrite: false }));
    edv.board.rotation.x = -Math.PI / 2; edv.board.position.set(ED_W / 2, G.BASE_Y + 0.01, ED_H / 2); scene.add(edv.board);
    edv.pick = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ visible: false })); edv.pick.rotation.x = -Math.PI / 2; edv.pick.position.set(ED_W / 2, 0, ED_H / 2); scene.add(edv.pick);
    edv.cursor = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 1), new THREE.MeshBasicMaterial({ color: 0xffeb3b, transparent: true, opacity: 0.5, depthWrite: false }));
    edv.cursor.renderOrder = 20; scene.add(edv.cursor);
  }
  function edPreviewCourse() {
    const v = edValidate();
    const c = edToCourse(ed);
    if (!c.cells.size) { c.bounds = { x0: 0, x1: ED_W, z0: 0, z1: ED_H, y0: 0, y1: 0 }; }
    if (!c.start) { const f = c.cells.values().next().value; c.start = f ? { x: f.i + 0.5, z: f.j + 0.5, y: f.h0, dir: [0, 1] } : { x: ED_W / 2, z: ED_H / 2, y: 0, dir: [0, 1] }; }
    if (!c.hole) c.hole = { x: c.start.x, z: c.start.z, y: -200, i: -99, j: -99 };
    return { c, v };
  }
  function edExtent() {
    // la cuadrícula crece con el hoyo: no hay tamaño máximo
    let x0 = 0, x1 = ED_W, z0 = 0, z1 = ED_H;
    for (const k in ed.cells) { const [i, j] = k.split(',').map(Number); x0 = Math.min(x0, i - 6); x1 = Math.max(x1, i + 7); z0 = Math.min(z0, j - 6); z1 = Math.max(z1, j + 7); }
    return { x0, x1, z0, z1 };
  }
  function edRebuild() {
    const ex = edExtent(), key = [ex.x0, ex.x1, ex.z0, ex.z1].join(',');
    if (edv.extKey !== key) {
      edv.extKey = key; edv.ext = ex;
      const w = ex.x1 - ex.x0, h = ex.z1 - ex.z0, n = Math.max(w, h);
      scene.remove(edv.grid); edv.grid.geometry.dispose();
      edv.grid = new THREE.GridHelper(n, n, 0xffffff, 0xffffff); edv.grid.material.transparent = true; edv.grid.material.opacity = 0.22; edv.grid.material.depthWrite = false;
      edv.grid.position.set(ex.x0 + n / 2, G.BASE_Y + 0.012, ex.z0 + n / 2); scene.add(edv.grid);
      edv.board.geometry.dispose(); edv.board.geometry = new THREE.PlaneGeometry(w, h); edv.board.position.set(ex.x0 + w / 2, G.BASE_Y + 0.01, ex.z0 + h / 2);
    }
    const { c } = edPreviewCourse();
    buildCourse(c);
    if (player) player.root.visible = !!edToCourse(ed).start;
    if (aimMesh) aimMesh.visible = false;
    edv.dirty = false;
    const v = edValidate();
    $('#edInfo').innerHTML = `<div class="${v.start ? 'ok' : 'no'}">${v.start ? '✔' : '✘'} Exactamente 1 salida</div><div class="${v.hole ? 'ok' : 'no'}">${v.hole ? '✔' : '✘'} Exactamente 1 hoyo</div><div class="${v.n >= 7 ? 'ok' : 'no'}">${v.n >= 7 ? '✔' : '✘'} Al menos 7 casillas (${v.n})</div>`;
  }
  function edFrame(dt) {
    edv.cool = (edv.cool || 0) - dt;
    if (edv.dirty && edv.cool <= 0 && !edv.verifying) { const t0 = performance.now(); edRebuild(); edv.cool = Math.min(0.4, (performance.now() - t0) / 1000 * 2); }
    const k = edv.keys, rs = 1.6 * dt;
    if (k.q) edv.yaw += rs; if (k.e) edv.yaw -= rs;
    if (k.w) edv.pitch = clamp(edv.pitch + rs * 0.7, 0.25, 1.45); if (k.s) edv.pitch = clamp(edv.pitch - rs * 0.7, 0.25, 1.45);
    const mv = 10 * dt, fx = -Math.sin(edv.yaw), fz = -Math.cos(edv.yaw);
    if (k.arrowup) { edv.tx += fx * mv; edv.tz += fz * mv; } if (k.arrowdown) { edv.tx -= fx * mv; edv.tz -= fz * mv; }
    if (k.arrowleft) { edv.tx += fz * mv; edv.tz -= fx * mv; } if (k.arrowright) { edv.tx -= fz * mv; edv.tz += fx * mv; }
    const ex = edv.ext || { x0: 0, x1: ED_W, z0: 0, z1: ED_H }; edv.tx = clamp(edv.tx, ex.x0 - 2, ex.x1 + 2); edv.tz = clamp(edv.tz, ex.z0 - 2, ex.z1 + 2);
    const cvr = edCv.getBoundingClientRect(), asp = cvr.height > 0 ? cvr.width / cvr.height : 1.6, dd = edv.dist * Math.max(1, 1.3 / Math.max(0.3, asp));
    camera.position.set(edv.tx + Math.sin(edv.yaw) * Math.cos(edv.pitch) * dd, Math.sin(edv.pitch) * dd, edv.tz + Math.cos(edv.yaw) * Math.cos(edv.pitch) * dd);
    camera.lookAt(edv.tx, 0, edv.tz);
    if (scene.fog) scene.fog.density = fogBase * 0.3;
    if (skyDome) skyDome.position.set(camera.position.x, 0, camera.position.z);
    if (course) updateDynamic(dt);
    if (player) player.root.visible = false;
    if (dashRing) dashRing.visible = false; if (aimMesh) aimMesh.visible = false;
    const h = edv.hover;
    if (h) {
      const cell = ed.cells[h[0] + ',' + h[1]], lv = cell ? (cell.lv || 0) + (cell.ramp ? ((cell.rq || 0) + 0.5) / (cell.rk || 1) : 0) : 0; edv.cursor.scale.y = cell && cell.plat ? 2 : 1;
      edv.cursor.visible = true; edv.cursor.position.set(h[0] + 0.5, lv * G.LEVEL_H + 0.07, h[1] + 0.5);
      const t = TOOLS.find(x => x.id === edTool);
      edv.cursor.material.color.set(edPaint === 'erase' || edTool === 'erase' || edTool === 'eraseObj' ? '#ff5252' : (t && t.col && t.col !== '#ffffff' ? t.col : '#ffeb3b'));
    } else edv.cursor.visible = false;
    renderer.render(scene, camera);
  }
  function edPick(e) {
    ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
    const objs = [edv.pick]; if (courseGroup) for (const o of courseGroup.children) if (o.userData.floor) objs.push(o);
    const hit = ray.intersectObjects(objs, false)[0]; if (!hit) return null;
    const p = hit.point.clone(); let n = hit.face ? hit.face.normal.clone() : new THREE.Vector3(0, 1, 0);
    const terrain = ['grass', 'sand', 'ice', 'water', 'boost', 'wind', 'jump', 'traps', 'pit', 'spring', 'spring1', 'bridge', 'deco', 'plat'].includes(edTool);
    if (hit.object !== edv.pick && Math.abs(n.y) < 0.5 && terrain) p.addScaledVector(n, 0.05); else p.addScaledVector(n, -0.05);
    const i = Math.floor(p.x), j = Math.floor(p.z);
    return (Math.abs(i) < 30000 && Math.abs(j) < 30000) ? [i, j] : null;
  }
  const edCv = $('#edCv');
  let edDrag = null;
  // dos dedos en el editor (móvil): pellizcar = zoom, arrastrar = mover, girar = rotar la vista
  const edTouch = new Map(); let edPinch = null, edWait = null;
  const edPinchInfo = () => { const [a, b] = [...edTouch.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, ang: Math.atan2(b.y - a.y, b.x - a.x) }; };
  edCv.addEventListener('pointerdown', (e) => {
    try { edCv.setPointerCapture(e.pointerId); } catch (err) { }
    if (e.pointerType === 'touch') {
      edTouch.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (edTouch.size === 2) { if (edWait) { clearTimeout(edWait.t); edWait = null; } edPaint = false; edDrag = null; edPinch = edPinchInfo(); return; }
      if (edTouch.size > 2) return;
      // con el dedo se espera un momento antes de pintar, por si llega el segundo dedo (zoom)
      const p0 = edPick(e); if (!p0) return;
      edWait = { p: p0, t: setTimeout(() => { if (!edWait) return; const q = edWait.p; edWait = null; edPaint = 'paint'; edv.nwMode = null; edApply(q[0], q[1], false); edv.last = q; }, 110) };
      return;
    }
    if (e.button === 2 || e.button === 1 || e.shiftKey) { edDrag = { x: e.clientX, y: e.clientY, moved: false, btn: e.button, pan: e.button === 1 || e.shiftKey }; return; }
    const p = edPick(e); if (!p) return; edPaint = 'paint'; edv.nwMode = null; edApply(p[0], p[1], false); edv.last = p;
  });
  edCv.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && edTouch.has(e.pointerId)) {
      edTouch.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (edPinch && edTouch.size >= 2) {
        const n = edPinchInfo();
        if (n.d > 10 && edPinch.d > 10) edv.dist = clamp(edv.dist * edPinch.d / n.d, 6, 160);
        const dx = n.cx - edPinch.cx, dy = n.cy - edPinch.cy, sc = edv.dist * 0.0022, fx = -Math.sin(edv.yaw), fz = -Math.cos(edv.yaw);
        edv.tx += (-dx * fz + dy * fx) * sc * -1; edv.tz += (dx * fx + dy * fz) * sc * -1;
        let da = n.ang - edPinch.ang; da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI; edv.yaw -= da;
        edPinch = n; return;
      }
    }
    if (edPinch) return;
    if (edWait) { const q = edWait.p; clearTimeout(edWait.t); edWait = null; edPaint = 'paint'; edv.nwMode = null; edApply(q[0], q[1], false); edv.last = q; }
    if (edDrag) {
      const dx = e.clientX - edDrag.x, dy = e.clientY - edDrag.y; if (Math.abs(dx) + Math.abs(dy) > 4) edDrag.moved = true;
      if (edDrag.moved) {
        if (edDrag.pan) { const s = edv.dist * 0.0022, fx = -Math.sin(edv.yaw), fz = -Math.cos(edv.yaw); edv.tx += (-dx * fz + dy * fx) * s * -1; edv.tz += (dx * fx + dy * fz) * s * -1; }
        else { edv.yaw -= dx * 0.006; edv.pitch = clamp(edv.pitch + dy * 0.005, 0.25, 1.45); }
        edDrag.x = e.clientX; edDrag.y = e.clientY;
      }
      return;
    }
    const p = edPick(e); edv.hover = p;
    if (!edPaint || !p) return;
    if (['start', 'hole', 'up', 'down', 'tubeIn', 'tubeOut', 'portalIn', 'portalOut', 'plat', 'ramp2', 'ramp4', 'deco'].includes(edTool)) return;
    // rellena el camino entre la casilla anterior y la actual (sin huecos en diagonal)
    let [ci, cj] = edv.last || p;
    while (ci !== p[0] || cj !== p[1]) {
      if (Math.abs(p[0] - ci) >= Math.abs(p[1] - cj)) ci += Math.sign(p[0] - ci); else cj += Math.sign(p[1] - cj);
      if (!ed.cells[ci + ',' + cj] || edTool !== 'grass') edApply(ci, cj, false);
    }
    edv.last = p;
  });
  const edTouchEnd = (e) => { if (edTouch.delete(e.pointerId) && edTouch.size < 2 && edPinch) { if (!edTouch.size) edPinch = null; edPaint = false; return true; } return false; };
  edCv.addEventListener('pointerup', (e) => {
    if (edWait) { const q = edWait.p; clearTimeout(edWait.t); edWait = null; edApply(q[0], q[1], false); edv.last = q; }
    if (edTouchEnd(e) || edPinch) { if (!edTouch.size) edPinch = null; return; }
    if (edDrag) { if (!edDrag.moved && edDrag.btn === 2) { const p = edPick(e); if (p) edApply(p[0], p[1], true); } edDrag = null; return; }
    edPaint = false;
  });
  edCv.addEventListener('pointerleave', () => { edv.hover = null; });
  edCv.addEventListener('pointercancel', (e) => { edTouch.delete(e.pointerId); if (!edTouch.size) edPinch = null; edPaint = false; edDrag = null; });
  edCv.addEventListener('contextmenu', (e) => e.preventDefault());
  edCv.addEventListener('wheel', (e) => { e.preventDefault(); edv.dist = clamp(edv.dist * (e.deltaY > 0 ? 1.1 : 0.9), 6, 160); }, { passive: false });
  window.addEventListener('keydown', (e) => { if (renderMode === 'edit' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) && !$('#modalWrap').classList.contains('show')) { edv.keys[e.key.toLowerCase()] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); } });
  window.addEventListener('keyup', (e) => { edv.keys[e.key.toLowerCase()] = false; });
  window.addEventListener('resize', () => { if ($('#editor').classList.contains('show')) edDraw(); });
  window.addEventListener('keydown', (e) => { if ($('#editor').classList.contains('show') && e.key.toLowerCase() === 'r' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) && !$('#modalWrap').classList.contains('show') && !edv.verifying) { edDir = (edDir + 1) % 4; openEditor(); } });
  $('#edTitle').onchange = () => { ed.title = $('#edTitle').value || 'Mi hoyo'; save.edDraft = ed; persist(); };
  $('#edPar').onchange = () => { ed.par = clamp(+$('#edPar').value || 3, 1, 20); save.edDraft = ed; persist(); };
  $('#edExit').onclick = () => { Snd.click(); openMenu(); };
  $('#edTest').onclick = () => { Snd.click(); edPlaying = null; edTest(); };
  $('#edNew').onclick = () => { Snd.click(); modal('<h2>¿Empezar de cero?</h2><div class="center">Se borrará el hoyo que estás editando (los guardados no).</div>', [{ label: 'Sí', cls: 'r', fn: () => { ed = edNew(); save.edDraft = ed; persist(); openEditor(); } }, { label: 'No', cls: 'dark', fn: () => { } }]); };
  // ---------- 🔑 código especial: abrir y arreglar los hoyos de la carrera ----------
  let adminCode = ''; try { adminCode = sessionStorage.getItem('h2k_admin') || ''; } catch (e) { }
  async function careerPost(op, body) {
    const r = await fetch(API + '/career/' + op, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ code: adminCode }, body || {})) });
    const t = await r.text(); if (!r.ok) throw new Error(t || ('Error ' + r.status)); return JSON.parse(t);
  }
  function careerBar() {
    const el = document.getElementById('edCareerBar'); if (!el) return;
    if (!ed || !ed.careerN) { el.classList.remove('show'); el.innerHTML = ''; return; }
    const n = ed.careerN, fixed = !!careerFix[n];
    el.innerHTML = `<span>✏️ Editando el hoyo ${n} de la carrera (mapa ${Math.floor((n - 1) / G.PER_WORLD) + 1})${fixed ? ' · ya arreglado' : ''}</span><button class="gbtn g" id="cbSave">💾 Guardar en la carrera</button>${fixed ? '<button class="gbtn r" id="cbReset">↺ Volver al original</button>' : ''}<button class="gbtn" id="cbList">📋 Otro hoyo</button><button class="gbtn dark" id="cbExit">✖ Dejar de editar</button>`;
    el.classList.add('show');
    el.querySelector('#cbSave').onclick = careerSave;
    const rs = el.querySelector('#cbReset'); if (rs) rs.onclick = careerReset;
    el.querySelector('#cbList').onclick = () => careerPicker();
    el.querySelector('#cbExit').onclick = () => { Snd.click(); ed = edNew(); save.edDraft = ed; persist(); edv.extKey = null; openEditor(); edv.dirty = true; };
  }
  function careerKey() {
    Snd.click();
    if (adminCode) { careerPicker(); return; }
    const m = modal(`<h2>🔑 Código especial</h2><div class="center" style="margin-bottom:8px">Escribe el código para abrir los hoyos de la carrera.</div><input id="ckCode" type="password" autocomplete="off" style="width:100%;font-size:20px;padding:8px;border-radius:8px;border:0;text-align:center">`,
      [{ label: 'Entrar', cls: 'g', keep: true, fn: async () => {
        const v = (m.querySelector('#ckCode').value || '').trim(); if (!v) return;
        adminCode = v;
        try { await careerPost('check'); try { sessionStorage.setItem('h2k_admin', v); } catch (e) { } closeModal(); careerPicker(); }
        catch (e) { adminCode = ''; toast(String(e.message || 'Código incorrecto'), 2600); }
      } }, { label: 'Cancelar', cls: 'dark', fn: () => { } }]);
    setTimeout(() => { const i = m.querySelector('#ckCode'); if (i) { i.focus(); i.onkeydown = (ev) => { if (ev.key === 'Enter') m.querySelector('.btnrow .gbtn.g').click(); }; } }, 50);
  }
  function careerPicker(world) {
    loadCareerFixes();
    world = clamp(world || (ed && ed.careerN ? Math.floor((ed.careerN - 1) / G.PER_WORLD) + 1 : 1), 1, G.WORLDS);
    const first = (world - 1) * G.PER_WORLD + 1, nFix = Object.keys(careerFix).length;
    let grid = '';
    for (let n = first; n < first + G.PER_WORLD && n <= G.TOTAL; n++) grid += `<button data-ch="${n}" class="${careerFix[n] ? 'fx' : ''}" title="${careerFix[n] ? 'Arreglado' : ''}">${n}</button>`;
    const opts = Array.from({ length: G.WORLDS }, (_, k) => `<option value="${k + 1}"${k + 1 === world ? ' selected' : ''}>Mapa ${k + 1} · ${THEMES[k] ? THEMES[k].name : ''} (hoyos ${k * G.PER_WORLD + 1}–${(k + 1) * G.PER_WORLD})</option>`).join('');
    const m = modal(`<h2>⛳ Hoyos de la carrera</h2><div style="display:flex;gap:8px;margin-bottom:8px;flex-wrap:wrap;justify-content:center"><select id="chWorld" style="background:#0f2a66;color:#fff;border:0;border-radius:6px;padding:6px;font-weight:800">${opts}</select><input id="chNum" type="number" min="1" max="${G.TOTAL}" placeholder="Nº de hoyo" style="width:110px;padding:6px;border-radius:6px;border:0;font-weight:800"><button class="gbtn y" id="chGo">Abrir</button></div><div class="center" style="font-size:13px;color:#bcd3ff;margin-bottom:6px">Elige el hoyo que quieras arreglar. En naranja, los que ya has cambiado (${nFix}).</div><div class="chgrid">${grid}</div>`,
      [{ label: 'Cerrar', cls: 'dark', fn: () => { } }]);
    m.querySelector('#chWorld').onchange = (ev) => careerPicker(+ev.target.value);
    const go = () => { const n = Math.round(+m.querySelector('#chNum').value); if (n >= 1 && n <= G.TOTAL) careerOpen(n); };
    m.querySelector('#chGo').onclick = go; m.querySelector('#chNum').onkeydown = (ev) => { if (ev.key === 'Enter') go(); };
    m.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => careerOpen(+b.dataset.ch));
  }
  function careerOpen(n) {
    Snd.click(); closeModal();
    let d;
    const f = careerFix[n];
    if (f && f.data) { try { d = decodeLevel(f.data); d.par = f.par || d.par; } catch (e) { d = null; } }
    if (!d) d = courseToEd(careerHole(n), n);
    d.careerN = n; d.title = 'Hoyo ' + n;
    ed = d; save.edDraft = ed; persist();
    // centra la cámara en el hoyo
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const k in ed.cells) { const [i, j] = k.split(',').map(Number); x0 = Math.min(x0, i); x1 = Math.max(x1, i); z0 = Math.min(z0, j); z1 = Math.max(z1, j); }
    if (x0 < 1e9) { edv.tx = (x0 + x1 + 1) / 2; edv.tz = (z0 + z1 + 1) / 2; edv.dist = clamp(Math.max(x1 - x0, z1 - z0) * 1.3 + 8, 14, 60); }
    edv.extKey = null; openEditor(); edv.dirty = true;
    toast('Hoyo ' + n + ' abierto: cámbialo y dale a 💾 Guardar', 2600);
  }
  async function careerSave() {
    Snd.click(); if (!ed || !ed.careerN) return;
    const v = edValidate(); if (!v.ok) { toast('Necesitas 1 salida, 1 hoyo y al menos 7 casillas'); return; }
    ed.par = clamp(+$('#edPar').value || ed.par || 3, 1, 20); ed.title = 'Hoyo ' + ed.careerN;
    const n = ed.careerN, data = encodeLevel(ed);
    try { await careerPost('save', { n, par: ed.par, data, progVersion: PROG.VERSION }); careerFix[n] = { par: ed.par, data, progVersion: PROG.VERSION, updated: Date.now() }; try { localStorage.setItem('hoyo2000_career', JSON.stringify(careerFix)); } catch (e) { } Snd.coin(); toast('✅ Hoyo ' + n + ' guardado en la carrera', 2600); careerBar(); }
    catch (e) { if (/código/i.test(String(e.message))) { adminCode = ''; try { sessionStorage.removeItem('h2k_admin'); } catch (er) { } } toast('No se ha podido guardar: ' + String(e.message || 'sin conexión'), 3200); }
  }
  function careerReset() {
    Snd.click(); if (!ed || !ed.careerN) return; const n = ed.careerN;
    modal(`<h2>↺ Volver al original</h2><div class="center">El hoyo ${n} volverá a ser el que hizo el juego y se perderán tus cambios.</div>`, [{ label: 'Sí, volver al original', cls: 'r', fn: async () => {
      try { await careerPost('reset', { n }); delete careerFix[n]; try { localStorage.setItem('hoyo2000_career', JSON.stringify(careerFix)); } catch (e) { } toast('El hoyo ' + n + ' vuelve a ser el original', 2400); careerOpen(n); }
      catch (e) { toast('No se ha podido: ' + String(e.message || 'sin conexión'), 3000); }
    } }, { label: 'Cancelar', cls: 'dark', fn: () => { } }]);
  }
  // entrada secreta: escribir el código en el «Título» del editor y pulsar Intro. No hay ningún botón ni aviso.
  // Se compara la huella sha-256 aquí mismo (no se envía nada); el servidor vuelve a comprobar el código al guardar.
  const ADMIN_HASH = '142a18039be6b9aee3f8fef5d35240e8d65ece685d0eb84170742ab175b9d300';
  let edTitleBefore = 'Mi hoyo';
  $('#edTitle').addEventListener('focus', () => { edTitleBefore = ed && ed.title ? ed.title : 'Mi hoyo'; });
  // en el móvil el teclado a veces no manda «Intro»: se comprueba cada vez que cambia el texto
  let edCodeBusy = false;
  async function edCodeCheck(el) {
    const v = (el.value || '').replace(/\s+/g, '').toUpperCase(); if (v.length < 8 || edCodeBusy || !(window.crypto && crypto.subtle)) return;
    edCodeBusy = true;
    try {
      const dig = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v));
      const hex = [...new Uint8Array(dig)].map(x => x.toString(16).padStart(2, '0')).join('');
      if (hex !== ADMIN_HASH) return;
      if (ed) { ed.title = edTitleBefore || 'Mi hoyo'; save.edDraft = ed; persist(); } el.value = ed ? ed.title : 'Mi hoyo'; el.blur();
      adminCode = v; try { sessionStorage.setItem('h2k_admin', v); } catch (e) { }
      careerPicker();
    } catch (e) { } finally { edCodeBusy = false; }
  }
  ['input', 'change', 'keyup', 'blur'].forEach(t => $('#edTitle').addEventListener(t, (ev) => edCodeCheck(ev.target)));
  $('#edTitle').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') edCodeCheck(ev.target); });
  $('#edSave').onclick = () => {
    if (ed && ed.careerN) { careerSave(); return; }
    Snd.click(); const v = edValidate(); if (!v.ok) { toast('Necesitas 1 salida, 1 hoyo y al menos 7 casillas'); return; }
    ed.title = $('#edTitle').value || 'Mi hoyo'; ed.par = clamp(+$('#edPar').value || 3, 1, 20);
    const i = save.editor.findIndex(x => x.title === ed.title);
    const copy = JSON.parse(JSON.stringify(ed));
    if (i >= 0) save.editor[i] = copy; else save.editor.push(copy);
    persist(); toast('💾 Guardado: ' + ed.title);
  };
  function openEdList() {
    const list = save.editor.map((h, i) => `<div class="lvitem"><span>⛳ ${esc(h.title)} · par ${h.par}</span><button class="gbtn g" data-play="${i}">▶</button><button class="gbtn" data-edit="${i}">✏️</button><button class="gbtn y" data-dl="${i}" title="Descargar .hoyo2000">💾</button><button class="gbtn r" data-del="${i}">🗑️</button></div>`).join('') || '<div class="center" style="color:#bcd3ff">Aún no has guardado ningún hoyo.</div>';
    const m = modal(`<h2>Mis hoyos</h2><div class="lvlist">${list}</div>`, [{ label: 'Cerrar', cls: 'dark', fn: () => { } }]);
    m.querySelectorAll('[data-play]').forEach(b => b.onclick = () => { edPlaying = save.editor[+b.dataset.play]; edTest(edPlaying); });
    m.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => { ed = JSON.parse(JSON.stringify(save.editor[+b.dataset.edit])); save.edDraft = ed; persist(); edv.extKey = null; edv.dirty = true; openEditor(); });
    m.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { save.editor.splice(+b.dataset.del, 1); persist(); openEdList(); });
    m.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => { downloadBytes(save.editor[+b.dataset.dl]); toast('Archivo .hoyo2000 descargado'); });
  }
  $('#edList').onclick = () => { Snd.click(); openEdList(); };
  // ---------- archivos de hoyo (formato binario propio de Hoyo 2000) ----------
  const ED_TYPES = ['grass', 'sand', 'ice', 'water', 'boost', 'wind', 'jump', 'traps', 'pit', 'spring', 'bridge', 'spring1'];
  // el número de cada objeto se guarda en los archivos de hoyos: añade los nuevos siempre AL FINAL
  const ED_OBJS = [null, 'crate', 'bumper', 'spin', 'tubeIn', 'tubeOut', 'spin4', 'door', 'mover', 'portalIn', 'portalOut', 'snail', 'pendulum', 'windmill', 'loop'];
  const ED_PAIRED = ['tubeIn', 'tubeOut', 'portalIn', 'portalOut'];
  function levelToBytes(d) {
    const title = new TextEncoder().encode((d.title || 'Mi hoyo').slice(0, 60));
    const keys = Object.keys(d.cells);
    const buf = new ArrayBuffer(4 + 1 + 1 + title.length + 1 + 1 + 4 + keys.length * 11), v = new DataView(buf), u = new Uint8Array(buf);
    let o = 0; u.set([72, 50, 75, 66], 0); o = 4;            // "H2KB"
    v.setUint8(o++, 1);                                          // versión del formato
    v.setUint8(o++, title.length); u.set(title, o); o += title.length;
    v.setUint8(o++, clamp(d.par || 3, 1, 20)); v.setUint8(o++, clamp(d.theme || 0, 0, THEMES.length - 1));
    v.setUint32(o, keys.length, true); o += 4;
    for (const k of keys) {
      const [i, j] = k.split(',').map(Number), e = d.cells[k];
      v.setInt16(o, i, true); v.setInt16(o + 2, j, true);
      v.setUint8(o + 4, e.plat ? 255 : (e.deco ? 254 : Math.max(0, ED_TYPES.indexOf(e.t || 'grass'))));
      v.setUint8(o + 5, e.lv || 0);
      v.setUint8(o + 6, (e.ramp ? 1 : 0) | ((e.d || 0) << 1) | (e.s === 'start' ? 8 : 0) | (e.s === 'hole' ? 16 : 0));
      v.setUint8(o + 7, Math.max(0, ED_OBJS.indexOf(e.o || null)));
      v.setUint8(o + 8, e.p || 0); v.setUint16(o + 9, ((e.nw || 0) & 15) | ((e.rk === 2 ? 1 : (e.rk === 4 ? 2 : 0)) << 4) | (((e.rq || 0) & 3) << 6), true);
      o += 11;
    }
    return u;
  }
  // ---------- formato .hoyo2000: cabecera propia, contenido cifrado y firma: solo el juego sabe crearlos ----------
  const H2K_SECRET = 'Hoyo2000·minigolf·firma·v2·ParDos';
  function h2kSign(u) { let h = 2166136261; const k = H2K_SECRET; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } for (let i = 0; i < u.length; i++) { h ^= u[i]; h = Math.imul(h, 16777619) >>> 0; h ^= h >>> 13; } return h >>> 0; }
  function h2kStream(n, len) { const r = mulberry32((0x484F594F ^ len ^ n) >>> 0); return () => Math.floor(r() * 256); }
  function packH2K(inner) {
    const out = new Uint8Array(13 + inner.length), v = new DataView(out.buffer);
    out.set([72, 79, 89, 79, 50, 48, 48, 48], 0); out[8] = 2;   // "HOYO2000" + versión 2
    v.setUint32(9, h2kSign(inner), true);
    const ks = h2kStream(7, inner.length); for (let i = 0; i < inner.length; i++) out[13 + i] = inner[i] ^ ks();
    return out;
  }
  function isH2K(u) { return u.length > 13 && u[0] === 72 && u[1] === 79 && u[2] === 89 && u[3] === 79 && u[4] === 50 && u[5] === 48 && u[6] === 48 && u[7] === 48; }
  function unpackH2K(u) {
    const v = new DataView(u.buffer, u.byteOffset, u.byteLength), len = u.length - 13, inner = new Uint8Array(len);
    const ks = h2kStream(7, len); for (let i = 0; i < len; i++) inner[i] = u[13 + i] ^ ks();
    if (v.getUint32(9, true) !== h2kSign(inner)) throw new Error('firma');
    return inner;
  }
  function bytesToLevel(u) {
    if (isH2K(u)) u = unpackH2K(u);
    const v = new DataView(u.buffer, u.byteOffset, u.byteLength);
    if (u[0] !== 72 || u[1] !== 50 || u[2] !== 75 || u[3] !== 66) throw new Error('no es un hoyo');
    let o = 5; const tl = v.getUint8(o++); const title = new TextDecoder().decode(u.slice(o, o + tl)); o += tl;
    const par = v.getUint8(o++), theme = v.getUint8(o++), n = v.getUint32(o, true); o += 4;
    const cells = {};
    for (let q = 0; q < n; q++) {
      const i = v.getInt16(o, true), j = v.getInt16(o + 2, true), t = v.getUint8(o + 4), lv = v.getUint8(o + 5), f = v.getUint8(o + 6), ob = v.getUint8(o + 7), pp = v.getUint8(o + 8);
      const ex = v.getUint16(o + 9, true);
      const e = t === 255 ? { plat: true, lv, d: (f >> 1) & 3 } : (t === 254 ? { deco: true, lv: 0, p: pp } : { t: ED_TYPES[t] || 'grass', lv, d: (f >> 1) & 3 });
      if (ex & 15) e.nw = ex & 15; if ((ex >> 4) & 3) { e.rk = ((ex >> 4) & 3) === 1 ? 2 : 4; e.rq = (ex >> 6) & 3; }
      if (f & 1) e.ramp = true; if (f & 8) e.s = 'start'; if (f & 16) e.s = 'hole';
      if (ED_OBJS[ob] && !e.deco) { e.o = ED_OBJS[ob]; if (ED_PAIRED.includes(e.o)) e.p = pp; }
      cells[i + ',' + j] = e; o += 11;
    }
    return { title, par, theme, cells };
  }
  const encodeLevel = (d) => { const u = packH2K(levelToBytes(d)); let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s); };
  const decodeLevel = (s) => {
    s = s.trim();
    try { const bin = atob(s), u = new Uint8Array(bin.length); for (let q = 0; q < bin.length; q++) u[q] = bin.charCodeAt(q); return bytesToLevel(u); }
    catch (e) { return JSON.parse(decodeURIComponent(escape(atob(s)))); }   // códigos antiguos
  };
  function downloadBytes(d) {
    const u = packH2K(levelToBytes(d)), blob = new Blob([u], { type: 'application/x-hoyo2000' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = ((d.title || 'Mi hoyo').replace(/[^\wáéíóúñÁÉÍÓÚÑ -]/g, '').trim() || 'hoyo') + '.hoyo2000';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function loadBytesFile(file, cb) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const u = new Uint8Array(r.result); let d;
        if (!/\.hoyo2000$/i.test(file.name) && !/\.bytes$/i.test(file.name)) throw new Error('ext');
        if (isH2K(u) || (u[0] === 72 && u[1] === 50 && u[2] === 75 && u[3] === 66)) d = bytesToLevel(u);
        else throw new Error('formato');
        if (!d || !d.cells) throw 0; cb(d);
      } catch (e) { modal(`<h2>Archivo no válido</h2><div class="center">${e.message === 'firma' ? 'Este archivo está modificado o no se ha creado con Hoyo 2000.' : 'Solo se pueden abrir archivos <b>.hoyo2000</b> creados con este juego (botón «Exportar»).'}</div>`, [{ label: 'Vale', fn: () => { } }]); }
    };
    r.readAsArrayBuffer(file);
  }
  function useImported(d) { ed = d; save.edDraft = ed; persist(); edv.extKey = null; closeModal(); openEditor(); edv.dirty = true; toast('Hoyo importado: ' + (d.title || '')); }
  $('#edExport').onclick = () => {
    Snd.click(); ed.title = $('#edTitle').value || 'Mi hoyo'; ed.par = clamp(+$('#edPar').value || 3, 1, 20);
    const code = 'H2K:' + encodeLevel(ed);
    const m = modal(`<h2>Exportar hoyo</h2><div style="font-weight:700;color:#bcd3ff;margin-bottom:10px">Descarga el hoyo como archivo <b>.hoyo2000</b>, un tipo de archivo propio que solo crea este juego. Guárdalo o pásaselo a tus amigos: lo abren con «Importar». También puedes copiar el código.</div><div class="center" style="margin-bottom:10px"><button class="gbtn y" id="dlBytes" style="font-size:18px">💾 Descargar ${esc(ed.title)}.hoyo2000</button></div><textarea class="code" readonly>${esc(code)}</textarea>`, [{ label: '📋 Copiar código', cls: 'g', keep: true, fn: () => { const ta = m.querySelector('textarea'); ta.select(); try { navigator.clipboard.writeText(code); } catch (e) { document.execCommand('copy'); } toast('Código copiado'); } }, { label: 'Cerrar', cls: 'dark', fn: () => { } }]);
    m.querySelector('#dlBytes').onclick = () => { downloadBytes(ed); toast('Archivo .hoyo2000 descargado'); };
  };
  $('#edImport').onclick = () => {
    Snd.click();
    const m = modal(`<h2>Importar hoyo</h2><div class="center" style="margin-bottom:10px"><label class="gbtn y" style="font-size:18px;cursor:pointer;display:inline-block">📂 Abrir archivo .hoyo2000<input type="file" id="impFile" accept=".hoyo2000" style="display:none"></label></div><div style="font-weight:700;color:#bcd3ff;margin:6px 0">…o pega un código:</div><textarea class="code" id="impCode" placeholder="Pega aquí el código (empieza por H2K:)"></textarea>`, [{ label: 'Importar código', cls: 'g', fn: () => {
      try { const raw = m.querySelector('#impCode').value.trim().replace(/^H2K:/, ''); const d = decodeLevel(raw); if (!d || !d.cells) throw 0; useImported(d); }
      catch (e) { toast('Código no válido'); }
    } }, { label: 'Cancelar', cls: 'dark', fn: () => { } }]);
    m.querySelector('#impFile').onchange = (ev) => { const f = ev.target.files[0]; if (f) loadBytesFile(f, useImported); };
  };
  // arrastrar un .hoyo2000 encima del editor también lo abre
  window.addEventListener('dragover', (e) => { if (renderMode === 'edit') e.preventDefault(); });
  window.addEventListener('drop', (e) => { if (renderMode !== 'edit') return; e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) loadBytesFile(f, useImported); });

