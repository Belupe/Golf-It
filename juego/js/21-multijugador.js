  // ================================================================ MULTIJUGADOR EN LÍNEA
  const net = {
    ws: null, id: null, room: '', st: null, holes: [], idx: 0, sentHoled: false, posT: 0, lastPos: '', connecting: false, leaving: false, lt: null,
    async quick() {
      const tok = this.qTok = {};
      modal('<h2>Buscando partida…</h2><div class="center" style="font-size:44px">🌍</div>', [{ label: 'Cancelar', cls: 'dark', fn: () => { this.qTok = null; this.leave(); } }], true);
      try { const r = await fetch(API + '/quick?v=' + PROG.VERSION); const j = await r.json(); if (this.qTok !== tok) return; this.connect(j.room); }
      catch (e) { if (this.qTok === tok) this.fail('No se ha podido conectar con el servidor.'); }
    },
    async create() {
      try { const r = await fetch(API + '/new'); const j = await r.json(); this.connect(j.room); }
      catch (e) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)]; this.connect(s); }
    },
    join(code) { this.connect(code); },
    connect(room) {
      this.leave(true);
      this.leaving = false;
      this.room = room; this.connecting = true; this.st = null; this.id = null;
      modal(`<h2>Conectando…</h2><div class="center">Sala <b>${esc(room)}</b></div>`, [{ label: 'Cancelar', cls: 'dark', fn: () => { this.leave(); openMultiplayer(); } }], true);
      const url = API.replace(/^http/, 'ws') + '/ws?room=' + encodeURIComponent(room) + '&prog=' + PROG.VERSION;
      let ws; try { ws = new WebSocket(url); } catch (e) { return this.fail('No se ha podido abrir la conexión.'); }
      this.ws = ws;
      const to = setTimeout(() => { if (this.connecting && this.ws === ws) { this.ws = null; try { ws.close(); } catch (e) { } this.fail('El servidor no responde. Comprueba tu conexión.'); } }, 9000);
      ws.onopen = () => { clearTimeout(to); this.connecting = false; };
      ws.onmessage = (ev) => { if (this.ws !== ws) return; let m; try { m = JSON.parse(ev.data); } catch (e) { return; } this.onMsg(m); };
      ws.onclose = () => {
        clearTimeout(to);
        if (this.ws !== ws) return;
        this.ws = null;
        if (!this.leaving) { const wasOnline = mode === 'online'; mode = 'career'; if (wasOnline) { state = 'menu'; ball.moving = false; screen('menu'); } for (const g of ghosts.values()) if (g.model) disposeBallModel(g.model); ghosts.clear(); modal('<h2>Desconectado</h2><div class="center">' + (wasOnline ? 'Se ha perdido la conexión con la sala.' : 'No se ha podido entrar en la sala.') + '</div>', [{ label: 'Menú', fn: openMenu }], true); }
      };
      ws.onerror = () => { };
    },
    fail(msg) { this.connecting = false; modal(`<h2>Ups</h2><div class="center">${esc(msg)}</div>`, [{ label: 'Volver', fn: openMultiplayer }]); },
    leave(silent) {
      this.leaving = true; clearTimeout(this.lt); clearInterval(this.hb);
      const ws = this.ws; this.ws = null; if (ws) { try { ws.close(); } catch (e) { } }
      this.st = null; for (const g of ghosts.values()) if (g.model) disposeBallModel(g.model); ghosts.clear();
      if (!silent && mode === 'online') mode = 'career';
    },
    send(o) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(o)); },
    // latido cada 4 s: mide el ping, avisa al servidor de que seguimos aquí y comparte ping y FPS (para el Tab)
    latido() {
      clearInterval(this.hb); this.ping = 0;
      const ws = this.ws;
      const tic = () => { if (this.ws !== ws || !ws || ws.readyState !== 1) { clearInterval(this.hb); return; } this.send({ t: 'ping', c: performance.now(), w: Date.now() }); this.send({ t: 'st', f: fpsNow(), p: this.ping || 0 }); };
      tic(); this.hb = setInterval(tic, 4000);
    },
    tickAim(dt) {
      this.aimT = (this.aimT || 0) + dt; if (this.aimT < 0.1) return; this.aimT = 0;
      const showing = state === 'play' && !ball.moving && (aim.dragging || aimKeys);
      const pw = showing ? (aim.dragging ? aim.dragPower : aim.power) : -1;
      const s = `${aim.angle.toFixed(2)},${pw.toFixed(2)},${cam.yaw.toFixed(2)},${cam.pitch.toFixed(2)},${cam.dist.toFixed(1)}`;
      if (s === this.lastAim) return; this.lastAim = s;
      this.send({ t: 'aim', a: +aim.angle.toFixed(3), p: +pw.toFixed(3), y: +cam.yaw.toFixed(3), pi: +cam.pitch.toFixed(3), d: +cam.dist.toFixed(2) });
    },
    tickPos(dt) {
      // 20 veces por segundo mientras la bola se mueve (para que los choques entre bolas sean precisos), 10 parada
      this.posT += dt; if (this.posT < (ball.moving ? 0.05 : 0.1)) return; this.posT = 0;
      const s = `${ball.x.toFixed(2)},${ball.y.toFixed(2)},${ball.z.toFixed(2)}`;
      if (s === this.lastPos) return; this.lastPos = s;
      this.send({ t: 'pos', x: +ball.x.toFixed(3), y: +ball.y.toFixed(3), z: +ball.z.toFixed(3), m: ball.moving ? 1 : 0, vx: +ball.vx.toFixed(2), vz: +ball.vz.toFixed(2) });
    },
    onMsg(m) {
      switch (m.t) {
        case 'b': { if (Array.isArray(m.m)) for (const x of m.m) if (x && x.id !== this.id) this.onMsg(x); break; }   // paquete de posiciones y apuntados
        case 'welcome': {
          if (m.prog && m.prog !== PROG.VERSION) { this.leave(true); this.fail('La sala usa otra versión de la progresión. Actualiza el juego o crea una sala nueva.'); return; }
          // si el servidor tiene una versión más nueva del juego, recargar (volviendo a la misma sala)
          if (m.v && BUILD !== '__BUILD__' && m.v !== BUILD) { this.leave(true); modal('<h2>🔄 Actualizando…</h2><div class="center">Hay una versión nueva del juego.</div>', [], true); const u = new URL(location.href); u.searchParams.set('sala', this.room); setTimeout(() => location.replace(u.toString()), 600); return; }
          this.id = m.id; this.send({ t: 'hello', name: save.name, cos: myCos() }); this.latido(); break;
        }
        case 'pong': {
          const rtt = performance.now() - (+m.c || 0); if (!(rtt >= 0 && rtt < 30000)) break;
          this.ping = this.ping ? Math.round(this.ping * 0.6 + rtt * 0.4) : Math.round(rtt);
          // diferencia entre nuestro reloj y el del servidor: de las últimas medidas, la de menos ping es la más fiable
          if (m.s && m.w) { (this.offs = this.offs || []).push({ rtt, off: m.s - (m.w + rtt / 2) }); if (this.offs.length > 8) this.offs.shift(); this.offset = this.offs.reduce((a, b) => b.rtt < a.rtt ? b : a).off; this.offOk = true; }
          break;
        }
        case 'st': { const g = ghosts.get(m.id); if (g) { g.fps = m.f; g.ping = m.p; } break; }
        case 'error': { const was = mode === 'online' && state !== 'menu'; this.leave(true); if (was) openMenu(); this.fail(m.msg || 'Error de la sala'); break; }
        case 'state': this.st = m; this.stAt = performance.now(); precalcPars(m.holes);
          if (m.t0) this.t0 = m.t0; if (!this.offOk && m.now) this.offset = m.now - Date.now();
          { const me = m.players.find(p => p.id === this.id); if (me && me.waiting && m.phase === 'playing' && this.watching !== m.idx) { this.holes = m.holes; this.idx = m.idx; this.watchHole(); break; } } if (m.phase === 'lobby') this.showLobby(); else if (state === 'spectate') showSpectate(); syncGhosts(); break;
        case 'begin': this.holes = m.holes; this.idx = m.idx; if (m.t0) this.t0 = m.t0; this.watching = null; precalcPars(m.holes); this.beginHole(); break;
        case 'aim': { const g = ghosts.get(m.id); if (g) g.aim = { a: m.a, p: m.p, y: m.y, pi: m.pi, d: m.d }; break; }
        case 'shot': { const g = ghosts.get(m.id); if (g) { g.strokes = m.strokes; if (g.aim) g.aim.p = -1; } if (state === 'spectate') specBar(); break; }
        case 'react': { if (m.id !== this.id) specGotReact(m); break; }
        case 'bump': { if (m.to === this.id) gotBumped(+m.vx || 0, +m.vz || 0, m.id); break; }
        case 'pos': { const g = ghosts.get(m.id); if (g) { g.mv = !!m.m; g.vx = +m.vx || 0; g.vz = +m.vz || 0; g.posAt = performance.now(); g.tx = m.x; g.ty = m.y; g.tz = m.z; if (!g.seen) { g.x = m.x; g.y = m.y; g.z = m.z; g.seen = true; } } break; }
        case 'holed': { const g = ghosts.get(m.id); const p = this.st && this.st.players.find(x => x.id === m.id); if (g) { g.done = true; g.strokes = m.strokes; } if (spec.id === m.id && state === 'spectate') setTimeout(() => specNext(1, true), 1300); if (m.id !== this.id && p) toast(`⛳ ${p.name}: ${m.strokes} golpe${m.strokes === 1 ? '' : 's'}`, 1600); break; }
        case 'left': { const g = ghosts.get(m.id); if (g && g.model) disposeBallModel(g.model); ghosts.delete(m.id); break; }
        case 'holeEnd': { state = 'result'; $('#turnTag').style.display = 'none'; const ps = m.players.map(p => ({ name: p.name + (p.id === this.id ? ' (tú)' : ''), scores: p.scores })); modal(`<h2>Clasificación · hoyo ${m.idx + 1}</h2>${scoreTable(ps, m.idx)}<div class="center" style="margin-top:10px;color:#bcd3ff;font-weight:700">El siguiente hoyo empieza enseguida…</div>`, [{ label: 'Salir de la sala', cls: 'dark', fn: () => { this.leave(); openMenu(); } }], true); break; }
        case 'end': {
          $('#turnTag').style.display = 'none';
          const ps = m.players.map(p => ({ name: p.name + (p.id === this.id ? ' (tú)' : ''), scores: p.scores })), tot = m.players.map(p => p.total), best = Math.min(...tot);
          const me = m.players.find(p => p.id === this.id), win = me && me.total === best;
          msEv('mpPlayed'); msEv('onlinePlayed'); if (win) msEv('onlineWins'); msAfter();
          if (win) { addCoins(50); addXP(80); } else { addCoins(15); addXP(30); }
          const isHost = this.st && this.st.host === this.id;
          modal(`<h2>🏆 Resultado final</h2>${scoreTable(ps, this.holes.length - 1)}<div class="center" style="margin-top:12px;font-size:20px;font-weight:900;color:#ffd54f">${win ? '¡Has ganado!' : '¡Buena partida!'}</div><div class="center rewards"><span><span class="coin"></span>+${win ? 50 : 15}</span><span>⭐ +${win ? 80 : 30} XP</span></div>`,
            [isHost && this.st && !this.st.public ? { label: '↺ Otra partida', cls: 'y', fn: () => this.send({ t: 'again' }) } : null, { label: '🏠 Menú', cls: 'dark', fn: () => { this.leave(); openMenu(); } }].filter(Boolean), true);
          state = 'result'; break;
        }
        case 'chat': toast(`💬 ${m.name}: ${m.text}`, 2500); break;
      }
    },
    showLobby() {
      const s = this.st; if (!s) return;
      mode = 'online'; state = 'menu'; renderMode = 'show'; showOffsetX = 0; showFit = false;
      if (!$('#menu').classList.contains('show')) { rebuildShow(); screen('menu'); }
      const isHost = s.host === this.id;
      const link = location.protocol.startsWith('http') ? location.origin + location.pathname + '?sala=' + s.room : '';
      const auto = s.public ? (s.autoStart > 0 ? `La partida empieza en ${Math.ceil(s.autoStart / 1000)} s…` : 'Esperando a más jugadores (empieza con 2)…') : (isHost ? 'Cuando estéis todos, pulsa Comenzar.' : 'Esperando a que el anfitrión empiece…');
      let html = `<h2>${s.public ? '🌍 Partida en línea' : '🔒 Sala privada'}</h2>`;
      if (!s.public) html += `<div class="center"><div style="font-size:13px;color:#bcd3ff;font-weight:700">Código de la sala</div><div style="font-size:42px;font-weight:900;letter-spacing:.2em;color:#ffd54f">${esc(s.room)}</div>${link ? `<button class="gbtn dark" id="copyLink" style="font-size:13px;padding:6px 12px">📋 Copiar enlace de invitación</button>` : ''}</div>`;
      html += `<div class="center" style="margin:10px 0;font-weight:800">Completa el recorrido con la menor cantidad de golpes que puedas.</div><div class="lvlist">` + s.players.map((p, i) => `<div class="lvitem"><b>${i + 1}</b><span>${esc(p.name)}${p.id === this.id ? ' (tú)' : ''}</span>${p.id === s.host ? '👑' : ''}</div>`).join('') + `</div><div class="center" style="margin-top:10px;color:#bcd3ff;font-weight:700">${auto}</div>`;
      if (isHost && !s.public) html += `<div style="margin-top:10px">${holeSetHtml()}</div>`;
      const btns = [];
      if (isHost && !s.public) btns.push({ label: '▶ Comenzar', cls: 'y', keep: true, fn: () => this.send({ t: 'start', holes: readHoleSet() }) });
      btns.push({ label: '🚪 Salir', cls: 'dark', fn: () => { this.leave(); openMenu(); } });
      const keepVals = $('#lhN') ? [$('#lhN').value, $('#lhS').value, $('#lhPick') && $('#lhPick').value] : null;
      modal(html, btns, true);
      if (keepVals && $('#lhN')) { $('#lhN').value = keepVals[0]; $('#lhS').value = keepVals[1]; if (keepVals[2]) $('#lhPick').value = keepVals[2]; }
      if ($('#lhS')) { $('#lhS').onchange = (e) => { $('#lhPickRow').style.display = e.target.value === 'pick' ? '' : 'none'; }; if ($('#lhS').value === 'pick') $('#lhPickRow').style.display = ''; }
      const cl = $('#copyLink'); if (cl) cl.onclick = () => { try { navigator.clipboard.writeText(link).then(() => toast('Enlace copiado'), () => toast(link, 5000)); } catch (e) { toast(link, 5000); } };
      clearTimeout(this.lt);
      if (s.public && s.autoStart > 0) this.lt = setTimeout(() => { if (this.st && this.st.phase === 'lobby' && this.st.autoStart > 0) { this.st.autoStart -= 1000; this.showLobby(); } }, 1000);
    },
    // Hemos entrado con la partida empezada: vemos jugar el hoyo actual a los demás y jugamos desde el siguiente
    watchHole() {
      clearTimeout(this.lt); closeModal();
      this.watching = this.idx; mode = 'online';
      const c = careerHole(this.holes[this.idx]);
      startPlay(c, { title: '👀 Partida en marcha', sub: 'Entrarás en el siguiente hoyo' });
      this.sentHoled = true; state = 'spectate';
      syncGhosts(); showSpectate(); setTimeout(() => { if (state === 'spectate' && mode === 'online') specNext(1, true); }, 800);
    },
    // Tiempo común de la sala (en segundos desde que empezó el hoyo, con el reloj del servidor): con él se mueven
    // las puertas, aspas, péndulos… y así todos los jugadores las ven en la misma posición.
    sharedTime() { return this.t0 ? (Date.now() + (this.offset || 0) - this.t0) / 1000 : null; },
    beginHole() {
      clearTimeout(this.lt);
      mode = 'online'; this.sentHoled = false;
      const n = this.holes[this.idx], c = careerHole(n);
      startPlay(c, { title: `Ronda ${this.idx + 1}`, sub: `${c.campoName} · Par ${c.par}` });
      if (this.st) for (const p of this.st.players) p.done = false;
      syncGhosts();
      specOff(); for (const g of ghosts.values()) { g.done = false; g.seen = false; g.strokes = 0; g.aim = null; g.x = g.tx = c.start.x; g.y = g.ty = c.start.y + R; g.z = g.tz = c.start.z; }
    }
  };
  function syncGhosts() {
    const s = net.st; if (!s || !course || mode !== 'online') return;
    const ids = new Set();
    for (const p of s.players) {
      if (p.id === net.id) continue; ids.add(p.id);
      let g = ghosts.get(p.id);
      if (!g) { g = { x: course.start.x, y: course.start.y + R, z: course.start.z, tx: course.start.x, ty: course.start.y + R, tz: course.start.z, done: !!p.done }; ghosts.set(p.id, g); }
      if (!g.model) {
        const cos = p.cos || {}; g.model = makeBallModel({ hat: cos.hat, acc: cos.acc, face: cos.face, color: cos.color, paint: cos.paint }, R);
        g.model.ball.material.transparent = true; g.model.ball.material.opacity = 0.75;
        const tag = nameTag(p.name, '#ffe082'); tag.position.y = 2.6; g.model.root.add(tag);
        scene.add(g.model.root);
      }
      g.done = !!p.done || !!p.waiting;
    }
    for (const [id, g] of ghosts) if (!ids.has(id)) { if (g.model) disposeBallModel(g.model); ghosts.delete(id); }
  }
  // ================================================================ en línea: ver jugar a otro cuando ya has terminado
  // Se ve su cámara, su flecha, su fuerza en % y sus golpes. Reacciones 👏😂😮🔥 que le llegan a él.
  const spec = { id: null, free: false, reactT: 0 };
  const REACTS = ['👏', '😂', '😮', '🔥'];
  let specAim = null;
  function specPlayers() { return net.st ? net.st.players.filter(p => p.id !== net.id) : []; }
  function specTarget() {
    if (mode !== 'online' || state !== 'spectate' || !spec.id) return null;
    const g = ghosts.get(spec.id); return g || null;
  }
  function specOff() { spec.id = null; spec.free = false; const b = document.getElementById('specBar'); if (b) b.classList.remove('show'); if (specAim) specAim.visible = false; }
  function specNext(dir, onlyPlaying) {
    if (mode !== 'online' || state !== 'spectate') return;
    const L = specPlayers().filter(p => { const g = ghosts.get(p.id); return g && (!onlyPlaying || !g.done); });
    if (!L.length) { spec.id = null; specBar(); return; }
    let k = L.findIndex(p => p.id === spec.id);
    k = k < 0 ? 0 : (k + dir + L.length) % L.length;
    const changed = spec.id !== L[k].id; spec.id = L[k].id; spec.free = false;
    if (changed && onlyPlaying) toast('👀 Ahora ves a ' + L[k].name, 1500);
    specBar();
  }
  function specBar() {
    const b = document.getElementById('specBar'); if (!b) return;
    if (mode !== 'online' || state !== 'spectate') { b.classList.remove('show'); b.dataset.k = ''; return; }
    const players = specPlayers(), p = players.find(x => x.id === spec.id), g = p && ghosts.get(p.id);
    const board = (net.st ? net.st.players : []).map(x => { const gg = ghosts.get(x.id), me = x.id === net.id, st = me ? strokes : (gg && gg.strokes) || 0, done = me ? true : (gg && gg.done); return `<span class="${x.id === spec.id ? 'on' : ''}">${esc(x.name)}${me ? ' (tú)' : ''}: ${st}${done ? ' ✅' : ''}</span>`; }).join('');
    const name = p ? `👀 Viendo a <b>${esc(p.name)}</b> · ${g && g.done ? '¡terminado!' : 'golpe ' + (((g && g.strokes) || 0) + 1)}` : 'Todos han terminado';
    // los botones se crean una sola vez: antes la barra se rehacía con cada mensaje de la sala y el toque en 👏 se perdía
    const kind = p ? 'p' : 'none';
    if (b.dataset.k !== kind) {
      b.dataset.k = kind;
      b.innerHTML = p ? `<div class="sbtop"><button class="gbtn dark" id="sbPrev">◀</button><div class="sbname" id="sbName"></div><button class="gbtn dark" id="sbNext">▶</button></div><div class="sbrow"><button class="gbtn" id="sbCam"></button>${REACTS.map((r, i) => `<button class="gbtn dark sbr" data-r="${i}">${r}</button>`).join('')}</div><div class="sbboard" id="sbBoard"></div>`
        : `<div class="sbname" id="sbName"></div><div class="sbboard" id="sbBoard"></div>`;
      const q = (id) => b.querySelector(id);
      if (q('#sbPrev')) q('#sbPrev').onclick = () => { Snd.click(); specNext(-1); };
      if (q('#sbNext')) q('#sbNext').onclick = () => { Snd.click(); specNext(1); };
      if (q('#sbCam')) q('#sbCam').onclick = () => { Snd.click(); spec.free = !spec.free; specBar(); };
      b.querySelectorAll('[data-r]').forEach(x => x.onclick = () => sendReact(+x.dataset.r, spec.id));
    }
    const set = (id, h) => { const e = b.querySelector(id); if (e && e.innerHTML !== h) e.innerHTML = h; };
    set('#sbName', name); set('#sbBoard', board);
    const cb = b.querySelector('#sbCam'); if (cb) { cb.textContent = '🎥 ' + (spec.free ? 'Cámara libre' : 'Su cámara'); cb.classList.toggle('y', spec.free); }
    b.classList.add('show');
  }
  // reacciones: se pueden mandar jugando o mirando; las ve toda la sala (si van dirigidas a alguien, se indica)
  function sendReact(e, to) {
    if (spec.reactT > 0 || mode !== 'online' || !net.ws) return;
    spec.reactT = 1.2; Snd.click();
    net.send({ t: 'react', to: to || '', e });
    reactPop(e, net.id, to || '');
    const d = document.getElementById('reactDock'); if (d) d.classList.remove('open');
  }
  function reactPop(e, from, to) {
    const nm = (id) => { const p = net.st && net.st.players.find(x => x.id === id); return p ? p.name : ''; };
    const who = from === net.id ? 'Tú' : nm(from), dest = to ? (to === net.id ? 'a ti' : 'a ' + nm(to)) : '';
    const el = document.createElement('div'); el.className = 'reactPop' + (to && to === net.id ? ' me' : '');
    el.innerHTML = `<span>${REACTS[e] || '👏'}</span><small>${esc(who)}${dest ? ' → ' + esc(dest) : ''}</small>`;
    el.style.left = (12 + Math.random() * 64) + '%'; document.body.appendChild(el); setTimeout(() => el.remove(), 2300);
  }
  function specGotReact(m) { reactPop(m.e | 0, m.id, m.to || ''); }
  (() => {
    const d = document.createElement('div'); d.id = 'reactDock';
    d.innerHTML = `<button class="rdTog" title="Reaccionar">😀</button><div class="rdRow">${REACTS.map((r, i) => `<button data-r="${i}">${r}</button>`).join('')}</div>`;
    document.body.appendChild(d);
    d.querySelector('.rdTog').onclick = () => { Snd.click(); d.classList.toggle('open'); };
    d.querySelectorAll('[data-r]').forEach(x => x.onclick = () => sendReact(+x.dataset.r, ''));
  })();
  function specFrame(dt) {
    if (spec.reactT > 0) spec.reactT -= dt;
    { const sp = mode === 'online' && state === 'spectate'; if (document.body.classList.contains('spectating') !== sp) document.body.classList.toggle('spectating', sp); }
    { const d = document.getElementById('reactDock'), on = mode === 'online' && state === 'play' && !!net.ws && specPlayers().length > 0; if (d && d.classList.contains('show') !== on) { d.classList.toggle('show', on); if (!on) d.classList.remove('open'); } }
    const g = specTarget();
    if (!specAim && aimMesh) { specAim = aimMesh.clone(); specAim.material = aimMesh.material.clone(); specAim.visible = false; scene.add(specAim); }
    if (!g || !g.aim || g.aim.p < 0 || g.mv || g.done) { if (specAim) specAim.visible = false; if (g && mode === 'online' && state === 'spectate') $('#power').classList.remove('show'); return; }
    const power = clamp(g.aim.p, 0, 1), dx = Math.sin(g.aim.a), dz = Math.cos(g.aim.a), len = 0.45 + power * 1.6;
    specAim.visible = true; specAim.scale.set(1, len, 1); specAim.position.set(g.x + dx * len / 2, g.y - R + 0.012, g.z + dz * len / 2);
    specAim.rotation.order = 'YXZ'; specAim.rotation.x = -Math.PI / 2; specAim.rotation.y = Math.atan2(-dx, -dz);
    specAim.material.color.setHSL(lerp(0.33, 0.0, power), 0.95, 0.6);
    $('#power').classList.add('show'); $('#powerFill').style.width = (power * 100) + '%'; $('#powerPct').textContent = Math.round(power * 100) + '%';
  }
  $('#botFast').onclick = () => {
    Snd.click();
    if (match.simultaneous && match.humanFinished) {
      match.robotSpeed = match.robotSpeed > 1 ? 1 : 4;
      $('#botFast').textContent = `⏩ x${match.robotSpeed}`;
      $('#botFast').classList.toggle('on', match.robotSpeed > 1);
      return;
    }
    botDrv.fast = botDrv.fast > 1 ? 1 : 2;
    $('#botFast').classList.toggle('on', botDrv.fast > 1);
  };
  $('#botSkip').onclick = () => botSkip();
  function showSpectate() {
    if (mode !== 'online' || !net.st) return;
    const s = net.st, jugando = s.players.filter(p => !p.waiting), done = jugando.filter(p => p.done).length;
    const me = s.players.find(p => p.id === net.id);
    $('#turnTag').style.display = 'block';
    $('#turnTag').textContent = (me && me.waiting ? '👀 Entrarás en el siguiente hoyo' : `✅ ¡Dentro! Esperando a los demás (${done}/${jugando.length})`) + (s.deadline > 0 ? ` · ${Math.ceil(s.deadline / 1000)} s` : '');
    specBar();
  }
  setInterval(() => {
    if (mode !== 'online' || !net.st || !(net.st.deadline > 0)) return;
    net.st.deadline -= 1000;
    if (state === 'spectate') showSpectate();
    else if (state === 'play' && net.st.deadline < 30000) { $('#turnTag').style.display = 'block'; $('#turnTag').textContent = `⏳ Quedan ${Math.max(0, Math.ceil(net.st.deadline / 1000))} s para terminar el hoyo`; }
  }, 1000);


  // Si se publica una versión nueva mientras alguien está en el menú, se recarga sola (así nadie juega con una
  // versión vieja que no entiende los mensajes nuevos de las salas). Durante una partida no se toca nada.
  if (BUILD !== '__BUILD__' && /^https?:/.test(location.protocol)) setInterval(async () => {
    if (state !== 'menu' || document.hidden || $('#modalWrap').classList.contains('show')) return;
    try { const j = await (await fetch(API + '/version', { cache: 'no-store' })).json(); if (j.build && j.build !== BUILD && state === 'menu') location.reload(); } catch (e) { }
  }, 90000);
