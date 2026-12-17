  // ================================================================ bola y cosméticos
  function buildHat(id) {
    const g = new THREE.Group();
    const add = (ge, m, x, y, z, rx, ry, rz, sx, sy, sz) => { const o = new THREE.Mesh(ge, m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) o.scale.set(sx, sy || sx, sz || sx); o.castShadow = true; g.add(o); return o; };
    switch (id) {
      case 'gorra': add(geo('hemi', 1.04), stdMat('#e53935', { roughness: 0.6 }), 0, 0.05, 0); add(geo('cyl', 0.62, 0.62, 0.06), stdMat('#c62828'), 0, 0.42, 0.78, 0.25, 0, 0, 1, 1, 1.3); add(geo('sphere', 0.1), stdMat('#c62828'), 0, 1.08, 0); break;
      case 'chistera': add(geo('cyl', 1.0, 1.0, 0.07), stdMat('#212121', { roughness: 0.5 }), 0, 0.82, 0); add(geo('cyl', 0.6, 0.62, 1.0), stdMat('#212121', { roughness: 0.5 }), 0, 1.35, 0); add(geo('cyl', 0.63, 0.63, 0.18), stdMat('#c62828'), 0, 0.95, 0); break;
      case 'bombin': add(geo('cyl', 0.95, 0.95, 0.07), stdMat('#3e2723'), 0, 0.8, 0); add(geo('hemi', 0.66), stdMat('#3e2723'), 0, 0.82, 0); add(geo('cyl', 0.67, 0.67, 0.12), stdMat('#111111'), 0, 0.88, 0); break;
      case 'vaquero': add(geo('cyl', 1.4, 1.4, 0.06), stdMat('#8d5a2b'), 0, 0.78, 0, 0, 0, 0, 1, 1, 0.9); add(geo('cyl', 0.55, 0.64, 0.6), stdMat('#8d5a2b'), 0, 1.08, 0); add(geo('cyl', 0.65, 0.65, 0.1), stdMat('#3e2723'), 0, 0.86, 0); break;
      case 'corona': { const m = stdMat('#ffc107', { metalness: 0.8, roughness: 0.25 }); add(geo('cyl', 0.72, 0.72, 0.36, 24, true), m, 0, 1.0, 0); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; add(geo('cone', 0.13, 0.32), m, Math.cos(a) * 0.7, 1.32, Math.sin(a) * 0.7); add(geo('sphere', 0.07), stdMat('#e53935', { roughness: 0.2 }), Math.cos(a) * 0.72, 1.02, Math.sin(a) * 0.72); } break; }
      case 'fiesta': add(geo('cone', 0.5, 1.25), stdMat('#ec407a'), 0, 1.45, 0); add(geo('sphere', 0.16), stdMat('#ffeb3b'), 0, 2.1, 0); add(geo('torus', 0.4, 0.06), stdMat('#ffeb3b'), 0, 1.2, 0, Math.PI / 2); break;
      case 'gorro': add(geo('hemi', 1.06), stdMat('#1e88e5', { roughness: 1 }), 0, 0.12, 0); add(geo('cyl', 1.07, 1.07, 0.25), stdMat('#eeeeee', { roughness: 1 }), 0, 0.2, 0); add(geo('sphere', 0.28), stdMat('#eeeeee', { roughness: 1 }), 0, 1.22, 0); break;
      case 'vikingo': add(geo('hemi', 1.06), stdMat('#9e9e9e', { metalness: 0.7, roughness: 0.35 }), 0, 0.1, 0); add(geo('cone', 0.18, 0.75), stdMat('#fff8e1'), 0.95, 0.85, 0, 0, 0, -0.9); add(geo('cone', 0.18, 0.75), stdMat('#fff8e1'), -0.95, 0.85, 0, 0, 0, 0.9); break;
      case 'chef': add(geo('cyl', 0.6, 0.62, 0.6), stdMat('#fafafa', { roughness: 1 }), 0, 1.1, 0); add(geo('sphere', 0.78), stdMat('#fafafa', { roughness: 1 }), 0, 1.55, 0, 0, 0, 0, 1, 0.6, 1); break;
      case 'aureola': add(geo('torus', 0.62, 0.09), stdMat('#ffe066', { emissive: new THREE.Color('#ffd54f'), emissiveIntensity: 1.2 }), 0, 1.55, 0, Math.PI / 2); break;
      case 'helice': { add(geo('hemi', 1.04), stdMat('#43a047'), 0, 0.05, 0); add(geo('cyl', 0.05, 0.05, 0.35), stdMat('#555555'), 0, 1.2, 0); const p = new THREE.Group(); p.position.y = 1.38; g.add(p); p.add(new THREE.Mesh(geo('box', 1.6, 0.04, 0.2), stdMat('#e53935'))); p.add(new THREE.Mesh(geo('box', 0.2, 0.04, 1.6), stdMat('#fdd835'))); g.userData.spin = p; break; }
      case 'birrete': add(geo('cyl', 0.62, 0.66, 0.38), stdMat('#212121'), 0, 0.98, 0); add(geo('box', 1.7, 0.07, 1.7), stdMat('#212121'), 0, 1.2, 0, 0, Math.PI / 4); add(geo('cyl', 0.03, 0.03, 0.6), stdMat('#ffc107'), 0.7, 0.95, 0); break;
      case 'navidad': add(geo('cone', 0.75, 1.25), stdMat('#d32f2f', { roughness: 1 }), 0.1, 1.35, 0, 0, 0, -0.25); add(geo('torus', 0.78, 0.17), stdMat('#fafafa', { roughness: 1 }), 0, 0.8, 0, Math.PI / 2); add(geo('sphere', 0.22), stdMat('#fafafa', { roughness: 1 }), 0.45, 1.9, 0); break;
      case 'cascos': add(geo('torus', 1.12, 0.09, 28, Math.PI), stdMat('#263238'), 0, 0.1, 0); add(geo('cyl', 0.36, 0.36, 0.3), stdMat('#e53935'), 1.08, 0.05, 0, 0, 0, Math.PI / 2); add(geo('cyl', 0.36, 0.36, 0.3), stdMat('#e53935'), -1.08, 0.05, 0, 0, 0, Math.PI / 2); break;
      case 'antena': add(geo('cyl', 0.04, 0.04, 0.9), stdMat('#333333'), 0, 1.4, 0); add(geo('sphere', 0.17), stdMat('#ff1744', { emissive: new THREE.Color('#ff1744'), emissiveIntensity: 0.8 }), 0, 1.9, 0); break;
      case 'cuernos': add(geo('cone', 0.2, 0.55), stdMat('#d50000'), 0.5, 1.02, 0, 0, 0, -0.45); add(geo('cone', 0.2, 0.55), stdMat('#d50000'), -0.5, 1.02, 0, 0, 0, 0.45); break;
      case 'boina': add(geo('sphere', 0.9), stdMat('#5d4037', { roughness: 1 }), 0.12, 0.78, 0, 0, 0, -0.18, 1, 0.32, 1); add(geo('cyl', 0.05, 0.05, 0.14), stdMat('#3e2723'), 0.1, 1.08, 0); break;
      case 'marinero': add(geo('cyl', 0.7, 0.74, 0.32), stdMat('#fafafa', { roughness: 0.9 }), 0, 0.98, 0); add(geo('cyl', 0.76, 0.76, 0.1), stdMat('#1565c0'), 0, 0.84, 0); add(geo('torus', 0.66, 0.06), stdMat('#fafafa'), 0, 1.14, 0, Math.PI / 2); break;
      case 'fez': add(geo('cyl', 0.42, 0.55, 0.62), stdMat('#c62828', { roughness: 0.8 }), 0, 1.15, 0); add(geo('cyl', 0.02, 0.02, 0.4), stdMat('#212121'), 0.25, 1.3, 0, 0, 0, -0.6); add(geo('sphere', 0.07), stdMat('#ffb300'), 0.42, 1.18, 0); break;
      case 'paja': add(geo('cyl', 1.45, 1.45, 0.06), stdMat('#e6c36a', { roughness: 1 }), 0, 0.82, 0); add(geo('hemi', 0.66), stdMat('#e6c36a', { roughness: 1 }), 0, 0.84, 0, 0, 0, 0, 1, 0.8, 1); add(geo('cyl', 0.67, 0.67, 0.12), stdMat('#e53935'), 0, 0.9, 0); break;
      case 'lazo': { const m = stdMat('#ec407a', { roughness: 0.5 }); add(geo('sphere', 0.32), m, -0.32, 1.05, 0.15, 0, 0, 0.5, 1, 0.6, 0.5); add(geo('sphere', 0.32), m, 0.32, 1.05, 0.15, 0, 0, -0.5, 1, 0.6, 0.5); add(geo('sphere', 0.14), stdMat('#f8bbd0'), 0, 1.04, 0.2); break; }
      case 'gato': for (const s of [-1, 1]) { add(geo('cone', 0.32, 0.55), stdMat('#424242'), s * 0.55, 1.02, 0, 0, 0, -s * 0.35); add(geo('cone', 0.18, 0.32), stdMat('#f48fb1'), s * 0.53, 1.0, 0.1, 0, 0, -s * 0.35); } break;
      case 'conejo': for (const s of [-1, 1]) { add(geo('sphere', 0.22), stdMat('#fafafa', { roughness: 1 }), s * 0.32, 1.55, 0, 0, 0, -s * 0.15, 0.7, 2.4, 0.5); add(geo('sphere', 0.13), stdMat('#f8bbd0', { roughness: 1 }), s * 0.32, 1.55, 0.07, 0, 0, -s * 0.15, 0.6, 2.2, 0.3); } break;
      case 'oso': for (const s of [-1, 1]) { add(geo('sphere', 0.28), stdMat('#6d4c41', { roughness: 1 }), s * 0.62, 0.92, 0, 0, 0, 0, 1, 1, 0.6); add(geo('sphere', 0.15), stdMat('#d7ccc8', { roughness: 1 }), s * 0.62, 0.92, 0.12, 0, 0, 0, 1, 1, 0.4); } break;
      case 'flor': { add(geo('cyl', 0.03, 0.03, 0.35), stdMat('#558b2f'), 0.3, 1.05, 0, 0, 0, -0.3); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; add(geo('sphere', 0.13), stdMat('#ffffff', { roughness: 0.8 }), 0.4 + Math.cos(a) * 0.14, 1.24, Math.sin(a) * 0.14, 0, 0, 0, 1, 0.4, 1); } add(geo('sphere', 0.09), stdMat('#ffca28'), 0.4, 1.26, 0); break; }
      case 'policia': add(geo('cyl', 0.72, 0.62, 0.36), stdMat('#1a237e'), 0, 1.0, 0); add(geo('cyl', 0.62, 0.62, 0.1), stdMat('#111'), 0, 0.84, 0); add(geo('cyl', 0.5, 0.5, 0.05), stdMat('#111'), 0, 0.82, 0.55, 0.3, 0, 0, 1, 1, 0.8); add(geo('sphere', 0.1), stdMat('#ffc107', { metalness: 0.8, roughness: 0.3 }), 0, 1.02, 0.62); break;
      case 'pirata': { const m = stdMat('#212121', { roughness: 0.8 }); add(geo('cyl', 1.15, 1.15, 0.06), m, 0, 0.84, 0, 0, 0, 0, 1, 1, 0.55); add(geo('hemi', 0.66), m, 0, 0.86, 0, 0, 0, 0, 1.15, 0.9, 1); add(geo('cone', 0.5, 0.6), m, 0, 1.15, 0, 0, Math.PI / 2, Math.PI / 2, 1, 1, 0.5); add(geo('sphere', 0.12), stdMat('#fafafa'), 0, 1.15, 0.62, 0, 0, 0, 1, 1, 0.4); break; }
      case 'bruja': add(geo('cyl', 1.3, 1.3, 0.05), stdMat('#311b92'), 0, 0.82, 0); add(geo('cone', 0.62, 1.6), stdMat('#311b92'), 0.12, 1.62, 0, 0, 0, -0.18); add(geo('cyl', 0.64, 0.64, 0.14), stdMat('#7cb342'), 0, 0.9, 0); add(geo('box', 0.2, 0.18, 0.05), stdMat('#ffca28', { metalness: 0.8 }), 0, 0.9, 0.64); break;
      case 'bombero': add(geo('hemi', 1.05), stdMat('#d32f2f', { roughness: 0.35 }), 0, 0.15, 0); add(geo('cyl', 1.25, 1.25, 0.06), stdMat('#d32f2f', { roughness: 0.35 }), 0, 0.3, -0.15, 0, 0, 0, 1, 1, 1.15); add(geo('box', 0.36, 0.42, 0.06), stdMat('#ffc107', { metalness: 0.8, roughness: 0.3 }), 0, 0.85, 0.92, -0.35); break;
      case 'minero': { add(geo('hemi', 1.05), stdMat('#fdd835', { roughness: 0.4 }), 0, 0.12, 0); add(geo('cyl', 0.16, 0.16, 0.14), stdMat('#9e9e9e'), 0, 0.72, 0.88, Math.PI / 2 - 0.5); add(geo('circle', 0.13), stdMat('#ffffff', { emissive: new THREE.Color('#fff59d'), emissiveIntensity: 1.5 }), 0, 0.76, 0.96, -0.5); break; }
      case 'ushanka': { const m = stdMat('#795548', { roughness: 1 }); add(geo('hemi', 1.1), m, 0, 0.15, 0); for (const s of [-1, 1]) add(geo('box', 0.2, 0.7, 0.6), m, s * 1.02, 0.15, 0, 0, 0, s * 0.15); add(geo('cyl', 1.12, 1.12, 0.28), stdMat('#d7ccc8', { roughness: 1 }), 0, 0.42, 0); break; }
      case 'punk': { for (let k = 0; k < 7; k++) add(geo('cone', 0.13, 0.6), stdMat(['#e91e63', '#00e5ff', '#c6ff00'][k % 3]), 0, 1.15, -0.6 + k * 0.2, -0.6 + k * 0.2); break; }
      case 'laurel': { const m = stdMat('#7cb342', { roughness: 0.7 }); for (let k = 0; k < 15; k++) { const a = Math.PI * 0.08 + k / 14 * Math.PI * 0.84; add(geo('sphere', 0.13), m, Math.cos(a) * 0.86, 0.7 + Math.sin(k * 1.3) * 0.04, -Math.sin(a) * 0.62, 0, a, 0.5, 1.7, 0.45, 0.7); } break; }
      case 'pato': add(geo('sphere', 0.38), stdMat('#ffeb3b', { roughness: 0.4 }), 0, 1.25, -0.05, 0, 0, 0, 1, 0.8, 1.15); add(geo('sphere', 0.24), stdMat('#ffeb3b', { roughness: 0.4 }), 0, 1.62, 0.22); add(geo('cone', 0.1, 0.22), stdMat('#ff9800'), 0, 1.6, 0.5, Math.PI / 2); for (const s of [-1, 1]) add(geo('sphere', 0.04), stdMat('#111'), s * 0.1, 1.7, 0.4); break;
      case 'seta': add(geo('cyl', 0.2, 0.26, 0.38), stdMat('#fff3e0'), 0, 1.15, 0); add(geo('hemi', 0.62), stdMat('#e53935', { roughness: 0.5 }), 0, 1.3, 0, 0, 0, 0, 1, 0.75, 1); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; add(geo('sphere', 0.08), stdMat('#ffffff'), Math.cos(a) * 0.38, 1.6, Math.sin(a) * 0.38); } add(geo('sphere', 0.09), stdMat('#ffffff'), 0, 1.76, 0); break;
      case 'romano': { const m = stdMat('#ffb300', { metalness: 0.85, roughness: 0.3 }); add(geo('hemi', 1.06), m, 0, 0.1, 0); for (let k = 0; k < 9; k++) add(geo('box', 0.12, 0.42, 0.2), stdMat('#c62828', { roughness: 1 }), 0, 1.25, -0.8 + k * 0.2, -0.8 + k * 0.2); break; }
      case 'mago': { add(geo('cyl', 1.2, 1.2, 0.05), stdMat('#1a237e'), 0, 0.82, 0); add(geo('cone', 0.6, 1.7), stdMat('#283593'), 0, 1.68, 0); for (let k = 0; k < 6; k++) { const a = k * 1.7, h = 1.0 + k * 0.22, r = 0.55 - k * 0.075; add(geo('sphere', 0.07), stdMat('#ffeb3b', { emissive: new THREE.Color('#ffeb3b'), emissiveIntensity: 0.8 }), Math.cos(a) * r, h, Math.sin(a) * r); } break; }
      case 'tarta': { add(geo('cyl', 0.62, 0.62, 0.38), stdMat('#f8bbd0', { roughness: 0.8 }), 0, 1.08, 0); add(geo('cyl', 0.64, 0.64, 0.08), stdMat('#fafafa'), 0, 1.28, 0); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; add(geo('cyl', 0.035, 0.035, 0.28), stdMat(['#42a5f5', '#ffee58', '#66bb6a', '#ef5350', '#ab47bc'][k]), Math.cos(a) * 0.38, 1.46, Math.sin(a) * 0.38); add(geo('sphere', 0.05), stdMat('#ffca28', { emissive: new THREE.Color('#ff9800'), emissiveIntensity: 1.5 }), Math.cos(a) * 0.38, 1.64, Math.sin(a) * 0.38, 0, 0, 0, 1, 1.6, 1); } break; }
      case 'tiara': { const m = stdMat('#e0e0e0', { metalness: 1, roughness: 0.15 }); add(geo('torus', 0.78, 0.04, 28, Math.PI), m, 0, 0.72, 0, Math.PI / 2 - 0.2, 0, Math.PI); for (let k = 0; k < 5; k++) { const a = Math.PI * 0.2 + k / 4 * Math.PI * 0.6; add(geo('cone', 0.08, k === 2 ? 0.4 : 0.26), m, Math.cos(a) * 0.78, 0.86 + (k === 2 ? 0.08 : 0), Math.sin(a) * 0.62); add(geo('sphere', 0.06), stdMat(k === 2 ? '#e91e63' : '#40c4ff', { roughness: 0.1, metalness: 0.3 }), Math.cos(a) * 0.79, 0.78, Math.sin(a) * 0.64); } break; }
      case 'unicornio': { add(geo('cone', 0.17, 0.9), stdMat('#fff59d', { metalness: 0.4, roughness: 0.3 }), 0, 1.35, 0.45, 0.5); add(geo('torus', 0.13, 0.025), stdMat('#f48fb1'), 0, 1.15, 0.33, 0.5 + Math.PI / 2); add(geo('torus', 0.09, 0.022), stdMat('#81d4fa'), 0, 1.38, 0.47, 0.5 + Math.PI / 2); for (let k = 0; k < 5; k++) add(geo('sphere', 0.2), stdMat(['#f48fb1', '#ce93d8', '#81d4fa', '#a5d6a7', '#fff59d'][k], { roughness: 1 }), 0, 0.98 - k * 0.12, -0.35 - k * 0.12); break; }
      case 'nube': { const m = stdMat('#eceff1', { roughness: 1 }); for (const p of [[0, 1.75, 0, 0.42], [0.38, 1.7, 0, 0.32], [-0.38, 1.7, 0, 0.32], [0.18, 1.95, 0, 0.3], [-0.2, 1.92, 0.05, 0.28]]) add(geo('sphere', p[3]), m, p[0], p[1], p[2]); for (let k = 0; k < 7; k++) add(geo('cyl', 0.02, 0.02, 0.18), stdMat('#4fc3f7', { emissive: new THREE.Color('#29b6f6'), emissiveIntensity: 0.4 }), -0.4 + k * 0.13, 1.25 + (k % 3) * 0.08, (k % 2) * 0.12); break; }
      case 'astronauta': { add(geo('sphere', 1.32), new THREE.MeshStandardMaterial({ color: '#b3e5fc', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, depthWrite: false }), 0, 0, 0); add(geo('torus', 1.12, 0.12), stdMat('#eceff1', { roughness: 0.5 }), 0, -0.72, 0, Math.PI / 2); add(geo('cyl', 0.05, 0.05, 0.4), stdMat('#9e9e9e'), 0.55, 1.35, 0); add(geo('sphere', 0.08), stdMat('#ff1744', { emissive: new THREE.Color('#ff1744'), emissiveIntensity: 1 }), 0.55, 1.58, 0); break; }
      case 'murcielago': { const m = stdMat('#311b92', { roughness: 0.6 }); for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.8, 0.35, -0.55); w.rotation.set(0, s * 0.5, s * 0.35); g.add(w); for (let k = 0; k < 3; k++) { const o = new THREE.Mesh(geo('cone', 0.32, 0.9), m); o.position.set(s * (0.35 + k * 0.32), 0.15 - k * 0.12, 0); o.rotation.z = s * (1.9 + k * 0.25); o.scale.set(1, 1, 0.12); w.add(o); } } break; }
      case 'dragon': { const m = stdMat('#4a148c', { roughness: 0.4 }); for (const s of [-1, 1]) { add(geo('cone', 0.2, 0.75), m, s * 0.55, 1.1, -0.15, -0.5, 0, -s * 0.5); add(geo('cone', 0.12, 0.42), m, s * 0.82, 0.86, -0.1, -0.3, 0, -s * 1.0); } for (let k = 0; k < 5; k++) add(geo('cone', 0.1, 0.3), stdMat('#7b1fa2'), 0, 0.98 - k * 0.22, -0.45 - k * 0.18, -0.9 - k * 0.2); break; }
      case 'alas': { const m = stdMat('#ffffff', { roughness: 0.6, emissive: new THREE.Color('#fff8e1'), emissiveIntensity: 0.25 }); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) add(geo('sphere', 0.32 - k * 0.03), m, s * (0.85 + k * 0.28), 0.45 + k * 0.16 - k * k * 0.04, -0.55, 0, 0, s * (0.5 + k * 0.1), 1.6, 0.35, 0.25); add(geo('torus', 0.55, 0.06), stdMat('#ffe066', { emissive: new THREE.Color('#ffd54f'), emissiveIntensity: 1 }), 0, 1.5, 0, Math.PI / 2); break; }
      case 'planeta': { add(geo('sphere', 0.42), stdMat('#ff8a65', { roughness: 0.6 }), 0, 1.75, 0); const r = new THREE.Group(); r.position.set(0, 1.75, 0); r.rotation.x = 0.45; g.add(r); const ring = new THREE.Mesh(geo('torus', 0.66, 0.06, 40), stdMat('#ffe0b2', { roughness: 0.4 })); ring.rotation.x = Math.PI / 2; ring.scale.set(1, 1, 0.25); r.add(ring); const moon = new THREE.Mesh(geo('sphere', 0.1), stdMat('#cfd8dc')); moon.position.set(0.85, 0, 0); r.add(moon); g.userData.spin = r; break; }
      case 'arcoaureola': { const cols = ['#ff1744', '#ff9100', '#ffea00', '#00e676', '#2979ff', '#d500f9']; cols.forEach((col, k) => add(geo('torus', 0.45 + k * 0.07, 0.035), stdMat(col, { emissive: new THREE.Color(col), emissiveIntensity: 0.9 }), 0, 1.55 + k * 0.01, 0, Math.PI / 2)); break; }
      case 'diamantes': { const m = stdMat('#e0e0e0', { metalness: 1, roughness: 0.1 }); add(geo('cyl', 0.74, 0.74, 0.34, 24, true), m, 0, 1.0, 0); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; add(geo('cone', 0.12, 0.42), m, Math.cos(a) * 0.72, 1.34, Math.sin(a) * 0.72); add(geo('dodeca', 0.1), stdMat(['#40c4ff', '#e040fb', '#69f0ae', '#ffffff'][k % 4], { roughness: 0.05, metalness: 0.2, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.25 }), Math.cos(a) * 0.75, 1.0, Math.sin(a) * 0.75); } add(geo('dodeca', 0.2), stdMat('#ffffff', { roughness: 0.02, emissive: new THREE.Color('#b3e5fc'), emissiveIntensity: 0.6 }), 0, 1.62, 0); break; }
      case 'fuegocorona': { const m = stdMat('#ffb300', { metalness: 0.8, roughness: 0.25 }); add(geo('cyl', 0.72, 0.72, 0.3, 24, true), m, 0, 0.98, 0); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; add(geo('cone', 0.16, 0.55 + (k % 2) * 0.25), stdMat(k % 2 ? '#ff3d00' : '#ffea00', { emissive: new THREE.Color(k % 2 ? '#ff3d00' : '#ffab00'), emissiveIntensity: 1.6, transparent: true, opacity: 0.9 }), Math.cos(a) * 0.6, 1.4 + (k % 2) * 0.1, Math.sin(a) * 0.6); } break; }
      default: if (EXHAT[id]) EXHAT[id](add, g);
    }
    return g;
  }
  // ================================================================ caras dibujadas (cubren el frente de la bola)
  function drawFace(c, f, cx, cy, u) {
    if (!f || f.id === 'none') return;
    const X = (x) => cx + x * u, Y = (y) => cy + y * u, L = (w) => Math.max(1, w * u);
    const ink = '#161616';
    const fx = (n) => f.extra === n || f.ex2 === n || f.ex3 === n;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    const circle = (x, y, r, fill, stroke, lw) => { c.beginPath(); c.arc(X(x), Y(y), r * u, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = L(lw || 0.03); c.stroke(); } };
    const ell = (x, y, rx, ry, fill, rot) => { c.beginPath(); c.ellipse(X(x), Y(y), rx * u, ry * u, rot || 0, 0, TAU); c.fillStyle = fill; c.fill(); };
    const path = (pts, lw, col, close, fill) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); if (close) c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = col || ink; c.lineWidth = L(lw); c.stroke(); } };
    const arc = (x, y, r, a0, a1, lw, col) => { c.beginPath(); c.arc(X(x), Y(y), r * u, a0, a1); c.strokeStyle = col || ink; c.lineWidth = L(lw); c.stroke(); };
    const star = (x, y, r, col) => { c.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.45 : r, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(X(x + Math.cos(a) * rr), Y(y + Math.sin(a) * rr)); } c.closePath(); c.fillStyle = col; c.fill(); };
    const heart = (x, y, r, col) => { c.beginPath(); c.moveTo(X(x), Y(y + r * 0.9)); c.bezierCurveTo(X(x - r * 1.5), Y(y - r * 0.2), X(x - r * 0.6), Y(y - r * 1.2), X(x), Y(y - r * 0.4)); c.bezierCurveTo(X(x + r * 0.6), Y(y - r * 1.2), X(x + r * 1.5), Y(y - r * 0.2), X(x), Y(y + r * 0.9)); c.fillStyle = col; c.fill(); };
    const ex = 0.34, ey = -0.16;
    // detalles que van debajo de los ojos
    if (fx('warpaint')) { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) path([[s * 0.42, 0.06 + k * 0.09], [s * 0.72, 0.03 + k * 0.09]], 0.05, '#d50000'); }
    if (fx('tiger')) { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) path([[s * 0.95, -0.35 + k * 0.25], [s * 0.66, -0.25 + k * 0.25], [s * 0.82, -0.18 + k * 0.25]], 0.06, ink); }
    if (fx('circuit')) { c.globalAlpha = 0.85; for (let k = 0; k < 6; k++) { const yy = -0.5 + k * 0.2; path([[0.55, yy], [0.75, yy], [0.82, yy + 0.08]], 0.025, '#00e5ff'); circle(0.82, yy + 0.08, 0.025, '#00e5ff'); } c.globalAlpha = 1; }
    if (fx('rainbow')) { const cols = ['#ff1744', '#ff9100', '#ffea00', '#00e676', '#2979ff', '#d500f9']; cols.forEach((col, k) => arc(0, 0.9, 1.25 - k * 0.07, Math.PI * 1.15, Math.PI * 1.85, 0.07, col)); }
    if (fx('aura')) { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; star(Math.cos(a) * 0.95, Math.sin(a) * 0.62, 0.07, k % 2 ? '#ffd740' : '#e040fb'); } }
    if (fx('gold')) { path([[-0.6, 0.62], [0.6, 0.62]], 0.08, '#ffc107'); circle(0, 0.72, 0.11, '#ffc107', '#ff8f00', 0.03); }
    if (fx('mask')) { ell(0, -0.16, 0.95, 0.2, '#212121'); }
    if (fx('zorro')) { c.beginPath(); c.ellipse(X(-0.34), Y(-0.16), 0.25 * u, 0.17 * u, 0, 0, TAU); c.ellipse(X(0.34), Y(-0.16), 0.25 * u, 0.17 * u, 0, 0, TAU); c.fillStyle = '#212121'; c.fill(); path([[-0.1, -0.2], [0.1, -0.2]], 0.12, '#212121'); path([[-0.58, -0.18], [-0.85, -0.3]], 0.05, '#212121'); path([[0.58, -0.18], [0.85, -0.3]], 0.05, '#212121'); }
    if (fx('butterfly')) { for (const s of [-1, 1]) { ell(s * 0.5, -0.18, 0.36, 0.26, 'rgba(171,71,188,0.85)', s * 0.3); ell(s * 0.45, 0.12, 0.22, 0.16, 'rgba(236,64,122,0.85)', -s * 0.4); } }
    // detalles nuevos (exclusivos) que van debajo de los ojos
    if (fx('band')) { c.beginPath(); c.moveTo(X(-1.05), Y(-0.5)); c.quadraticCurveTo(X(0), Y(-0.62), X(1.05), Y(-0.5)); c.lineTo(X(1.05), Y(-0.38)); c.quadraticCurveTo(X(0), Y(-0.5), X(-1.05), Y(-0.38)); c.closePath(); c.fillStyle = '#d32f2f'; c.fill(); path([[0.75, -0.44], [0.98, -0.2], [1.05, -0.05]], 0.06, '#d32f2f'); path([[0.78, -0.44], [1.08, -0.3], [1.2, -0.2]], 0.05, '#b71c1c'); circle(0, -0.53, 0.07, '#cfd8dc', '#455a64', 0.02); }
    if (fx('flames')) for (const s2 of [-1, 1]) for (let k = 0; k < 3; k++) { const bx = s2 * (0.66 + k * 0.1), by = 0.25 - k * 0.22, h = 0.34 - k * 0.05; const g = c.createLinearGradient(0, Y(by), 0, Y(by - h)); g.addColorStop(0, '#ff3d00'); g.addColorStop(0.6, '#ffab00'); g.addColorStop(1, 'rgba(255,241,118,0.2)'); c.beginPath(); c.moveTo(X(bx - 0.09), Y(by)); c.quadraticCurveTo(X(bx - 0.1), Y(by - h * 0.6), X(bx + s2 * 0.04), Y(by - h)); c.quadraticCurveTo(X(bx + 0.11), Y(by - h * 0.5), X(bx + 0.09), Y(by)); c.closePath(); c.fillStyle = g; c.fill(); }
    if (fx('frost')) { c.strokeStyle = 'rgba(179,229,252,0.95)'; c.lineCap = 'round'; for (const q of [[-0.72, -0.5, 0.12], [0.7, -0.55, 0.1], [-0.62, 0.42, 0.08], [0.66, 0.38, 0.11], [0, -0.72, 0.08]]) { c.lineWidth = L(0.022); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; c.beginPath(); c.moveTo(X(q[0]), Y(q[1])); c.lineTo(X(q[0] + Math.cos(a) * q[2]), Y(q[1] + Math.sin(a) * q[2])); c.stroke(); const mx = q[0] + Math.cos(a) * q[2] * 0.6, my2 = q[1] + Math.sin(a) * q[2] * 0.6; for (const d of [-0.6, 0.6]) { c.beginPath(); c.moveTo(X(mx), Y(my2)); c.lineTo(X(mx + Math.cos(a + d) * q[2] * 0.35), Y(my2 + Math.sin(a + d) * q[2] * 0.35)); c.stroke(); } } } }
    if (fx('constellation')) { const pts = [[-0.78, -0.55], [-0.58, -0.7], [-0.4, -0.58], [-0.22, -0.74], [0.55, 0.45], [0.7, 0.3], [0.82, 0.48]]; c.globalAlpha = 0.85; path(pts.slice(0, 4), 0.012, '#b3e5fc'); path(pts.slice(4), 0.012, '#b3e5fc'); pts.forEach((q, k) => star(q[0], q[1], k % 2 ? 0.04 : 0.055, '#fffde7')); c.globalAlpha = 1; }
    if (fx('facepaint')) { const cols = ['#ff1744', '#ffea00', '#00e676', '#2979ff']; for (const s2 of [-1, 1]) cols.forEach((col, k) => path([[s2 * (0.5 + k * 0.06), 0.02 + k * 0.07], [s2 * (0.82 + k * 0.03), -0.08 + k * 0.07]], 0.045, col)); for (let k = 0; k < 5; k++) circle(-0.15 + k * 0.075, -0.55, 0.03, cols[k % 4]); }
    if (fx('flowers')) for (const q of [[-0.66, 0.16, 0.09, '#f48fb1'], [0.66, 0.16, 0.09, '#ce93d8'], [-0.5, -0.62, 0.07, '#fff176'], [0.58, -0.6, 0.06, '#81d4fa']]) { for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circle(q[0] + Math.cos(a) * q[2], q[1] + Math.sin(a) * q[2], q[2] * 0.7, q[3]); } circle(q[0], q[1], q[2] * 0.55, '#ffeb3b'); }
    if (fx('halo')) { c.save(); c.shadowColor = '#ffd740'; c.shadowBlur = 0.2 * u; c.beginPath(); c.ellipse(X(0), Y(-0.78), 0.42 * u, 0.1 * u, 0, 0, TAU); c.strokeStyle = '#ffd740'; c.lineWidth = L(0.06); c.stroke(); c.restore(); }
    // ojos
    const eye = (s, t) => {
      const x = s * ex, y = ey;
      switch (t) {
        case 'dot': circle(x, y, 0.07, ink); break;
        case 'round': circle(x, y, 0.15, '#fff', ink, 0.035); circle(x + 0.02, y + 0.02, 0.075, ink); circle(x + 0.05, y - 0.02, 0.025, '#fff'); break;
        case 'big': circle(x, y, 0.2, '#fff', ink, 0.035); circle(x, y + 0.02, 0.09, ink); circle(x + 0.04, y - 0.03, 0.03, '#fff'); break;
        case 'happy': arc(x, y + 0.06, 0.12, Math.PI * 1.1, Math.PI * 1.9, 0.055); break;
        case 'closed': arc(x, y - 0.03, 0.12, Math.PI * 0.15, Math.PI * 0.85, 0.05); break;
        case 'wink': if (s < 0) { circle(x, y, 0.15, '#fff', ink, 0.035); circle(x + 0.02, y + 0.02, 0.075, ink); } else path([[x - 0.12, y], [x + 0.12, y]], 0.055); break;
        case 'angry': circle(x, y + 0.02, 0.13, '#fff', ink, 0.035); circle(x - s * 0.02, y + 0.04, 0.065, ink); path([[x - s * 0.2, y - 0.2], [x + s * 0.13, y - 0.08]], 0.06); break;
        case 'spiral': { c.beginPath(); for (let a = 0; a < TAU * 2.5; a += 0.2) { const r = 0.012 * a; c.lineTo(X(x + Math.cos(a) * r), Y(y + Math.sin(a) * r)); } c.strokeStyle = ink; c.lineWidth = L(0.03); c.stroke(); break; }
        case 'x': path([[x - 0.1, y - 0.1], [x + 0.1, y + 0.1]], 0.055); path([[x + 0.1, y - 0.1], [x - 0.1, y + 0.1]], 0.055); break;
        case 'star': star(x, y, 0.17, '#ffca28'); star(x, y, 0.09, '#fff59d'); break;
        case 'heart': heart(x, y, 0.15, '#e91e63'); break;
        case 'money': circle(x, y, 0.15, '#2e7d32'); c.fillStyle = '#fff'; c.font = `bold ${0.22 * u}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', X(x), Y(y + 0.01)); break;
        case 'anime': ell(x, y, 0.15, 0.2, '#fff'); ell(x, y + 0.03, 0.11, 0.16, '#5e35b1'); ell(x, y + 0.05, 0.06, 0.09, ink); circle(x + 0.05, y - 0.06, 0.04, '#fff'); circle(x - 0.04, y + 0.09, 0.02, '#fff'); path([[x - s * 0.16, y - 0.2], [x + s * 0.12, y - 0.22]], 0.045); break;
        case 'cat': ell(x, y, 0.14, 0.12, '#cddc39'); ell(x, y, 0.03, 0.1, ink); break;
        case 'hollow': ell(x, y, 0.15, 0.17, ink); break;
        case 'galaxy': { const g = c.createRadialGradient(X(x), Y(y), 1, X(x), Y(y), 0.17 * u); g.addColorStop(0, '#fff'); g.addColorStop(0.3, '#e040fb'); g.addColorStop(0.7, '#3d5afe'); g.addColorStop(1, '#0d0628'); circle(x, y, 0.17, g); star(x - 0.05, y - 0.05, 0.035, '#fff'); break; }
        case 'alien': ell(x, y, 0.2, 0.13, ink, s * 0.5); circle(x + s * 0.06, y - 0.03, 0.03, '#fff'); break;
        case 'tiny': circle(x, y, 0.04, ink); break;
        case 'sparkle': circle(x, y, 0.19, ink); { const g = c.createLinearGradient(0, Y(y - 0.19), 0, Y(y + 0.19)); g.addColorStop(0, '#311b92'); g.addColorStop(1, '#7c4dff'); circle(x, y + 0.01, 0.15, g); } circle(x + 0.06, y - 0.07, 0.06, '#fff'); circle(x - 0.06, y + 0.07, 0.03, '#fff'); star(x + 0.07, y + 0.06, 0.04, '#fff'); break;
        case 'heartglasses': break;
        case 'hypno': for (let k = 4; k >= 1; k--) circle(x, y, 0.045 * k, k % 2 ? '#e040fb' : '#00e5ff'); circle(x, y, 0.03, ink); break;
        case 'moon': c.beginPath(); c.arc(X(x), Y(y), 0.15 * u, Math.PI * 0.15, Math.PI * 1.85); c.arc(X(x + 0.07), Y(y), 0.12 * u, Math.PI * 1.75, Math.PI * 0.25, true); c.closePath(); c.fillStyle = '#ffee58'; c.fill(); break;
        case 'gem': { c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + Math.PI / 6; c.lineTo(X(x + Math.cos(a) * 0.17), Y(y + Math.sin(a) * 0.17)); } c.closePath(); const g = c.createLinearGradient(X(x - 0.17), Y(y - 0.17), X(x + 0.17), Y(y + 0.17)); g.addColorStop(0, '#80d8ff'); g.addColorStop(0.5, '#e040fb'); g.addColorStop(1, '#304ffe'); c.fillStyle = g; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = L(0.02); c.stroke(); path([[x - 0.08, y - 0.08], [x + 0.02, y - 0.12], [x - 0.02, y - 0.02]], 0, null, true, 'rgba(255,255,255,0.85)'); break; }
        case 'starry': circle(x, y, 0.18, '#0d0628', '#fff', 0.025); for (let k = 0; k < 5; k++) star(x + Math.cos(k * 2.4) * 0.09, y + Math.sin(k * 2.4) * 0.09, 0.03 + (k % 2) * 0.015, k % 2 ? '#fff59d' : '#ffffff'); break;
        case 'laser': c.save(); c.shadowColor = '#ff1744'; c.shadowBlur = 0.3 * u; ell(x, y, 0.17, 0.08, '#ff1744'); ell(x, y, 0.1, 0.035, '#ffcdd2'); c.restore(); break;
        case 'rainbowEye': { circle(x, y, 0.17, '#fff', ink, 0.03); const cols = ['#ff1744', '#ff9100', '#ffea00', '#00e676', '#2979ff', '#d500f9']; cols.forEach((col, k) => { c.beginPath(); c.moveTo(X(x), Y(y + 0.01)); c.arc(X(x), Y(y + 0.01), 0.11 * u, k / 6 * TAU, (k + 1) / 6 * TAU); c.closePath(); c.fillStyle = col; c.fill(); }); circle(x, y + 0.01, 0.05, ink); circle(x + 0.04, y - 0.04, 0.03, '#fff'); break; }
        case 'dragon': { const g = c.createRadialGradient(X(x), Y(y), 1, X(x), Y(y), 0.17 * u); g.addColorStop(0, '#fff59d'); g.addColorStop(0.6, '#ff9100'); g.addColorStop(1, '#bf360c'); ell(x, y, 0.18, 0.14, g); ell(x, y, 0.035, 0.12, ink); circle(x + 0.06, y - 0.05, 0.025, '#fff'); break; }
        case 'nova': c.save(); c.shadowColor = '#ffffff'; c.shadowBlur = 0.3 * u; { const g = c.createRadialGradient(X(x), Y(y), 1, X(x), Y(y), 0.2 * u); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#80d8ff'); g.addColorStop(0.7, '#e040fb'); g.addColorStop(1, 'rgba(49,27,146,0.9)'); circle(x, y, 0.19, g); } c.restore(); c.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? 0.03 : 0.12, a = -Math.PI / 2 + k * Math.PI / 4; c.lineTo(X(x + Math.cos(a) * rr), Y(y + Math.sin(a) * rr)); } c.closePath(); c.fillStyle = '#fff'; c.fill(); break;
        case 'neon': c.save(); c.shadowColor = '#18ffff'; c.shadowBlur = 0.25 * u; circle(x, y, 0.15, null, '#18ffff', 0.06); circle(x, y, 0.06, '#e0ffff'); c.restore(); break;
        case 'flame': { const g = c.createLinearGradient(0, Y(y + 0.15), 0, Y(y - 0.22)); g.addColorStop(0, '#ff3d00'); g.addColorStop(0.5, '#ffab00'); g.addColorStop(1, '#fff59d'); c.beginPath(); c.moveTo(X(x), Y(y + 0.15)); c.quadraticCurveTo(X(x - 0.17), Y(y + 0.05), X(x - 0.04), Y(y - 0.24)); c.quadraticCurveTo(X(x + 0.02), Y(y - 0.08), X(x + 0.06), Y(y - 0.12)); c.quadraticCurveTo(X(x + 0.18), Y(y + 0.02), X(x), Y(y + 0.15)); c.fillStyle = g; c.fill(); circle(x, y + 0.04, 0.045, '#fffde7'); break; }
        case 'crystal': c.beginPath(); c.moveTo(X(x), Y(y - 0.18)); c.lineTo(X(x + 0.14), Y(y)); c.lineTo(X(x), Y(y + 0.16)); c.lineTo(X(x - 0.14), Y(y)); c.closePath(); c.fillStyle = '#4fc3f7'; c.fill(); c.strokeStyle = '#e1f5fe'; c.lineWidth = L(0.025); c.stroke(); c.beginPath(); c.moveTo(X(x - 0.02), Y(y - 0.12)); c.lineTo(X(x + 0.06), Y(y - 0.02)); c.lineTo(X(x - 0.03), Y(y - 0.02)); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fill(); circle(x, y + 0.02, 0.035, '#01579b'); break;
        case 'sharp': c.beginPath(); c.moveTo(X(x - s * 0.2), Y(y + 0.03)); c.quadraticCurveTo(X(x), Y(y - 0.13), X(x + s * 0.18), Y(y - 0.08)); c.quadraticCurveTo(X(x + s * 0.04), Y(y + 0.1), X(x - s * 0.2), Y(y + 0.03)); c.fillStyle = '#fff'; c.fill(); circle(x + s * 0.02, y - 0.01, 0.05, ink); circle(x + s * 0.035, y - 0.03, 0.015, '#fff'); path([[x - s * 0.22, y - 0.13], [x + s * 0.2, y - 0.2]], 0.045); break;
      }
    };
    switch (f.eyes) {
      case 'heartglasses': path([[-0.62, -0.18], [0.62, -0.18]], 0.04, '#ad1457'); for (const s2 of [-1, 1]) { heart(s2 * 0.32, -0.2, 0.2, '#ec407a'); c.globalAlpha = 0.6; heart(s2 * 0.32, -0.21, 0.13, '#f8bbd0'); c.globalAlpha = 1; } break;
      case 'sunglasses': path([[-0.62, -0.24], [0.62, -0.24]], 0.05); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(s * 0.08), Y(-0.26)); c.lineTo(X(s * 0.58), Y(-0.26)); c.quadraticCurveTo(X(s * 0.56), Y(0.02), X(s * 0.33), Y(0.02)); c.quadraticCurveTo(X(s * 0.1), Y(0.02), X(s * 0.08), Y(-0.26)); c.fillStyle = '#111'; c.fill(); path([[s * 0.42, -0.2], [s * 0.5, -0.12]], 0.025, 'rgba(255,255,255,0.6)'); } break;
      case 'glasses': for (const s of [-1, 1]) { circle(s * ex, ey, 0.16, 'rgba(255,255,255,0.35)', ink, 0.04); circle(s * ex, ey, 0.06, ink); } path([[-0.18, ey], [0.18, ey]], 0.04); break;
      case 'monocle': eye(-1, 'round'); circle(ex, ey, 0.17, 'rgba(255,255,255,0.3)', '#ffb300', 0.04); circle(ex, ey, 0.06, ink); path([[ex + 0.12, ey + 0.13], [ex + 0.18, ey + 0.55]], 0.015, '#ffb300'); break;
      case 'patch': eye(-1, 'round'); ell(ex, ey, 0.17, 0.15, ink); path([[-0.7, -0.45], [0.75, -0.05]], 0.03); break;
      case 'visor': c.beginPath(); c.roundRect(X(-0.6), Y(-0.3), 1.2 * u, 0.26 * u, 0.1 * u); c.fillStyle = '#263238'; c.fill(); for (const s of [-1, 1]) ell(s * 0.3, -0.17, 0.12, 0.05, '#00e5ff'); break;
      case 'cyborg': eye(-1, 'round'); circle(ex, ey, 0.17, '#37474f', '#90a4ae', 0.03); circle(ex, ey, 0.08, '#ff1744'); circle(ex, ey, 0.03, '#ffcdd2'); break;
      case 'cyclops': circle(0, -0.18, 0.24, '#fff', ink, 0.04); circle(0, -0.15, 0.11, '#43a047'); circle(0, -0.15, 0.055, ink); circle(0.05, -0.21, 0.035, '#fff'); break;
      case 'three': for (const p of [[-0.38, -0.08], [0.38, -0.08], [0, -0.34]]) { circle(p[0], p[1], 0.12, '#fff', ink, 0.03); circle(p[0], p[1] + 0.02, 0.055, ink); } break;
      default: if (f.eyes) { eye(-1, f.eyes); eye(1, f.eyes); }
    }
    // cejas
    if (f.brows === 'angry') for (const s of [-1, 1]) path([[s * 0.5, -0.4], [s * 0.18, -0.3]], 0.06);
    if (f.brows === 'sad') for (const s of [-1, 1]) path([[s * 0.48, -0.32], [s * 0.2, -0.4]], 0.05);
    if (f.brows === 'flat') for (const s of [-1, 1]) path([[s * 0.48, -0.38], [s * 0.2, -0.38]], 0.06);
    if (fx('lashes')) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) path([[s * (0.26 + k * 0.08), -0.06], [s * (0.24 + k * 0.1), -0.0]], 0.025);
    // boca
    const my = 0.3;
    switch (f.mouth) {
      case 'smile': arc(0, my - 0.12, 0.26, Math.PI * 0.18, Math.PI * 0.82, 0.06); break;
      case 'grin': c.beginPath(); c.moveTo(X(-0.32), Y(my - 0.04)); c.quadraticCurveTo(X(0), Y(my + 0.42), X(0.32), Y(my - 0.04)); c.closePath(); c.fillStyle = '#3e0d14'; c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(X(-0.4), Y(my - 0.06), 0.8 * u, 0.09 * u); ell(0, my + 0.2, 0.15, 0.09, '#e05470'); c.restore(); break;
      case 'teeth': c.beginPath(); c.roundRect(X(-0.24), Y(my - 0.02), 0.48 * u, 0.16 * u, 0.06 * u); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = ink; c.lineWidth = L(0.03); c.stroke(); for (const xx of [-0.08, 0.08]) path([[xx, my - 0.02], [xx, my + 0.14]], 0.02); break;
      case 'open': case 'scream': ell(0, my + 0.05, f.mouth === 'scream' ? 0.14 : 0.2, f.mouth === 'scream' ? 0.22 : 0.13, '#3e0d14'); break;
      case 'o': ell(0, my + 0.04, 0.08, 0.1, '#3e0d14'); break;
      case 'uwu': path([[-0.2, my], [-0.1, my + 0.1], [0, my], [0.1, my + 0.1], [0.2, my]], 0.05); break;
      case 'bubblegum': { const g = c.createRadialGradient(X(0.05), Y(my + 0.02), 1, X(0.1), Y(my + 0.08), 0.24 * u); g.addColorStop(0, '#fce4ec'); g.addColorStop(1, '#f06292'); circle(0.1, my + 0.08, 0.22, g, '#ec407a', 0.02); circle(0.02, my, 0.05, 'rgba(255,255,255,0.8)'); break; }
      case 'sing': ell(0, my + 0.06, 0.13, 0.15, '#3e0d14'); ell(0, my + 0.13, 0.08, 0.05, '#ef5370'); break;
      case 'heartSmile': arc(0, my - 0.12, 0.26, Math.PI * 0.18, Math.PI * 0.82, 0.06); heart(0.0, my + 0.12, 0.07, '#ff4081'); break;
      case 'neon': c.save(); c.shadowColor = '#ff4081'; c.shadowBlur = 0.25 * u; arc(0, my - 0.12, 0.26, Math.PI * 0.18, Math.PI * 0.82, 0.07, '#ff80ab'); c.restore(); break;
      case 'frown': arc(0, my + 0.22, 0.22, Math.PI * 1.2, Math.PI * 1.8, 0.06); break;
      case 'flat': path([[-0.2, my + 0.04], [0.2, my + 0.04]], 0.055); break;
      case 'smirk': path([[-0.18, my + 0.06], [0.08, my + 0.06], [0.24, my - 0.04]], 0.055); break;
      case 'wavy': path([[-0.26, my + 0.04], [-0.13, my - 0.02], [0, my + 0.06], [0.13, my - 0.02], [0.26, my + 0.04]], 0.045); break;
      case 'tongue': arc(0, my - 0.12, 0.26, Math.PI * 0.18, Math.PI * 0.82, 0.06); ell(0.06, my + 0.18, 0.1, 0.12, '#ef5370'); path([[0.06, my + 0.12], [0.06, my + 0.22]], 0.02, '#b71c1c'); break;
      case 'kiss': c.fillStyle = '#e91e63'; heart(0.02, my + 0.03, 0.09, '#e91e63'); break;
      case 'cat': arc(-0.09, my - 0.02, 0.09, Math.PI * 0.1, Math.PI * 0.95, 0.045); arc(0.09, my - 0.02, 0.09, Math.PI * 0.05, Math.PI * 0.9, 0.045); ell(0, my - 0.1, 0.05, 0.035, '#f06292'); break;
      case 'fangs': arc(0, my - 0.12, 0.26, Math.PI * 0.2, Math.PI * 0.8, 0.055); for (const s of [-1, 1]) path([[s * 0.12, my + 0.1], [s * 0.08, my + 0.22], [s * 0.04, my + 0.11]], 0.012, ink, true, '#fff'); break;
      case 'mustache': for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X(0), Y(my - 0.04)); c.quadraticCurveTo(X(s * 0.2), Y(my - 0.16), X(s * 0.36), Y(my + 0.02)); c.quadraticCurveTo(X(s * 0.2), Y(my - 0.02), X(0), Y(my + 0.04)); c.fillStyle = '#4e342e'; c.fill(); } arc(0, my + 0.04, 0.1, Math.PI * 0.2, Math.PI * 0.8, 0.035); break;
      case 'beard': c.beginPath(); c.moveTo(X(-0.55), Y(0.0)); c.quadraticCurveTo(X(-0.5), Y(0.72), X(0), Y(0.78)); c.quadraticCurveTo(X(0.5), Y(0.72), X(0.55), Y(0.0)); c.quadraticCurveTo(X(0), Y(0.28), X(-0.55), Y(0)); c.fillStyle = '#5d4037'; c.fill(); ell(0, my + 0.08, 0.12, 0.05, '#3e0d14'); break;
      case 'robot': c.beginPath(); c.roundRect(X(-0.28), Y(my - 0.04), 0.56 * u, 0.16 * u, 0.03 * u); c.fillStyle = '#263238'; c.fill(); for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#00e5ff' : '#18ffff'; c.fillRect(X(-0.24 + k * 0.1), Y(my), 0.06 * u, 0.08 * u); } break;
      case 'skull': for (let k = -3; k <= 3; k++) { c.fillStyle = '#fff'; c.strokeStyle = ink; c.lineWidth = L(0.02); c.fillRect(X(k * 0.07 - 0.03), Y(my), 0.06 * u, 0.1 * u); c.strokeRect(X(k * 0.07 - 0.03), Y(my), 0.06 * u, 0.1 * u); } path([[-0.04, 0.08], [0, 0.0], [0.04, 0.08]], 0.03, ink, true, ink); break;
      case 'scary': c.beginPath(); c.moveTo(X(-0.45), Y(my - 0.1)); c.quadraticCurveTo(X(0), Y(my + 0.45), X(0.45), Y(my - 0.1)); c.quadraticCurveTo(X(0), Y(my + 0.15), X(-0.45), Y(my - 0.1)); c.fillStyle = '#3e0d14'; c.fill(); for (let k = -3; k <= 3; k++) path([[k * 0.1 - 0.03, my + 0.06 + Math.abs(k) * -0.02], [k * 0.1, my + 0.15], [k * 0.1 + 0.03, my + 0.06 + Math.abs(k) * -0.02]], 0.01, '#fff', true, '#fff'); break;
    }
    // detalles encima
    if (fx('blush') || fx('lashes') || fx('gold')) for (const s of [-1, 1]) ell(s * 0.52, 0.12, 0.11, 0.06, 'rgba(255,82,120,0.45)');
    if (fx('freckles')) for (const s of [-1, 1]) for (const p of [[0.45, 0.05], [0.55, 0.1], [0.5, 0.15], [0.6, 0.04]]) circle(s * p[0], p[1], 0.018, 'rgba(121,85,72,0.85)');
    if (fx('tears')) for (const s of [-1, 1]) { path([[s * 0.34, -0.06], [s * 0.38, 0.35]], 0.06, '#4fc3f7'); circle(s * 0.38, 0.38, 0.05, '#4fc3f7'); }
    if (fx('sweat')) { c.beginPath(); c.moveTo(X(0.62), Y(-0.45)); c.quadraticCurveTo(X(0.72), Y(-0.3), X(0.66), Y(-0.25)); c.quadraticCurveTo(X(0.56), Y(-0.28), X(0.62), Y(-0.45)); c.fillStyle = '#4fc3f7'; c.fill(); }
    if (fx('zzz')) { c.fillStyle = ink; c.font = `bold ${0.16 * u}px Arial`; c.fillText('z', X(0.55), Y(-0.45)); c.font = `bold ${0.22 * u}px Arial`; c.fillText('Z', X(0.68), Y(-0.6)); }
    if (fx('clown')) { circle(0, 0.08, 0.1, '#e53935'); circle(-0.03, 0.05, 0.03, 'rgba(255,255,255,0.7)'); for (const s of [-1, 1]) path([[s * ex, ey - 0.28], [s * ex, ey - 0.2]], 0.05, '#1e88e5'); }
    if (fx('whiskers')) for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) path([[s * 0.28, 0.2 + k * 0.05], [s * 0.7, 0.14 + k * 0.1]], 0.02);
    if (fx('scar')) { path([[-0.5, -0.45], [-0.18, 0.1]], 0.035, '#b71c1c'); for (let k = 0; k < 4; k++) { const t = 0.15 + k * 0.22; const px = -0.5 + 0.32 * t, py = -0.45 + 0.55 * t; path([[px - 0.06, py + 0.02], [px + 0.06, py - 0.03]], 0.025, '#b71c1c'); } }
    if (fx('goatee')) path([[-0.06, 0.55], [0, 0.72], [0.06, 0.55]], 0.03, ink, true, ink);
    // detalles nuevos (exclusivos) encima de todo
    if (fx('stars')) for (const q of [[-0.8, -0.36, 0.07], [0.82, -0.3, 0.06], [-0.7, 0.4, 0.05], [0.74, 0.44, 0.07], [-0.3, -0.72, 0.05], [0.36, -0.74, 0.06]]) star(q[0], q[1], q[2], '#ffd740');
    if (fx('notes')) { c.fillStyle = '#5e35b1'; c.font = `bold ${0.22 * u}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♪', X(0.62), Y(-0.48)); c.font = `bold ${0.18 * u}px Arial`; c.fillText('♫', X(0.82), Y(-0.22)); c.fillText('♪', X(-0.74), Y(-0.42)); }
    if (fx('glitter')) { const rr = mulberry32(hashSeed(f.id.length * 31 + f.id.charCodeAt(2))); for (let k = 0; k < 26; k++) { const a = rr() * TAU, d = 0.5 + rr() * 0.45; circle(Math.cos(a) * d * 1.05, Math.sin(a) * d * 0.85, 0.008 + rr() * 0.016, ['#ffffff', '#fff59d', '#80d8ff', '#ff80ab'][k % 4]); } }
    if (fx('hearts')) for (const q of [[-0.7, -0.52, 0.07], [0.72, -0.48, 0.09], [-0.82, 0.3, 0.06], [0.62, 0.55, 0.06], [0.0, -0.66, 0.05]]) heart(q[0], q[1], q[2], q[2] > 0.065 ? '#ff4081' : '#f48fb1');
    if (fx('sparkle')) for (const q of [[-0.75, -0.5, 0.11], [0.78, -0.42, 0.08], [0.55, 0.6, 0.07], [-0.62, 0.5, 0.06]]) { c.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? q[2] * 0.22 : q[2], a = -Math.PI / 2 + k * Math.PI / 4; c.lineTo(X(q[0] + Math.cos(a) * rr), Y(q[1] + Math.sin(a) * rr)); } c.closePath(); c.fillStyle = '#fffde7'; c.fill(); }
    if (fx('crownmark')) { const gy = -0.5; c.beginPath(); c.moveTo(X(-0.24), Y(gy + 0.1)); c.lineTo(X(-0.24), Y(gy - 0.08)); c.lineTo(X(-0.12), Y(gy)); c.lineTo(X(0), Y(gy - 0.14)); c.lineTo(X(0.12), Y(gy)); c.lineTo(X(0.24), Y(gy - 0.08)); c.lineTo(X(0.24), Y(gy + 0.1)); c.closePath(); c.fillStyle = '#ffc107'; c.fill(); c.strokeStyle = '#ff8f00'; c.lineWidth = L(0.02); c.stroke(); for (const xx of [-0.24, 0, 0.24]) circle(xx, xx ? gy - 0.09 : gy - 0.15, 0.03, '#e53935'); }
    c.restore();
  }
  const faceTexCache = {};
  function faceTexture(id) {
    if (faceTexCache[id]) return faceTexCache[id];
    const f = FACES.find(x => x.id === id); if (!f || f.id === 'none') return null;
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
    drawFace(c, f, 256, 256, 260);   // centro de la cara en u = 0.25 (frente de la esfera)
    return (faceTexCache[id] = canvasTex(cv));
  }

  // ================================================================ pinturas de la bola
  const paintTexCache = {};
  function paintTexture(p) {
    if (!p.pat) return null;
    if (paintTexCache[p.id]) return paintTexCache[p.id];
    const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    const rnd = mulberry32(hashSeed(p.id.length * 977 + p.id.charCodeAt(0)));
    c.fillStyle = p.col; c.fillRect(0, 0, W, H);
    const c2 = p.c2 || '#000';
    const blob = (x, y, r, col) => { c.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, rr = r * (0.7 + rnd() * 0.5); c.lineTo(x + Math.cos(a) * rr * 1.6, y + Math.sin(a) * rr); } c.closePath(); c.fillStyle = col; c.fill(); };
    const starAt = (x, y, r, col) => { c.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.45 : r, a = -Math.PI / 2 + k * Math.PI / 5; c.lineTo(x + Math.cos(a) * rr * 1.4, y + Math.sin(a) * rr); } c.closePath(); c.fillStyle = col; c.fill(); };
    switch (p.pat) {
      case 'stripes': c.fillStyle = c2; for (let y = 0; y < H; y += 64) c.fillRect(0, y, W, 32); break;
      case 'segments': c.fillStyle = c2; for (let x = 0; x < W; x += 128) c.fillRect(x, 0, 40, H); break;
      case 'dots': c.fillStyle = c2; for (let y = 32; y < H; y += 64) for (let x = (y / 64 % 2) * 40 + 20; x < W; x += 80) { c.beginPath(); c.ellipse(x, y, 22, 16, 0, 0, TAU); c.fill(); } break;
      case 'check': c.fillStyle = c2; for (let y = 0; y < H; y += 64) for (let x = 0; x < W; x += 64) if (((x + y) / 64) % 2 === 0) c.fillRect(x, y, 64, 64); break;
      case 'gradient': { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p.col); g.addColorStop(1, c2); c.fillStyle = g; c.fillRect(0, 0, W, H); break; }
      case 'basket': c.strokeStyle = c2; c.lineWidth = 10; c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); for (const x of [W / 4, 3 * W / 4]) { c.moveTo(x, 0); c.lineTo(x, H); } c.stroke(); for (const x of [0, W / 2]) { c.beginPath(); c.ellipse(x + W / 4, H / 2, W / 6, H / 2.2, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); } break;
      case 'tennis': c.strokeStyle = c2; c.lineWidth = 16; c.beginPath(); for (let x = 0; x <= W; x += 8) { const y = H / 2 + Math.sin(x / W * TAU * 2) * H * 0.28; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); break;
      case 'soccer': c.fillStyle = c2; for (let y = 64; y < H; y += 128) for (let x = (y / 128 % 1) ? 0 : 64; x < W; x += 128) { c.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; c.lineTo(x + ((y / 64) % 2 ? 0 : 64) + Math.cos(a) * 34, y + Math.sin(a) * 30); } c.closePath(); c.fill(); } break;
      case 'eight': c.fillStyle = c2; c.beginPath(); c.ellipse(256, 256, 70, 70, 0, 0, TAU); c.fill(); c.fillStyle = '#111'; c.font = 'bold 90px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('8', 256, 262); break;
      case 'zebra': c.fillStyle = c2; for (let x = 0; x < W; x += 70) { c.beginPath(); c.moveTo(x, 0); for (let y = 0; y <= H; y += 32) c.lineTo(x + Math.sin(y * 0.03 + x) * 22 + 10, y); for (let y = H; y >= 0; y -= 32) c.lineTo(x + Math.sin(y * 0.03 + x) * 22 + 34 + Math.cos(y * 0.05) * 8, y); c.fill(); } break;
      case 'cow': for (let k = 0; k < 14; k++) blob(rnd() * W, rnd() * H, 30 + rnd() * 40, c2); break;
      case 'leopard': for (let k = 0; k < 90; k++) { const x = rnd() * W, y = rnd() * H; c.strokeStyle = c2; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 12 + rnd() * 6, rnd() * 3, rnd() * 3 + 4); c.stroke(); } break;
      case 'camo': for (const col of [c2, '#8d6e63', '#2e3b18']) for (let k = 0; k < 18; k++) blob(rnd() * W, rnd() * H, 26 + rnd() * 30, col); break;
      case 'hearts': for (let y = 40; y < H; y += 80) for (let x = 40 + (y / 80 % 2) * 50; x < W; x += 100) { c.fillStyle = c2; c.beginPath(); c.moveTo(x, y + 18); c.bezierCurveTo(x - 36, y - 4, x - 14, y - 30, x, y - 10); c.bezierCurveTo(x + 14, y - 30, x + 36, y - 4, x, y + 18); c.fill(); } break;
      case 'stars': for (let k = 0; k < 70; k++) starAt(rnd() * W, rnd() * H, 8 + rnd() * 12, c2); break;
      case 'marble': c.strokeStyle = c2; for (let k = 0; k < 26; k++) { c.lineWidth = 1 + rnd() * 4; c.globalAlpha = 0.4 + rnd() * 0.5; c.beginPath(); let x = rnd() * W, y = rnd() * H; c.moveTo(x, y); for (let q = 0; q < 14; q++) { x += 30 + rnd() * 40; y += (rnd() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; break;
      case 'wood': for (let y = 0; y < H; y += 6) { c.fillStyle = `rgba(80,45,20,${0.08 + 0.12 * Math.abs(Math.sin(y * 0.11) + Math.sin(y * 0.031))})`; c.fillRect(0, y, W, 6); } break;
      case 'rainbow': { const cols = ['#ff1744', '#ff9100', '#ffea00', '#00e676', '#2979ff', '#d500f9']; cols.forEach((col, k) => { c.fillStyle = col; c.fillRect(0, k * H / 6, W, H / 6 + 1); }); break; }
      case 'pearl': { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fff8f0'); g.addColorStop(0.3, '#fce4ec'); g.addColorStop(0.6, '#e3f2fd'); g.addColorStop(1, '#fff8f0'); c.fillStyle = g; c.fillRect(0, 0, W, H); break; }
      case 'candy': c.fillStyle = c2; for (let x = -H; x < W; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 45, 0); c.lineTo(x + 45 + H, H); c.lineTo(x + H, H); c.fill(); } break;
      case 'carbon': for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) { c.fillStyle = ((x + y) / 16) % 2 ? c2 : p.col; c.fillRect(x, y, 16, 16); c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(x, y, 16, 3); } break;
      case 'ice': c.strokeStyle = c2; for (let k = 0; k < 40; k++) { c.lineWidth = 1 + rnd() * 3; c.globalAlpha = 0.5; const x = rnd() * W, y = rnd() * H; c.beginPath(); for (let q = 0; q < 6; q++) { const a = q / 6 * TAU; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); } c.stroke(); } c.globalAlpha = 1; break;
      case 'lava': c.strokeStyle = c2; c.lineCap = 'round'; for (let k = 0; k < 40; k++) { c.lineWidth = 4 + rnd() * 8; c.beginPath(); let x = rnd() * W, y = rnd() * H; c.moveTo(x, y); for (let q = 0; q < 5; q++) { x += (rnd() - 0.5) * 120; y += (rnd() - 0.5) * 80; c.lineTo(x, y); } c.stroke(); } break;
      case 'galaxy': { for (let k = 0; k < 6; k++) { const x = rnd() * W, y = rnd() * H, g = c.createRadialGradient(x, y, 1, x, y, 160); g.addColorStop(0, k % 2 ? 'rgba(224,64,251,0.7)' : 'rgba(61,90,254,0.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } for (let k = 0; k < 400; k++) { c.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.6})`; c.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2.5, 1 + rnd() * 2.5); } break; }
      case 'watercolor': { const cols = ['rgba(255,138,128,0.35)', 'rgba(128,216,255,0.35)', 'rgba(255,229,127,0.35)', 'rgba(185,246,202,0.35)', 'rgba(234,128,252,0.35)']; for (let k = 0; k < 60; k++) { const x = rnd() * W, y = rnd() * H, r = 40 + rnd() * 90; c.fillStyle = cols[k % cols.length]; c.beginPath(); for (let q = 0; q < 14; q++) { const a = q / 14 * TAU, rr = r * (0.75 + rnd() * 0.4); c.lineTo(x + Math.cos(a) * rr * 1.5, y + Math.sin(a) * rr); } c.closePath(); c.fill(); } break; }
      case 'pixel': { const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb', '#ffffff', '#ff6e40']; for (let y = 0; y < H; y += 32) for (let x = 0; x < W; x += 32) { c.fillStyle = cols[Math.floor(rnd() * cols.length)]; c.fillRect(x, y, 32, 32); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x, y, 32, 5); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x, y + 27, 32, 5); } break; }
      case 'strawberry': { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff5252'); g.addColorStop(1, '#b71c1c'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let y = 20; y < H; y += 46) for (let x = (y / 46 % 2) * 28 + 14; x < W; x += 56) { c.fillStyle = c2; c.beginPath(); c.ellipse(x, y, 5, 8, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(x - 14, y - 12, 6, 0, TAU); c.fill(); } c.fillStyle = '#43a047'; for (let x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 30, 46); c.lineTo(x + 60, 0); c.fill(); } break; }
      case 'donut': { c.fillStyle = c2; c.fillRect(0, H * 0.62, W, H); c.fillStyle = p.col; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, H * 0.6); for (let x = W; x >= 0; x -= 40) c.quadraticCurveTo(x - 10, H * (0.66 + rnd() * 0.08), x - 20, H * 0.6); c.closePath(); c.fill(); const cols = ['#ffeb3b', '#40c4ff', '#ffffff', '#69f0ae', '#e040fb', '#ff5252']; for (let k = 0; k < 260; k++) { const x = rnd() * W, y = rnd() * H * 0.56, a = rnd() * Math.PI; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = cols[k % cols.length]; c.fillRect(-9, -2.5, 18, 5); c.restore(); } break; }
      case 'citrus': { c.fillStyle = p.col; c.fillRect(0, 0, W, H); for (let y = 64; y < H; y += 128) for (let x = (y / 128 % 1) * 64 + 64; x < W + 64; x += 128) { const xx = x + ((y - 64) / 128 % 2) * 64; c.fillStyle = '#ff8f00'; c.beginPath(); c.arc(xx, y, 54, 0, TAU); c.fill(); c.fillStyle = c2; c.beginPath(); c.arc(xx, y, 48, 0, TAU); c.fill(); for (let k = 0; k < 10; k++) { const a0 = k / 10 * TAU + 0.05, a1 = (k + 1) / 10 * TAU - 0.05; c.fillStyle = '#ffca28'; c.beginPath(); c.moveTo(xx, y); c.arc(xx, y, 42, a0, a1); c.closePath(); c.fill(); } c.fillStyle = '#fff8e1'; c.beginPath(); c.arc(xx, y, 6, 0, TAU); c.fill(); } break; }
      case 'mosaic': { const cols = ['#1565c0', '#00838f', '#f9a825', '#c62828', '#6a1b9a', '#2e7d32', '#ef6c00']; for (let y = 0; y < H; y += 24) for (let x = 0; x < W; x += 24) { const j = (rnd() - 0.5) * 4; c.fillStyle = cols[Math.floor((Math.sin(x * 0.02) + Math.cos(y * 0.03) + 2) * 1.7 + rnd() * 1.2) % cols.length]; c.fillRect(x + 2 + j, y + 2 + j, 20, 20); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(x + 2 + j, y + 2 + j, 20, 4); } break; }
      case 'tiedye': { const cx = W * 0.25, cy = H / 2; for (let r = 700; r > 0; r -= 6) { for (let k = 0; k < 2; k++) { const ox = k ? W / 2 : 0; c.beginPath(); for (let a = 0; a <= TAU + 0.01; a += 0.08) { const rr = r * (1 + 0.12 * Math.sin(a * 6 + r * 0.04)); c.lineTo(cx + ox + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9); } c.fillStyle = `hsl(${(r * 1.1) % 360},90%,62%)`; c.fill(); } } break; }
      case 'geo': { const cols = ['#ffab91', '#80cbc4', '#fff59d', '#b39ddb', '#90caf9', '#f48fb1']; for (let y = 0; y < H; y += 64) for (let x = 0; x < W; x += 64) { const t = Math.floor(rnd() * 4); c.fillStyle = cols[Math.floor(rnd() * cols.length)]; c.beginPath(); if (t === 0) { c.moveTo(x, y); c.lineTo(x + 64, y); c.lineTo(x, y + 64); } else if (t === 1) { c.arc(x + 32, y + 32, 26, 0, TAU); } else if (t === 2) { c.moveTo(x + 64, y); c.lineTo(x + 64, y + 64); c.lineTo(x, y + 64); } else { c.arc(x, y, 64, 0, Math.PI / 2); c.lineTo(x, y); } c.fill(); } break; }
      case 'waves': { const cols = ['#ff7043', '#ffca28', '#26c6da', '#ab47bc', '#ec407a']; for (let k = 0; k < 16; k++) { c.fillStyle = cols[k % cols.length]; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, k * 34 + Math.sin(x / W * TAU * 3 + k * 0.6) * 18); c.lineTo(W, H); c.closePath(); c.fill(); } break; }
      case 'tiger': { c.fillStyle = '#ffe0b2'; c.fillRect(0, H * 0.75, W, H); c.fillStyle = c2; for (let x = 0; x < W; x += 46 + rnd() * 30) { const w = 10 + rnd() * 14, y0 = rnd() * H * 0.2; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + 30, H * 0.35, x + 6, H * (0.6 + rnd() * 0.3)); c.lineTo(x + w, H * (0.55 + rnd() * 0.2)); c.quadraticCurveTo(x + 30 + w, H * 0.3, x + w * 1.5, y0); c.closePath(); c.fill(); } break; }
      case 'giraffe': { const pts = []; for (let k = 0; k < 60; k++) pts.push([rnd() * W, rnd() * H]); const img = c.createImageData(W, H), d = img.data; const n2 = parseInt(c2.slice(1), 16), n1 = parseInt(p.col.slice(1), 16); for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { let b1 = 1e9, b2 = 1e9; for (const q of pts) { let dx = Math.abs(q[0] - x); dx = Math.min(dx, W - dx); const dd = dx * dx + (q[1] - y) * (q[1] - y); if (dd < b1) { b2 = b1; b1 = dd; } else if (dd < b2) b2 = dd; } const n = Math.sqrt(b2) - Math.sqrt(b1) < 9 ? n1 : n2; for (const o of [(y * W + x) * 4, (y * W + x + 1) * 4, ((y + 1) * W + x) * 4, ((y + 1) * W + x + 1) * 4]) { d[o] = (n >> 16) & 255; d[o + 1] = (n >> 8) & 255; d[o + 2] = n & 255; d[o + 3] = 255; } } c.putImageData(img, 0, 0); break; }
      case 'verdigris': { for (let k = 0; k < 90; k++) { const x = rnd() * W, y = rnd() * H, r = 20 + rnd() * 60, g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(77,182,172,0.85)'); g.addColorStop(1, 'rgba(77,182,172,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } for (let k = 0; k < 300; k++) { c.fillStyle = `rgba(255,224,178,${rnd() * 0.25})`; c.fillRect(rnd() * W, rnd() * H, 2, 2); } break; }
      case 'peacock': { for (let y = 0; y < H + 60; y += 56) for (let x = ((y / 56) % 2) * 40 - 40; x < W + 40; x += 80) { const g = c.createRadialGradient(x, y, 2, x, y, 46); g.addColorStop(0, '#1a237e'); g.addColorStop(0.25, '#304ffe'); g.addColorStop(0.45, '#00bfa5'); g.addColorStop(0.65, '#ffd54f'); g.addColorStop(0.8, '#2e7d32'); g.addColorStop(1, 'rgba(0,77,64,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 38, 46, 0, 0, TAU); c.fill(); } c.strokeStyle = 'rgba(178,223,219,0.25)'; c.lineWidth = 1; for (let x = 0; x < W; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 30, H); c.stroke(); } break; }
      case 'velvet': { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#6a1b9a'); g.addColorStop(0.5, p.col); g.addColorStop(1, '#311b92'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = c2; c.lineWidth = 3; for (let y = 64; y < H; y += 128) for (let x = 64 + ((y - 64) / 128 % 2) * 64; x < W; x += 128) { c.beginPath(); for (let a = 0; a < TAU * 2; a += 0.1) { const r = 6 + a * 4.5; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8); } c.stroke(); c.beginPath(); for (let a = 0; a < TAU * 2; a += 0.1) { const r = 6 + a * 4.5; c.lineTo(x - Math.cos(a) * r, y - Math.sin(a) * r * 0.8); } c.stroke(); c.fillStyle = c2; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); } break; }
      case 'neongrid': { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b0057'); g.addColorStop(0.5, '#12002b'); g.addColorStop(1, '#ff2fb0'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = '#ff4fd8'; c.shadowColor = '#ff4fd8'; c.shadowBlur = 10; c.lineWidth = 3; for (let y = 0; y < H; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.strokeStyle = '#00e5ff'; c.shadowColor = '#00e5ff'; for (let x = 0; x < W; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } c.shadowBlur = 0; break; }
      case 'planets': { for (let k = 0; k < 400; k++) { c.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`; c.fillRect(rnd() * W, rnd() * H, 1.5, 1.5); } const pl = [['#ffb74d', '#e65100', 46, true], ['#4fc3f7', '#01579b', 30], ['#e57373', '#b71c1c', 22], ['#fff176', '#f57f17', 60], ['#ce93d8', '#4a148c', 34, true], ['#a5d6a7', '#1b5e20', 26]]; pl.forEach((q, k) => { const x = (k + 0.5) / pl.length * W, y = H * (0.3 + (k % 2) * 0.4), g = c.createRadialGradient(x - q[2] * 0.3, y - q[2] * 0.3, 2, x, y, q[2]); g.addColorStop(0, q[0]); g.addColorStop(1, q[1]); c.fillStyle = g; c.beginPath(); c.arc(x, y, q[2], 0, TAU); c.fill(); if (q[3]) { c.strokeStyle = 'rgba(255,224,178,0.8)'; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y, q[2] * 1.8, q[2] * 0.45, -0.3, 0, TAU); c.stroke(); } }); break; }
      case 'bluefire': { c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 160; k++) { const x = rnd() * W, y = H * (0.3 + rnd() * 0.75), h = 60 + rnd() * 140, w = 14 + rnd() * 24, g = c.createLinearGradient(0, y, 0, y - h); g.addColorStop(0, 'rgba(41,121,255,0.55)'); g.addColorStop(0.5, 'rgba(0,229,255,0.4)'); g.addColorStop(1, 'rgba(224,247,250,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.6, y - h * 0.6, x + (rnd() - 0.5) * w, y - h); c.quadraticCurveTo(x + w * 0.6, y - h * 0.5, x + w, y); c.closePath(); c.fill(); } c.globalCompositeOperation = 'source-over'; break; }
      case 'emerald': { for (let y = 0; y < H; y += 40) for (let x = 0; x < W; x += 40) { const sh = 0.55 + rnd() * 0.45; c.fillStyle = `rgb(${Math.floor(20 * sh)},${Math.floor(200 * sh)},${Math.floor(83 * sh)})`; c.beginPath(); c.moveTo(x + 20, y); c.lineTo(x + 40, y + 20); c.lineTo(x + 20, y + 40); c.lineTo(x, y + 20); c.closePath(); c.fill(); c.strokeStyle = 'rgba(200,255,220,0.6)'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(x + 20, y + 3); c.lineTo(x + 30, y + 13); c.lineTo(x + 20, y + 16); c.closePath(); c.fill(); } break; }
      case 'liquid': { for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 4) { const v = Math.sin(x * 0.012 + Math.sin(y * 0.02) * 2.2) + Math.cos(y * 0.015 + Math.sin(x * 0.008) * 2); c.fillStyle = `hsl(${(v * 90 + 360) % 360},85%,70%)`; c.fillRect(x, y, 4, 2); } break; }
      case 'neutron': { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05001a'); g.addColorStop(0.5, '#1a0050'); g.addColorStop(1, '#05001a'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { const x = (k + 0.5) / 3 * W, y = H / 2, gr = c.createRadialGradient(x, y, 1, x, y, 150); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.15, 'rgba(128,216,255,0.9)'); gr.addColorStop(0.5, 'rgba(124,77,255,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - 150, y - 150, 300, 300); c.strokeStyle = 'rgba(128,216,255,0.55)'; c.lineWidth = 4; for (let q = 0; q < 12; q++) { const a = q / 12 * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * 20, y + Math.sin(a) * 20); c.lineTo(x + Math.cos(a) * 160, y + Math.sin(a) * 160); c.stroke(); } } for (let k = 0; k < 300; k++) { c.fillStyle = `rgba(255,255,255,${rnd()})`; c.fillRect(rnd() * W, rnd() * H, 2, 2); } c.globalCompositeOperation = 'source-over'; break; }
      case 'nebula': { const cols = ['rgba(224,64,251,0.55)', 'rgba(61,90,254,0.55)', 'rgba(0,229,255,0.45)', 'rgba(255,64,129,0.5)', 'rgba(124,77,255,0.5)']; for (let k = 0; k < 16; k++) { const x = rnd() * W, y = rnd() * H, r = 90 + rnd() * 170, g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, cols[k % cols.length]); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } for (let k = 0; k < 600; k++) { c.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`; const r = rnd() < 0.05 ? 3 : 1 + rnd() * 1.5; c.fillRect(rnd() * W, rnd() * H, r, r); } for (let k = 0; k < 14; k++) starAt(rnd() * W, rnd() * H, 5 + rnd() * 5, '#ffffff'); break; }
      case 'opal': { const cols = ['#ff80ab', '#80d8ff', '#b9f6ca', '#ffff8d', '#ea80fc', '#84ffff']; for (let k = 0; k < 70; k++) { const x = rnd() * W, y = rnd() * H, r = 30 + rnd() * 80, g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, cols[k % cols.length] + 'cc'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } c.globalAlpha = 0.35; for (let k = 0; k < 40; k++) { c.strokeStyle = cols[k % cols.length]; c.lineWidth = 2 + rnd() * 5; c.beginPath(); let x = rnd() * W, y = rnd() * H; c.moveTo(x, y); for (let q = 0; q < 4; q++) { x += (rnd() - 0.5) * 140; y += (rnd() - 0.5) * 90; c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; break; }
      case 'magma': { c.lineCap = 'round'; c.lineJoin = 'round'; for (let pass = 0; pass < 2; pass++) for (let k = 0; k < 34; k++) { c.strokeStyle = pass ? '#fff176' : c2; c.lineWidth = pass ? 2 + rnd() * 2 : 7 + rnd() * 9; c.shadowColor = '#ff3d00'; c.shadowBlur = pass ? 0 : 18; c.beginPath(); let x = rnd() * W, y = rnd() * H; c.moveTo(x, y); for (let q = 0; q < 6; q++) { x += (rnd() - 0.5) * 130; y += (rnd() - 0.5) * 80; c.lineTo(x, y); } c.stroke(); } c.shadowBlur = 0; break; }
      case 'prism': { for (let y = 0; y < H; y += 64) for (let x = -32; x < W; x += 64) for (let t = 0; t < 2; t++) { const ox = x + ((y / 64) % 2) * 32; c.beginPath(); if (t) { c.moveTo(ox, y); c.lineTo(ox + 64, y); c.lineTo(ox + 32, y + 64); } else { c.moveTo(ox + 32, y + 64); c.lineTo(ox + 96, y + 64); c.lineTo(ox + 64, y); } c.closePath(); const h = (ox / W * 300 + y / H * 120 + rnd() * 40) % 360; c.fillStyle = `hsla(${h},90%,${80 + rnd() * 12}%,0.95)`; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2; c.stroke(); } break; }
      case 'sakura': { const branch = '#6d4c41'; c.strokeStyle = branch; c.lineCap = 'round'; for (let k = 0; k < 7; k++) { c.lineWidth = 5 + rnd() * 5; c.beginPath(); let x = rnd() * W, y = rnd() * H; c.moveTo(x, y); for (let q = 0; q < 4; q++) { x += 40 + rnd() * 70; y += (rnd() - 0.5) * 70; c.lineTo(x, y); } c.stroke(); } for (let k = 0; k < 60; k++) { const x = rnd() * W, y = rnd() * H, r = 9 + rnd() * 10; for (let q = 0; q < 5; q++) { const a = q / 5 * TAU + k; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.6, r * 0.62, r * 0.42, a, 0, TAU); c.fillStyle = q % 2 ? '#ffc1d9' : c2; c.fill(); } c.beginPath(); c.arc(x, y, r * 0.28, 0, TAU); c.fillStyle = '#ffeb3b'; c.fill(); } break; }
      case 'deepsea': { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a3d8f'); g.addColorStop(0.5, p.col); g.addColorStop(1, '#00040f'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let k = 0; k < 18; k++) { c.strokeStyle = 'rgba(128,216,255,0.12)'; c.lineWidth = 10 + rnd() * 20; c.beginPath(); const x = rnd() * W; c.moveTo(x, 0); c.lineTo(x + 60, H * 0.6); c.stroke(); } for (let k = 0; k < 140; k++) { const x = rnd() * W, y = rnd() * H, r = 2 + rnd() * 6, col = rnd() < 0.5 ? '0,229,255' : (rnd() < 0.5 ? '118,255,3' : '234,128,252'), gr = c.createRadialGradient(x, y, 0, x, y, r * 3); gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gr; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); } for (let k = 0; k < 6; k++) { const x = rnd() * W, y = H * 0.3 + rnd() * H * 0.5; c.fillStyle = 'rgba(255,128,171,0.35)'; c.beginPath(); c.ellipse(x, y, 26, 18, 0, Math.PI, TAU); c.fill(); c.strokeStyle = 'rgba(255,128,171,0.3)'; c.lineWidth = 2; for (let q = -2; q <= 2; q++) { c.beginPath(); c.moveTo(x + q * 9, y); c.quadraticCurveTo(x + q * 9 + 8, y + 30, x + q * 9, y + 55); c.stroke(); } } break; }
      case 'hammered': { for (let k = 0; k < 700; k++) { const x = rnd() * W, y = rnd() * H, r = 10 + rnd() * 18, g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.7, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,60,50,0.18)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } break; }
      case 'scales': { for (let y = -20; y < H + 30; y += 26) for (let x = ((y / 26) % 2 ? 0 : 20) - 20; x < W + 40; x += 40) { const g = c.createLinearGradient(x, y - 20, x, y + 22); g.addColorStop(0, '#2e7d32'); g.addColorStop(0.7, p.col); g.addColorStop(1, '#0b3d12'); c.beginPath(); c.arc(x, y, 22, 0, Math.PI); c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = c2; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 21, 0.15, Math.PI - 0.15); c.stroke(); } break; }
      case 'stained': { const cols = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#8e24aa', '#fb8c00', '#00acc1', '#d81b60']; const pts = []; for (let k = 0; k < 70; k++) pts.push([rnd() * W, rnd() * H, cols[k % cols.length]]); const img = c.createImageData(W, H), d = img.data; for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { let b1 = 1e9, b2 = 1e9, bc = null; for (const q of pts) { let dx = Math.abs(q[0] - x); dx = Math.min(dx, W - dx); const dd = dx * dx + (q[1] - y) * (q[1] - y); if (dd < b1) { b2 = b1; b1 = dd; bc = q[2]; } else if (dd < b2) b2 = dd; } const o = (y * W + x) * 4, edge = Math.sqrt(b2) - Math.sqrt(b1) < 5; if (edge) { d[o] = 20; d[o + 1] = 20; d[o + 2] = 20; } else { const n = parseInt(bc.slice(1), 16), sh = 0.8 + 0.2 * Math.sin(x * 0.05 + y * 0.03); d[o] = ((n >> 16) & 255) * sh; d[o + 1] = ((n >> 8) & 255) * sh; d[o + 2] = (n & 255) * sh; } d[o + 3] = 255; } c.putImageData(img, 0, 0); break; }
      case 'aurora': { for (let k = 0; k < 300; k++) { c.fillStyle = `rgba(255,255,255,${0.3 + rnd() * 0.7})`; c.fillRect(rnd() * W, rnd() * H, 1.5, 1.5); } const cols = ['0,230,118', '29,233,182', '124,77,255', '0,229,255']; for (let k = 0; k < 9; k++) { const base = H * (0.25 + rnd() * 0.5), amp = 30 + rnd() * 60, ph = rnd() * TAU, col = cols[k % cols.length]; for (let x = 0; x < W; x += 3) { const y = base + Math.sin(x / W * TAU * 2 + ph) * amp, g = c.createLinearGradient(0, y - 90, 0, y + 10); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.8, `rgba(${col},0.35)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x, y - 90, 3, 100); } } break; }
      case 'holo': { const g = c.createLinearGradient(0, 0, W, H); ['#ff80ab', '#ea80fc', '#82b1ff', '#84ffff', '#b9f6ca', '#ffff8d', '#ff80ab'].forEach((col, k) => g.addColorStop(k / 6, col)); c.fillStyle = g; c.fillRect(0, 0, W, H); break; }
      case 'diamond': for (let y = 0; y < H; y += 48) for (let x = 0; x < W; x += 48) { c.fillStyle = (x + y) % 96 ? p.col : c2; c.beginPath(); c.moveTo(x + 24, y); c.lineTo(x + 48, y + 24); c.lineTo(x + 24, y + 48); c.lineTo(x, y + 24); c.fill(); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.moveTo(x + 24, y + 4); c.lineTo(x + 34, y + 14); c.lineTo(x + 24, y + 18); c.fill(); } break;
      case 'sun': { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff59d'); g.addColorStop(0.5, p.col); g.addColorStop(1, c2); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let k = 0; k < 50; k++) { const x = rnd() * W, y = rnd() * H, gr = c.createRadialGradient(x, y, 1, x, y, 40); gr.addColorStop(0, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(x - 40, y - 40, 80, 80); } break; }
    }
    return (paintTexCache[p.id] = canvasTex(cv));
  }
  function paintOf(cos) { const p = PAINTS.find(x => x.id === cos.paint); return (!p || p.custom) ? { id: 'custom', col: cos.color || '#f5f5f5' } : p; }
  function ballMaterial(cos) {
    const p = paintOf(cos), map = paintTexture(p);
    const m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(map ? '#ffffff' : p.col), map: map || null, roughness: p.r != null ? p.r : 0.32, metalness: p.m || 0.05, bumpMap: makeTex('ball'), bumpScale: p.m ? 0.01 : 0.03, clearcoat: 0.65, clearcoatRoughness: 0.2 });
    if (p.em) { m.emissive = new THREE.Color(map ? '#ffffff' : p.col); m.emissiveMap = map || null; m.emissiveIntensity = p.em * (map ? 0.9 : 0.5); }
    return m;
  }
  // iconos de la tienda dibujados con el mismo código que el juego
  const iconCache = {};
  function faceIcon(f) {
    const key = 'f' + f.id + save.colors.ball + (save.eq.paint || '');
    if (iconCache[key]) return iconCache[key];
    const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d');
    const p = paintOf(myCos()); const g = c.createRadialGradient(36, 32, 6, 48, 48, 46); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, p.col); g.addColorStop(1, new THREE.Color(p.col).multiplyScalar(0.55).getStyle());
    c.fillStyle = g; c.beginPath(); c.arc(48, 48, 44, 0, TAU); c.fill();
    drawFace(c, f, 48, 50, 44);
    return (iconCache[key] = cv.toDataURL());
  }
  function paintIcon(p) {
    const key = 'p' + p.id + (p.custom ? save.colors.ball : '');
    if (iconCache[key]) return iconCache[key];
    const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d');
    c.save(); c.beginPath(); c.arc(48, 48, 44, 0, TAU); c.clip();
    const tex = paintTexture(p);
    if (tex && tex.image) c.drawImage(tex.image, 160, 96, 384, 320, 4, 4, 88, 88); else { c.fillStyle = p.custom ? save.colors.ball : p.col; c.fillRect(0, 0, 96, 96); }
    const g = c.createRadialGradient(34, 30, 4, 48, 48, 48); g.addColorStop(0, `rgba(255,255,255,${p.m ? 0.85 : 0.6})`); g.addColorStop(0.35, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); c.fillStyle = g; c.fillRect(0, 0, 96, 96);
    c.restore();
    if (p.custom) { c.font = '34px "Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🎨', 48, 50); }
    return (iconCache[key] = cv.toDataURL());
  }
  function trailIcon(t) {
    const key = 't' + t.id + (t.custom ? save.colors.trailA + save.colors.trailB : '');
    if (iconCache[key]) return iconCache[key];
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 96; const c = cv.getContext('2d');
    if (t.id === 'ninguna') { c.strokeStyle = '#90a4ae'; c.lineWidth = 6; c.beginPath(); c.arc(48, 48, 26, 0, TAU); c.moveTo(30, 66); c.lineTo(66, 30); c.stroke(); return (iconCache[key] = cv.toDataURL()); }
    const cols = trailColorsOf(t), w = 14 * (t.w || 1);
    const drawBand = (off) => {
      const g = c.createLinearGradient(8, 0, 88, 0);
      if (t.rb) ['#ff1744', '#ff9100', '#ffea00', '#00e676', '#2979ff', '#d500f9'].forEach((col, k) => g.addColorStop(k / 5, col)); else if (t.pal) t.pal.slice().reverse().forEach((col, k, a) => g.addColorStop(k / (a.length - 1), col)); else { g.addColorStop(0, cols[1]); g.addColorStop(1, cols[0]); }
      c.strokeStyle = g; c.lineWidth = w; c.lineCap = 'round'; if (t.dash) c.setLineDash([10, 10]);
      c.beginPath(); for (let x = 10; x <= 86; x += 4) { const y = 48 + off + Math.sin(x / 14) * 10; x === 10 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); c.setLineDash([]);
    };
    if (t.dbl) { drawBand(-14); drawBand(14); } else drawBand(0);
    if (t.pk && !['spark', 'star', 'bubble'].includes(t.pk)) { const im = makeTex(t.pk).image; c.globalAlpha = 0.95; for (let k = 0; k < 7; k++) c.drawImage(im, 12 + k * 11, 16 + (k * 37) % 44, 15, 15); } else if (t.pk) { c.fillStyle = '#fff'; for (let k = 0; k < 7; k++) { const x = 20 + k * 11, y = 26 + (k * 37) % 44; if (t.pk === 'star') { c.font = '14px sans-serif'; c.fillText('★', x, y); } else { c.beginPath(); c.arc(x, y, t.pk === 'bubble' ? 5 : 3, 0, TAU); t.pk === 'bubble' ? (c.strokeStyle = '#fff', c.lineWidth = 2, c.stroke()) : c.fill(); } } }
    return (iconCache[key] = cv.toDataURL());
  }
  const BALL_GEO = new THREE.SphereGeometry(1, 48, 32), FACE_GEO = new THREE.SphereGeometry(1.008, 48, 32);
  function disposeBallModel(m) {
    if (!m) return;
    if (m.root.parent) m.root.parent.remove(m.root);
    m.root.traverse(o => {
      if (o.isSprite) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
      else if (o.isMesh && o.userData.fakeShadow) { o.material.dispose(); o.geometry.dispose(); }
      else if (o.isMesh && (o === m.ball || o.userData.faceShell)) o.material.dispose();
    });
  }
  function makeBallModel(cos, r) {
    const root = new THREE.Group();
    const ball = new THREE.Mesh(BALL_GEO, ballMaterial(cos));
    ball.castShadow = true; root.add(ball);
    // sombra de contacto: una mancha redonda y difuminada justo debajo de la bola (antes era un cuadrado negro
    // del tamaño de una casilla, el «recuadro» que se veía alrededor de cada jugador)
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#000000', map: blobShadowTex(), transparent: true, opacity: 0.45, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.99; shadow.scale.set(2.6, 2.6, 1); shadow.renderOrder = 1; shadow.userData.fakeShadow = true; root.add(shadow);
    const deco = new THREE.Group(); root.add(deco);
    const hat = buildHat(cos.hat || 'none'); deco.add(hat);
    const acc = buildAcc(cos.acc || 'none'); deco.add(acc);
    const ft = faceTexture(cos.face);
    if (ft) {
      // la cara es una capa transparente que envuelve toda la bola: solo lleva los rasgos y la "piel" es la bola
      const fm = new THREE.Mesh(FACE_GEO, new THREE.MeshStandardMaterial({ map: ft, transparent: true, roughness: 0.45, depthWrite: false }));
      fm.renderOrder = 2; fm.userData.faceShell = true; deco.add(fm);
    }
    root.scale.setScalar(r);
    return { root, ball, shadow, radius: r, deco, hat, acc };
  }
  // textura de la sombra: negro en el centro que se desvanece hacia el borde (un círculo suave)
  let _blobTex = null;
  function blobShadowTex() {
    if (_blobTex) return _blobTex;
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    _blobTex = new THREE.CanvasTexture(cv); return _blobTex;
  }
  // coloca la sombra en el suelo bajo la bola: si la bola va por el aire, la sombra se agranda y se aclara
  function placeBallShadow(model, x, y, z, floorY) {
    if (!model || !model.shadow) return;
    const radius = model.radius || R, altitude = Math.max(0, y - R - floorY);
    model.shadow.position.set(0, (floorY - y + 0.012) / radius, 0);
    const size = 2.6 + Math.min(4, altitude * 6);
    model.shadow.scale.set(size, size, 1);
    model.shadow.material.opacity = 0.45 / (1 + altitude * 3);
  }
  // miniaturas 3D de la tienda: la bola tal como quedaría con ese objeto puesto
  let thumbR = null, thumbScene = null, thumbCam = null, thumbBusy = false;
  const thumbCache = {}, thumbQueue = [], thumbWait = {};
  function thumbFor(cos) {
    const k = JSON.stringify(cos);
    if (thumbCache[k]) return { k, url: thumbCache[k] };
    if (!thumbWait[k]) { thumbWait[k] = 1; thumbQueue.push({ k, cos }); runThumbs(); }
    return { k, url: null };
  }
  function renderThumb(cos) {
    if (!thumbR) {
      thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      thumbR.setPixelRatio(1); thumbR.setSize(144, 144, false);
      thumbR.outputColorSpace = THREE.SRGBColorSpace; thumbR.toneMapping = THREE.ACESFilmicToneMapping; thumbR.toneMappingExposure = 1.05;
      thumbScene = new THREE.Scene(); thumbScene.add(new THREE.HemisphereLight(0xffffff, 0x8899cc, 1.4));
      const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(3, 5, 6); thumbScene.add(sun);
      thumbCam = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    }
    // gorros: solo el modelo 3D del gorro · pinturas: solo la bola pintada
    let m;
    if (cos.only === 'acc') { const g = buildAcc(cos.id), b = new THREE.Mesh(BALL_GEO, stdMat('#f5f5f5', { roughness: 0.5 })); const root = new THREE.Group(); root.add(b); root.add(g); root.rotation.set(0.1, 0.45, 0); m = { root, ball: null, hat: g }; }
    else if (cos.only === 'hat') { const g = buildHat(cos.id); g.rotation.set(0.12, -0.5, 0); const root = new THREE.Group(); root.add(g); m = { root, ball: null, hat: g }; }
    else { m = makeBallModel({ paint: cos.id, color: cos.color, hat: 'none', face: 'none' }, 1); m.ball.rotation.x = 0.25; m.shadow.visible = false; }
    thumbScene.add(m.root);
    m.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(m.root);
    if (box.isEmpty()) { thumbScene.remove(m.root); return ''; }
    const cy = (box.min.y + box.max.y) / 2, half = Math.max(box.max.y - box.min.y, box.max.x - box.min.x, box.max.z - box.min.z) * 0.5 * 1.06;
    const d = half / Math.tan(17 * Math.PI / 180) + 0.3;
    const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2; thumbCam.position.set(cx + d * 0.18, cy + d * 0.2, cz + d); thumbCam.lookAt(cx, cy, cz);
    thumbR.render(thumbScene, thumbCam);
    const cv = document.createElement('canvas'); cv.width = cv.height = 144; cv.getContext('2d').drawImage(thumbR.domElement, 0, 0);
    thumbScene.remove(m.root); if (m.ball) disposeBallModel(m);
    return cv;
  }
  function showThumb(cv, src) { cv.getContext('2d').drawImage(src, 0, 0); cv.style.display = ''; cv.classList.add('t3d'); const ph = cv.previousElementSibling; if (ph && ph.classList.contains('ph')) ph.style.display = 'none'; }
  function runThumbs() {
    if (thumbBusy) return; thumbBusy = true;
    const step = () => {
      const t0 = performance.now();
      while (thumbQueue.length && performance.now() - t0 < 24) {
        const q = thumbQueue.shift(); let url = '';
        try { url = renderThumb(q.cos); } catch (e) { url = ''; }
        thumbCache[q.k] = url; delete thumbWait[q.k];
        if (url) document.querySelectorAll('canvas[data-thumb]').forEach(cv => { if (cv.dataset.thumb === q.k) showThumb(cv, url); });
      }
      if (thumbQueue.length) requestAnimationFrame(step); else thumbBusy = false;
    };
    requestAnimationFrame(step);
  }
  var shopTry = null;   // objeto que se está probando en la tienda {cat, id}
  const myCos = () => ({ hat: save.eq.hat, acc: save.eq.acc, face: save.eq.face, trail: save.eq.trail, paint: save.eq.paint, color: save.colors.ball, ta: save.colors.trailA, tb: save.colors.trailB });

  let showModel = null, showBand = null;
  function trailOf(id) { return TRAILS.find(x => x.id === id) || TRAILS[1]; }
  function trailColorsOf(t) { return t.pal ? [t.pal[0], t.pal[t.pal.length - 1]] : ((t.custom || !t.c) ? [save.colors.trailA, save.colors.trailB] : t.c); }
  // color de una paleta en la posición f (0..1)
  const _pc = new THREE.Color(), _pc2 = new THREE.Color();
  function palAt(pal, f) { const x = clamp(f, 0, 1) * (pal.length - 1), i = Math.min(pal.length - 2, Math.floor(x)); return _pc.set(pal[i]).lerp(_pc2.set(pal[i + 1]), x - i).clone(); }
  function trailColors(id) { return trailColorsOf(trailOf(id)); }
  function rebuildShow() {
    if (showModel) disposeBallModel(showModel);
    const cosNow = myCos(); if (shopTry) cosNow[shopTry.cat] = shopTry.id;
    showModel = makeBallModel(cosNow, 1); show.add(showModel.root);
    if (showBand) { show.remove(showBand); showBand.geometry.dispose(); if (showBand.material.map) showBand.material.map.dispose(); if (showBand.material.alphaMap) showBand.material.alphaMap.dispose(); showBand.material.dispose(); }
    const t = TRAILS.find(x => x.id === cosNow.trail);
    if (t && t.id !== 'ninguna') {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 16; const c = cv.getContext('2d');
      const gr = c.createLinearGradient(0, 0, 256, 0);
      const stops = trailColorsOf(t);
      if (t.rb) ['#ff1744', '#ff9100', '#ffea00', '#00e676', '#2979ff', '#d500f9'].forEach((col, k) => gr.addColorStop(k / 5, col)); else if (t.pal) t.pal.forEach((col, k, a) => gr.addColorStop(k / (a.length - 1), col)); else { gr.addColorStop(0, stops[0]); gr.addColorStop(1, stops[1]); }
      c.fillStyle = gr; c.fillRect(0, 0, 256, 16);
      if (t.dash) { c.globalCompositeOperation = 'destination-out'; for (let x = 0; x < 256; x += 40) c.fillRect(x + 20, 0, 20, 16); }
      const tex = canvasTex(cv);
      const am = document.createElement('canvas'); am.width = 256; am.height = 4; const a2 = am.getContext('2d'); const ag = a2.createLinearGradient(0, 0, 256, 0); ag.addColorStop(0, '#fff'); ag.addColorStop(1, '#000'); a2.fillStyle = ag; a2.fillRect(0, 0, 256, 4);
      const w = t.w || 1;
      showBand = new THREE.Mesh(new THREE.PlaneGeometry(3.2, w), new THREE.MeshBasicMaterial({ map: tex, alphaMap: canvasTex(am, false), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      showBand.position.set(1.85, 0, -0.4); show.add(showBand);
    } else showBand = null;
  }

