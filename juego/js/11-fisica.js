  // ================================================================ física
  function cellAt(x, z) { return course.cells.get(ckey(Math.floor(x), Math.floor(z))); }
  function collideBox(s, b, e, bvel, live) {
    const cx = clamp(s.x, b.x0, b.x1), cy = clamp(s.y, b.y0, b.y1), cz = clamp(s.z, b.z0, b.z1);
    let dx = s.x - cx, dy = s.y - cy, dz = s.z - cz;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= R * R) return false;
    let d = Math.sqrt(d2);
    if (d < 1e-6) {
      const px0 = s.x - b.x0, px1 = b.x1 - s.x, pz0 = s.z - b.z0, pz1 = b.z1 - s.z, m = Math.min(px0, px1, pz0, pz1);
      dx = dy = dz = 0;
      if (m === px0) { dx = -1; s.x = b.x0 - R; } else if (m === px1) { dx = 1; s.x = b.x1 + R; } else if (m === pz0) { dz = -1; s.z = b.z0 - R; } else { dz = 1; s.z = b.z1 + R; }
    } else { dx /= d; dy /= d; dz /= d; const push = R - d; s.x += dx * push; s.y += dy * push; s.z += dz * push; }
    const bvx = bvel ? bvel[0] : 0, bvz = bvel ? bvel[1] : 0;
    const vn = (s.vx - bvx) * dx + s.vy * dy + (s.vz - bvz) * dz;
    if (vn < 0) {
      const ee = e * ((course.physics && course.physics.bounce) || 1) * (1 - 0.12 * clamp(-vn / 8, 0, 1)), jj = -(1 + ee) * vn;
      s.vx += jj * dx; s.vy += jj * dy; s.vz += jj * dz;
      if (-vn > 0.5) { s.vx *= 0.97; s.vz *= 0.97; if (live && dy < 0.5) { Snd.wall(-vn); hs.walls++; hs.strokeWall = true; } }
    }
    if (dy > 0.7) {
      // la bola está ENCIMA (muro, caja, bloque): es como suelo. Rueda con rozamiento y se puede parar ahí.
      s.air = false; if (s.vy < 0) s.vy = 0; s.onTop = true;
      const sp = Math.hypot(s.vx, s.vz), dec = 2.7 * ((course.physics && course.physics.friction) || 1) / 120;
      if (sp > 0) { if (dec >= sp) s.vx = s.vz = 0; else { const k = (sp - dec) / sp; s.vx *= k; s.vz *= k; } }
    }
    return true;
  }
  function collideCyl(s, x, z, r, y, e, kick) {
    if (s.y - R > y + 0.33 || s.y + R < y - 0.05) return false;   // por encima del tope pasa volando
    const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz), minD = r + R;
    if (d >= minD || d < 1e-6) return false;
    const nx = dx / d, nz = dz / d; s.x = x + nx * minD; s.z = z + nz * minD;
    const vn = s.vx * nx + s.vz * nz;
    if (vn < 0) { s.vx -= (1 + e) * vn * nx; s.vz -= (1 + e) * vn * nz; s.vx += nx * kick; s.vz += nz * kick; return true; }
    return false;
  }
  const spinnerAngle = (sp, t) => sp.phase + sp.speed * t;
  function collideBar(s, sp, a, live) {
    const ux = Math.cos(a), uz = Math.sin(a), dx = s.x - sp.x, dz = s.z - sp.z;
    const q = clamp(dx * ux + dz * uz, -sp.half, sp.half), px = sp.x + ux * q, pz = sp.z + uz * q;
    const ex = s.x - px, ez = s.z - pz, d = Math.hypot(ex, ez), minD = R + 0.1;
    if (d >= minD || d < 1e-6) return;
    const nx = ex / d, nz = ez / d; s.x = px + nx * minD; s.z = pz + nz * minD;
    const vpx = -uz * sp.speed * q, vpz = ux * sp.speed * q, vn = (s.vx - vpx) * nx + (s.vz - vpz) * nz;
    if (vn < 0) { s.vx -= 1.8 * vn * nx; s.vz -= 1.8 * vn * nz; if (live) { Snd.wall(-vn); hs.walls++; hs.strokeWall = true; } }
  }
  function collideSpinner(s, sp, t, live) {
    if (s.y - R > sp.y + 0.26 || s.y + R < sp.y - 0.05) return;   // por encima del aspa pasa volando
    const a = spinnerAngle(sp, t); collideBar(s, sp, a, live); if (sp.arms === 4) collideBar(s, sp, a + Math.PI / 2, live);
  }
  function platOff(p, t) { return Math.sin(p.phase + p.speed * t) * p.amp; }
  function platVel(p, t) { const v = Math.cos(p.phase + p.speed * t) * p.amp * p.speed; return [p.axis === 'x' ? v : 0, p.axis === 'z' ? v : 0]; }
  function platAt(x, z, t) {
    const ps = course.plats; if (!ps || !ps.length) return null;
    for (const p of ps) { const o = platOff(p, t), ox = p.axis === 'x' ? o : 0, oz = p.axis === 'z' ? o : 0; if (x > p.x0 + ox && x < p.x1 + ox && z > p.z0 + oz && z < p.z1 + oz) return p; }
    return null;
  }
  function moverBox(b, t) { const o = b.mover, sn = Math.sin(o.phase + o.speed * t) * o.amp; return { x0: b.x0 + (o.axis === 'x' ? sn : 0), x1: b.x1 + (o.axis === 'x' ? sn : 0), z0: b.z0 + (o.axis === 'z' ? sn : 0), z1: b.z1 + (o.axis === 'z' ? sn : 0), y0: b.y0, y1: b.y1 }; }
  function moverVel(b, t) { const o = b.mover, v = Math.cos(o.phase + o.speed * t) * o.amp * o.speed; return [o.axis === 'x' ? v : 0, o.axis === 'z' ? v : 0]; }
  const doorTop = (b, t) => b.door.base + b.door.h * clamp(0.5 + 0.7 * Math.sin(b.door.phase + b.door.speed * t), 0, 1);
  // Puerta que sube y baja: es una lámina fina. Solo empuja la bola hacia los lados (por su cara ancha),
  // nunca hacia arriba, así no la levanta, no la deja encima ni la atrapa dentro al subir.
  function collideDoor(s, b, top, live) {
    if (s.y - R >= top - 0.005) return false;                     // la bola va por encima: pasa
    const cx = clamp(s.x, b.x0, b.x1), cz = clamp(s.z, b.z0, b.z1);
    let dx = s.x - cx, dz = s.z - cz; const d2 = dx * dx + dz * dz;
    if (d2 >= R * R) return false;
    const thinX = (b.x1 - b.x0) < (b.z1 - b.z0);
    let d = Math.sqrt(d2);
    if (d < 1e-6) {
      // el centro está dentro de la lámina: sale por la cara de la que viene (o la más cercana)
      const mid = thinX ? (b.x0 + b.x1) / 2 : (b.z0 + b.z1) / 2, pos = thinX ? s.x : s.z, vel = thinX ? s.vx : s.vz;
      const side = Math.abs(vel) > 0.3 ? -Math.sign(vel) : (pos >= mid ? 1 : -1);
      if (thinX) { dx = side; dz = 0; s.x = side > 0 ? b.x1 + R : b.x0 - R; } else { dz = side; dx = 0; s.z = side > 0 ? b.z1 + R : b.z0 - R; }
    } else { dx /= d; dz /= d; const push = R - d; s.x += dx * push; s.z += dz * push; }
    const vn = s.vx * dx + s.vz * dz;
    if (vn < 0) { const jj = -1.6 * vn; s.vx += jj * dx; s.vz += jj * dz; if (live && -vn > 0.5) { Snd.wall(-vn); hs.walls++; hs.strokeWall = true; } }
    return true;
  }
  // ---------------------------------------------------------------- criaturas y máquinas
  // caracol: va y viene de lado a lado del camino; su concha rebota la bola
  function snailPos(cr, t) { const s = Math.sin(cr.phase + cr.speed * t) * cr.amp, v = Math.cos(cr.phase + cr.speed * t) * cr.amp * cr.speed; return cr.axis === 'x' ? { x: cr.x + s, z: cr.z, vx: v, vz: 0 } : { x: cr.x, z: cr.z + s, vx: 0, vz: v }; }
  // péndulo: un mazo colgado que barre el camino de lado a lado
  function pendAngle(cr, t) { return cr.amp * Math.sin(cr.phase + cr.speed * t); }
  function pendHead(cr, t) {
    const th = pendAngle(cr, t), dth = cr.amp * cr.speed * Math.cos(cr.phase + cr.speed * t), py = cr.y + cr.L + 0.18;
    const off = Math.sin(th) * cr.L, v = Math.cos(th) * cr.L * dth;
    return { x: cr.x + (cr.axis === 'x' ? off : 0), z: cr.z + (cr.axis === 'z' ? off : 0), y: py - Math.cos(th) * cr.L, vx: cr.axis === 'x' ? v : 0, vz: cr.axis === 'z' ? v : 0 };
  }
  // molino: ángulo de las aspas; una aspa tapa el túnel cuando apunta casi hacia abajo
  const millAngle = (cr, t) => cr.phase + cr.speed * t;
  function millBlocked(cr, t) { const a = millAngle(cr, t); for (let k = 0; k < 4; k++) { const d = Math.abs(Math.atan2(Math.sin(a + k * Math.PI / 2), Math.cos(a + k * Math.PI / 2))); if (d < 0.32) return true; } return false; }
  // choque de la bola contra un círculo que se mueve (vista desde arriba). e = rebote, kick = empujón extra
  function collideMovingCircle(s, x, z, r, vx, vz, e, kick) {
    const dx = s.x - x, dz = s.z - z, d = Math.hypot(dx, dz), minD = r + R;
    if (d >= minD) return false;
    let nx, nz; if (d < 1e-6) { const l = Math.hypot(vx, vz) || 1; nx = vx / l || 1; nz = vz / l; } else { nx = dx / d; nz = dz / d; }
    s.x = x + nx * minD; s.z = z + nz * minD;
    const vn = (s.vx - vx) * nx + (s.vz - vz) * nz;
    if (vn < 0) { s.vx -= (1 + e) * vn * nx; s.vz -= (1 + e) * vn * nz; }
    const vo = vx * nx + vz * nz; if (vo > 0) { s.vx += nx * vo * kick; s.vz += nz * vo * kick; }    // si viene hacia la bola, la empuja más
    return -vn;
  }
  function collideCritters(s, t, live) {
    const L = course.critters; if (!L || !L.length) return;
    for (const cr of L) {
      if (cr.kind === 'snail') {
        if (s.y - R > cr.y + 0.42) continue;
        const p = snailPos(cr, t), hit = collideMovingCircle(s, p.x, p.z, 0.2, p.vx, p.vz, 0.55, 0.4);
        if (hit && live && hit > 0.4) { Snd.bumper(); msEv('snails'); }
      } else if (cr.kind === 'pendulum') {
        const h = pendHead(cr, t); if (Math.abs(h.y - s.y) > 0.17 + R) continue;
        const hit = collideMovingCircle(s, h.x, h.z, 0.17, h.vx, h.vz, 0.8, 0.9);
        if (hit !== false) { const sp = Math.hypot(s.vx, s.vz), mx = MAX_SPEED * 1.15; if (sp > mx) { s.vx *= mx / sp; s.vz *= mx / sp; } if (live && hit > 0.3) { Snd.wall(hit); hs.walls++; } }
      } else if (cr.kind === 'windmill') {
        if (!millBlocked(cr, t)) continue;
        // aspa delante del túnel: una lámina fina, como una puerta
        const fx = cr.x - cr.fx * (cr.half + 0.06), fz = cr.z - cr.fz * (cr.half + 0.06), alongX = cr.fx !== 0;
        const b = alongX ? { x0: fx - 0.04, x1: fx + 0.04, z0: cr.z - cr.tw, z1: cr.z + cr.tw } : { x0: cr.x - cr.tw, x1: cr.x + cr.tw, z0: fz - 0.04, z1: fz + 0.04 };
        collideDoor(s, b, cr.y + 0.5, live);
      }
    }
  }
  // ---------------------------------------------------------------- looping
  // El propio camino sube, da una vuelta completa en vertical y sigue. Ocupa todo el ancho del camino, así que
  // cualquier bola que pase por ahí (en un sentido o en el otro) entra en la vuelta: sube perdiendo velocidad
  // por la gravedad y vuelve a bajar, sin cambiar de carril.
  // - Si llega arriba sin velocidad suficiente (la pista deja de sujetarla), se suelta y cae.
  // - Si se para antes de la mitad, vuelve hacia atrás por donde entró.
  const LOOP_G = 9.8 * 0.5;           // menos que en las rampas: con un golpe decente (~60 %) se da la vuelta
  // la pista del looping es un carril más estrecho que el camino y se desplaza de lado mientras da la vuelta
  // (entra por un lado y sale por el otro, como los de verdad). loopLane() da su ancho y cuánto se desplaza.
  function loopLane(cr) { const W = cr.W || 1, lane = Math.min(1, 0.45 + 0.25 * W); return { lane, shift: Math.max(0.3, W - lane - 0.1) }; }
  // centro del carril (de lado) en el punto u de la vuelta (0 = entrada, 1 = salida, en sentido de avance)
  function loopLaneC(cr, u) { const L = loopLane(cr); return -L.shift / 2 + L.shift * u; }
  function loopStep(s, dt) {
    const L = s.loop, cr = L.cr, fx = cr.fx * L.dir, fz = cr.fz * L.dir;
    const gravity = course.physics ? course.physics.gravity : 1;
    L.v -= (LOOP_G * gravity * Math.sin(L.th) + 0.3 * Math.sign(L.v)) * dt;
    L.th += L.v / cr.r * dt;
    // la bola se va metiendo en el carril al empezar a subir y sigue el desplazamiento lateral de la pista
    const th = L.th, u = L.dir > 0 ? th / (2 * Math.PI) : 1 - th / (2 * Math.PI), k = Math.min(1, th / 0.8), kk = k * k * (3 - 2 * k);
    const lat = L.lat * (1 - kk) + loopLaneC(cr, Math.min(1, Math.max(0, u))) * kk;
    const ox = -cr.fz * lat, oz = cr.fx * lat;                     // ox/oz: dónde va la bola de lado
    s.movingTime += dt;
    if (th >= 2 * Math.PI || th <= 0) {
      // sale por abajo: hacia delante si ha dado la vuelta, hacia atrás si no
      const fwd = th >= 2 * Math.PI, sp = Math.abs(L.v);
      if (fwd) L.lat = loopLaneC(cr, L.dir > 0 ? 1 : 0);
      const ex = -cr.fz * L.lat, ez = cr.fx * L.lat;
      s.loop = null; s.air = false; s.vy = 0; s.y = cr.y + R;
      s.x = cr.x + ex + fx * (fwd ? 0.03 : -0.03); s.z = cr.z + ez + fz * (fwd ? 0.03 : -0.03);
      // si no ha llegado arriba, baja por donde ha entrado pero frenada (no sale disparada hacia atrás)
      const ksp = fwd ? 1 : 0.55;
      s.vx = fx * sp * ksp * (fwd ? 1 : -1); s.vz = fz * sp * ksp * (fwd ? 1 : -1);
      s.loopNo = s.movingTime + 0.8;
      return null;
    }
    const vh = L.v * Math.cos(th), vy = L.v * Math.sin(th);
    s.x = cr.x + ox + fx * cr.r * Math.sin(th); s.z = cr.z + oz + fz * cr.r * Math.sin(th); s.y = cr.y + R + cr.r * (1 - Math.cos(th));
    s.vx = fx * vh; s.vz = fz * vh; s.vy = vy;
    // ¿la pista todavía empuja la bola? (en la parte de arriba hace falta ir rápido)
    // si no, se suelta y cae: pierde casi toda la velocidad de lado y no puede volver a engancharse enseguida
    // (antes caía hacia atrás, volvía a cruzar el looping y entraba del revés: parecía que retrocedía pegada)
    if (L.v * L.v / cr.r + LOOP_G * Math.cos(th) < 0) { s.loop = null; s.air = true; s.vx *= 0.4; s.vz *= 0.4; s.loopNo = s.movingTime + 1.5; }
    return null;
  }
  function checkLoopEntry(s, ox, oz) {
    const L = course.critters; if (!L || !L.length) return false;
    for (const cr of L) {
      if (cr.kind !== 'loop') continue;
      const a0 = (ox - cr.x) * cr.fx + (oz - cr.z) * cr.fz, a1 = (s.x - cr.x) * cr.fx + (s.z - cr.z) * cr.fz;
      const lat = (s.x - cr.x) * -cr.fz + (s.z - cr.z) * cr.fx, vf = s.vx * cr.fx + s.vz * cr.fz;
      // solo se entra hacia delante; justo después de salir o caer, tampoco
      const dir = a0 < 0 && a1 >= 0 && vf > 0.3 && s.movingTime >= (s.loopNo || 0) ? 1 : 0;
      const half = (cr.W || 1) / 2 - R * 0.5;
      if (dir && Math.abs(lat) < half && Math.abs(s.y - (cr.y + R)) < 0.06) {
        s.loop = { cr, dir, lat, th: 0.0001, v: Math.abs(vf) }; s.x = cr.x - cr.fz * lat; s.z = cr.z + cr.fx * lat; s.air = true; s.jumpCell = null;
        return true;
      }
    }
    return false;
  }
  // ---------------------------------------------------------------- decoración grande (barco, molino, castillo…)
  // Cada elemento tiene sus cajas en coordenadas propias; la bola se pasa a esas coordenadas (está girado),
  // choca con collideBox y se vuelve a pasar al mundo.
  const _dl = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, air: false };
  function collideDeco(s, live) {
    const L = course.decoCols; if (!L || !L.length) return;
    for (const d of L) {
      const dx = s.x - d.x, dz = s.z - d.z;
      if (dx * dx + dz * dz > d.rad * d.rad) continue;
      // al girar el grupo un ángulo a: mundo = (lx·cos + lz·sin, −lx·sin + lz·cos) → local = (dx·cos − dz·sin, dx·sin + dz·cos)
      _dl.x = dx * d.cos - dz * d.sin; _dl.z = dx * d.sin + dz * d.cos; _dl.y = s.y - d.y;
      _dl.vx = s.vx * d.cos - s.vz * d.sin; _dl.vz = s.vx * d.sin + s.vz * d.cos; _dl.vy = s.vy; _dl.air = s.air;
      let hit = false;
      for (const b of d.cajas) if (collideBox(_dl, b, 0.6, null, live)) hit = true;
      if (!hit) continue;
      s.x = d.x + _dl.x * d.cos + _dl.z * d.sin; s.z = d.z - _dl.x * d.sin + _dl.z * d.cos; s.y = _dl.y + d.y;
      s.vx = _dl.vx * d.cos + _dl.vz * d.sin; s.vz = -_dl.vx * d.sin + _dl.vz * d.cos; s.vy = _dl.vy; s.air = _dl.air;
    }
  }
  // adornos (árboles, rocas, barriles, islas…): cajas sacadas de sus modelos, en una rejilla
  function collideProps(s, live) {
    const g = course.propGrid; if (!g || !g.size) return;
    const L = g.get(Math.floor(s.x / COL_CELDA) + ',' + Math.floor(s.z / COL_CELDA)); if (!L) return;
    for (const b of L) collideBox(s, b, 0.5, null, live);
  }
  // Bola parada: las piezas que se mueven (puertas, bloques, aspas) la empujan en vez de atravesarla.
  function restingContacts() {
    if (ball.moving || ball.respawning || ball.inHole || !course) return false;
    const ox = ball.x, oz = ball.z, t = simTime;
    for (const b of course.blocks) {
      if (b.door) { const top = doorTop(b, t); if (top > b.door.base + 0.04 && collideDoor(ball, b, top, false)) { const dx = ball.x - ox, dz = ball.z - oz, l = Math.hypot(dx, dz) || 1; ball.vx = dx / l * 0.7; ball.vz = dz / l * 0.7; } }
      else if (b.mover) collideBox(ball, moverBox(b, t), 0.7, moverVel(b, t), false);
    }
    for (const sp of course.spinners) collideSpinner(ball, sp, t, false);
    collideCritters(ball, t, false);
    if (Math.abs(ball.x - ox) < 1e-6 && Math.abs(ball.z - oz) < 1e-6) return false;
    ball.vy = 0; ball.moving = true; ball.movingTime = 0; ball.jumpCell = null; ball.tBase = null; ball.escaped = false; ball.vyr = 0; ball.loop = null; ball.loopNo = 0;
    ball.ridePlat = null; aim.dragging = false;
    return true;
  }
  function rimCollide(s, live) {
    const H = course.hole, hdx = s.x - H.x, hdz = s.z - H.z, hd = Math.hypot(hdx, hdz);
    if (hd >= G.HOLE_R + R + 0.02 || s.y - (H.y + R) > 0.25) return false;
    const ux = hd > 1e-6 ? hdx / hd : 1, uz = hd > 1e-6 ? hdz / hd : 0;
    const dr = hd - G.HOLE_R, dy = s.y - H.y, dist = Math.hypot(dr, dy);
    if (dist >= R || dist < 1e-6) return false;
    const nr = dr / dist, ny = dy / dist, pen = R - dist;
    s.x += ux * nr * pen; s.z += uz * nr * pen; s.y += ny * pen;
    const vn = (s.vx * ux + s.vz * uz) * nr + s.vy * ny;
    if (vn < 0) { const jj = -1.12 * vn; s.vx += jj * nr * ux; s.vz += jj * nr * uz; s.vy += jj * ny; if (s.vy > 0) s.vy *= 0.45; if (live && -vn > 0.6) Snd.rim(); }
    return true;
  }
  // Choques entre bolas en línea (todas pesan lo mismo). Cada bola la mueve el navegador de su dueño:
  // - si la otra bola está parada, calculo el choque entero: yo me freno y a ella le mando el empujón ('bump');
  // - si las dos se mueven, cada navegador calcula solo lo que le pasa a su propia bola (así no se aplica dos veces).
  const BALL_E = 0.9;   // rebote entre bolas: 1 = perfecto (yo me paro del todo en un choque de frente)
  function collideGhosts(s) {
    if (mode !== 'online' || !ghosts.size) return;
    const st = course.start, now = simTime;
    for (const [id, g] of ghosts) {
      if (g.done || !g.seen || id === net.id || now < (g.noHit || 0)) continue;
      if ((g.x - st.x) ** 2 + (g.z - st.z) ** 2 < 0.36) continue;      // en la salida no se choca (todos empiezan ahí)
      const dx = s.x - g.x, dy = s.y - g.y, dz = s.z - g.z, d2 = dx * dx + dy * dy + dz * dz, minD = 2 * R;
      if (d2 >= minD * minD || d2 < 1e-8) continue;
      const nh = Math.hypot(dx, dz) || 1, ux = dx / nh, uz = dz / nh;      // dirección del choque (en el suelo)
      s.x = g.x + ux * minD; s.z = g.z + uz * minD;
      const gvx = g.mv ? (g.vx || 0) : 0, gvz = g.mv ? (g.vz || 0) : 0;
      const vn = (s.vx - gvx) * ux + (s.vz - gvz) * uz;                  // velocidad con la que nos acercamos
      if (vn >= 0) continue;
      const j = -(1 + BALL_E) / 2 * vn;                                   // impulso para cada bola (misma masa)
      s.vx += j * ux; s.vz += j * uz;                                     // yo: me freno (o reboto)
      if (!g.mv) {
        // la otra estaba parada: sale empujada. Se lo mando y la muevo ya en mi pantalla para que no haya retraso.
        const bvx = -j * ux, bvz = -j * uz;
        net.send({ t: 'bump', to: id, vx: +bvx.toFixed(3), vz: +bvz.toFixed(3) });
        g.mv = true; g.vx = bvx; g.vz = bvz; g.posAt = performance.now(); g.noHit = now + 0.25;
        if (now - (g.toastT || -9) > 3) { g.toastT = now; const p = net.st && net.st.players.find(x => x.id === id); toast('😈 ¡Empujón a ' + esc(p ? p.name : 'otro jugador') + '!', 1200); }
      } else g.noHit = now + 0.12;
      Snd.wall(Math.min(8, -vn * 1.2));
    }
  }
  // Me ha dado la bola de otro jugador: mi bola sale con ese empujón (no cuenta como golpe).
  function gotBumped(vx, vz, fromId) {
    if (state !== 'play' || ball.respawning || ball.inHole || net.sentHoled) return;
    const sp = Math.hypot(vx, vz); if (!(sp > 0.05)) return;
    const k = Math.min(1, MAX_SPEED / sp); vx *= k; vz *= k;
    Snd.wall(Math.min(8, sp * 1.2));
    const g = ghosts.get(fromId); if (g) g.noHit = simTime + 0.25;      // que no vuelva a chocar con la misma bola enseguida
    if (ball.moving) { ball.vx += vx; ball.vz += vz; return; }
    ball.vx = vx; ball.vz = vz; ball.vy = 0;
    ball.moving = true; ball.movingTime = 0; ball.jumpCell = null; ball.tBase = null; ball.escaped = false; ball.vyr = 0; ball.loop = null; ball.loopNo = 0; ball.ridePlat = null;
    aim.dragging = false;
    const p = net.st && net.st.players.find(x => x.id === fromId);
    toast('💥 ¡Te ha empujado ' + esc(p ? p.name : 'otro jugador') + '!', 1600);
  }
  const _wb = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 0 }, _sb = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 0 };
  function integrate(s, dt, t, live) {
    const physics = course.physics || null;
    const gravity = 9.8 * (physics ? physics.gravity : 1);
    const friction = physics ? physics.friction : 1;
    const jump = physics ? physics.jump : 1;
    if (s.loop) return loopStep(s, dt);
    let c = cellAt(s.x, s.z), pl = null;
    if (!c && course.plats && course.plats.length) { const p = platAt(s.x, s.z, t); if (p && s.y - R >= p.y - 0.12) { pl = p; c = p.cell || (p.cell = { type: 'plat', h0: p.y, h1: p.y, dir: [0, 1], i: -9999, j: -9999 }); } }
    s.onPlat = pl;
    let onFloor = false, hf = -Infinity;
    if (c) hf = heightAtPoint(c, s.x, s.z);
    const hdx = s.x - course.hole.x, hdz = s.z - course.hole.z;
    const inside = c && (hdx * hdx + hdz * hdz) < G.HOLE_R * G.HOLE_R && Math.abs(hf - course.hole.y) < 1e-3 && s.y - (hf + R) < 0.25;
    s.inHole = !!inside;
    if (inside) { s.air = true; s.vy -= gravity * dt; s.y += s.vy * dt; s.surface = 'cup'; }
    else if (c && s.y - R <= hf + 0.04 && s.vy <= 0.001) { onFloor = true; s.y = hf + R; s.vy = 0; s.air = false; }
    else {
      s.air = true; s.vy -= gravity * dt; s.y += s.vy * dt;
      if (c && s.y - R <= hf) { s.y = hf + R; if (s.vy < -1.3) { s.vy = -s.vy * 0.33; if (live) Snd.noise(0.05, clamp(-s.vy * 0.1, 0.05, 0.25), 800); } else { s.vy = 0; onFloor = true; s.air = false; } }
      if (!c) {
        if (oceanY > -900 && s.y < oceanY + R) return 'agua';
        if (groundY > -900 && s.y < groundY + R) return 'fuera';
        if (s.y < course.bounds.y0 - 1.2) return 'fuera';
      }
    }
    // Atajos: si la bola salta por encima de un muro y cae en otra parte del recorrido, vale (como en Golf It).
    // Solo es «fuera» si cae fuera del campo (al vacío, al suelo de fuera o al agua).
    // salir despedido al final de una rampa si se sube muy rápido
    if (onFloor && c) {
      const g2 = gradAt(c), vyr = g2[0] * s.vx + g2[1] * s.vz;
      if ((s.vyr || 0) > 1.1 && vyr < s.vyr - 0.7) { s.vy = Math.min(4.5, s.vyr * 1.35); s.air = true; onFloor = false; s.y += 0.02; s.vyr = 0; }
      else s.vyr = vyr;
    } else if (!onFloor) s.vyr = 0;
    if (onFloor && c) {
      s.surface = c.type;
      if (c.type === 'water') return 'agua';
      if (c.type === 'pit') { const px = c.i + 0.5 - s.x, pz = c.j + 0.5 - s.z; if (px * px + pz * pz < 0.33 * 0.33) return 'agua'; }
      if (c.type === 'traps') {
        // Agujeros trampa: despacio, la bola se cae. Rápido, pasa por encima, pero el borde del agujero la frena
        // (más cuanto más centrada pase) y da un saltito. Cada agujero frena una sola vez por pasada.
        const sp = Math.hypot(s.vx, s.vz);
        for (let k = 0; k < TRAP_OFFS.length; k++) {
          const o = TRAP_OFFS[k], px = c.i + 0.5 + o[0] - s.x, pz = c.j + 0.5 + o[1] - s.z, d2 = px * px + pz * pz;
          if (d2 >= 0.105 * 0.105) continue;
          if (sp < 4.5) return 'trampa';
          const key = c.i * 7919 + c.j * 31 + k;
          if (s.trapKey !== key) {
            s.trapKey = key;
            const centro = 1 - Math.sqrt(d2) / 0.105, kf = 0.88 - 0.14 * centro;      // entre un 12 % y un 26 % menos de velocidad
            s.vx *= kf; s.vz *= kf; s.vy = 0.5 + 0.6 * centro; s.y += 0.01; s.air = true;
            if (live) Snd.noise(0.06, 0.18, 500);
          }
        }
      }
      const gr = gradAt(c), sloped = gr[0] !== 0 || gr[1] !== 0;
      if (sloped) { s.vx -= gravity * 0.72 * gr[0] * dt; s.vz -= gravity * 0.72 * gr[1] * dt; }
      const mu = (sloped ? 0.9 : (FRICTION[c.type] || 2.7)) * friction;
      let pv = pl ? platVel(pl, t) : null;
      if (c.type === 'belt' && c.bdir) {
        const belt = [c.bdir[0] * 1.6, c.bdir[1] * 1.6];
        pv = pv ? [pv[0] + belt[0], pv[1] + belt[1]] : belt;
      }
      if (pv) { s.vx -= pv[0]; s.vz -= pv[1]; }
      const sp = Math.hypot(s.vx, s.vz);
      if (sp > 0) { const dec = (mu + 0.09 * sp) * dt; if (dec >= sp) { s.vx = 0; s.vz = 0; } else { const k = (sp - dec) / sp; s.vx *= k; s.vz *= k; } }
      if (pv) { s.vx += pv[0]; s.vz += pv[1]; }
      if (c.type === 'mud' && Math.hypot(s.vx, s.vz) < 0.8) s.vx = s.vz = 0;
      if (c.type === 'boost') { s.vx += c.bdir[0] * 9 * dt; s.vz += c.bdir[1] * 9 * dt; }
      else if (c.type === 'wind') { s.vx += c.bdir[0] * 3.2 * dt; s.vz += c.bdir[1] * 3.2 * dt; }
      else if (c.type === 'jump') { if (s.jumpCell !== c && (s.vx * c.dir[0] + s.vz * c.dir[1]) > 0.4) { s.jumpCell = c; s.vy = 3.7 * jump; s.y += 0.02; s.air = true; onFloor = false; if (live) { Snd.jump(); msEv('jumps'); } } }
      else if (c.type === 'spring') {
        if (s.jumpCell !== c) {
          s.jumpCell = c; s.vy = c.spring * jump; s.y += 0.02; s.air = true; onFloor = false;
          const al = s.vx * c.dir[0] + s.vz * c.dir[1]; if (al < 1.7) { s.vx += c.dir[0] * (1.7 - al); s.vz += c.dir[1] * (1.7 - al); }
          if (live) { Snd.jump(); msEv('springs'); }
        }
      }
      else if (c.type === 'tele' && s.teleCd <= 0 && course.teles[c.tele]) {
        const tp = course.teles[c.tele], dx = tp.in.x - s.x, dz = tp.in.z - s.z;
        if (dx * dx + dz * dz < (tp.tube ? 0.17 : 0.1)) { const sp2 = Math.max(1.6, Math.hypot(s.vx, s.vz)); s.x = tp.out.x + tp.out.dir[0] * 0.45; s.z = tp.out.z + tp.out.dir[1] * 0.45; s.y = tp.out.y + R; s.vx = tp.out.dir[0] * sp2; s.vz = tp.out.dir[1] * sp2; s.teleCd = 0.8; if (live) { Snd.tele(); popT = 1; msEv('tubes'); hs.tubes++; } }
      }
      if (c.type !== 'jump' && c.type !== 'spring') s.jumpCell = null;
      if (c.type !== 'traps') s.trapKey = null;
      for (const magnet of course.magnets || []) {
        if (Math.sin(magnet.phase + t * Math.PI * 2 / magnet.period) <= 0) continue;
        const dx = magnet.x - s.x, dz = magnet.z - s.z, d2 = dx * dx + dz * dz;
        if (d2 > magnet.r * magnet.r || Math.abs(s.y - magnet.y) > 0.4) continue;
        const d = Math.sqrt(d2) || 1e-6, a = Math.min(12, magnet.k / Math.max(d2, 0.05));
        s.vx += dx / d * a * dt; s.vz += dz / d * a * dt;
      }
      for (const well of course.wells || []) {
        const dx = well.x - s.x, dz = well.z - s.z, d2 = dx * dx + dz * dz;
        if (d2 > well.r * well.r || Math.abs(s.y - well.y) > 0.4) continue;
        const d = Math.sqrt(d2) || 1e-6;
        if (d < well.core && Math.hypot(s.vx, s.vz) < 3) return 'fuera';
        const a = Math.min(16, well.k / Math.max(d2, 0.08));
        s.vx += dx / d * a * dt; s.vz += dz / d * a * dt;
      }
    } else if (!onFloor && !inside) s.surface = 'air';
    s.teleCd -= dt;
    const ox = s.x, oz = s.z;
    s.x += s.vx * dt; s.z += s.vz * dt;
    if (!s.air && checkLoopEntry(s, ox, oz)) { if (live) Snd.jump(); return null; }
    // Borde de un escalón más alto: la casilla de al lado es como una caja contra la que la bola rebota.
    // Se miran las 8 casillas vecinas, así las esquinas rebotan en la dirección buena (antes solo se deshacía
    // el movimiento en x o en z y en las esquinas la bola hacía cosas raras o se quedaba enganchada).
    {
      const ci = Math.floor(s.x), cj = Math.floor(s.z), pie = s.y - R + 0.12;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
        if (!di && !dj) continue;
        const n = course.cells.get(ckey(ci + di, cj + dj)); if (!n || n === c) continue;
        const px = clamp(s.x, n.i, n.i + 1), pz = clamp(s.z, n.j, n.j + 1);
        if ((s.x - px) ** 2 + (s.z - pz) ** 2 >= R * R) continue;
        const h = heightAtPoint(n, px, pz); if (h <= pie) continue;
        _sb.x0 = n.i; _sb.x1 = n.i + 1; _sb.z0 = n.j; _sb.z1 = n.j + 1; _sb.y0 = h - 6; _sb.y1 = h;
        collideBox(s, _sb, 0.45, null, live);
      }
    }
    // los muros son bajos: si la bola va volando por encima (salto, trampolín o rampa a toda velocidad), se sale
    for (const w of course.walls) {
      let wb = w;
      if (w.tA !== undefined && Math.abs(w.tA - w.tB) > 1e-6) {
        // muro inclinado (al lado de una rampa): su altura cambia a lo largo del muro
        const t = w.axis === 'x' ? (s.z - w.z0) / (w.z1 - w.z0) : (s.x - w.x0) / (w.x1 - w.x0);
        _wb.x0 = w.x0; _wb.x1 = w.x1; _wb.z0 = w.z0; _wb.z1 = w.z1; _wb.y0 = w.y0; _wb.y1 = w.tA + (w.tB - w.tA) * clamp(t, 0, 1); wb = _wb;
      }
      collideBox(s, wb, 0.74, null, live);
    }
    for (const b of course.blocks) {
      if (b.door) { const top = doorTop(b, t); if (top > b.door.base + 0.04) collideDoor(s, b, top, live); }
      else if (b.mover) collideBox(s, moverBox(b, t), 0.7, moverVel(b, t), live);
      else collideBox(s, b, b.kind === 'crate' ? 0.55 : 0.7, null, live);
    }
    for (const b of course.bumpers) if (collideCyl(s, b.x, b.z, b.r, b.y, 0.9, 1.1) && live) { Snd.bumper(); flashBumper(b); msEv('bumps'); }
    for (const sp of course.spinners) collideSpinner(s, sp, t, live);
    collideCritters(s, t, live);
    collideDeco(s, live);
    collideProps(s, live);
    if (live) collideGhosts(s);
    if (rimCollide(s, live)) { const k = Math.max(0, 1 - 1.5 * dt); s.vx *= k; s.vz *= k; }
    if (s.inHole && s.y < course.hole.y - 0.06) return 'hole';
    s.movingTime += dt;
    return null;
  }
  function physStep(dt) {
    if (!ball.moving && !restingContacts()) return;
    // a mucha velocidad, el paso se parte en trozos de como mucho 4 cm para no atravesar paredes ni esquinas
    const v3 = Math.hypot(ball.vx, ball.vy, ball.vz), parts = Math.min(6, Math.max(1, Math.ceil(v3 * dt / 0.04)));
    let ev = null;
    for (let k = 0; k < parts && !ev && ball.moving; k++) ev = integrate(ball, dt / parts, ball.tBase != null ? ball.tBase + ball.movingTime : simTime, true);
    if (ev === 'hole') { holeIn(); return; }
    if (ev === 'agua' || ev === 'fuera' || ev === 'trampa') { hazard(ev); return; }
    const c = cellAt(ball.x, ball.z), tt = ball.tBase != null ? ball.tBase + ball.movingTime : simTime;
    const pvv = ball.onPlat ? platVel(ball.onPlat, tt) : [0, 0], sp = Math.hypot(ball.vx - pvv[0], ball.vz - pvv[1]);
    if (!ball.air && sp < 0.05 && !ball.inHole) {
      const gr = c ? gradAt(c) : [0, 0];
      if (!(gr[0] || gr[1]) || ball.movingTime > 6) {
        // parada fuera del recorrido (encima del barco, del castillo…): es «fuera», vuelve al último sitio bueno
        if (!c && !ball.onPlat) { hazard('fuera'); return; }
        ball.vx = 0; ball.vz = 0;
        if (ball.onPlat) { ball.ridePlat = ball.onPlat; const off = platOff(ball.onPlat, simTime); ball.rideBase = (ball.onPlat.axis === 'x' ? ball.x : ball.z) - off; }
        ballStopped();
      }
    }
    else if (ball.movingTime > 25) { ball.vx = ball.vz = ball.vy = 0; ballStopped(); }
  }
  function simulateShot(from, angle, power, maxT) {
    const s = { x: from.x, y: from.y, z: from.z, vx: 0, vy: 0, vz: 0, air: false, teleCd: 0, jumpCell: null, movingTime: 0, inHole: false, surface: 'grass' };
    const sp = MIN_SPEED + power * (MAX_SPEED - MIN_SPEED); s.vx = Math.sin(angle) * sp; s.vz = Math.cos(angle) * sp;
    const dt = 1 / 90; let ev = null;
    for (let k = 0; k < maxT * 90; k++) {
      ev = integrate(s, dt, simTime + k * dt, false);
      if (ev) break;
      if (!s.air && !s.inHole && Math.hypot(s.vx, s.vz) < 0.05) break;
    }
    return { s, ev };
  }
  const guidePts = [];
  function computeGuide(power) {
    guidePts.length = 0;
    const s = { x: ball.x, y: ball.y, z: ball.z, vx: 0, vy: 0, vz: 0, air: false, teleCd: 0, jumpCell: null, movingTime: 0, inHole: false };
    const sp = MIN_SPEED + power * (MAX_SPEED - MIN_SPEED); s.vx = Math.sin(aim.angle) * sp; s.vz = Math.cos(aim.angle) * sp;
    const dt = 1 / 90;
    for (let k = 0; k < 100; k++) { const ev = integrate(s, dt, simTime + k * dt, false); if (k % 4 === 3) guidePts.push([s.x, s.y, s.z]); if (ev) break; if (Math.hypot(s.vx, s.vz) < 0.15 && !s.air) break; }
  }

  // ================================================================ estela
  const trail = {
    pts: [], mesh: null, mesh2: null, parts: null, partData: [], style: 'basica',
    reset() { this.pts.length = 0; this.partData.length = 0; if (this.mesh) this.mesh.visible = false; if (this.mesh2) this.mesh2.visible = false; },
    ensure() {
      if (this.mesh) return;
      const mk = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(80 * 2 * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(80 * 2 * 4), 4)); const idx = []; for (let i = 0; i < 79; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = 5; scene.add(m); return m; };
      this.mesh = mk(); this.mesh2 = mk();
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(120 * 3), 3)); pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(120 * 4), 4));
      this.parts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.12, map: makeTex('spark'), vertexColors: true, transparent: true, depthWrite: false })); this.parts.frustumCulled = false; scene.add(this.parts);
    },
    update(dt, moving) {
      this.ensure();
      const st = this.style;
      if (st === 'ninguna') { this.mesh.visible = this.mesh2.visible = false; this.parts.visible = false; return; }
      const now = simTime;
      if (moving) { const l = this.pts[this.pts.length - 1]; if (!l || Math.hypot(l.x - ball.x, l.z - ball.z, l.y - ball.y) > 0.04) this.pts.push({ x: ball.x, y: ball.y, z: ball.z, t: now }); }
      while (this.pts.length && (now - this.pts[0].t > 0.55 || this.pts.length > 80)) this.pts.shift();
      const T = trailOf(st), tc = trailColorsOf(T);
      const cols = this._cols || (this._cols = [new THREE.Color(), new THREE.Color()]), _c = this._c || (this._c = new THREE.Color());
      cols[0].set(tc[0]); cols[1].set(tc[1]);
      const width = T.w || 1;
      const fill = (mesh, off) => {
        const P = mesh.geometry.attributes.position.array, C = mesh.geometry.attributes.color.array, n = this.pts.length;
        mesh.visible = n > 1;
        for (let i = 0; i < 80; i++) {
          const p = this.pts[Math.min(i, n - 1)] || { x: ball.x, y: ball.y, z: ball.z, t: now };
          const q = this.pts[Math.min(i + 1, n - 1)] || p, pr = this.pts[Math.max(i - 1, 0)] || p;
          let dx = q.x - pr.x, dz = q.z - pr.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
          const f = n > 1 ? i / (n - 1) : 0, age = clamp((now - p.t) / 0.55, 0, 1);
          const w = R * width * (0.25 + 0.75 * f), px = -dz * w, pz = dx * w;
          const ox = -dz * off, oz = dx * off;
          P[i * 6] = p.x + px + ox; P[i * 6 + 1] = p.y; P[i * 6 + 2] = p.z + pz + oz; P[i * 6 + 3] = p.x - px + ox; P[i * 6 + 4] = p.y; P[i * 6 + 5] = p.z - pz + oz;
          let c;
          if (T.rb) c = _c.setHSL((p.t * 1.5) % 1, 0.9, 0.6); else if (T.pal) c = palAt(T.pal, 1 - f); else c = _c.copy(cols[1]).lerp(cols[0], f);
          let a = (1 - age) * f * 0.95; if (T.dash && (i % 4) < 2) a = 0; if (i >= n) a = 0;
          for (const k of [0, 4]) { C[i * 8 + k] = c.r; C[i * 8 + k + 1] = c.g; C[i * 8 + k + 2] = c.b; C[i * 8 + k + 3] = a; }
        }
        mesh.geometry.attributes.position.needsUpdate = true; mesh.geometry.attributes.color.needsUpdate = true;
      };
      fill(this.mesh, T.dbl ? R * 0.9 : 0);
      if (T.dbl) fill(this.mesh2, -R * 0.9); else this.mesh2.visible = false;
      const pk = T.pk || null;
      this.parts.visible = !!pk;
      if (pk) {
        if (this.parts.material.map !== makeTex(pk)) { this.parts.material.map = makeTex(pk); this.parts.material.needsUpdate = true; }
        this.parts.material.size = T.pks || 0.12;
        for (let pn = 0; pn < (T.pkn || 1); pn++) if (moving && Math.random() < 0.7) this.partData.push({ x: ball.x, y: ball.y, z: ball.z, vx: (Math.random() - 0.5) * 0.6, vy: Math.random() * 0.6 + (T.up ? 0.4 : 0), vz: (Math.random() - 0.5) * 0.6, life: 0.7, c: T.rb ? new THREE.Color().setHSL(Math.random(), 0.9, 0.6) : (T.pal ? palAt(T.pal, Math.random()) : cols[Math.random() < 0.5 ? 0 : 1]) });
        const P = this.parts.geometry.attributes.position.array, C = this.parts.geometry.attributes.color.array;
        while (this.partData.length > 120) this.partData.shift();
        for (let i = 0; i < 120; i++) {
          const q = this.partData[i];
          if (q) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (!T.up) q.vy -= 1.2 * dt; }
          P[i * 3] = q ? q.x : 0; P[i * 3 + 1] = q ? q.y : -999; P[i * 3 + 2] = q ? q.z : 0;
          const a = q ? clamp(q.life / 0.7, 0, 1) : 0; C[i * 4] = q ? q.c.r : 1; C[i * 4 + 1] = q ? q.c.g : 1; C[i * 4 + 2] = q ? q.c.b : 1; C[i * 4 + 3] = a;
        }
        this.partData = this.partData.filter(q => q.life > 0);
        this.parts.geometry.attributes.position.needsUpdate = true; this.parts.geometry.attributes.color.needsUpdate = true;
      }
    }
  };

