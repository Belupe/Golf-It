  // ================================================================ ambiente: un elemento grande de fondo y partículas
  // Solo es decoración (no cambia nada del juego). Cada ambiente tiene su toque, como los escenarios de los
  // minigolf tipo Golf It: molino en la pradera, barco pirata en las islas, árbol de Navidad gigante en la nieve…
  const AMB_FONDO = {
    'Pradera': 'molino', 'Isla Tropical': 'barco', 'Playa Dorada': 'barco', 'Archipiélago': 'barco', 'Arrecife': 'barco',
    'Nieve': 'arbolgigante', 'Pantano': 'cripta', 'Jungla': 'piramide', 'Castillo': 'castillo', 'Jardín Japonés': 'pagoda',
    'Desierto': 'arco', 'Cañón': 'arco'
  };
  const AMB_PART = {
    'Nieve': 'nieve', 'Ártico': 'nieve', 'Pantano': 'luciernagas', 'Jungla': 'luciernagas', 'Jardín Japonés': 'petalos',
    'Volcán': 'brasas', 'Bosque': 'hojas'
  };
  // Cajas de choque de cada elemento de fondo, en sus coordenadas (antes de girarlo y colocarlo):
  // [x0, x1, y0, y1, z0, z1]. Son aproximadas, del tamaño de las partes grandes de cada modelo.
  function cajasFondo(fondo) {
    const B = [];
    const caja = (x0, x1, y0, y1, z0, z1) => B.push({ x0, x1, y0, y1, z0, z1 });
    if (fondo === 'molino') caja(-1.05, 1.05, -1, 4.5, -1.05, 1.05);
    else if (fondo === 'barco') {
      caja(-2.5, 2.5, -1, 1.14, -0.87, 0.87);            // casco
      caja(-2.9, -1.5, 0.9, 1.85, -0.85, 0.85);          // camarote de popa
      caja(2.5, 3.9, -1, 1.0, -0.55, 0.55);              // proa
      caja(-0.9, -0.7, 1.1, 5.5, -0.12, 0.12); caja(1.1, 1.3, 1.1, 4.9, -0.12, 0.12);   // mástiles
      caja(-0.75, -0.55, 2.0, 4.9, -0.9, 0.9); caja(1.25, 1.45, 2.0, 4.4, -0.9, 0.9);   // velas
    } else if (fondo === 'arbolgigante') { caja(-1.6, 1.6, -1, 3.0, -1.6, 1.6); caja(-0.9, 0.9, 3.0, 6.4, -0.9, 0.9); }
    else if (fondo === 'cripta') { caja(-1.5, 1.5, -1, 2.2, -1.2, 1.2); caja(-1.28, 1.28, -1, 2.2, 1.12, 1.48); caja(-1.4, 1.4, 2.2, 3.1, -1.1, 1.1); }
    else if (fondo === 'piramide') { for (let k = 0; k < 5; k++) { const h = (6 - k * 1.1) / 2; caja(-h, h, k ? k * 0.8 : -1, (k + 1) * 0.8, -h, h); } caja(-0.6, 0.6, 4.0, 5.0, -0.6, 0.6); }
    else if (fondo === 'castillo') { caja(-2.25, 2.25, -1, 2.6, -1.3, 1.3); for (const x of [-2.3, 2.3]) for (const z of [-1.3, 1.3]) caja(x - 0.62, x + 0.62, -1, 3.6, z - 0.62, z + 0.62); }
    else if (fondo === 'pagoda') { for (let k = 0; k < 4; k++) { const w = 3 - k * 0.55, h = w * 0.35, t = w * 0.53; caja(-h, h, k ? k * 1.2 : -1, k * 1.2 + 0.9, -h, h); caja(-t, t, k * 1.2 + 0.85, k * 1.2 + 1.35, -t, t); } }
    else if (fondo === 'arco') { caja(-2.6, -1.4, -1, 4, -0.7, 0.7); caja(1.4, 2.6, -1, 4, -0.7, 0.7); caja(-2.7, 2.7, 3.85, 4.95, -0.75, 0.75); }
    return B;
  }
  function buildAmbience(c) {
    c.decoCols = [];
    const theme = c.theme, grp = new THREE.Group(), out = { grp, spin: null, parts: null, data: null, kind: AMB_PART[theme.name] };
    const cx = (c.bounds.x0 + c.bounds.x1) / 2, cz = (c.bounds.z0 + c.bounds.z1) / 2, ext = Math.max(c.bounds.x1 - c.bounds.x0, c.bounds.z1 - c.bounds.z0) / 2;
    const r = mulberry32(hashSeed((c.n || 0) * 17 + 3 + (c.daily || 0)));
    // ---- elemento de fondo, lejos del recorrido
    const fondo = AMB_FONDO[theme.name];
    if (fondo) {
      // el primer sitio libre (a 3,5 casillas o más de cualquier casilla del recorrido) más cerca del centro
      const libre = (x, z) => { for (const q of c.cells.values()) if ((q.i + 0.5 - x) ** 2 + (q.j + 0.5 - z) ** 2 < 12.25) return false; return true; };
      let ang = r() * TAU, dist = ext * 0.5 + 3;
      for (let k = 0; k < 60 && !libre(cx + Math.cos(ang) * dist, cz + Math.sin(ang) * dist); k++) { ang += 0.9; if (k % 7 === 6) dist += 1.2; }
      const g = new THREE.Group();
      const agua = theme.env === 'ocean';
      g.position.set(cx + Math.cos(ang) * dist, agua ? oceanY : G.BASE_Y, cz + Math.sin(ang) * dist);
      g.rotation.y = -ang + Math.PI / 2 + (r() - 0.5) * 0.6;
      // la física choca con estas cajas (ver collideDeco en 11-fisica.js)
      const cajas = cajasFondo(fondo);
      c.decoCols = [{ x: g.position.x, y: g.position.y, z: g.position.z, cos: Math.cos(g.rotation.y), sin: Math.sin(g.rotation.y), cajas,
        rad: Math.max(...cajas.map((b) => Math.hypot(Math.max(-b.x0, b.x1), Math.max(-b.z0, b.z1)))) + 0.5 }];
      const add = (ge, m, x, y, z, rx, ry, rz, sx, sy, sz) => { const o = new THREE.Mesh(ge, m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) o.scale.set(sx, sy || sx, sz || sx); o.castShadow = true; g.add(o); return o; };
      const madera = stdMat('#8d6e63', { roughness: 0.85 }), piedra = stdMat('#9e9e9e', { roughness: 1 });
      if (fondo === 'molino') {
        add(geo('cyl', 0.9, 1.3, 4.5, 8), stdMat('#f5f0e1', { roughness: 0.9 }), 0, 2.25, 0);
        add(geo('cone', 1.25, 1.4, 8), stdMat('#b71c1c', { roughness: 0.7 }), 0, 5.2, 0);
        add(geo('box', 0.6, 1.0, 0.1), stdMat('#5d4037'), 0, 0.5, 1.2);
        const rot = new THREE.Group(); rot.position.set(0, 4.3, 1.25); g.add(rot); out.spin = rot;
        for (let k = 0; k < 4; k++) { const b = new THREE.Group(); b.rotation.z = k * Math.PI / 2; rot.add(b); const a = new THREE.Mesh(geo('box', 0.14, 2.6, 0.08), madera); a.position.y = 1.3; b.add(a); const v = new THREE.Mesh(geo('box', 0.6, 2.0, 0.03), stdMat('#fafafa', { roughness: 0.9 })); v.position.set(0.36, 1.5, 0); b.add(v); }
      } else if (fondo === 'barco') {
        const casco = stdMat('#5d4037', { roughness: 0.8 });
        add(geo('box', 5, 1.2, 1.7), casco, 0, 0.5, 0); add(geo('box', 1.4, 0.9, 1.7), casco, -2.2, 1.4, 0); add(geo('cone', 0.86, 1.6, 4), casco, 3.2, 0.5, 0, 0, Math.PI / 4, -Math.PI / 2, 1, 1, 0.75);
        add(geo('box', 5.05, 0.12, 1.75), stdMat('#ffca28'), 0, 1.08, 0);
        for (const [x, h] of [[-0.8, 4.4], [1.2, 3.8]]) {
          add(geo('cyl', 0.09, 0.11, h), madera, x, 1.1 + h / 2, 0);
          add(geo('box', 0.05, h * 0.42, 1.8), stdMat('#f5f0e1', { roughness: 1 }), x + 0.12, 1.1 + h * 0.6, 0);
        }
        add(geo('box', 0.9, 0.55, 0.02), stdMat('#111111'), -0.8, 1.1 + 4.4 + 0.25, 0); add(geo('sphere', 0.1), stdMat('#fafafa'), -0.8, 1.1 + 4.4 + 0.28, 0.02);
        for (let k = -1; k <= 1; k++) add(geo('cyl', 0.08, 0.1, 0.5, 10), stdMat('#263238', { metalness: 0.6 }), k * 1.1, 0.6, 0.95, Math.PI / 2);
      } else if (fondo === 'arbolgigante') {
        add(geo('cyl', 0.3, 0.4, 1.2), stdMat('#5d4037'), 0, 0.6, 0);
        for (let k = 0; k < 4; k++) add(geo('cone', 2.4 - k * 0.5, 2.0, 10), stdMat('#1b5e20', { roughness: 1 }), 0, 1.6 + k * 1.3, 0);
        add(geo('cone', 0.35, 0.6, 5), stdMat('#ffd54f', { emissive: new THREE.Color('#ffc400'), emissiveIntensity: 1.2 }), 0, 7.0, 0);
        for (let k = 0; k < 40; k++) { const t = k / 40, a = k * 2.2, rr = 2.2 * (1 - t) + 0.25, c2 = ['#ff1744', '#2979ff', '#ffea00', '#00e676'][k % 4]; add(geo('sphere', 0.11), stdMat(c2, { emissive: new THREE.Color(c2), emissiveIntensity: 1 }), Math.cos(a) * rr, 1.2 + t * 5.4, Math.sin(a) * rr); }
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, c2 = ['#e53935', '#1e88e5', '#8e24aa'][k % 3]; add(geo('box', 0.5, 0.4, 0.5), stdMat(c2), Math.cos(a) * 2.2, 0.2, Math.sin(a) * 2.2, 0, a, 0); }
      } else if (fondo === 'cripta') {
        add(geo('box', 3, 2.2, 2.4), piedra, 0, 1.1, 0); add(geo('cone', 2.2, 1.2, 4), stdMat('#757575', { roughness: 1 }), 0, 2.8, 0, 0, Math.PI / 4, 0, 1, 1, 0.8);
        add(geo('box', 0.9, 1.4, 0.1), stdMat('#212121'), 0, 0.7, 1.21);
        for (const x of [-1.1, 1.1]) add(geo('cyl', 0.15, 0.18, 2.2, 10), stdMat('#bdbdbd'), x, 1.1, 1.3);
        add(geo('box', 0.1, 0.7, 0.1), stdMat('#bdbdbd'), 0, 3.6, 0); add(geo('box', 0.45, 0.1, 0.1), stdMat('#bdbdbd'), 0, 3.75, 0);
        const luz = stdMat('#b2ff59', { emissive: new THREE.Color('#76ff03'), emissiveIntensity: 1 }); add(geo('sphere', 0.12), luz, -0.6, 1.7, 1.3); add(geo('sphere', 0.12), luz, 0.6, 1.7, 1.3);
      } else if (fondo === 'piramide') {
        const m = stdMat('#8a9a6a', { roughness: 1 });
        for (let k = 0; k < 5; k++) add(geo('box', 6 - k * 1.1, 0.8, 6 - k * 1.1), m, 0, 0.4 + k * 0.8, 0);
        add(geo('box', 1.2, 1.0, 1.2), stdMat('#6f7f55', { roughness: 1 }), 0, 4.5, 0);
        add(geo('box', 1.0, 4.0, 0.3), stdMat('#7a8a5e', { roughness: 1 }), 0, 2, 3.0, -0.75, 0, 0);
        for (const x of [-0.7, 0.7]) add(geo('cone', 0.12, 0.3), stdMat('#ffab00', { emissive: new THREE.Color('#ff6d00'), emissiveIntensity: 1.3 }), x, 5.15, 0.4);
      } else if (fondo === 'castillo') {
        add(geo('box', 4.5, 2.6, 2.6), piedra, 0, 1.3, 0);
        for (const [x, z] of [[-2.3, -1.3], [2.3, -1.3], [-2.3, 1.3], [2.3, 1.3]]) { add(geo('cyl', 0.6, 0.65, 3.6, 10), piedra, x, 1.8, z); add(geo('cone', 0.75, 1.3, 10), stdMat('#1565c0'), x, 4.25, z); }
        for (let k = 0; k < 6; k++) add(geo('box', 0.4, 0.4, 0.4), piedra, -1.75 + k * 0.7, 2.8, 1.3);
        add(geo('box', 1.0, 1.4, 0.1), stdMat('#4e342e'), 0, 0.7, 1.31);
        add(geo('cyl', 0.03, 0.03, 1.4), stdMat('#424242'), 2.3, 5.4, 1.3); add(geo('box', 0.6, 0.35, 0.02), stdMat('#e53935'), 2.6, 5.85, 1.3);
      } else if (fondo === 'pagoda') {
        const rojo = stdMat('#c62828', { roughness: 0.6 }), techo = stdMat('#37474f', { roughness: 0.7 });
        for (let k = 0; k < 4; k++) { const w = 3 - k * 0.55; add(geo('box', w * 0.7, 0.9, w * 0.7), rojo, 0, 0.45 + k * 1.2, 0); add(geo('cone', w * 0.75, 0.5, 4), techo, 0, 1.1 + k * 1.2, 0, 0, Math.PI / 4, 0); }
        add(geo('cyl', 0.05, 0.05, 1.0), stdMat('#ffc107', { metalness: 0.8 }), 0, 5.4, 0);
      } else if (fondo === 'arco') {
        const m = stdMat('#c75b4a', { roughness: 1 });
        add(geo('box', 1.2, 4, 1.4), m, -2, 2, 0); add(geo('box', 1.2, 4, 1.4), m, 2, 2, 0); add(geo('box', 5.4, 1.1, 1.5), m, 0, 4.4, 0);
      }
      grp.add(g);
    }
    // ---- partículas de ambiente alrededor del recorrido
    if (out.kind) {
      const N = out.kind === 'nieve' ? 400 : (out.kind === 'luciernagas' ? 70 : 140), S = ext + 6;
      const pos = new Float32Array(N * 3), data = [];
      for (let k = 0; k < N; k++) {
        const d = { x: cx + (r() * 2 - 1) * S, y: G.BASE_Y + r() * 7, z: cz + (r() * 2 - 1) * S, ph: r() * TAU, sp: 0.5 + r() };
        data.push(d); pos[k * 3] = d.x; pos[k * 3 + 1] = d.y; pos[k * 3 + 2] = d.z;
      }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const col = { nieve: '#ffffff', luciernagas: '#d4ff6b', petalos: '#ffb7d5', brasas: '#ff8a3d', hojas: '#d9a441' }[out.kind];
      const size = { nieve: 0.12, luciernagas: 0.2, petalos: 0.16, brasas: 0.14, hojas: 0.2 }[out.kind];
      const mat = new THREE.PointsMaterial({ color: new THREE.Color(col), size, map: makeTex('spark'), transparent: true, depthWrite: false, opacity: out.kind === 'luciernagas' ? 0.9 : 0.85, blending: out.kind === 'luciernagas' || out.kind === 'brasas' ? THREE.AdditiveBlending : THREE.NormalBlending });
      const pts = new THREE.Points(gg, mat); pts.frustumCulled = false; grp.add(pts);
      Object.assign(out, { parts: pts, data, cx, cz, S, top: G.BASE_Y + 7 });
    }
    return out;
  }
  function updateAmbience(a, dt, t) {
    if (!a) return;
    if (a.spin) a.spin.rotation.z = t * 0.6;
    if (!a.parts) return;
    const P = a.parts.geometry.attributes.position.array, k0 = a.kind;
    for (let k = 0; k < a.data.length; k++) {
      const d = a.data[k];
      if (k0 === 'nieve' || k0 === 'petalos' || k0 === 'hojas') {
        d.y -= dt * (k0 === 'nieve' ? 0.6 : 0.35) * d.sp; d.x += Math.sin(t * 0.8 + d.ph) * dt * 0.3; d.z += Math.cos(t * 0.6 + d.ph) * dt * 0.2;
        if (d.y < G.BASE_Y) d.y = a.top;
      } else if (k0 === 'brasas') {
        d.y += dt * 0.5 * d.sp; d.x += Math.sin(t + d.ph) * dt * 0.2; if (d.y > a.top) d.y = G.BASE_Y;
      } else {   // luciérnagas: vuelan despacio cerca del suelo
        d.x += Math.sin(t * 0.7 + d.ph) * dt * 0.35; d.z += Math.cos(t * 0.5 + d.ph * 1.3) * dt * 0.35; d.y = G.BASE_Y + 0.6 + Math.sin(t * 1.1 + d.ph) * 0.45 + (d.sp - 0.5) * 1.5;
      }
      P[k * 3] = d.x; P[k * 3 + 1] = d.y; P[k * 3 + 2] = d.z;
    }
    a.parts.geometry.attributes.position.needsUpdate = true;
    if (k0 === 'luciernagas') a.parts.material.opacity = 0.6 + 0.35 * Math.sin(t * 3);
  }
