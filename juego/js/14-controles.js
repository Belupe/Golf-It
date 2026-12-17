  // ================================================================ entrada
  const ptr = { down: false, mode: null, lx: 0, ly: 0, sx: 0, sy: 0, id: null, baseAngle: 0 };
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function ballScreen() { const v = new THREE.Vector3(ball.x, ball.y, ball.z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }
  function planeHit(px, py) {
    ndc.set(px / innerWidth * 2 - 1, -(py / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction; if (Math.abs(d.y) < 1e-4) return null;
    const t = (ball.y - o.y) / d.y; if (t < 0) return null; return { x: o.x + d.x * t, z: o.z + d.z * t };
  }
  canvas.addEventListener('pointerdown', (e) => {
    Snd.init();
    if ((state !== 'play' && !(state === 'spectate' && mode === 'online')) || ptr.down) return;
    if (botDrv.on || state === 'spectate') { ptr.down = true; ptr.id = e.pointerId; ptr.lx = ptr.sx = e.clientX; ptr.ly = ptr.sy = e.clientY; ptr.mode = 'orbit'; if (state === 'spectate') spec.free = true; specBar(); return; }
    ptr.down = true; ptr.id = e.pointerId; ptr.lx = ptr.sx = e.clientX; ptr.ly = ptr.sy = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { }
    const [bx, by] = ballScreen(), touch = e.pointerType === 'touch', grab = Math.max(touch ? 72 : 48, (touch ? 0.11 : 0.07) * Math.min(innerWidth, innerHeight));
    ptr.bx = bx; ptr.by = by;
    if (!ball.moving && cam.mode !== 'top' && save.set.control === 'drag' && Math.hypot(e.clientX - bx, e.clientY - by) < grab) { ptr.mode = 'aim'; aim.dragging = true; aim.dragPower = 0; aim.dirty = true; }
    else if (!ball.moving && cam.mode !== 'top' && save.set.control === 'push') { ptr.mode = 'push'; ptr.baseAngle = aim.angle; aim.dragging = true; aim.dragPower = 0; aim.dirty = true; }
    else ptr.mode = 'orbit';
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!ptr.down || e.pointerId !== ptr.id) return;
    const sens = save.set.sens;
    if (ptr.mode === 'aim') {
      // la dirección sale del punto del suelo bajo el dedo, pero solo cuando el dedo está lo bastante lejos de la bola
      // (cerca de la bola, un milímetro de dedo cambiaba la dirección por completo). La fuerza va por distancia en pantalla.
      const sd = Math.hypot(e.clientX - ptr.bx, e.clientY - ptr.by), dead = e.pointerType === 'touch' ? 26 : 14;
      if (sd > dead) {
        const h = planeHit(e.clientX, e.clientY);
        if (h) { const vx = ball.x - h.x, vz = ball.z - h.z; if (Math.hypot(vx, vz) > 0.05) { const a = Math.atan2(vx, vz); aim.angle = sd > dead * 2.5 ? a : lerpAngle(aim.angle, a, 0.35); } }
      }
      const full = Math.max(120, 0.34 * Math.min(innerWidth, innerHeight)) / sens;
      aim.dragPower = clamp((sd - dead * 0.6) / full, 0, 1); aim.dirty = true;
    } else if (ptr.mode === 'push') {
      aim.angle = ptr.baseAngle - (e.clientX - ptr.sx) * 0.006 * sens;
      aim.dragPower = clamp((e.clientY - ptr.sy) / (240 / sens), 0, 1); aim.dirty = true;
    } else {
      const dx = e.clientX - ptr.lx, dy = e.clientY - ptr.ly, inv = save.set.invert ? -1 : 1;
      if (cam.mode !== 'top') { cam.yaw -= dx * 0.0065 * sens * inv; cam.pitch = clamp(cam.pitch + dy * 0.005 * sens * inv, 0.12, 1.45); cam.free = true; }
    }
    ptr.lx = e.clientX; ptr.ly = e.clientY;
  });
  const endPtr = (e) => {
    if (!ptr.down || e.pointerId !== ptr.id) return;
    ptr.down = false;
    if (ptr.mode === 'aim' || ptr.mode === 'push') { if (aim.dragPower > 0.04 && !ball.moving) { aim.power = aim.dragPower; shoot(Math.sin(aim.angle), Math.cos(aim.angle), aim.dragPower); } aim.dragging = false; aim.dirty = true; }
    ptr.mode = null;
  };
  canvas.addEventListener('pointerup', endPtr); canvas.addEventListener('pointercancel', endPtr);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (state === 'spectate' && mode === 'online') spec.free = true; else if (state !== 'play') return; cam.dist = clamp(cam.dist * (e.deltaY > 0 ? 1.1 : 0.9), 1.8, 18); }, { passive: false });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  const keys = {}; let aimKeys = false, keyHold = 0;
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
    const k = e.key.toLowerCase();
    if (state === 'play' && !$('#modalWrap').classList.contains('show') && !(document.getElementById('popWrap') && document.getElementById('popWrap').classList.contains('show'))) {
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '].includes(k)) e.preventDefault();
      if (botDrv.on) { if (k === ' ' && !e.repeat) botSkip(); keys[k] = true; return; }
      if (k === ' ' && !e.repeat) { if (!ball.moving) shoot(Math.sin(aim.angle), Math.cos(aim.angle), aim.power); return; }
      if (k === 'c' && !e.repeat) toggleCam();
      if (k === 'r' && !e.repeat && mode !== 'online' && mode !== 'match') restartHole();
      if (k === 'escape') pauseMenu();
      if (['arrowleft', 'arrowright', 'a', 'd', 'arrowup', 'arrowdown', 'w', 's'].includes(k)) {
        cam.free = false; aimKeys = true;
        // un toque = un paso pequeño y exacto (medio grado de giro o un 1 % de fuerza); con Shift, la mitad
        if (!e.repeat && !ball.moving) {
          const fino = e.shiftKey ? 0.5 : 1;
          if (k === 'arrowleft' || k === 'a') aim.angle += AIM_PASO * fino;
          else if (k === 'arrowright' || k === 'd') aim.angle -= AIM_PASO * fino;
          else if (k === 'arrowup' || k === 'w') aim.power = clamp(aim.power + 0.01 * fino, 0.03, 1);
          else aim.power = clamp(aim.power - 0.01 * fino, 0.03, 1);
          aim.dirty = true; keyHold = 0;
        }
      }
    } else if (k === 'escape' && $('#modalWrap').classList.contains('show') && modalCloser) { modalCloser(); }
    keys[k] = true;
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  // Apuntar con el teclado: un toque mueve un paso exacto (ver keydown). Si se mantiene la tecla, tras un
  // momento empieza a girar despacio (unos 10° por segundo) y va acelerando suave hasta ~80° por segundo.
  // Con Shift todo va 4 veces más lento, para afinar.
  const AIM_PASO = Math.PI / 360;      // medio grado
  function updateKeyboard(dt) {
    if (ball.moving || $('#modalWrap').classList.contains('show')) { keyHold = 0; return; }
    let rot = 0, pw = 0;
    if (keys['arrowleft'] || keys['a']) rot += 1; if (keys['arrowright'] || keys['d']) rot -= 1;
    if (keys['arrowup'] || keys['w']) pw += 1; if (keys['arrowdown'] || keys['s']) pw -= 1;
    if (rot || pw) keyHold += dt; else { keyHold = 0; return; }
    const espera = 0.3;                                  // el primer instante solo cuenta el toque
    if (keyHold < espera) return;
    const t = Math.min(1, (keyHold - espera) / 1.8), suave = t * t * (3 - 2 * t);
    const fino = keys['shift'] ? 0.25 : 1;
    if (rot) { aim.angle += rot * (0.17 + 1.23 * suave) * fino * dt; aim.dirty = true; }
    if (pw) { aim.power = clamp(aim.power + pw * (0.08 + 0.42 * suave) * fino * dt, 0.03, 1); aim.dirty = true; }
  }

