  // ================================================================ golpes y eventos
  let popT = 0, bumperFlash = [];
  function vibrate(duration) { if (save.set.vibration && navigator.vibrate) navigator.vibrate(duration); }
  function flashBumper(b) { if (b.mesh) { b.mesh.material = stdMat('#ffffff', { emissive: new THREE.Color('#ff8a80'), emissiveIntensity: 1, roughness: 0.4 }); bumperFlash.push({ b, t: 0.15 }); } }
  function shoot(dx, dz, power, byBot) {
    if (botDrv.on && !byBot) return;
    if (state !== 'play' || ball.moving || ball.respawning || isPaused() || (document.getElementById('popWrap') && document.getElementById('popWrap').classList.contains('show'))) return;
    Snd.init();
    const sp = MIN_SPEED + power * (MAX_SPEED - MIN_SPEED);
    ball.vx = dx * sp; ball.vz = dz * sp; ball.vy = 0;
    ball.moving = true; ball.movingTime = 0; ball.jumpCell = null; ball.inHole = false; ball.tBase = null; ball.escaped = false; ball.vyr = 0; ball.loop = null; ball.loopNo = 0;
    if (!ball.ridePlat && cellAt(ball.x, ball.z)) ball.safe = { x: ball.x, y: ball.y, z: ball.z };
    ball.ridePlat = null;
    strokes++; clockOn = true; updateHUD(); Snd.hit(power); if (!byBot) vibrate(8 + Math.round(power * 20)); cam.shake = Math.max(cam.shake || 0, power * 0.08); hs.strokeWall = false; msEv('shots');
    aim.dragging = false; aimMesh.visible = false; guideMesh.count = 0;
    aim.angle = Math.atan2(dx, dz); aim.dirty = true;
    hideHint();
    if (mode === 'online') net.send({ t: 'shot' });
  }
  function ballStopped() {
    ball.moving = false; ball.air = false; Snd.setRoll(0);
    if (!ball.inHole && !ball.ridePlat) ball.safe = { x: ball.x, y: ball.y, z: ball.z };
    aim.dirty = true; cam.free = false;
    if (strokes >= 12 && mode === 'online') { toast('Máximo de golpes alcanzado'); finishHole(true); }
  }
  function splash(x, y, z, dark) {
    const m = new THREE.Mesh(geo('plane', 1, 1), new THREE.MeshBasicMaterial({ map: makeTex('foam'), transparent: true, depthWrite: false, color: dark ? 0x554433 : 0xffffff }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.02, z); scene.add(m); splashes.push({ m, t: 0 });
  }
  function hazard(kind) {
    if (botDrv.on) botSay(pick(BOT_SAY.water));
    const sx = ball.x, sz = ball.z;
    const c = cellAt(sx, sz);
    splash(sx, kind === 'agua' ? (c ? c.h0 : oceanY) : (c ? c.h0 : ball.y), sz, kind === 'trampa');
    ball.vx = ball.vy = ball.vz = 0; ball.moving = false; ball.air = false; ball.inHole = false; ball.ridePlat = null; ball.escaped = false; ball.vyr = 0; ball.loop = null; ball.loopNo = 0;
    Snd.setRoll(0); strokes++; updateHUD(); Snd.water(); vibrate(70); hs.hazards++;
    toast(kind === 'agua' ? '💦 ¡Al agua! +1 golpe' : (kind === 'trampa' ? '🕳️ ¡Agujero trampa! +1 golpe' : '🕳️ ¡Fuera del campo! +1 golpe'));
    if (player) player.root.visible = false;
    ball.respawning = true; const rt = ++respTok;
    setTimeout(() => { if (rt !== respTok) return; ball.respawning = false; if (state !== 'play') return; ball.x = ball.safe.x; ball.y = ball.safe.y; ball.z = ball.safe.z; popT = 1; if (player) player.root.visible = true; aim.dirty = true; cam.free = false; }, 450);
  }
  let holedT = 0, holeToken = 0, respTok = 0;
  function holeIn() {
    ball.moving = false; ball.vx = ball.vy = ball.vz = 0; Snd.setRoll(0);
    state = 'holed'; holedT = 0; clockOn = false; Snd.hole(); vibrate(35);
    if (auto.on) auto.holed(strokes);
    if (strokes === 1) toast('⭐ ¡HOYO EN UNO!', 2200);
    if (botDrv.on) { botSay(pick(strokes === 1 ? BOT_SAY.hio : BOT_SAY.hole)); botDrv.showAim = false; }
    const tok = holeToken;
    setTimeout(() => { if (tok === holeToken && state === 'holed') finishHole(false); }, 1000);
  }
  function finishHole(forced) {
    if (mode === 'community') return showCommResult();
    if (mode === 'career' || mode === 'daily') return showResult();
    if (mode === 'test') return editorTestDone();
    if (mode === 'match') { state = 'result'; return matchHumanDone(strokes); }
    if (mode === 'online') { if (!net.sentHoled) { net.sentHoled = true; net.send({ t: 'holed', strokes: forced ? strokes + 2 : strokes }); } state = 'spectate'; showSpectate(); setTimeout(() => { if (state === 'spectate' && mode === 'online') specNext(1, true); }, 1500); return; }
  }
  function showResult() {
    if (state !== 'holed') return;
    state = 'result';
    const par = course.par, diff = strokes - par;
    let title = strokes === 1 ? '¡Hoyo en uno!' : diff <= -2 ? '¡Eagle!' : diff === -1 ? '¡Birdie!' : diff === 0 ? '¡Par!' : diff === 1 ? 'Bogey' : 'Hoyo completado';
    let st = 0, coins = 0, xp = 0, improved = false, first = false;
    const starsBefore = totalStars();
    if (mode === 'career') {
      st = starsFor(strokes, par);
      const prev = save.holes[course.n];
      if (!prev) { save.holes[course.n] = { s: strokes, st }; first = true; }
      else { if (strokes < prev.s) { prev.s = strokes; improved = true; } if (st > prev.st) prev.st = st; }
      coins = first ? 5 + st * 3 + (strokes === 1 ? 25 : 0) : (improved ? 3 : 1);
      xp = 15 + st * 10;
    } else {
      const k = 'd' + course.daily, prev = save.daily[k];
      if (!prev) first = true; else if (strokes < prev) improved = true;
      if (!prev || strokes < prev) save.daily[k] = strokes;
      coins = first ? 30 : 0; xp = first ? 60 : 10; st = starsFor(strokes, par);
    }
    persist();
    msHoleDone({ kind: mode, strokes, par, st, time: holeClock, first, newStars: mode === 'career' ? totalStars() - starsBefore : 0 });
    try { socSync(); } catch (e) { }
    let html = `<h2>${title}</h2><div class="center" style="font-size:18px;font-weight:800">${strokes} golpe${strokes === 1 ? '' : 's'} · Par ${par} · ${fmtTime(holeClock)}</div><div id="resStars">`;
    for (let k = 1; k <= 3; k++) html += `<span class="star${k <= st ? ' on' : ''}" style="animation-delay:${0.15 * k}s">★</span>`;
    html += `</div><div class="rewards">${coins ? `<span><span class="coin"></span>+${coins}</span>` : ''}<span>⭐ +${xp} XP</span></div>`;
    html += `<div class="center" style="color:#bcd3ff;font-weight:700;min-height:20px">${mode === 'daily' ? (first ? '¡Reto diario completado!' : (improved ? '¡Nuevo récord del día!' : 'Tu mejor marca de hoy: ' + save.daily['d' + course.daily])) : (improved ? '📈 ¡Has mejorado tu marca!' : (first ? '' : 'Tu mejor marca: ' + save.holes[course.n].s))}</div>`;
    const btns = [];
    if (mode === 'career') checkStarRewards(starsBefore);
    if (mode === 'career' && course.n < G.TOTAL) {
      const nx = course.n + 1;
      if (isUnlocked(nx)) btns.push({ label: 'Siguiente hoyo ▶', cls: 'y', fn: () => loadHole(nx) });
      else btns.push({ label: `🔒 Campo ${campoOf(nx)}: ${campoNeed(campoOf(nx))} ★`, cls: 'dark', fn: () => openCareer(campoOf(nx)) });
    }
    btns.push({ label: '↺ Repetir', fn: () => mode === 'career' ? loadHole(course.n) : loadDaily() });
    if (mode === 'career') btns.push({ label: '⛳ Campo', cls: 'dark', fn: () => openCareer(course.campo) });
    btns.push({ label: '🏠 Menú', cls: 'dark', fn: openMenu });
    modal(html, btns, true);
    for (let k = 1; k <= st; k++) setTimeout(() => Snd.star(), 150 * k + 200);
    if (coins) { setTimeout(() => Snd.coin(), 700); addCoins(coins); }
    addXP(xp);
  }
  const fmtTime = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return m ? m + ':' + s.toFixed(2).padStart(5, '0') : s.toFixed(2); };

