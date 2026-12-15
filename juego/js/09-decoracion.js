  // ================================================================ decoración del entorno
  function buildProp(p) {
    const g = new THREE.Group();
    const add = (ge, m, x, y, z, rx, ry, rz, sx, sy, sz) => { const o = new THREE.Mesh(ge, m); o.position.set(x, y, z); if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) o.scale.set(sx, sy || sx, sz || sx); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
    const h = Math.abs(Math.sin(p.x * 12.9898 + p.z * 78.233) * 43758.5453) % 1;
    const pick = (arr) => arr[Math.floor(h * arr.length) % arr.length];
    switch (p.type) {
      case 'tree': add(geo('cyl', 0.08, 0.12, 0.7), stdMat('#6d4c41'), 0, 0.35, 0); add(geo('sphere', 0.5), stdMat(pick(['#2e7d32', '#33691e', '#388e3c']), { roughness: 1 }), 0, 0.95, 0); add(geo('sphere', 0.34), stdMat('#43a047', { roughness: 1 }), 0.25, 1.15, 0.12); add(geo('sphere', 0.3), stdMat('#2e7d32', { roughness: 1 }), -0.22, 1.05, -0.15); break;
      case 'pine': add(geo('cyl', 0.08, 0.11, 0.6), stdMat('#5d4037'), 0, 0.3, 0); add(geo('cone', 0.55, 0.9), stdMat('#1b5e20', { roughness: 1 }), 0, 0.95, 0); add(geo('cone', 0.42, 0.8), stdMat('#2e7d32', { roughness: 1 }), 0, 1.45, 0); add(geo('cone', 0.28, 0.7), stdMat('#388e3c', { roughness: 1 }), 0, 1.95, 0); break;
      case 'snowpine': add(geo('cyl', 0.08, 0.11, 0.6), stdMat('#5d4037'), 0, 0.3, 0); add(geo('cone', 0.55, 0.9), stdMat('#2e7d32', { roughness: 1 }), 0, 0.95, 0); add(geo('cone', 0.5, 0.35), stdMat('#ffffff', { roughness: 1 }), 0, 1.2, 0); add(geo('cone', 0.4, 0.8), stdMat('#388e3c', { roughness: 1 }), 0, 1.5, 0); add(geo('cone', 0.22, 0.6), stdMat('#ffffff', { roughness: 1 }), 0, 2.05, 0); break;
      case 'palm': {
        const seg = 6; for (let k = 0; k < seg; k++) add(geo('cyl', 0.075 - k * 0.006, 0.085 - k * 0.006, 0.32), stdMat(k % 2 ? '#8d6e63' : '#a1887f'), Math.pow(k / seg, 1.6) * 0.45, 0.16 + k * 0.3, 0, 0, 0, -0.08 - k * 0.04);
        const top = [0.45, 1.85, 0];
        for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; add(geo('box', 1.15, 0.03, 0.28), stdMat(k % 2 ? '#2e9d3a' : '#3fb24a', { roughness: 1 }), top[0] + Math.cos(a) * 0.5, top[1] - 0.12, Math.sin(a) * 0.5, 0, -a, -0.45); }
        add(geo('sphere', 0.09), stdMat('#5d4037'), top[0] + 0.08, top[1] - 0.15, 0.06); add(geo('sphere', 0.09), stdMat('#5d4037'), top[0] - 0.06, top[1] - 0.17, -0.05);
        break;
      }
      case 'cactus': add(geo('cyl', 0.16, 0.18, 1.1), stdMat('#4caf50'), 0, 0.55, 0); add(geo('cyl', 0.1, 0.1, 0.5), stdMat('#4caf50'), 0.3, 0.6, 0, 0, 0, 1.57); add(geo('cyl', 0.1, 0.1, 0.45), stdMat('#4caf50'), 0.5, 0.85, 0); break;
      case 'rock': add(geo('dodeca', 0.38), stdMat(pick(['#9e9a8f', '#8c887d', '#aaa596']), { roughness: 1, flatShading: true }), 0, 0.22, 0, 0.3, p.rot, 0, 1, 0.7, 1); add(geo('dodeca', 0.24), stdMat('#b0ab9e', { roughness: 1, flatShading: true }), 0.32, 0.14, 0.1, 0.2, 1, 0); break;
      case 'flower': add(geo('cyl', 0.02, 0.02, 0.35), stdMat('#558b2f'), 0, 0.17, 0); add(geo('sphere', 0.09), stdMat(pick(['#ff5252', '#ffeb3b', '#e040fb', '#ff9800'])), 0, 0.38, 0); break;
      case 'bush': add(geo('sphere', 0.36), stdMat('#388e3c', { roughness: 1 }), 0, 0.25, 0, 0, 0, 0, 1, 0.75, 1); add(geo('sphere', 0.26), stdMat('#43a047', { roughness: 1 }), 0.25, 0.22, 0.1, 0, 0, 0, 1, 0.75, 1); break;
      case 'umbrella': add(geo('cyl', 0.03, 0.03, 1.4), stdMat('#eeeeee'), 0, 0.7, 0); add(geo('cone', 0.7, 0.3), stdMat(pick(['#ef5350', '#29b6f6', '#ffca28'])), 0, 1.45, 0); break;
      case 'buoy': add(geo('sphere', 0.26), stdMat('#ef5350'), 0, 0.3, 0); add(geo('cyl', 0.05, 0.05, 0.3), stdMat('#eeeeee'), 0, 0.65, 0); break;
      case 'cherry': add(geo('cyl', 0.08, 0.11, 0.7), stdMat('#5d4037'), 0, 0.35, 0); add(geo('sphere', 0.55), stdMat('#f48fb1', { roughness: 1 }), 0, 1.0, 0); add(geo('sphere', 0.36), stdMat('#f8bbd0', { roughness: 1 }), -0.3, 1.2, 0.15); break;
      case 'lantern': add(geo('box', 0.5, 0.15, 0.5), stdMat('#9e9e9e'), 0, 0.07, 0); add(geo('cyl', 0.1, 0.12, 0.7), stdMat('#9e9e9e'), 0, 0.5, 0); add(geo('box', 0.42, 0.3, 0.42), stdMat('#bdbdbd'), 0, 1.0, 0); add(geo('cone', 0.42, 0.3), stdMat('#757575'), 0, 1.3, 0, 0, 0.785, 0); break;
      case 'building': { const hh = 1.4 + Math.abs(Math.sin(p.x * 3.1 + p.z)) * 2.4; add(geo('box', 0.9, 1, 0.9), stdMat(pick(['#90a4ae', '#78909c', '#b0bec5'])), 0, hh / 2, 0, 0, 0, 0, 1, hh, 1); add(geo('box', 0.95, 0.08, 0.95), stdMat('#455a64'), 0, hh + 0.04, 0); break; }
      case 'lamp': add(geo('cyl', 0.03, 0.04, 1.5), stdMat('#37474f'), 0, 0.75, 0); add(geo('sphere', 0.13), stdMat('#fff59d', { emissive: new THREE.Color('#fff59d'), emissiveIntensity: 1.0 }), 0, 1.55, 0); break;
      case 'crystal': { const c = pick(['#80deea', '#ce93d8', '#80cbc4', '#b39ddb']); const m = stdMat(c, { emissive: new THREE.Color(c), emissiveIntensity: 0.55, roughness: 0.3 }); add(geo('cone', 0.16, 0.8), m, 0, 0.4, 0); add(geo('cone', 0.11, 0.55), m, 0.2, 0.25, 0.05, 0, 0, -0.4); break; }
      case 'pillar': add(geo('cyl', 0.22, 0.28, 1.3), stdMat('#263238'), 0, 0.65, 0); add(geo('cyl', 0.2, 0.2, 0.08), stdMat('#ff7043', { emissive: new THREE.Color('#ff5722'), emissiveIntensity: 0.9 }), 0, 1.33, 0); break;
      case 'reed': for (let k = 0; k < 4; k++) add(geo('cyl', 0.02, 0.025, 1.0 + k * 0.1), stdMat('#827717'), -0.15 + k * 0.1, 0.5 + k * 0.05, (k % 2) * 0.12, 0, 0, (k - 1.5) * 0.08); break;
      case 'deadtree': add(geo('cyl', 0.07, 0.13, 1.3), stdMat('#4e342e'), 0, 0.65, 0); add(geo('cyl', 0.04, 0.06, 0.7), stdMat('#4e342e'), 0.25, 1.1, 0, 0, 0, -0.9); break;
      case 'stalagmite': add(geo('cone', 0.28, 1.0), stdMat('#607d8b'), 0, 0.5, 0); add(geo('cone', 0.15, 0.6), stdMat('#78909c'), 0.25, 0.3, 0.1); break;
      case 'iceberg': add(geo('dodeca', 0.7), stdMat('#e3f6ff', { roughness: 0.3, flatShading: true }), 0, 0.2, 0, 0.2, p.rot, 0, 1, 1.2, 1); break;
      case 'igloo': add(geo('hemi', 0.65), stdMat('#f5f5f5', { roughness: 1 }), 0, 0, 0); add(geo('box', 0.35, 0.35, 0.4), stdMat('#eeeeee'), 0, 0.17, 0.6); break;
      case 'snowman': add(geo('sphere', 0.35), stdMat('#fafafa', { roughness: 1 }), 0, 0.33, 0); add(geo('sphere', 0.25), stdMat('#fafafa', { roughness: 1 }), 0, 0.85, 0); add(geo('cone', 0.05, 0.25), stdMat('#ff7043'), 0, 0.88, 0.3, Math.PI / 2, 0, 0); break;
      case 'mesa': add(geo('box', 1.1, 1.3, 1.1), stdMat('#a1453a', { roughness: 1 }), 0, 0.65, 0); add(geo('box', 1.18, 0.16, 1.18), stdMat('#c75b4a', { roughness: 1 }), 0, 1.38, 0); break;
      case 'tower': add(geo('cyl', 0.36, 0.42, 1.9), stdMat('#9e9e9e'), 0, 0.95, 0); add(geo('cone', 0.48, 0.65), stdMat('#b71c1c'), 0, 2.2, 0); break;
      case 'neon': { const c = pick(['#00e5ff', '#ff4081', '#76ff03', '#ffea00']); const hh = 1.2 + Math.abs(Math.sin(p.x * 2.3 + p.z * 1.7)) * 2; add(geo('box', 0.28, 1, 0.28), stdMat('#1a1a2e'), 0, hh / 2, 0, 0, 0, 0, 1, hh, 1); add(geo('box', 0.08, 1, 0.08), stdMat(c, { emissive: new THREE.Color(c), emissiveIntensity: 1.2 }), 0, hh / 2, 0.15, 0, 0, 0, 1, hh * 0.9, 1); break; }
      case 'crater': add(geo('torus', 0.5, 0.1), stdMat('#8d8d8d', { roughness: 1 }), 0, 0.05, 0, 1.5708, 0, 0, 1, 1, 0.5); break;
      case 'flagpole': add(geo('cyl', 0.02, 0.02, 1.4), stdMat('#eeeeee'), 0, 0.7, 0); add(geo('box', 0.4, 0.26, 0.01), stdMat('#f44336'), 0.2, 1.27, 0); break;
      case 'planet': { const c = pick(['#ff7043', '#42a5f5', '#ab47bc', '#ffca28']); const y = 1.2 + Math.abs(Math.sin(p.z * 1.3)) * 1.5; add(geo('sphere', 0.5), stdMat(c, { emissive: new THREE.Color(c), emissiveIntensity: 0.25 }), 0, y, 0); break; }
      case 'lighthouse': add(geo('cyl', 0.3, 0.45, 2.2), stdMat('#fafafa'), 0, 1.1, 0); add(geo('cyl', 0.31, 0.38, 0.4), stdMat('#e53935'), 0, 1.4, 0); add(geo('cyl', 0.32, 0.32, 0.35), stdMat('#fff59d', { emissive: new THREE.Color('#fff59d'), emissiveIntensity: 0.9 }), 0, 2.35, 0); add(geo('cone', 0.38, 0.4), stdMat('#c62828'), 0, 2.72, 0); break;
      case 'coral': for (let k = 0; k < 4; k++) add(geo('cyl', 0.04, 0.07, 0.6), stdMat(pick(['#ff7043', '#ec407a', '#ffca28'])), (k - 1.5) * 0.12, 0.3, (k % 2) * 0.1, 0, 0, (k - 1.5) * 0.3); break;
      default: add(geo('dodeca', 0.3), stdMat('#9e9e9e'), 0, 0.2, 0);
    }
    g.position.set(p.x, p.y != null ? p.y : G.BASE_Y, p.z); g.rotation.y = p.rot || 0; g.scale.setScalar(p.s || 1);
    return g;
  }

  function buildSky(theme) {
    const cv = document.createElement('canvas'); cv.width = 2; cv.height = 512; const ctx = cv.getContext('2d');
    const sky = new THREE.Color(theme.sky);
    const top = theme.stars ? sky.clone().multiplyScalar(0.6) : sky.clone().lerp(new THREE.Color('#1c4f9c'), 0.35);
    const hor = theme.stars ? sky.clone().lerp(new THREE.Color('#223060'), 0.5) : sky.clone().lerp(new THREE.Color('#ffffff'), 0.5);
    const gnd = new THREE.Color(theme.env === 'ocean' ? theme.water : (theme.ground || theme.sky)).multiplyScalar(0.85);
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#' + top.getHexString()); g.addColorStop(0.49, '#' + hor.getHexString()); g.addColorStop(0.52, '#' + gnd.getHexString()); g.addColorStop(1, '#' + gnd.getHexString());
    ctx.fillStyle = g; ctx.fillRect(0, 0, 2, 512);
    const tex = canvasTex(cv);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }));
    dome.renderOrder = -10;
    try {
      const es = new THREE.Scene();
      const d2 = new THREE.Mesh(new THREE.SphereGeometry(50, 16, 12), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })); es.add(d2);
      const sb = new THREE.Mesh(new THREE.SphereGeometry(6, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(theme.stars ? 2 : 4) }));
      sb.position.copy(sun.position.clone().sub(sun.target.position).normalize().multiplyScalar(40)); es.add(sb);
      const rt = pmrem.fromScene(es, 0.05); if (envTex) envTex.dispose(); envTex = rt.texture; scene.environment = envTex;
    } catch (e) { scene.environment = null; }
    return { dome, tex };
  }

