  // ================================================================ PARTIDAS LOCALES (robots / amigos)
  const match = { players: [], holes: [], idx: 0, turn: 0, simultaneous: false, robots: [], humanFinished: false, robotAcc: 0, robotSpeed: 1 };
  function linksOf(c, a) {
    if (!c._lm) {
      c._lm = new Map();
      const put = (x, y) => { if (!x || !y) return; if (!c._lm.has(x)) c._lm.set(x, []); c._lm.get(x).push(y); };
      for (const [ka, kb] of (c.links || [])) put(c.cells.get(ka), c.cells.get(kb));
      for (const a of c.cells.values()) {
        if (a.type === 'jump' && !(c.links && c.links.length)) for (let k = 2; k <= 4; k++) { const b = c.cells.get(ckey(a.i + a.dir[0] * k, a.j + a.dir[1] * k)); if (b) { put(a, b); break; } }
        if (a.type === 'tele' && c.teles[a.tele]) { const o = c.teles[a.tele].out; put(a, c.cells.get(ckey(Math.floor(o.x), Math.floor(o.z)))); }
      }
    }
    return c._lm.get(a) || [];
  }
  function pathPoints(c) {
    // camino más corto por casillas (BFS) desde la salida hasta el hoyo
    const key = (i, j) => ckey(i, j);
    const blocked = (cell) => { const x = cell.i + 0.5, z = cell.j + 0.5; if (cell.type === 'water' || cell.type === 'pit') return true; for (const b of c.blocks) if (!b.door && !b.mover && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true; return false; };
    const s0 = c.cells.get(key(Math.floor(c.start.x), Math.floor(c.start.z))), h0 = c.cells.get(key(Math.floor(c.hole.x), Math.floor(c.hole.z)));
    const prev = new Map(); const q = [s0]; prev.set(s0, null);
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (q.length) {
      const a = q.shift(); if (a === h0) break;
      const nbs = [];
      for (const d of D) {
        const b = c.cells.get(key(a.i + d[0], a.j + d[1])); if (!b) continue;
        const mx = a.i + 0.5 + d[0] * 0.5, mz = a.j + 0.5 + d[1] * 0.5;
        const ha = heightAtPoint(a, mx, mz), hb = heightAtPoint(b, mx, mz);
        if (Math.abs(ha - hb) < 0.05 || (hb < ha && c.openEdges && c.openEdges.size)) nbs.push(b);
      }
      for (const b of linksOf(c, a)) nbs.push(b);
      for (const b of nbs) if (!prev.has(b) && (b === h0 || !blocked(b))) { prev.set(b, a); q.push(b); }
    }
    if (!prev.has(h0)) return null;
    const P = []; for (let x = h0; x; x = prev.get(x)) P.unshift({ x: x.i + 0.5, z: x.j + 0.5 });
    return P;
  }
  function lineClear(c, ax, az, bx, bz) {
    const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.2);
    let h0 = null;
    for (let k = 1; k <= n; k++) {
      const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, cell = cellAt(x, z);
      if (!cell || cell.type === 'water' || cell.type === 'pit') return false;
      const h = heightAtPoint(cell, x, z); if (h0 !== null && Math.abs(h - h0) > 0.35) return false; h0 = h;
      for (const b of c.blocks) if (!b.door && x > b.x0 - 0.12 && x < b.x1 + 0.12 && z > b.z0 - 0.12 && z < b.z1 + 0.12) return false;
    }
    return true;
  }
  function botPlay(c, skill, s0, n0) {
    const prev = course; course = c;
    const P = pathPoints(c) || [];
    let s = s0 ? { x: s0.x, y: s0.y, z: s0.z } : { x: c.start.x, y: c.start.y + R, z: c.start.z }, n = n0 || 0;
    const cap = c.par + 5;
    try {
      while (n < cap) {
        n++;
        let tx = c.hole.x, tz = c.hole.z;
        const toHole = lineClear(c, s.x, s.z, tx, tz);
        if (!toHole && P.length) {
          let best = 0; for (let i = 0; i < P.length; i++) { if (Math.hypot(P[i].x - s.x, P[i].z - s.z) < Math.hypot(P[best].x - s.x, P[best].z - s.z)) best = i; }
          let tgt = best; for (let i = best + 1; i < P.length; i++) { if (lineClear(c, s.x, s.z, P[i].x, P[i].z)) tgt = i; else break; }
          if (tgt === best && best + 1 < P.length) tgt = best + 1;
          tx = P[tgt].x; tz = P[tgt].z;
        }
        const d = Math.hypot(tx - s.x, tz - s.z) + (toHole ? 0.25 : 0);
        const v = Math.sqrt(2 * 2.9 * d) * (toHole ? 1.0 : 0.95);
        const noise = 1 - skill;
        const ang = Math.atan2(tx - s.x, tz - s.z) + (Math.random() - 0.5) * 0.22 * noise;
        const pow = clamp((v * (1 + (Math.random() - 0.5) * 0.3 * noise) - MIN_SPEED) / (MAX_SPEED - MIN_SPEED), 0.03, 1);
        const r = simulateShot(s, ang, pow, 20);
        if (r.ev === 'hole') return n;
        if (r.ev) { n++; continue; }
        s = { x: r.s.x, y: r.s.y, z: r.s.z };
      }
      return cap;
    } finally { course = prev; }
  }
  // ================================================================ robots que se ven jugar
  // El robot juega con la bola de verdad: gira la flecha, carga la fuerza (se ve el %) y tira.
  const BOT_STYLES = ['prudente', 'arriesgado', 'rápido'];
  const BOT_SAY = {
    start: ['¡Allá voy!', 'A ver qué tal…', 'Este es fácil', '¡Mirad esto!'],
    hole: ['¡Toma ya!', '¡Dentro!', '¡Lo sabía!', '¡Perfecto!'],
    hio: ['¡¡HOYO EN UNO!!', '¡Increíble!'],
    near: ['¡Uf, casi!', '¡Por un pelo!', 'Casi casi…'],
    water: ['¡Ay, mi bola!', '¡Al agua no!', 'Ups…'],
    long: ['Bueno, puede ser peor', 'Hmm…', 'Vamos a calmarnos']
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function botCos(name) {
    const r = mulberry32(hashSeed('bot' + name)), cheap = (L) => L.filter(x => !x.ex && !x.lux && (x.price || 0) <= 5000);
    const h = cheap(HATS), f = cheap(FACES), pt = cheap(PAINTS).filter(x => !x.custom), t = cheap(TRAILS).filter(x => !x.custom);
    return { hat: h[Math.floor(r() * h.length)].id, face: f[Math.floor(r() * f.length)].id, paint: pt[Math.floor(r() * pt.length)].id, trail: t[Math.floor(r() * t.length)].id, color: '#ffffff', acc: r() < 0.5 ? 'none' : ACCS[1 + Math.floor(r() * (ACCS.length - 1))].id };
  }
  const botDrv = { on: false, p: null, phase: 'idle', t: 0, from: 0, to: 0, pw: 0, fast: 1, showAim: false, think: 0.5, wasMoving: false, sayT: 0, wasBot: false };
  function botSay(txt) { const el = document.getElementById('botSay'); if (!el) return; el.textContent = txt; el.classList.add('show'); botDrv.sayT = 2.2; }
  function botStart(p) {
    botDrv.on = true; botDrv.p = p; botDrv.phase = 'idle'; botDrv.t = 0; botDrv.showAim = false; botDrv.wasMoving = false; botDrv.wasBot = true;
    rebuildPlayer(p.cos || botCos(p.name), '🤖 ' + p.name); resetBall(); $('#hudName').textContent = '🤖 ' + p.name;
    $('#turnTag').style.display = 'block'; botTag();
    const bar = document.getElementById('botBar'); if (bar) { bar.classList.add('show'); bar.querySelector('#botFast').classList.toggle('on', botDrv.fast > 1); }
    setTimeout(() => { if (botDrv.on && botDrv.p === p) botSay(pick(BOT_SAY.start)); }, 900);
  }
  function botStop() {
    botDrv.on = false; botDrv.showAim = false; botDrv.phase = 'idle';
    const bar = document.getElementById('botBar'); if (bar) bar.classList.remove('show');
  }
  function botTag() { if (botDrv.on && botDrv.p) $('#turnTag').textContent = `🤖 Juega ${botDrv.p.name} (${botDrv.p.style || 'normal'}) · golpe ${strokes + (ball.moving ? 0 : 1)}`; }
  // decide un tiro desde donde está la bola (misma idea que botPlay, con el estilo del robot)
  function botShot(p, from) {
    const c = course, P = pathPoints(c) || [], s = from || { x: ball.x, z: ball.z };
    let tx = c.hole.x, tz = c.hole.z;
    const toHole = lineClear(c, s.x, s.z, tx, tz);
    if (!toHole && P.length) {
      let best = 0; for (let i = 0; i < P.length; i++) { if (Math.hypot(P[i].x - s.x, P[i].z - s.z) < Math.hypot(P[best].x - s.x, P[best].z - s.z)) best = i; }
      let tgt = best; for (let i = best + 1; i < P.length; i++) { if (lineClear(c, s.x, s.z, P[i].x, P[i].z)) tgt = i; else break; }
      if (tgt === best && best + 1 < P.length) tgt = best + 1;
      tx = P[tgt].x; tz = P[tgt].z;
    }
    const st = p.style, d = Math.hypot(tx - s.x, tz - s.z) + (toHole ? 0.25 : 0);
    const k = st === 'prudente' ? 0.93 : (st === 'arriesgado' ? 1.07 : 1);
    const v = Math.sqrt(2 * 2.9 * d) * (toHole ? 1.0 : 0.95) * k;
    const noise = (1 - p.skill) * (st === 'prudente' ? 0.8 : (st === 'arriesgado' ? 1.25 : 1));
    const ang = Math.atan2(tx - s.x, tz - s.z) + (Math.random() - 0.5) * 0.22 * noise;
    const pow = clamp((v * (1 + (Math.random() - 0.5) * 0.3 * noise) - MIN_SPEED) / (MAX_SPEED - MIN_SPEED), 0.03, 1);
    return { ang, pow };
  }
  const ease = (x) => x * x * (3 - 2 * x);
  function botDrive(dt) {
    const el = document.getElementById('botSay');
    if (botDrv.sayT > 0) { botDrv.sayT -= dt; if (el) { _v.set(ball.x, ball.y + 1.1, ball.z).project(camera); el.style.left = ((_v.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - _v.y) / 2 * innerHeight) + 'px'; } if (botDrv.sayT <= 0 && el) el.classList.remove('show'); }
    if (!botDrv.on || mode !== 'match' || state !== 'play') { botDrv.showAim = false; return; }
    const p = botDrv.p;
    if (ball.moving || ball.respawning) {
      botDrv.wasMoving = true; botDrv.phase = 'idle'; botDrv.showAim = false; return;
    }
    if (botDrv.wasMoving) {
      botDrv.wasMoving = false;
      const dh = Math.hypot(ball.x - course.hole.x, ball.z - course.hole.z);
      if (dh < 0.9) botSay(pick(BOT_SAY.near)); else if (strokes >= course.par + 1 && Math.random() < 0.5) botSay(pick(BOT_SAY.long));
    }
    if (cam.intro > 0 || isPaused()) return;
    // demasiados golpes: se rinde con el máximo
    if (strokes >= course.par + 5) { botStop(); state = 'result'; matchHumanDone(course.par + 5); return; }
    const sp = botDrv.fast, think = p.style === 'rápido' ? 0.25 : (p.style === 'prudente' ? 0.75 : 0.5);
    botDrv.t += dt * sp;
    if (botDrv.phase === 'idle') { const d = botShot(p); botDrv.from = aim.angle; botDrv.to = d.ang; botDrv.pw = d.pow; botDrv.t = 0; botDrv.phase = 'think'; aim.power = 0.05; botTag(); }
    else if (botDrv.phase === 'think') { if (botDrv.t > think) { botDrv.phase = 'aim'; botDrv.t = 0; } }
    else if (botDrv.phase === 'aim') {
      botDrv.showAim = true; const f = Math.min(1, botDrv.t / 0.8);
      let da = botDrv.to - botDrv.from; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
      aim.angle = botDrv.from + da * ease(f); aim.power = 0.05;
      if (f >= 1) { botDrv.phase = 'power'; botDrv.t = 0; }
    } else if (botDrv.phase === 'power') {
      botDrv.showAim = true; const f = Math.min(1, botDrv.t / 0.7); aim.power = 0.05 + (botDrv.pw - 0.05) * ease(f);
      if (f >= 1) { botDrv.phase = 'hold'; botDrv.t = 0; }
    } else if (botDrv.phase === 'hold') {
      if (botDrv.t > 0.25) { botDrv.showAim = false; botDrv.phase = 'shot'; aim.power = botDrv.pw; shoot(Math.sin(botDrv.to), Math.cos(botDrv.to), botDrv.pw, true); botTag(); }
    }
  }
  function botSkip() {
    if (!botDrv.on || mode !== 'match') return;
    Snd.click();
    const p = botDrv.p, from = ball.moving ? (ball.safe || { x: ball.x, y: ball.y, z: ball.z }) : { x: ball.x, y: ball.y, z: ball.z };
    let s = botPlay(course, p.skill, from, strokes);
    s = Math.max(1, Math.min(course.par + 5, s));
    ball.moving = false; botStop(); state = 'result'; matchHumanDone(s);
  }
  function robotState(c) {
    return { x: c.start.x, y: c.start.y + R, z: c.start.z, vx: 0, vy: 0, vz: 0, air: false, teleCd: 0, jumpCell: null, movingTime: 0, inHole: false, surface: 'grass' };
  }
  function* planRobotShot(rb, from, t0) {
    if (auto.fieldFor !== course) auto.buildField();
    const skill = rb.p.skill || 0.5, angles = skill >= 0.8 ? 56 : (skill >= 0.5 ? 40 : 28);
    const powers = skill >= 0.8 ? [0.05, 0.09, 0.15, 0.23, 0.34, 0.48, 0.65, 0.84, 0.98] :
      skill >= 0.5 ? [0.06, 0.12, 0.21, 0.33, 0.49, 0.68, 0.88] : [0.08, 0.18, 0.32, 0.5, 0.72, 0.92];
    const base = Math.atan2(course.hole.x - from.x, course.hole.z - from.z), candidates = [];
    for (let a = 0; a < angles; a++) for (const pow of powers) {
      const ang = base + a / angles * TAU, r = auto.score(from, ang, pow, t0);
      candidates.push({ ang, pow, v: r.v, r: r.r }); yield;
      if (r.v === 0 && skill >= 0.9) return candidates[candidates.length - 1];
    }
    candidates.sort((a, b) => a.v - b.v);
    const distinct = [], seen = new Set();
    for (const c of candidates) {
      if (c.r.ev) continue;
      const key = ckey(Math.floor(c.r.s.x * 2), Math.floor(c.r.s.z * 2));
      if (seen.has(key)) continue;
      seen.add(key); distinct.push(c);
      if (distinct.length >= (skill >= 0.8 ? 3 : 4)) break;
    }
    if (!distinct.length) return candidates[0];
    const nextPowers = [0.08, 0.18, 0.32, 0.5, 0.72, 0.92], nextAngles = skill >= 0.8 ? 16 : 10;
    for (const c of distinct) {
      if (c.v === 0) { c.total = 0; continue; }
      const second = { x: c.r.s.x, y: c.r.s.y, z: c.r.s.z };
      const nextBase = Math.atan2(course.hole.x - second.x, course.hole.z - second.z), nextTime = t0 + c.r.s.movingTime + 1.4;
      let best = Infinity;
      for (let a = 0; a < nextAngles; a++) for (const pow of nextPowers) {
        best = Math.min(best, auto.score(second, nextBase + a / nextAngles * TAU, pow, nextTime).v);
        yield;
      }
      c.total = 1 + best;
    }
    distinct.sort((a, b) => a.total - b.total || a.v - b.v);
    const options = distinct.slice(0, skill >= 0.8 ? 1 : (skill >= 0.5 ? 2 : 4));
    return options[Math.floor(Math.pow(Math.random(), skill >= 0.8 ? 3.2 : 1.3) * options.length)];
  }
  function launchRobot(rb, shot) {
    const wobble = (1 - rb.p.skill) * 0.05;
    const angle = shot.ang + (Math.random() - 0.5) * wobble;
    const power = clamp(shot.pow * (1 + (Math.random() - 0.5) * wobble), 0.03, 1);
    const speed = MIN_SPEED + power * (MAX_SPEED - MIN_SPEED);
    rb.from = { x: rb.st.x, y: rb.st.y, z: rb.st.z };
    rb.st.vx = Math.sin(angle) * speed; rb.st.vz = Math.cos(angle) * speed;
    rb.st.vy = 0; rb.st.air = false; rb.st.movingTime = 0; rb.moving = true; rb.strokes++;
    rb.job = null; rb.thinking = false;
  }
  function robotsStart(c) {
    const bots = match.players.filter(p => p.bot);
    match.robots = bots.map((p, i) => {
      const model = makeBallModel(p.cos || botCos(p.name), R);
      scene.add(model.root);
      const tag = nameTag('🤖 ' + p.name, '#b3e5fc'); tag.position.y = 2.4; model.root.add(tag);
      const st = robotState(c); model.root.position.set(st.x, st.y, st.z);
      return { p, st, model, tag, strokes: 0, moving: false, done: false, wait: 0.8 + i * 0.55, from: null, job: null, thinking: false };
    });
    match.robotAcc = 0; match.robotTime = simTime;
    match.humanFinished = false;
  }
  function robotsStop() {
    for (const rb of match.robots) {
      if (rb.model) { scene.remove(rb.model.root); disposeBallModel(rb.model); }
    }
    match.robots = [];
    const bar = document.getElementById('botBar');
    if (bar) { bar.classList.remove('show'); bar.querySelector('#botSkip').style.display = ''; }
  }
  function robotFinished(rb) {
    rb.done = true; rb.moving = false;
    if (rb.model) rb.model.root.visible = false;
    rb.p.scores[match.idx] = Math.min(rb.strokes, course.par + 5);
    if (match.humanFinished && match.robots.every(x => x.done)) finishSimultaneousRound();
  }
  function robotsFrame(dt) {
    if (!match.simultaneous || mode !== 'match' || !course || !match.robots.length || isPaused()) return;
    match.robotAcc += dt;
    let steps = 0;
    while (match.robotAcc >= FIXED && steps++ < 24) {
      match.robotAcc -= FIXED;
      for (const rb of match.robots) {
        if (rb.done) continue;
        if (rb.moving) {
          const ev = integrate(rb.st, FIXED, match.robotTime, false);
          if (ev === 'hole') { robotFinished(rb); continue; }
          if (ev) {
            rb.strokes++;
            if (rb.strokes >= course.par + 5) { robotFinished(rb); continue; }
            Object.assign(rb.st, robotState(course), rb.from);
            rb.moving = false; rb.wait = 0.55;
            continue;
          }
          const cell = cellAt(rb.st.x, rb.st.z), grad = cell ? gradAt(cell) : [0, 0];
          if (!rb.st.air && !rb.st.inHole && Math.hypot(rb.st.vx, rb.st.vz) < 0.05 &&
              (!(grad[0] || grad[1]) || rb.st.movingTime > 6)) {
            rb.st.vx = rb.st.vy = rb.st.vz = 0;
            rb.moving = false; rb.wait = 0.55;
          }
        } else if (rb.wait > 0) rb.wait -= FIXED;
        else {
          if (rb.strokes >= course.par + 5) { robotFinished(rb); continue; }
          const from = { x: rb.st.x, y: rb.st.y, z: rb.st.z };
          if (!rb.job) { rb.job = planRobotShot(rb, from, match.robotTime + 0.8); rb.thinking = true; }
        }
      }
      match.robotTime += FIXED;
    }
    const thinkDeadline = performance.now() + 4;
    for (const rb of match.robots) {
      if (!rb.job || rb.done || rb.moving) continue;
      while (performance.now() < thinkDeadline) {
        const next = rb.job.next();
        if (next.done) { if (next.value) launchRobot(rb, next.value); else { rb.job = null; rb.thinking = false; rb.wait = 0.3; } break; }
      }
      if (performance.now() >= thinkDeadline) break;
    }
    for (const rb of match.robots) if (rb.model && !rb.done) {
      rb.model.root.position.set(rb.st.x, rb.st.y, rb.st.z);
      const cell = cellAt(rb.st.x, rb.st.z);
      placeBallShadow(rb.model, rb.st.x, rb.st.y, rb.st.z, cell ? heightAtPoint(cell, rb.st.x, rb.st.z) : rb.st.y - R);
    }
    if (steps > 24) match.robotAcc = 0;
  }
  function finishSimultaneousRound() {
    if (!match.simultaneous || !match.humanFinished || match.robots.some(rb => !rb.done)) return;
    robotsStop();
    state = 'result';
    const last = match.idx + 1 >= match.holes.length;
    showScoreboard(match.players, match.idx, last, () => { match.idx++; matchPlayTurn(); },
      () => startMatch(match.players.map(p => Object.assign(p, { scores: [] })), match.holes));
  }
  function openMultiplayer() {
    modal(`<h2>Multijugador</h2>
      <div class="center"><button class="gbtn y" id="mpQuick" style="font-size:22px;padding:12px 34px">🌍 Jugar en línea</button><div style="font-size:13px;color:#bcd3ff;margin:4px 0 14px;font-weight:700">Partida pública rápida de 3 hoyos para hasta 6 jugadores</div>
      <button class="gbtn" id="mpCreate">➕ Crear sala</button><div style="font-size:13px;color:#bcd3ff;margin:4px 0 14px;font-weight:700">Crea una sala privada e invita a tus amigos con un código</div>
      <div style="display:flex;gap:8px;justify-content:center"><input id="mpCode" placeholder="CÓDIGO" maxlength="8" style="width:130px;text-transform:uppercase;background:#0f2a66;color:#fff;border:0;border-radius:8px;padding:8px;font-weight:900;text-align:center;letter-spacing:.15em"><button class="gbtn" id="mpJoin">Unirse</button></div>
      <div style="font-size:13px;color:#bcd3ff;margin:4px 0 16px;font-weight:700">Escribe el código de la sala de tu amigo</div>
      <hr style="border:0;border-top:1px solid rgba(255,255,255,.15)">
      <div style="display:flex;gap:10px;justify-content:center;margin-top:12px;flex-wrap:wrap"><button class="gbtn dark" id="mpBots">🤖 Contra robots</button><button class="gbtn dark" id="mpLocal">🎮 Amigos en este dispositivo</button></div></div>`, []);
    $('#mpQuick').onclick = () => { Snd.click(); net.quick(); };
    $('#mpCreate').onclick = () => { Snd.click(); net.create(); };
    $('#mpJoin').onclick = () => { Snd.click(); const c = $('#mpCode').value.trim().toUpperCase(); if (c.length >= 4) net.join(c); else toast('Escribe un código válido'); };
    $('#mpBots').onclick = () => { Snd.click(); setupLocal(true); };
    $('#mpLocal').onclick = () => { Snd.click(); setupLocal(false); };
  }
  function holeSetHtml() {
    return `<div class="set">Número de hoyos <select id="lhN"><option>3</option><option>6</option><option selected>9</option><option>18</option></select></div>
      <div class="set">Hoyo inicial <select id="lhS"><option value="rand">Aleatorio</option><option value="next">Mi siguiente hoyo</option><option value="pick">Elegir número…</option></select></div>
      <div class="set" id="lhPickRow" style="display:none">Número (1–${G.TOTAL}) <input id="lhPick" type="number" min="1" max="${G.TOTAL}" value="1" style="width:90px;background:#0f2a66;color:#fff;border:0;border-radius:6px;padding:6px;font-weight:800"></div>`;
  }
  function readHoleSet() {
    const n = +$('#lhN').value, s = $('#lhS').value;
    let start = s === 'next' ? nextHole() : (s === 'pick' ? clamp(+$('#lhPick').value || 1, 1, G.TOTAL) : 1 + Math.floor(Math.random() * (G.TOTAL - 20)));
    start = Math.min(start, G.TOTAL - n + 1);
    return Array.from({ length: n }, (_, i) => start + i);
  }
  function setupLocal(bots) {
    const html = bots
      ? `<h2>Contra robots</h2><div class="set">Robots <div class="seg" id="nbSeg"><button data-n="1">1</button><button data-n="2" class="on">2</button><button data-n="3">3</button></div></div><div class="set">Dificultad <div class="seg" id="dfSeg"><button data-d="0.35">Fácil</button><button data-d="0.65" class="on">Normal</button><button data-d="0.9">Difícil</button></div></div>${holeSetHtml()}`
      : `<h2>Amigos en este dispositivo</h2><div style="font-weight:700;color:#bcd3ff">Jugáis por turnos en el mismo ordenador o móvil.</div><div class="plist">${[save.name, 'Jugador 2', '', ''].map((n, i) => `<input data-p="${i}" placeholder="Jugador ${i + 1}${i > 1 ? ' (opcional)' : ''}" value="${esc(n)}" maxlength="14">`).join('')}</div>${holeSetHtml()}`;
    modal(html, [{ label: '▶ Empezar', cls: 'y', keep: true, fn: () => {
      const holes = readHoleSet();
      let players;
      if (bots) {
        const nb = +$('#nbSeg .on').dataset.n, sk = +$('#dfSeg .on').dataset.d;
        const names = ['Robo-Pepe', 'Chispitas', 'Tornillo', 'Botón', 'Turbo'];
        players = [{ name: save.name, bot: false, me: true, scores: [] }].concat(Array.from({ length: nb }, (_, i) => ({ name: names[i], bot: true, style: BOT_STYLES[(i + Math.floor(Math.random() * 3)) % 3], cos: botCos(names[i]), skill: clamp(sk + (Math.random() - 0.5) * 0.15, 0.2, 0.97), scores: [] })));
      } else players = [...$$('.plist input')].map(i => i.value.trim()).filter(Boolean).slice(0, 4).map((name, i) => ({ name, bot: false, me: i === 0, scores: [] }));
      if (!players.length) players = [{ name: save.name, bot: false, me: true, scores: [] }];
      closeModal();
      startMatch(players, holes);
    } }, { label: 'Volver', cls: 'dark', fn: openMultiplayer }]);
    $$('.seg').forEach(sg => sg.querySelectorAll('button').forEach(b => b.onclick = () => { sg.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); }));
    $('#lhS').onchange = (e) => { $('#lhPickRow').style.display = e.target.value === 'pick' ? '' : 'none'; };
  }
  function startMatch(players, holes, special) {
    botStop(); robotsStop(); match.special = special || null; match.gen = (match.gen || 0) + 1; match.players = players; match.holes = holes; match.idx = 0; match.turn = 0; match.simultaneous = players.some(p => p.bot); mode = 'match'; precalcPars(holes); matchPlayTurn(); }
  function matchPlayTurn() {
    const p = match.players[match.turn], n = match.holes[match.idx];
    const c = careerHole(n);
    mode = 'match';
    if (match.simultaneous) {
      const human = match.players.findIndex(x => !x.bot);
      if (human >= 0) match.turn = human;
      const player = match.players[match.turn];
      startPlay(c, { title: `Hoyo ${match.idx + 1} · todos a la vez`, sub: `${c.campoName} · Par ${c.par}` });
      $('#turnTag').style.display = 'block'; $('#turnTag').textContent = '🎯 Tú juegas · los robots también';
      $('#hudName').textContent = player.name;
      robotsStart(c);
      return;
    }
    if (p.bot) {
      startPlay(c, { title: `Turno de ${p.name}`, sub: `Hoyo ${match.idx + 1} de ${match.holes.length} · Par ${c.par}` });
      botStart(p);
      return;
    }
    if (botDrv.wasBot) { botDrv.wasBot = false; rebuildPlayer(); }
    const chal = match.special && /^chal/.test(match.special.kind);
    startPlay(c, { title: chal ? `⚔️ Reto · Hoyo ${n}` : match.players.length > 1 ? `Turno de ${p.name}` : `Hoyo ${match.idx + 1}`, sub: chal ? `Par ${c.par}` : `Hoyo ${match.idx + 1} de ${match.holes.length} · Par ${c.par}` });
    $('#turnTag').style.display = match.players.length > 1 ? 'block' : 'none'; $('#turnTag').textContent = `🎯 Turno de ${p.name}`;
    $('#hudName').textContent = p.name;
  }
  function matchHumanDone(s) {
    const p = match.players[match.turn];
    if (p.bot) { botStop(); toast(`🤖 ${p.name}: ${s} golpe${s === 1 ? '' : 's'}`, 1600); }
    p.scores[match.idx] = s;
    if (p.me) addXP(10);
    if (match.simultaneous) {
      match.humanFinished = true; state = 'spectate';
      match.robotSpeed = 1;
      const bar = document.getElementById('botBar');
      if (bar) {
        bar.classList.add('show');
        bar.querySelector('#botFast').textContent = '⏩ x4';
        bar.querySelector('#botFast').classList.remove('on');
        bar.querySelector('#botSkip').style.display = 'none';
      }
      toast('⛳ ¡Terminaste! Mira cómo acaban los robots', 2200);
      if (match.robots.every(rb => rb.done)) finishSimultaneousRound();
      return;
    }
    setTimeout(matchNext, p.bot ? 1100 : 300);
  }
  function matchNext() {
    if (mode !== 'match') return;
    match.turn++;
    if (match.turn < match.players.length) return matchPlayTurn();
    match.turn = 0;
    if (match.special && match.idx + 1 >= match.holes.length) { const sp = match.special; match.special = null; state = 'result'; specialDone(sp, match.players[0].scores.slice()); return; }
    showScoreboard(match.players, match.idx, match.idx + 1 >= match.holes.length, () => { match.idx++; matchPlayTurn(); }, () => startMatch(match.players.map(p => Object.assign(p, { scores: [] })), match.holes));
  }
  function scoreTable(players, upto) {
    const cols = Array.from({ length: upto + 1 }, (_, i) => i);
    const tot = players.map(p => (p.scores || []).reduce((a, b) => a + (b || 0), 0));
    const best = Math.min(...tot);
    return `<div style="overflow-x:auto"><table class="score"><tr><th>Jugador</th>${cols.map(i => `<th>${i + 1}</th>`).join('')}<th>Total</th></tr>` +
      players.map((p, k) => `<tr class="${tot[k] === best ? 'win' : ''}"><td>${p.bot ? '🤖' : '👤'} ${esc(p.name)}</td>${cols.map(i => `<td>${p.scores && p.scores[i] != null ? p.scores[i] : '–'}</td>`).join('')}<td><b>${tot[k]}</b></td></tr>`).join('') + '</table></div>';
  }
  function showScoreboard(players, idx, final, onNext, onAgain) {
    state = 'result';
    const tot = players.map(p => p.scores.reduce((a, b) => a + (b || 0), 0)), best = Math.min(...tot), winners = players.filter((p, k) => tot[k] === best);
    let html = `<h2>${final ? '🏆 Resultado final' : `Clasificación · hoyo ${idx + 1}`}</h2>${scoreTable(players, idx)}`;
    if (final) {
      html += `<div class="center" style="margin-top:12px;font-size:20px;font-weight:900;color:#ffd54f">${winners.length > 1 ? '¡Empate!' : `¡Gana ${esc(winners[0].name)}!`}</div>`;
      msEv('mpPlayed'); if (players.some(p => p.bot)) { if (winners.some(w => w.me)) msEv('botWins'); } else msEv('localGames'); msAfter();
      if (winners.some(w => w.me)) { addCoins(40); addXP(60); html += '<div class="center rewards"><span><span class="coin"></span>+40</span><span>⭐ +60 XP</span></div>'; }
      else { addCoins(10); addXP(25); }
    }
    modal(html, final ? [{ label: '↺ Revancha', cls: 'y', fn: onAgain }, { label: '🏠 Menú', cls: 'dark', fn: openMenu }] : [{ label: 'Siguiente hoyo ▶', cls: 'y', fn: onNext }, { label: 'Abandonar', cls: 'dark', fn: openMenu }], true);
  }

