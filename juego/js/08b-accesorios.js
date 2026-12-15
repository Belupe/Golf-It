  // ================================================================ accesorios (solo estética: no cambian nada del juego)
  // Se llevan a la vez que el sombrero y la cara. La bola mide 1 de radio en este espacio; +z es la parte de
  // delante (la que mira a la cámara) y los ojos de las caras están más o menos en y = 0,25.
  // Los id se guardan en las partidas (owned.acc, eq.acc): no se pueden cambiar una vez publicados.
  const ACCS = [
    { id: 'none', name: 'Sin accesorio', price: 0, ic: '⚪' },
    { id: 'gafas', name: 'Gafas redondas', price: 150, ic: '👓' },
    { id: 'bigote', name: 'Bigote', price: 200, ic: '🥸' },
    { id: 'sol', name: 'Gafas de sol', price: 250, ic: '🕶️' },
    { id: 'pajarita', name: 'Pajarita', price: 250, ic: '🎀' },
    { id: 'nariz', name: 'Nariz de payaso', price: 300, ic: '🔴' },
    { id: 'monoculo', name: 'Monóculo', price: 400, ic: '🧐' },
    { id: 'parche', name: 'Parche pirata', price: 400, ic: '🏴‍☠️' },
    { id: 'bufanda', name: 'Bufanda', price: 500, ic: '🧣' },
    { id: 'collar', name: 'Collar de perlas', price: 600, ic: '📿' },
    { id: 'gafas3d', name: 'Gafas 3D', price: 600, ic: '🎬' },
    { id: 'medalla', name: 'Medalla', price: 800, ic: '🏅' },
    { id: 'esqui', name: 'Gafas de esquí', price: 900, ic: '🎿' },
    { id: 'cadena', name: 'Cadena de oro', price: 1200, ic: '⛓️' },
    { id: 'estrellas', name: 'Gafas de estrella', price: 1500, ic: '🌟' },
    { id: 'corazones', name: 'Corazones flotantes', price: 2500, ic: '💞' }
  ];
  function buildAcc(id) {
    const g = new THREE.Group();
    const add = (ge, m, x, y, z, rx, ry, rz, sx, sy, sz) => { const o = new THREE.Mesh(ge, m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) o.scale.set(sx, sy || sx, sz || sx); o.castShadow = true; g.add(o); return o; };
    const EY = 0.25, EX = 0.32, FZ = 1.0;          // altura y separación de los ojos, y lo que sobresale la cara
    const lens = (col, op) => new THREE.MeshStandardMaterial({ color: new THREE.Color(col), transparent: true, opacity: op, roughness: 0.1, metalness: 0.2, depthWrite: false });
    const gafas = (frame, r, lensMat) => {
      for (const s of [-1, 1]) { add(geo('torus', r, 0.045), frame, s * EX, EY, FZ); if (lensMat) add(geo('cyl', r, r, 0.02, 24), lensMat, s * EX, EY, FZ - 0.01, Math.PI / 2); }
      add(geo('box', 2 * EX - 2 * r + 0.04, 0.05, 0.05), frame, 0, EY + 0.02, FZ + 0.02);
      for (const s of [-1, 1]) add(geo('box', 0.05, 0.05, 0.5), frame, s * (EX + r), EY, FZ - 0.28, 0, s * 0.35, 0);
    };
    switch (id) {
      case 'gafas': gafas(stdMat('#3e2723', { roughness: 0.4 }), 0.2, lens('#e3f2fd', 0.25)); break;
      case 'sol': gafas(stdMat('#111111', { roughness: 0.3 }), 0.22, stdMat('#1a1a1a', { roughness: 0.05, metalness: 0.6 })); break;
      case 'gafas3d': {
        const w = stdMat('#fafafa', { roughness: 0.6 });
        add(geo('box', 1.05, 0.34, 0.06), w, 0, EY, FZ + 0.02);
        add(geo('box', 0.34, 0.22, 0.03), lens('#ff1744', 0.75), -EX, EY, FZ + 0.06); add(geo('box', 0.34, 0.22, 0.03), lens('#2979ff', 0.75), EX, EY, FZ + 0.06);
        break;
      }
      case 'estrellas': {
        const f = stdMat('#ff4081', { roughness: 0.3, metalness: 0.4 });
        for (const s of [-1, 1]) add(geo('cyl', 0.26, 0.26, 0.06, 5), f, s * EX, EY, FZ + 0.02, Math.PI / 2, 0, Math.PI / 2);
        for (const s of [-1, 1]) add(geo('cyl', 0.19, 0.19, 0.03, 5), lens('#ffeb3b', 0.6), s * EX, EY, FZ + 0.05, Math.PI / 2, 0, Math.PI / 2);
        add(geo('box', 0.2, 0.05, 0.05), f, 0, EY + 0.03, FZ + 0.03);
        break;
      }
      case 'esqui': {
        add(geo('torus', 0.97, 0.06, 32), stdMat('#263238', { roughness: 0.8 }), 0, EY, 0, Math.PI / 2 - 0.12);
        add(geo('sphere', 0.55), stdMat('#ff9100', { roughness: 0.05, metalness: 0.85 }), 0, EY, 0.82, 0, 0, 0, 1.25, 0.5, 0.38);
        break;
      }
      case 'monoculo': {
        const oro = stdMat('#ffc107', { metalness: 0.85, roughness: 0.25 });
        add(geo('torus', 0.21, 0.04), oro, EX, EY, FZ + 0.02); add(geo('cyl', 0.2, 0.2, 0.02, 24), lens('#e3f2fd', 0.3), EX, EY, FZ, Math.PI / 2);
        add(geo('cyl', 0.012, 0.012, 0.7), oro, EX + 0.17, EY - 0.45, FZ - 0.08, 0.2, 0, 0.15);
        break;
      }
      case 'parche': {
        const n = stdMat('#111111', { roughness: 0.9 });
        add(geo('cyl', 0.2, 0.2, 0.05, 20), n, EX, EY, FZ + 0.03, Math.PI / 2);
        add(geo('torus', 1.0, 0.025, 36), n, 0, EY + 0.05, 0, Math.PI / 2 + 0.35, 0, -0.35);
        break;
      }
      case 'bigote': {
        const m = stdMat('#3e2723', { roughness: 1 });
        for (const s of [-1, 1]) add(geo('sphere', 0.16), m, s * 0.17, -0.12, 0.98, 0, 0, s * 0.35, 1.4, 0.42, 0.45);
        break;
      }
      case 'nariz': add(geo('sphere', 0.17), stdMat('#e53935', { roughness: 0.3 }), 0, 0.02, 1.02); break;
      case 'pajarita': {
        const m = stdMat('#c62828', { roughness: 0.6 });
        for (const s of [-1, 1]) add(geo('cone', 0.17, 0.3), m, s * 0.16, -0.62, 0.82, 0, 0, s * Math.PI / 2, 1, 1, 0.5);
        add(geo('sphere', 0.08), m, 0, -0.62, 0.86);
        break;
      }
      case 'bufanda': {
        const m = stdMat('#1e88e5', { roughness: 1 }), r = stdMat('#fafafa', { roughness: 1 });
        add(geo('torus', 0.86, 0.15, 32), m, 0, -0.48, 0, Math.PI / 2);
        add(geo('box', 0.26, 0.55, 0.1), m, 0.42, -0.78, 0.78, 0.15, 0, 0.1);
        add(geo('box', 0.27, 0.07, 0.11), r, 0.42, -0.62, 0.79, 0.15, 0, 0.1); add(geo('box', 0.27, 0.07, 0.11), r, 0.44, -0.86, 0.82, 0.15, 0, 0.1);
        break;
      }
      case 'collar': {
        const p = stdMat('#fffde7', { roughness: 0.15, metalness: 0.3 });
        for (let k = 0; k < 22; k++) { const a = k / 22 * TAU; add(geo('sphere', 0.07), p, Math.sin(a) * 0.88, -0.45 - Math.max(0, Math.cos(a)) * 0.08, Math.cos(a) * 0.88); }
        break;
      }
      case 'cadena': {
        const oro = stdMat('#ffc107', { metalness: 0.9, roughness: 0.2 });
        add(geo('torus', 0.88, 0.045, 36), oro, 0, -0.47, 0, Math.PI / 2 + 0.12);
        add(geo('cyl', 0.16, 0.16, 0.05, 6), oro, 0, -0.72, 0.84, Math.PI / 2 - 0.3);
        break;
      }
      case 'medalla': {
        add(geo('box', 0.12, 0.4, 0.04), stdMat('#1565c0'), -0.1, -0.5, 0.88, -0.35, 0, 0.3); add(geo('box', 0.12, 0.4, 0.04), stdMat('#e53935'), 0.1, -0.5, 0.88, -0.35, 0, -0.3);
        add(geo('cyl', 0.17, 0.17, 0.05, 24), stdMat('#ffc107', { metalness: 0.9, roughness: 0.25 }), 0, -0.75, 0.83, Math.PI / 2 - 0.4);
        break;
      }
      case 'corazones': {
        // tres corazones que dan vueltas alrededor de la bola
        const orb = new THREE.Group(); orb.position.y = 0.95; g.add(orb);
        const m = stdMat('#ff4f8b', { emissive: new THREE.Color('#ff1744'), emissiveIntensity: 0.5, roughness: 0.4 });
        for (let k = 0; k < 3; k++) {
          const h = new THREE.Group(), a = k / 3 * TAU; h.position.set(Math.cos(a) * 1.05, Math.sin(a * 2) * 0.12, Math.sin(a) * 1.05); orb.add(h);
          for (const s of [-1, 1]) { const o = new THREE.Mesh(geo('sphere', 0.1), m); o.position.set(s * 0.07, 0.04, 0); h.add(o); }
          const c = new THREE.Mesh(geo('cone', 0.14, 0.18), m); c.rotation.z = Math.PI; c.position.y = -0.07; h.add(c);
          c.onBeforeRender = () => { orb.rotation.y = performance.now() / 1000 * 1.4; };
        }
        break;
      }
    }
    return g;
  }
