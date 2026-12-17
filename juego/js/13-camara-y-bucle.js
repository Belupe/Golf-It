  // ================================================================ cámara y bucle
  function updateCamera(dt) {
    const c = course; if (!c) return;
    const cx = (c.bounds.x0 + c.bounds.x1) / 2, cz = (c.bounds.z0 + c.bounds.z1) / 2;
    const cy = (c.bounds.y0 + c.bounds.y1) / 2;
    const ext = Math.max(c.bounds.x1 - c.bounds.x0, c.bounds.z1 - c.bounds.z0);
    let tx, ty, tz, pitch = cam.pitch, dist = cam.dist, yaw = cam.yaw;
    const k = 1 - Math.pow(0.0005, dt);
    if (state === 'menu' || mode === 'preview') {
      cam.orbit += dt * 0.12; tx = cx; ty = cy; tz = cz; yaw = cam.orbit; pitch = 0.62; dist = ext * 0.85 + 5;
      if (mode === 'preview' && innerWidth > 760) { tx = cx - Math.cos(yaw) * ext * 0.25; tz = cz + Math.sin(yaw) * ext * 0.25; }
    } else if (specTarget()) {
      const g = specTarget();
      tx = g.x; ty = g.y; tz = g.z;
      if (!spec.free && g.aim) { cam.yaw = lerpAngle(cam.yaw, g.aim.y, 1 - Math.pow(0.01, dt)); cam.pitch = lerp(cam.pitch, clamp(g.aim.pi, 0.12, 1.45), 1 - Math.pow(0.01, dt)); cam.dist = lerp(cam.dist, clamp(g.aim.d, 1.8, 18), 1 - Math.pow(0.01, dt)); }
      yaw = cam.yaw; pitch = cam.pitch; dist = cam.dist;
    } else if (cam.mode === 'top' || state === 'spectate' || (state === 'result' && mode !== 'career' && mode !== 'daily')) {
      cam.orbit += dt * 0.08; tx = cx; ty = cy; tz = cz; yaw = cam.yaw + cam.orbit; pitch = 0.95; dist = ext * 0.7 + 5;
    } else {
      tx = ball.x + ball.vx * 0.12; ty = ball.y; tz = ball.z + ball.vz * 0.12;
      const flying = ball.moving && ball.air && !ball.inHole && (ball.vy > 0.8 || (ball.y - (cellAt(ball.x, ball.z) ? heightAtPoint(cellAt(ball.x, ball.z), ball.x, ball.z) : ball.y - 1)) > 0.3);
      cam.air = lerp(cam.air || 0, flying ? 1 : 0, 1 - Math.pow(flying ? 0.05 : 0.3, dt));
      dist = dist * (1 + 0.75 * cam.air); pitch = Math.min(1.3, pitch + 0.22 * cam.air);
      if (!ball.moving && !cam.free && !aim.dragging) { cam.yaw = lerpAngle(cam.yaw, aim.angle + Math.PI, 1 - Math.pow(0.002, dt)); yaw = cam.yaw; }
    }
    cam.target.x = lerp(cam.target.x, tx, k); cam.target.y = lerp(cam.target.y, ty, k); cam.target.z = lerp(cam.target.z, tz, k);
    const want = new THREE.Vector3(cam.target.x + Math.sin(yaw) * Math.cos(pitch) * dist, cam.target.y + Math.sin(pitch) * dist, cam.target.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    if (cam.intro > 0) {
      cam.intro = Math.max(0, cam.intro - dt);
      const f = 1 - cam.intro / 2.2, e = f * f * (3 - 2 * f);
      camera.position.copy(cam.introFrom).lerp(want, e);
      camera.lookAt(lerp(cx, cam.target.x, e), lerp(cy, cam.target.y, e), lerp(cz, cam.target.z, e));
    } else { camera.position.lerp(want, state === 'play' ? 1 : k); camera.lookAt(cam.target); }
    if (cam.shake > 0) {
      if (save.set.reduceMotion) cam.shake = 0;
      else {
        const amount = cam.shake;
        camera.position.x += (Math.random() - 0.5) * amount;
        camera.position.y += (Math.random() - 0.5) * amount;
        camera.position.z += (Math.random() - 0.5) * amount;
        cam.shake = Math.max(0, amount - dt * 0.45);
      }
    }
    if (scene.fog) scene.fog.density = fogBase * clamp(6 / dist, 0.3, 1);
    for (const pg of propGroups) { const ddx = pg.position.x - camera.position.x, ddz = pg.position.z - camera.position.z; pg.visible = (ddx * ddx + ddz * ddz) > 2.6; }
    if (skyDome) skyDome.position.set(camera.position.x, 0, camera.position.z);
  }
  // elementos de la interfaz que se tocan en cada fotograma: se buscan una sola vez
  const UI = {}; const ui = (id) => UI[id] || (UI[id] = document.getElementById(id));
  const _aimCol = new THREE.Color();
  const _axis = new THREE.Vector3(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _v = new THREE.Vector3();
  function updateDynamic(dt) {
    if (!course) return;
    if (course.progression && !course.theme.stars) {
      const phase = ((course.progression.field - 1) / G.CAMPOS_PER_WORLD) * TAU + simTime * 0.012;
      const daylight = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(phase));
      const target = sun.target.position;
      sun.position.set(target.x + Math.cos(phase) * 80, target.y + 12 + daylight * 55, target.z + Math.sin(phase) * 80);
      sun.intensity = 0.55 + daylight * 1.9;
      sun.color.setRGB(1, 0.62 + daylight * 0.34, 0.48 + daylight * 0.48);
      hemi.intensity = 0.18 + daylight * 0.34;
    }
    for (const w of waterMats) w.uniforms.uTime.value = simTime;
    for (const f of dyn.fields) {
      if (f.kind === 'magnet') {
        const active = Math.sin(f.data.phase + simTime * Math.PI * 2 / f.data.period) > 0;
        f.field.material.opacity = active ? 0.3 + 0.12 * Math.sin(simTime * 10) : 0.06;
        f.metal.material.emissive.set(active ? '#ef233c' : '#000000');
        f.group.rotation.y = simTime * 0.35;
      } else f.swirl.rotation.z = -simTime * 2.2;
    }
    for (const o of dyn.movers) { const bb = moverBox(o.b, simTime); o.m.position.x = (bb.x0 + bb.x1) / 2; o.m.position.z = (bb.z0 + bb.z1) / 2; }
    for (const o of dyn.doors) { const top = doorTop(o.b, simTime), h = Math.max(0.01, top - o.b.y0); o.m.scale.y = h; o.m.position.y = o.b.y0 + h / 2; }
    for (const o of dyn.spinners) o.grp.rotation.y = -spinnerAngle(o.s, simTime);
    updateCritters(simTime);
    updateAmbience(dyn.amb, dt, simTime);
    for (const o of dyn.plats) { const off = platOff(o.p, simTime); o.grp.position.x = o.bx + (o.p.axis === 'x' ? off : 0); o.grp.position.z = o.bz + (o.p.axis === 'z' ? off : 0); }
    if (!ball.moving && ball.ridePlat && state === 'play') { const off = platOff(ball.ridePlat, simTime); if (ball.ridePlat.axis === 'x') ball.x = ball.rideBase + off; else ball.z = ball.rideBase + off; }
    for (const f of dyn.flags) {
      const pos = f.mesh.geometry.attributes.position, base = f.base;
      for (let i = 0; i < pos.count; i++) { const x = base[i * 3]; pos.array[i * 3 + 2] = Math.sin(simTime * 7 + x * 14) * 0.04 * (x / 0.42) + Math.sin(simTime * 3 + x * 6) * 0.025 * (x / 0.42); }
      pos.needsUpdate = true; f.mesh.geometry.computeVertexNormals();
    }
    for (let q = bumperFlash.length - 1; q >= 0; q--) { const f = bumperFlash[q]; f.t -= dt; if (f.t <= 0) { f.b.mesh.material = stdMat('#e53935', { roughness: 0.35 }); bumperFlash.splice(q, 1); } }
    for (let q = splashes.length - 1; q >= 0; q--) { const s = splashes[q]; s.t += dt; const sc = 0.3 + s.t * 1.8; s.m.scale.set(sc, sc, sc); s.m.material.opacity = clamp(1 - s.t / 0.9, 0, 1); if (s.t > 0.9) { scene.remove(s.m); s.m.material.dispose(); splashes.splice(q, 1); } }
    if (flagGroup) {
      const dx = ball.x - course.hole.x, dz = ball.z - course.hole.z, dd = Math.hypot(dx, dz);
      const near = dd < 0.8 || state === 'holed';
      flagGroup.position.y = lerp(flagGroup.position.y, course.hole.y + (near ? 0.9 : 0), 1 - Math.pow(0.002, dt));
      drawSign(Math.max(0, Math.round(dd * M_PER_CELL)) + 'm');
      signSprite.visible = state === 'play' || state === 'spectate';
      const sc = clamp(camera.position.distanceTo(flagGroup.position) * 0.06, 0.35, 2.2); signSprite.scale.set(sc, sc, 1);
    }
    if (player) {
      if (state === 'holed') {
        player.shadow.visible = false;
        holedT += dt; const t = clamp(holedT / 0.5, 0, 1);
        player.root.position.set(lerp(ball.x, course.hole.x, t), course.hole.y + R - 0.07 - t * 0.3, lerp(ball.z, course.hole.z, t));
        player.root.scale.setScalar(R * (1 - t * 0.85));
      } else {
        const sp = Math.hypot(ball.vx, ball.vz);
        if (sp > 0.01 && ball.moving) { _axis.set(ball.vz, 0, -ball.vx).normalize(); player.ball.rotateOnWorldAxis(_axis, sp * dt / R); }
        player.root.position.set(ball.x, ball.y, ball.z);
        const shadowCell = cellAt(ball.x, ball.z);
        placeBallShadow(player, ball.x, ball.y, ball.z, shadowCell ? heightAtPoint(shadowCell, ball.x, ball.z) : ball.y - R);
        player.shadow.visible = state !== 'holed';
        if (popT > 0) { popT -= dt * 3; player.root.scale.set(R * (1 + popT * 0.3), R * clamp(1 - popT * 0.25, 0.05, 1), R * (1 + popT * 0.3)); }
        else if (ball.moving && !ball.air && !save.set.reduceMotion) {
          const squash = clamp(sp / 42, 0, 0.12);
          player.root.scale.set(R * (1 + squash), R * (1 - squash * 0.6), R * (1 + squash));
        } else player.root.scale.setScalar(R);
        if (state === 'play') Snd.setRoll(ball.moving && !ball.air ? sp : 0, ball.surface);
      }
      player.deco.rotation.y = Math.atan2(camera.position.x - ball.x, camera.position.z - ball.z);
      if (player.hat.userData.spin) player.hat.userData.spin.rotation.y += dt * (ball.moving ? 20 : 4); if (player.hat.userData.spinZ) player.hat.userData.spinZ.rotation.z += dt * 1.5;
      if (mode === 'preview' || (mode === 'match' && state === 'spectate') || (mode === 'online' && net.sentHoled)) player.root.visible = false;
    }
    trail.update(dt, ball.moving && state === 'play');
    const canShoot = state === 'play' && !ball.moving;
    dashRing.visible = canShoot && !aim.dragging; dashRing.position.set(ball.x, ball.y - R + 0.01, ball.z); dashRing.rotation.z += dt * 0.6;
    if (canShoot && (aim.dragging || aimKeys || botDrv.showAim)) {
      const power = aim.dragging ? aim.dragPower : aim.power, dx = Math.sin(aim.angle), dz = Math.cos(aim.angle), len = 0.45 + power * 1.6;
      aimMesh.visible = true; aimMesh.scale.set(1, len, 1); aimMesh.position.set(ball.x + dx * len / 2, ball.y - R + 0.012, ball.z + dz * len / 2);
      aimMesh.rotation.x = -Math.PI / 2; aimMesh.rotation.y = Math.atan2(-dx, -dz);
      aimMesh.material.color.copy(_aimCol.setHSL(lerp(0.33, 0.0, power), 0.95, 0.6));
      const pct = Math.round(power * 100);
      if (UI._pct !== pct) { UI._pct = pct; ui('power').classList.add('show'); ui('powerFill').style.width = pct + '%'; ui('powerPct').textContent = pct + '%'; }
      if (save.set.guide && aim.dirty) {
        computeGuide(power); aim.dirty = false;
        let n = 0;
        for (const pt of guidePts) {
          if (n >= 40) break;
          _p.set(pt[0], pt[1], pt[2]); _m.compose(_p, _q, _s); guideMesh.setMatrixAt(n++, _m);
        }
        guideMesh.count = n; guideMesh.instanceMatrix.needsUpdate = true;
      }
      guideMesh.visible = !!save.set.guide;
    } else { aimMesh.visible = false; guideMesh.count = 0; if (UI._pct !== -1) { UI._pct = -1; ui('power').classList.remove('show'); } }
    const oa = ui('offArrow');
    if (state === 'play' && course && cam.intro <= 0) {
      _v.set(course.hole.x, course.hole.y + 0.6, course.hole.z).project(camera);
      const W = innerWidth, H = innerHeight, behind = _v.z > 1;
      let sx = (_v.x + 1) / 2 * W, sy = (1 - _v.y) / 2 * H;
      const inView = !behind && sx > 30 && sx < W - 30 && sy > 60 && sy < H - 60;
      if (!inView) {
        if (behind) { sx = W - sx; sy = H - sy; }
        const cx = W / 2, cy = H / 2, ang = Math.atan2(sy - cy, sx - cx), m = 46;
        const t = Math.min((W / 2 - m) / Math.abs(Math.cos(ang) || 1e-6), (H / 2 - m) / Math.abs(Math.sin(ang) || 1e-6));
        oa.style.display = 'block'; oa.style.left = (cx + Math.cos(ang) * t) + 'px'; oa.style.top = (cy + Math.sin(ang) * t) + 'px';
        oa.querySelector('.a').style.transform = `rotate(${ang}rad)`;
        oa.querySelector('.d').textContent = Math.round(Math.hypot(ball.x - course.hole.x, ball.z - course.hole.z) * M_PER_CELL) + 'm';
      } else oa.style.display = 'none';
    } else oa.style.display = 'none';
    for (const g of ghosts.values()) {
      if (!g.model) continue;
      const f = 1 - Math.pow(0.001, dt);
      // entre mensaje y mensaje, la bola del otro sigue avanzando con su velocidad (hasta 0,3 s)
      if (g.mv && g.posAt && performance.now() - g.posAt < 300) { g.tx += (g.vx || 0) * dt; g.tz += (g.vz || 0) * dt; }
      g.x = lerp(g.x, g.tx, f); g.y = lerp(g.y, g.ty, f); g.z = lerp(g.z, g.tz, f);
      g.model.root.position.set(g.x, g.y, g.z);
      { const gc = cellAt(g.x, g.z); placeBallShadow(g.model, g.x, g.y, g.z, gc ? heightAtPoint(gc, g.x, g.z) : g.y - R); }
      g.model.deco.rotation.y = Math.atan2(camera.position.x - g.x, camera.position.z - g.z);
      g.model.root.visible = !g.done && mode === 'online';
    }
    const paused = ui('modalWrap').classList.contains('show') && mode !== 'online' && mode !== 'match';
    if (clockOn && state === 'play' && !paused) { holeClock += dt; const tt = fmtTime(holeClock); if (UI._time !== tt) { UI._time = tt; ui('hudTime').textContent = tt; } }
  }
  // encuadra la bola (con su gorro) en el hueco que deja libre el panel de la tienda
  function fitShopCam() {
    const w = innerWidth, h = innerHeight, tanV = Math.tan(16 * Math.PI / 180);
    const pan = document.querySelector('#shop .spanel'), pr = pan ? pan.getBoundingClientRect() : null;
    const tb = document.getElementById('tryBar'), tr = tb && tb.classList.contains('show') ? tb.getBoundingClientRect() : null;
    let x0 = 0, x1 = w, y0 = 100, y1 = h - 16;
    if (pr && w >= 760) { x0 = pr.right + 10; if (tr) y1 = tr.top - 8; }
    else if (pr) { y0 = 92; y1 = (tr ? tr.top : pr.top) - 8; }
    const fw = Math.max(80, x1 - x0), fh = Math.max(80, y1 - y0);
    // lo que tiene que caber: la bola y el gorro (de y = −1,15 a y = 2,85) y un poco de estela a los lados
    let top = 2.0; if (showModel) { const b = new THREE.Box3().setFromObject(showModel.root); if (isFinite(b.max.y)) top = Math.max(2.2, b.max.y + 0.2); }
    const bot = -1.35, needH = (top - bot) * 1.12, needW = 3.4, cyW = (top + bot) / 2;
    const d = Math.max(needH / (2 * tanV * (fh / h)), needW / (2 * tanV * showCam.aspect * (fw / w)), 5);
    const halfH = tanV * d, halfW = halfH * showCam.aspect;
    const nx = ((x0 + x1) / 2 / w) * 2 - 1, ny = 1 - ((y0 + y1) / 2 / h) * 2;
    const cx = -nx * halfW, cyc = cyW - ny * halfH;
    showCam.position.set(cx, cyc, d); showCam.lookAt(cx, cyc, 0);
  }
  function updateShow(dt) {
    if (!showModel) return;
    showModel.ball.rotation.y += dt * 0.9; showModel.ball.rotation.x = 0.25;
    showModel.deco.rotation.y = Math.sin(simTime * 0.8) * 0.5;
    showModel.root.position.y = Math.sin(simTime * 1.6) * 0.06;
    if (showModel.hat.userData.spin) showModel.hat.userData.spin.rotation.y += dt * 6; if (showModel.hat.userData.spinZ) showModel.hat.userData.spinZ.rotation.z += dt * 1.5;
    if (showFit) fitShopCam(); else { showCam.position.set(-showOffsetX, 0.5, 9.5); showCam.lookAt(-showOffsetX, -0.35, 0); }
    if (showBand) showBand.position.y = showModel.root.position.y;
  }

  let last = performance.now(), acc = 0; const FIXED = 1 / 120;
  // FPS medidos (media de los últimos segundos), para el marcador
  const fpsM = { t: 0, n: 0, v: 60 };
  function fpsNow() { return Math.round(fpsM.v); }
  // Resolución adaptativa: si el dispositivo no llega a ~45 fps durante unos segundos, se baja la resolución
  // de render un poco (sin tocar los ajustes del jugador). Así los móviles flojos no van a tirones.
  const perf = { t: 0, n: 0, slow: 0, scale: 1 };
  function adaptRes(rawDt) {
    if (rawDt > 0.2 || document.hidden) return;                      // pestaña en segundo plano o pausa larga: no cuenta
    perf.t += rawDt; perf.n++;
    if (perf.t < 2) return;
    const avg = perf.t / perf.n; perf.t = 0; perf.n = 0;
    const base = Math.min(window.devicePixelRatio || 1, save.set.quality === 'baja' ? 0.75 : (save.set.quality === 'media' ? 1 : 2));
    if (avg > 1 / 45) { if (++perf.slow >= 2 && perf.scale > 0.6 && base * perf.scale > 0.6) { perf.scale = Math.max(0.6, perf.scale - 0.15); perf.slow = 0; renderer.setPixelRatio(base * perf.scale); } }
    else if (avg < 1 / 58 && perf.scale < 1) { perf.slow = 0; perf.scale = Math.min(1, perf.scale + 0.05); renderer.setPixelRatio(base * perf.scale); }
    else perf.slow = 0;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const rawDt = Math.min(0.25, (now - last) / 1000); const dt = Math.min(0.05, rawDt); last = now;
    if (rawDt > 0 && rawDt < 0.25) { fpsM.t += rawDt; fpsM.n++; if (fpsM.t >= 1) { fpsM.v = fpsM.v * 0.5 + (fpsM.n / fpsM.t) * 0.5; fpsM.t = 0; fpsM.n = 0; } }
    if (state === 'play' || state === 'spectate') adaptRes(rawDt);
    const spd = botDrv.on && mode === 'match' ? botDrv.fast : (match.simultaneous && match.humanFinished ? match.robotSpeed : 1);
    // el tiempo del juego (física, piezas que se mueven) sigue al reloj real aunque el dispositivo vaya a pocos FPS;
    // antes, por debajo de 20 FPS todo iba a cámara lenta y en línea parecía que «no había física»
    const simDt = rawDt;
    simTime += simDt * spd;
    // en línea, el tiempo del juego sigue el reloj común de la sala (si se separa mucho, salta; si poco, se acerca suave)
    if (mode === 'online') { const st = net.sharedTime(); if (st != null) { const d = st - simTime; simTime += Math.abs(d) > 0.25 ? d : d * 0.25; } }
    if (renderMode === 'show') { updateShow(dt); renderer.render(show, showCam); return; }
    if (edv.grid) edv.grid.visible = edv.board.visible = edv.cursor.visible = renderMode === 'edit';
    if (renderMode === 'edit') { edFrame(dt); return; }
    if (!course) return;
    botDrive(dt);
    robotsFrame(dt * spd);
    if (state === 'play') {
      acc += simDt * spd; let n = 0;
      if (isPaused()) { acc = 0; if (ball.tBase != null) ball.tBase += simDt; if (auto.pend) auto.pend.t += simDt; }
      const maxN = 32 * spd;     // hasta 0,27 s de física por fotograma (cada paso cuesta muy poco)
      while (acc >= FIXED && n < maxN) { physStep(FIXED); acc -= FIXED; n++; if (state !== 'play') break; }
      if (n >= maxN) acc = 0;
      updateKeyboard(rawDt);
    }
    if (mode === 'online' && (state === 'play' || state === 'holed')) { net.tickPos(dt); net.tickAim(dt); }
    specFrame(dt);
    updateDynamic(dt); updateCamera(dt);
    renderer.render(scene, camera);
  }

