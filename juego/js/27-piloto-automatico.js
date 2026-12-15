  // ================================================================ piloto automático (juega solo buscando 3 estrellas)
  const auto = {
    on: false, busy: false, retrying: false, max: true, tries: 0, n: 0, field: null, fieldFor: null, pend: null, badge: null,
    start(n) { this.on = true; this.n = n; this.tries = 1; this.field = null; this.showBadge(); loadHole(n); },
    stop() { this.on = false; this.pend = null; if (this.badge) this.badge.remove(); this.badge = null; },
    showBadge(txt) {
      if (!this.badge) { this.badge = document.createElement('div'); this.badge.style.cssText = 'position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:50;background:rgba(10,25,70,.85);color:#fff;font:800 15px system-ui;padding:6px 14px;border-radius:12px;border:2px solid #ffd54a;pointer-events:none'; document.body.appendChild(this.badge); }
      this.badge.textContent = txt || `🤖 Piloto automático · intento ${this.tries} · objetivo ${course ? course.par : '?'} golpes o menos`;
    },
    buildField() {
      const c = course, key = ckey, D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      const blocked = (cell) => { const x = cell.i + 0.5, z = cell.j + 0.5; if (cell.type === 'water' || cell.type === 'pit') return true; for (const b of c.blocks) if (!b.door && !b.mover && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true; return false; };
      const rev = new Map();
      const add = (a, b) => { if (!rev.has(b)) rev.set(b, []); rev.get(b).push(a); };
      for (const a of c.cells.values()) {
        for (const d of D) {
          const b = c.cells.get(key(a.i + d[0], a.j + d[1])); if (!b) continue;
          const mx = a.i + 0.5 + d[0] * 0.5, mz = a.j + 0.5 + d[1] * 0.5;
          const ha = heightAtPoint(a, mx, mz), hb = heightAtPoint(b, mx, mz);
          if (Math.abs(ha - hb) < 0.05 || (hb < ha && c.openEdges && c.openEdges.size)) add(a, b);
        }
        for (const b of linksOf(c, a)) add(a, b);
      }
      const h0 = c.cells.get(key(Math.floor(c.hole.x), Math.floor(c.hole.z)));
      const f = new Map([[h0, 0]]), q = [h0];
      while (q.length) { const b = q.shift(), db = f.get(b); for (const a of (rev.get(b) || [])) if (!f.has(a) && !blocked(a)) { f.set(a, db + 1); q.push(a); } }
      this.field = f; this.fieldFor = c;
    },
    rem(s) {
      const cell = cellAt(s.x, s.z); if (!cell) return 60;
      const f = this.field.get(cell); if (f === undefined) return 60;
      if (f <= 1) return 1 + Math.hypot(s.x - course.hole.x, s.z - course.hole.z) * 0.02;
      return 1 + f / 6;
    },
    sim(from, ang, pow, t0) {
      const st = { x: from.x, y: from.y, z: from.z, vx: 0, vy: 0, vz: 0, air: false, teleCd: 0, jumpCell: null, movingTime: 0, inHole: false, surface: 'grass' };
      const sp = MIN_SPEED + pow * (MAX_SPEED - MIN_SPEED); st.vx = Math.sin(ang) * sp; st.vz = Math.cos(ang) * sp;
      const dt = 1 / 120; let ev = null;
      for (let k = 0; k < 14 * 120; k++) {
        ev = integrate(st, dt, t0 + k * dt, false);
        if (ev) break;
        const pv = st.onPlat ? platVel(st.onPlat, t0 + k * dt) : [0, 0];
        if (!st.air && !st.inHole && Math.hypot(st.vx - pv[0], st.vz - pv[1]) < 0.05) { const c = cellAt(st.x, st.z), gr = c ? gradAt(c) : [0, 0]; if (!(gr[0] || gr[1]) || st.movingTime > 6) break; }
      }
      return { s: st, ev };
    },
    // estimación de golpes que faltan tras un tiro (0 si entra)
    score(from, ang, pow, t0) {
      const r = this.sim(from, ang, pow, t0);
      if (r.ev === 'hole') return { v: 0, r };
      if (r.ev) return { v: 1 + this.rem(from) + 0.5, r };
      return { v: this.rem(r.s), r };
    },
    plan(from, t0, deep) {
      const cands = [];
      const big = this.max;
      const NA = deep ? 120 : (big ? 64 : 48), PW = deep ? [0.03, 0.06, 0.09, 0.13, 0.18, 0.24, 0.31, 0.39, 0.48, 0.58, 0.69, 0.8, 0.9, 1] : (big ? [0.04, 0.08, 0.13, 0.19, 0.27, 0.36, 0.47, 0.6, 0.75, 0.92] : [0.05, 0.1, 0.17, 0.26, 0.38, 0.52, 0.7, 0.9]);
      const base = Math.atan2(course.hole.x - from.x, course.hole.z - from.z);
      for (let a = 0; a < NA; a++) { const ang = base + a / NA * Math.PI * 2; for (const pow of PW) { const sc = this.score(from, ang, pow, t0); cands.push({ ang, pow, v: sc.v, r: sc.r }); if (sc.v === 0 && !deep) return [cands[cands.length - 1]]; } }
      cands.sort((x, y) => x.v - y.v);
      return cands;
    },
    choose(from, t0) {
      const cands = this.plan(from, t0, true);
      if (cands[0].v === 0) {
        // si entra, comprueba que no dependa de una centésima
        const holed = cands.filter(c => c.v === 0);
        for (const c of holed) { const a = this.score(from, c.ang, c.pow * 0.985, t0 + 0.04).v, b = this.score(from, c.ang, c.pow * 1.015, t0 - 0.04).v; if (a <= 1.2 && b <= 1.2) return c; }
        return holed[0];
      }
      const top = [], seen = new Set();
      for (const c of cands) { if (c.r.ev) continue; const k = ckey(Math.floor(c.r.s.x * 2), Math.floor(c.r.s.z * 2)); if (seen.has(k)) continue; seen.add(k); top.push(c); if (top.length >= (this.max ? 18 : 10)) break; }
      let best = null, bv = 1e9;
      for (const c of top) {
        // robustez: el mismo tiro un poco antes / después
        let worst = c.v;
        for (const dt of [-0.05, 0.05]) { const w = this.score(from, c.ang, c.pow, t0 + dt).v; if (w > worst) worst = w; }
        const nxt = this.plan({ x: c.r.s.x, y: c.r.s.y, z: c.r.s.z }, t0 + c.r.s.movingTime + 1.5, false);
        const v2 = 1 + (nxt[0].v === 0 ? 0 : nxt[0].v);
        const tot = v2 + Math.max(0, worst - c.v) * 0.8;
        if (tot < bv) { bv = tot; best = c; }
      }
      return best || cands[0];
    },
    tick() {
      if (!this.on || !course || this.retrying) return;
      if (state === 'play' && (mode !== 'career' || course.n !== this.n)) { this.stop(); return; }
      if (this.fieldFor !== course) this.buildField();
      { const pw = document.getElementById('popWrap'); if ((pw && pw.classList.contains('show')) || $('#modalWrap').classList.contains('show')) return; }
      if (this.pend) { if (simTime >= this.pend.t) { const p = this.pend; this.pend = null; aim.angle = p.ang; aim.power = p.pow; shoot(Math.sin(p.ang), Math.cos(p.ang), p.pow); ball.tBase = p.t; } return; }
      if (state !== 'play' || ball.moving || this.busy || (player && !player.root.visible)) return;
      if (this.pred) { console.log('[auto] pred', this.pred.ev || (this.pred.s.x.toFixed(2) + ',' + this.pred.s.z.toFixed(2)), 'real', ball.x.toFixed(2) + ',' + ball.z.toFixed(2), 'golpes', strokes); this.pred = null; }
      if (strokes >= course.par) { this.retry('No sale en ' + course.par + ', otra vez…'); return; }
      this.busy = true;
      this.showBadge(`🤖 Pensando el golpe ${strokes + 1}… (intento ${this.tries})`);
      setTimeout(() => {
        try {
          const t0 = simTime + 0.5;
          const from = { x: ball.x, y: ball.y, z: ball.z };
          if (ball.ridePlat) { const off = platOff(ball.ridePlat, t0); if (ball.ridePlat.axis === 'x') from.x = ball.rideBase + off; else from.z = ball.rideBase + off; }
          const c = this.choose(from, t0);
          aim.angle = c.ang; aim.power = c.pow; aim.dirty = true;
          this.pend = { ang: c.ang, pow: c.pow, t: t0 }; this.pred = c.r; this.predFrom = { x: ball.x, z: ball.z };
          this.showBadge();
        } finally { this.busy = false; }
      }, 60);
    },
    retry(msg) {
      if (this.retrying) return; this.retrying = true;
      this.tries++; toast(msg || 'Reintentando…', 1400);
      this.pend = null;
      setTimeout(() => { this.retrying = false; if (!this.on) return; $('#modalWrap').classList.remove('show'); { const pw = document.getElementById('popWrap'); if (pw) { pw.classList.remove('show'); pw.innerHTML = ''; } } modalCloser = null; loadHole(this.n); this.showBadge(); }, 1500);
    },
    holed(st) {
      if (!this.on) return;
      if (st <= course.par) { this.showBadge(`⭐⭐⭐ ¡Conseguido en ${st} golpes! (intento ${this.tries})`); toast(`⭐⭐⭐ ¡3 estrellas en ${st} golpes!`, 4000); this.on = false; this.pend = null; setTimeout(() => { if (!this.on) this.stop(); }, 5000); }
      else { setTimeout(() => this.retry(`${st} golpes, no llega a 3 estrellas. Otra vez…`), 1600); }
    }
  };
  auto.trace = function (from, ang, pow, t0) {
    const st = { x: from.x, y: from.y, z: from.z, vx: 0, vy: 0, vz: 0, air: false, teleCd: 0, jumpCell: null, movingTime: 0, inHole: false, surface: 'grass' };
    const sp = MIN_SPEED + pow * (MAX_SPEED - MIN_SPEED); st.vx = Math.sin(ang) * sp; st.vz = Math.cos(ang) * sp; const out = [];
    for (let k = 0; k < 14 * 120; k++) { const ev = integrate(st, 1 / 120, t0 + k / 120, false); if (k % 12 === 0) out.push([+st.x.toFixed(2), +st.y.toFixed(2), +st.z.toFixed(2)]); if (ev) { out.push(ev); break; } if (!st.air && Math.hypot(st.vx, st.vz) < 0.05) break; }
    return out;
  };
  auto.simGame = function (n, seedT) {
    const prevC = course; if (n) { course = careerHole(n); } this.buildField();
    let from = { x: course.start.x, y: course.start.y + R, z: course.start.z }, t = seedT || 3, k = 0, log = [];
    while (k < 12) { k++; const t1 = performance.now(); const c = this.choose(from, t); const r = this.sim(from, c.ang, c.pow, t);
      log.push(Math.round(performance.now() - t1) + 'ms:' + (r.ev || this.rem(r.s).toFixed(2))); if (this.wantTrace) this.traces.push(this.trace(from, c.ang, c.pow, t));
      if (r.ev === 'hole') break; if (!r.ev) from = { x: r.s.x, y: r.s.y, z: r.s.z }; else k++; t += r.s.movingTime + 2; }
    if (n) course = prevC; return { golpes: k, log };
  };
  // robot rápido para calcular el mínimo de golpes de un hoyo (sirve para fijar el par = mínimo + 2)
  auto.solveFast = function (n, seedT, twoPly) {
    const prevC = course; course = typeof n === 'object' ? n : careerHole(n); this.buildField();
    let from = { x: course.start.x, y: course.start.y + R, z: course.start.z }, t = seedT || 3, k = 0;
    try {
      while (k < 15) {
        k++;
        let c;
        if (twoPly) c = this.choose(from, t);
        else { const cands = this.plan(from, t, true); c = cands[0]; }
        const r = this.sim(from, c.ang, c.pow, t);
        if (r.ev === 'hole') break;
        if (!r.ev) from = { x: r.s.x, y: r.s.y, z: r.s.z }; else k++;
        t += r.s.movingTime + 2;
      }
    } finally { course = prevC; }
    return k;
  };
  setInterval(() => auto.tick(), 120);
  (function autoRaf() { requestAnimationFrame(autoRaf); if (auto.pend) auto.tick(); })();
  window.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'p' && course && state === 'play' && e.target.tagName !== 'INPUT') { if (auto.on) { auto.stop(); toast('Piloto automático apagado'); } else if (course.n > 0 && mode === 'career') { auto.start(course.n); } } });

  window.HOYO2000 = {
    get course() { return course; }, get _bola() { return ball; }, get _fantasmas() { return ghosts; },
    auto, loadHole, loadDaily, shoot, openMissions, msClaim, get save() { return save; }, get acc() { return ACC; }, chalPick, get aim() { return { a: aim.angle, p: aim.dragPower, d: aim.dragging }; }, ballScreen, _chal: (c, n) => chalPick(c, n), _ed: { toBytes: (d) => levelToBytes(d), fromBytes: (u) => bytesToLevel(u), toCourse: (d) => edToCourse(d), test: (d) => edTest(d), verify: (d) => autoVerify(d) }, get ms() { return msEnsure(); }, get hs() { return hs; }, openCareer, openShop, openEditor, openMultiplayer, openRewards, openWheel, openSettings, startMatch, net, API,
    _cerca: () => { if (!course || state !== 'play' || ball.moving) return; const H = course.hole, c0 = cellAt(H.x, H.z - 0.6) ? [0, -0.6] : (cellAt(H.x, H.z + 0.6) ? [0, 0.6] : (cellAt(H.x - 0.6, H.z) ? [-0.6, 0] : [0.6, 0])); ball.x = H.x + c0[0]; ball.z = H.z + c0[1]; ball.y = H.y + R; aim.angle = Math.atan2(-c0[0], -c0[1]); aim.power = 0.1; },
    botPlay: (n, sk) => botPlay(careerHole(n), sk || 0.7),
    camino: (n) => !!pathPoints(careerHole(n)),
    estado: () => ({ state, mode, strokes, simTime, ball: Object.assign({}, ball), hoyo: course && course.n, par: course && course.par, aim: Object.assign({}, aim), coins: save.coins, ghosts: ghosts.size, room: net.room, spec: spec.id, bot: botDrv.on ? { phase: botDrv.phase, aim: botDrv.showAim, fast: botDrv.fast } : null })
  };

  refreshTop();
  openMenu();
  requestAnimationFrame(frame);
  requestAnimationFrame(() => { const bt = document.getElementById('boot'); if (bt) { bt.style.transition = 'opacity .3s'; bt.style.opacity = '0'; setTimeout(() => bt.remove(), 320); } });
  const sala = new URLSearchParams(location.search).get('sala');
  const hoyoQ = parseInt(new URLSearchParams(location.search).get('hoyo'), 10);
  const autoQ = new URLSearchParams(location.search).get('auto');
  if (hoyoQ > 0) setTimeout(() => autoQ ? auto.start(clamp(hoyoQ, 1, G.TOTAL)) : loadHole(clamp(hoyoQ, 1, G.TOTAL)), 400);
  if (sala) setTimeout(() => net.join(sala.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)), 800);
})();

