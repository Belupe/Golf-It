  // ================================================================ render
  const canvas = $('#c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  function applyQuality() {
    const q = save.set.quality;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q === 'baja' ? 0.75 : (q === 'media' ? 1 : 2)));
    renderer.shadowMap.enabled = !!save.set.shadows && q !== 'baja';
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  applyQuality();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 1200);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x446644, 0.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.2); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.025;
  scene.add(sun); scene.add(sun.target);
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envTex = null;
  const show = new THREE.Scene();
  const showCam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  show.add(new THREE.HemisphereLight(0xffffff, 0x8899cc, 1.4));
  const showSun = new THREE.DirectionalLight(0xffffff, 2.2); showSun.position.set(3, 5, 6); show.add(showSun);
  let renderMode = 'show';
  let showOffsetX = 0, showFit = false;

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    showCam.aspect = w / h; showCam.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize); resize();

  // ================================================================ texturas procedurales
  const texCache = {};
  function noise2(ctx, S, amount) {
    const img = ctx.getImageData(0, 0, S, S), d = img.data;
    for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * amount; d[i] = clamp(d[i] + n, 0, 255); d[i + 1] = clamp(d[i + 1] + n, 0, 255); d[i + 2] = clamp(d[i + 2] + n, 0, 255); }
    ctx.putImageData(img, 0, 0);
  }
  function canvasTex(cv, srgb, repeat) {
    const t = new THREE.CanvasTexture(cv);
    if (srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
    return t;
  }
  function makeTex(name) {
    if (texCache[name]) return texCache[name];
    const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const ctx = cv.getContext('2d');
    const ring = (r, w, color) => { ctx.beginPath(); ctx.arc(S / 2, S / 2, r, 0, TAU); ctx.lineWidth = w; ctx.strokeStyle = color; ctx.stroke(); };
    const chevron = (y, w, color) => { ctx.beginPath(); ctx.moveTo(S * 0.25, y + S * 0.12); ctx.lineTo(S * 0.5, y - S * 0.06); ctx.lineTo(S * 0.75, y + S * 0.12); ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); };
    let repeat = null, srgb = true;
    switch (name) {
      case 'grass': {
        ctx.fillStyle = '#e4e4e4'; ctx.fillRect(0, 0, S, S);
        for (let k = 0; k < 90; k++) { ctx.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${0.04 + Math.random() * 0.06})`; ctx.beginPath(); ctx.ellipse(Math.random() * S, Math.random() * S, 8 + Math.random() * 24, 6 + Math.random() * 16, Math.random() * 3, 0, TAU); ctx.fill(); }
        for (let k = 0; k < 4200; k++) {
          const x = Math.random() * S, y = Math.random() * S, l = 3 + Math.random() * 7, a = -1.6 + Math.random() * 0.8;
          ctx.strokeStyle = Math.random() < 0.55 ? `rgba(255,255,255,${0.12 + Math.random() * 0.2})` : `rgba(0,30,0,${0.12 + Math.random() * 0.22})`;
          ctx.lineWidth = 1 + Math.random(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
        }
        noise2(ctx, S, 18);
        repeat = 1; break;
      }
      case 'stone': {
        ctx.fillStyle = '#7d7b76'; ctx.fillRect(0, 0, S, S);
        const rows = 2, bh = S / rows;
        for (let r = 0; r < rows; r++) {
          const bw = S / 2, off = (r % 2) * bw / 2;
          for (let c = -1; c < 3; c++) {
            const x = c * bw + off + 3, y = r * bh + 3, w = bw - 6, h = bh - 6;
            const v = 190 + Math.random() * 30;
            const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgb(${v + 25},${v + 25},${v + 22})`); g.addColorStop(1, `rgb(${v - 30},${v - 30},${v - 34})`);
            ctx.fillStyle = g; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, 14); else ctx.rect(x, y, w, h); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 10, y + 3); ctx.lineTo(x + w - 10, y + 3); ctx.stroke();
            for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.06})`; ctx.beginPath(); ctx.arc(x + Math.random() * w, y + Math.random() * h, 3 + Math.random() * 10, 0, TAU); ctx.fill(); }
          }
        }
        noise2(ctx, S, 16);
        repeat = 1; break;
      }
      case 'wood': {
        ctx.fillStyle = '#cfcfcf'; ctx.fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += 2) { const v = 212 + Math.sin(y * 0.045) * 16 + Math.sin(y * 0.19 + 1.3) * 7 + (Math.random() - 0.5) * 14; ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(0, y, S, 2); }
        for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, k * S / 4, S, 2); }
        for (let k = 0; k < 12; k++) { ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.lineWidth = 1 + Math.random() * 2; ctx.beginPath(); const y = Math.random() * S; ctx.moveTo(0, y); ctx.bezierCurveTo(S * 0.3, y + (Math.random() - 0.5) * 30, S * 0.7, y + (Math.random() - 0.5) * 30, S, y); ctx.stroke(); }
        noise2(ctx, S, 12);
        repeat = 1; break;
      }
      case 'ice': {
        ctx.fillStyle = '#e8f4fb'; ctx.fillRect(0, 0, S, S);
        for (let k = 0; k < 30; k++) { ctx.strokeStyle = `rgba(120,170,210,${0.15 + Math.random() * 0.2})`; ctx.lineWidth = 1 + Math.random() * 2; ctx.beginPath(); let x = Math.random() * S, y = Math.random() * S; ctx.moveTo(x, y); for (let q = 0; q < 4; q++) { x += (Math.random() - 0.5) * 60; y += (Math.random() - 0.5) * 60; ctx.lineTo(x, y); } ctx.stroke(); }
        noise2(ctx, S, 10); repeat = 1; break;
      }
      case 'neon': { ctx.fillStyle = '#d0d0d0'; ctx.fillRect(0, 0, S, S); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, S * 0.08, S, S * 0.08); ctx.fillRect(0, S * 0.84, S, S * 0.08); repeat = 1; break; }
      case 'fine': { ctx.fillStyle = '#e8e8e8'; ctx.fillRect(0, 0, S, S); noise2(ctx, S, 40); repeat = 1; break; }
      case 'crate': {
        ctx.fillStyle = '#b07a3e'; ctx.fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += S / 5) { ctx.fillStyle = `rgba(0,0,0,${0.1 + Math.random() * 0.08})`; ctx.fillRect(0, y, S, 3); }
        ctx.strokeStyle = '#7a4f22'; ctx.lineWidth = 26; ctx.strokeRect(13, 13, S - 26, S - 26);
        ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(20, 20); ctx.lineTo(S - 20, S - 20); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,220,160,0.25)'; ctx.lineWidth = 4; ctx.strokeRect(4, 4, S - 8, S - 8);
        ctx.fillStyle = '#3d2a14'; for (const [x, y] of [[13, 13], [S - 13, 13], [13, S - 13], [S - 13, S - 13]]) { ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); }
        noise2(ctx, S, 16); break;
      }
      case 'door': {
        ctx.fillStyle = '#ffcc00'; ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#222'; for (let k = -S; k < S * 2; k += 50) { ctx.beginPath(); ctx.moveTo(k, 0); ctx.lineTo(k + 25, 0); ctx.lineTo(k + 25 - S, S); ctx.lineTo(k - S, S); ctx.fill(); }
        noise2(ctx, S, 10); break;
      }
      case 'ball': {
        ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, S, S);
        const step = 16;
        for (let y = 0; y < S; y += step) for (let x = 0; x < S; x += step) {
          const ox = (Math.floor(y / step) % 2) * step / 2;
          const g = ctx.createRadialGradient(x + ox, y, 0, x + ox, y, step * 0.42);
          g.addColorStop(0, '#404040'); g.addColorStop(0.8, '#6a6a6a'); g.addColorStop(1, 'rgba(128,128,128,0)');
          ctx.fillStyle = g; ctx.fillRect(x + ox - step / 2, y - step / 2, step, step);
        }
        srgb = false; break;
      }
      case 'boost': ctx.fillStyle = 'rgba(255,140,0,0.35)'; ctx.fillRect(0, 0, S, S); for (let k = 0; k < 3; k++) chevron(S * (0.3 + 0.2 * k), 24, 'rgba(255,160,20,0.98)'); for (let k = 0; k < 3; k++) chevron(S * (0.3 + 0.2 * k), 8, 'rgba(255,240,180,0.9)'); break;
      case 'belt': ctx.fillStyle = '#527c83'; ctx.fillRect(0, 0, S, S); ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 5; for (let x = 0; x < S; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, S); ctx.stroke(); } for (let k = 0; k < 3; k++) chevron(S * (0.3 + 0.2 * k), 16, 'rgba(220,255,255,0.9)'); break;
      case 'mud': { ctx.fillStyle = '#60462f'; ctx.fillRect(0, 0, S, S); for (let k = 0; k < 90; k++) { ctx.fillStyle = k % 2 ? 'rgba(35,22,12,0.32)' : 'rgba(190,145,82,0.18)'; ctx.beginPath(); ctx.ellipse(Math.random() * S, Math.random() * S, 8 + Math.random() * 20, 4 + Math.random() * 11, Math.random() * TAU, 0, TAU); ctx.fill(); } break; }
      case 'wind': ctx.fillStyle = 'rgba(179,229,252,0.22)'; ctx.fillRect(0, 0, S, S); for (let k = 0; k < 3; k++) chevron(S * (0.3 + 0.2 * k), 12, 'rgba(255,255,255,0.75)'); break;
      case 'jump': ctx.fillStyle = 'rgba(255,152,0,0.5)'; ctx.fillRect(0, 0, S, S); ring(S * 0.38, 16, 'rgba(255,120,0,0.95)'); ring(S * 0.22, 12, 'rgba(255,255,255,0.9)'); ctx.fillStyle = 'rgba(255,120,0,0.95)'; ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.08, 0, TAU); ctx.fill(); break;
      case 'spring': ctx.fillStyle = 'rgba(76,175,80,0.45)'; ctx.fillRect(0, 0, S, S); for (let k = 0; k < 4; k++) chevron(S * (0.22 + 0.19 * k), 16, 'rgba(255,255,255,0.95)'); ring(S * 0.44, 10, 'rgba(46,125,50,0.95)'); break;
      case 'planks': { ctx.fillStyle = 'rgba(0,0,0,0)'; ctx.fillRect(0, 0, S, S); ctx.strokeStyle = 'rgba(60,35,15,0.75)'; ctx.lineWidth = 6; for (let k = 0; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(0, k * S / 4); ctx.lineTo(S, k * S / 4); ctx.stroke(); } ctx.fillStyle = 'rgba(40,25,10,0.8)'; for (let k = 0; k < 4; k++) for (const x of [S * 0.12, S * 0.88]) { ctx.beginPath(); ctx.arc(x, k * S / 4 + S / 8, 5, 0, TAU); ctx.fill(); } break; }
      case 'teleIn': ring(S * 0.36, 20, 'rgba(171,71,188,0.95)'); ring(S * 0.2, 12, 'rgba(225,190,231,0.9)'); break;
      case 'teleOut': ring(S * 0.36, 20, 'rgba(38,198,218,0.95)'); ring(S * 0.2, 12, 'rgba(178,235,242,0.9)'); break;
      case 'cup': { const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.46); g.addColorStop(0, '#000'); g.addColorStop(0.75, '#07070a'); g.addColorStop(1, '#1a1a22'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.46, 0, TAU); ctx.fill(); ring(S * 0.46, 9, 'rgba(255,255,255,0.95)'); break; }
      case 'trap': { const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.46); g.addColorStop(0, '#000'); g.addColorStop(0.8, '#141410'); g.addColorStop(1, 'rgba(60,50,30,0.9)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.46, 0, TAU); ctx.fill(); break; }
      case 'startShade': ctx.fillStyle = 'rgba(0,30,0,0.28)'; ctx.fillRect(0, 0, S, S); break;
      case 'dash': { ctx.lineWidth = 14; ctx.strokeStyle = '#fff'; ctx.setLineDash([26, 20]); ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.42, 0, TAU); ctx.stroke(); break; }
      case 'foam': {
        ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.38, 0, TAU); ctx.stroke();
        for (let k = 0; k < 40; k++) { const a = Math.random() * TAU, r = S * (0.3 + Math.random() * 0.15); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r, 3 + Math.random() * 6, 0, TAU); ctx.fill(); }
        break;
      }
      case 'aim': ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(S / 2, 0); ctx.lineTo(S, S * 0.22); ctx.lineTo(S * 0.68, S * 0.22); ctx.lineTo(S * 0.68, S); ctx.lineTo(S * 0.32, S); ctx.lineTo(S * 0.32, S * 0.22); ctx.lineTo(0, S * 0.22); ctx.closePath(); ctx.fill(); break;
      case 'cloud': {
        cv.width = 512; cv.height = 256; const c2 = cv.getContext('2d');
        for (let k = 0; k < 14; k++) { const x = 90 + Math.random() * 330, y = 120 + Math.random() * 60 - (Math.abs(x - 256) < 120 ? 40 : 0), r = 40 + Math.random() * 50; const g = c2.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.7, 'rgba(245,248,255,0.95)'); g.addColorStop(1, 'rgba(230,238,250,0)'); c2.fillStyle = g; c2.beginPath(); c2.arc(x, y, r, 0, TAU); c2.fill(); }
        const tx = canvasTex(cv); texCache[name] = tx; return tx;
      }
      case 'spark': { const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, S, S); break; }
      case 'star': { ctx.fillStyle = '#fff'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? S * 0.2 : S * 0.48, a = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); break; }
      case 'leaf': { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(S * 0.5, S * 0.05); ctx.quadraticCurveTo(S * 0.95, S * 0.4, S * 0.5, S * 0.95); ctx.quadraticCurveTo(S * 0.05, S * 0.4, S * 0.5, S * 0.05); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = S * 0.03; ctx.beginPath(); ctx.moveTo(S * 0.5, S * 0.1); ctx.lineTo(S * 0.5, S * 0.9); for (let k = 1; k < 4; k++) { ctx.moveTo(S * 0.5, S * (0.2 + k * 0.17)); ctx.lineTo(S * 0.3, S * (0.1 + k * 0.17)); ctx.moveTo(S * 0.5, S * (0.2 + k * 0.17)); ctx.lineTo(S * 0.7, S * (0.1 + k * 0.17)); } ctx.stroke(); break; }
      case 'coin': { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.42, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = S * 0.05; ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.32, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.font = `bold ${S * 0.42}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', S / 2, S * 0.53); break; }
      case 'butterfly': { ctx.fillStyle = '#fff'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(S / 2 + s2 * S * 0.22, S * 0.36, S * 0.22, S * 0.26, s2 * 0.5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(S / 2 + s2 * S * 0.17, S * 0.7, S * 0.14, S * 0.17, -s2 * 0.4, 0, TAU); ctx.fill(); } ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(S * 0.47, S * 0.2, S * 0.06, S * 0.6); break; }
      case 'flower': { ctx.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; ctx.beginPath(); ctx.arc(S / 2 + Math.cos(a) * S * 0.22, S / 2 + Math.sin(a) * S * 0.22, S * 0.2, 0, TAU); ctx.fill(); } ctx.fillStyle = 'rgba(255,214,0,0.95)'; ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.14, 0, TAU); ctx.fill(); break; }
      case 'bolt': { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(S * 0.6, S * 0.02); ctx.lineTo(S * 0.22, S * 0.55); ctx.lineTo(S * 0.48, S * 0.55); ctx.lineTo(S * 0.36, S * 0.98); ctx.lineTo(S * 0.8, S * 0.4); ctx.lineTo(S * 0.54, S * 0.4); ctx.closePath(); ctx.fill(); break; }
      case 'moon': { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.42, Math.PI * 0.3, Math.PI * 1.7); ctx.arc(S * 0.68, S / 2, S * 0.34, Math.PI * 1.6, Math.PI * 0.4, true); ctx.closePath(); ctx.fill(); break; }
      case 'cloud': { const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.5); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0.6)'); ctx.fillStyle = g; for (const q of [[0.3, 0.58, 0.2], [0.5, 0.45, 0.26], [0.7, 0.58, 0.2], [0.5, 0.64, 0.2]]) { ctx.beginPath(); ctx.arc(S * q[0], S * q[1], S * q[2], 0, TAU); ctx.fill(); } break; }
      case 'ring': ring(S * 0.38, 26, 'rgba(255,255,255,1)'); ring(S * 0.24, 10, 'rgba(255,255,255,0.6)'); break;
      case 'feather': { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(S / 2, S * 0.42, S * 0.2, S * 0.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(S / 2, S * 0.3, S * 0.1, S * 0.13, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.ellipse(S / 2, S * 0.3, S * 0.05, S * 0.07, 0, 0, TAU); ctx.fill(); ctx.fillRect(S * 0.49, S * 0.6, S * 0.03, S * 0.38); break; }
      case 'heart': { ctx.fillStyle = '#fff'; const x = S / 2, y = S / 2, r = S * 0.28; ctx.beginPath(); ctx.moveTo(x, y + r * 1.1); ctx.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.7, y - r * 1.4, x, y - r * 0.45); ctx.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.7, y - r * 0.1, x, y + r * 1.1); ctx.fill(); break; }
      case 'snow': { ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.lineWidth = S * 0.06; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, ex2 = S / 2 + Math.cos(a) * S * 0.42, ey2 = S / 2 + Math.sin(a) * S * 0.42; ctx.beginPath(); ctx.moveTo(S / 2, S / 2); ctx.lineTo(ex2, ey2); ctx.stroke(); const mx = S / 2 + Math.cos(a) * S * 0.26, my = S / 2 + Math.sin(a) * S * 0.26; for (const d of [-0.7, 0.7]) { ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a + d) * S * 0.14, my + Math.sin(a + d) * S * 0.14); ctx.stroke(); } } break; }
      case 'note': { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(S * 0.34, S * 0.72, S * 0.16, S * 0.12, -0.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(S * 0.74, S * 0.62, S * 0.16, S * 0.12, -0.4, 0, TAU); ctx.fill(); ctx.fillRect(S * 0.46, S * 0.16, S * 0.06, S * 0.56); ctx.fillRect(S * 0.86, S * 0.08, S * 0.06, S * 0.54); ctx.beginPath(); ctx.moveTo(S * 0.46, S * 0.16); ctx.lineTo(S * 0.92, S * 0.08); ctx.lineTo(S * 0.92, S * 0.2); ctx.lineTo(S * 0.46, S * 0.28); ctx.fill(); break; }
      case 'petal': { const g = ctx.createRadialGradient(S * 0.45, S * 0.45, 0, S / 2, S / 2, S * 0.45); g.addColorStop(0, '#ffffff'); g.addColorStop(1, 'rgba(255,255,255,0.75)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(S / 2, S * 0.08); ctx.bezierCurveTo(S * 0.95, S * 0.3, S * 0.8, S * 0.85, S / 2, S * 0.92); ctx.bezierCurveTo(S * 0.2, S * 0.85, S * 0.05, S * 0.3, S / 2, S * 0.08); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.moveTo(S * 0.42, S * 0.04); ctx.lineTo(S / 2, S * 0.2); ctx.lineTo(S * 0.58, S * 0.04); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; break; }
      case 'gem': { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(S * 0.5, S * 0.06); ctx.lineTo(S * 0.86, S * 0.4); ctx.lineTo(S * 0.5, S * 0.94); ctx.lineTo(S * 0.14, S * 0.4); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.moveTo(S * 0.5, S * 0.4); ctx.lineTo(S * 0.86, S * 0.4); ctx.lineTo(S * 0.5, S * 0.94); ctx.closePath(); ctx.fill(); break; }
      case 'flame': { const g = ctx.createRadialGradient(S / 2, S * 0.62, 0, S / 2, S * 0.55, S * 0.45); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(S / 2, S * 0.04); ctx.bezierCurveTo(S * 0.75, S * 0.35, S * 0.92, S * 0.6, S * 0.72, S * 0.86); ctx.quadraticCurveTo(S / 2, S, S * 0.28, S * 0.86); ctx.bezierCurveTo(S * 0.08, S * 0.6, S * 0.3, S * 0.4, S / 2, S * 0.04); ctx.fill(); break; }
      case 'bubble': ring(S * 0.4, 14, 'rgba(255,255,255,0.9)'); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(S * 0.38, S * 0.36, S * 0.08, 0, TAU); ctx.fill(); break;
    }
    const t = canvasTex(cv, srgb, repeat);
    texCache[name] = t; return t;
  }
  function flagTex(num) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160; const c = cv.getContext('2d');
    c.fillStyle = '#e53935'; c.fillRect(0, 0, 256, 160);
    c.fillStyle = '#fff'; c.fillRect(0, 0, 50, 160);
    c.font = 'bold 110px Trebuchet MS, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 10; c.strokeStyle = '#7a0000'; const s = String(num); c.strokeText(s, 150, 86); c.fillStyle = '#fff'; c.fillText(s, 150, 86);
    return canvasTex(cv);
  }
  const signCv = document.createElement('canvas'); signCv.width = 128; signCv.height = 128;
  const signTex = canvasTex(signCv);
  let lastSignTxt = '';
  function drawSign(txt) {
    if (txt === lastSignTxt) return; lastSignTxt = txt;
    const c = signCv.getContext('2d'); c.clearRect(0, 0, 128, 128);
    c.save(); c.translate(64, 64); c.rotate(Math.PI / 4);
    c.fillStyle = '#1b1b1b'; c.fillRect(-42, -42, 84, 84); c.fillStyle = '#ffd21f'; c.fillRect(-36, -36, 72, 72); c.fillStyle = '#1b1b1b'; c.fillRect(-30, -30, 60, 60);
    c.restore(); c.fillStyle = '#fff'; c.font = 'bold 26px Trebuchet MS, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 64, 66);
    signTex.needsUpdate = true;
  }
  const emojiCache = {};
  function emojiTex(e) {
    if (emojiCache[e]) return emojiCache[e];
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
    c.font = '200px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(e, 128, 140);
    return (emojiCache[e] = canvasTex(cv));
  }
  function nameTag(text, color) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');
    c.font = 'bold 30px Trebuchet MS, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 6; c.strokeStyle = 'rgba(0,0,0,0.75)'; c.strokeText(text, 128, 32); c.fillStyle = color || '#fff'; c.fillText(text, 128, 32);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(cv), depthTest: false, transparent: true }));
    sp.scale.set(0.9 / G.BALL_R * 0.11 * 9, 0.225 / G.BALL_R * 0.11 * 9, 1); sp.renderOrder = 20; return sp;
  }

  // ================================================================ agua con cáusticas animadas
  const waterMats = [];
  function makeWaterMat(color, scale) {
    const col = new THREE.Color(color);
    const m = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uColor: { value: col }, uDeep: { value: col.clone().multiplyScalar(0.62) }, uScale: { value: scale || 0.45 }, uFog: { value: new THREE.Color('#bfe3ff') }, uFogD: { value: 0.006 } },
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: [
        'uniform float uTime; uniform float uScale; uniform float uFogD; uniform vec3 uColor; uniform vec3 uDeep; uniform vec3 uFog; varying vec3 vW;',
        'vec2 h2(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }',
        'float voro(vec2 p){ vec2 n = floor(p), f = fract(p); float md = 8.0, md2 = 8.0;',
        ' for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(float(i),float(j)); vec2 o = h2(n+g); o = 0.5+0.45*sin(uTime*0.7+6.2831*o); vec2 r = g+o-f; float d = dot(r,r); if(d<md){ md2 = md; md = d; } else if(d<md2){ md2 = d; } }',
        ' return sqrt(md2)-sqrt(md); }',
        'void main(){ vec2 p = vW.xz*uScale; float e = voro(p); float l1 = 1.0-smoothstep(0.0,0.045,e); float e2 = voro(p*0.55+vec2(3.1,1.7)); float l2 = 1.0-smoothstep(0.0,0.035,e2);',
        ' vec3 c = mix(uDeep, uColor, 0.55+0.45*sin(vW.x*0.04+vW.z*0.06+uTime*0.2)); c = mix(c, vec3(1.0), l1*0.5+l2*0.18);',
        ' float dist = length(vW-cameraPosition); float f = 1.0-exp(-uFogD*uFogD*dist*dist); c = mix(c, uFog, clamp(f,0.0,1.0));',
        ' gl_FragColor = vec4(c,1.0);',
        ' #include <tonemapping_fragment>', ' #include <colorspace_fragment>', '}'
      ].join('\n')
    });
    waterMats.push(m); disposables.push(m); return m;
  }

  // ================================================================ geometría
  function quad(B, a, b, c, d, col, out, uv) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    let v = [a, b, c, d];
    if (nx * out[0] + ny * out[1] + nz * out[2] < 0) { v = [a, d, c, b]; nx = -nx; ny = -ny; nz = -nz; }
    for (const p of [v[0], v[1], v[2], v[0], v[2], v[3]]) { B.P.push(p[0], p[1], p[2]); B.N.push(nx, ny, nz); B.C.push(col.r, col.g, col.b); const t = uv(p); B.U.push(t[0], t[1]); }
  }
  const uvTop = (p) => [p[0], p[2]], uvX = (p) => [p[2] * 1.5, p[1] * 1.5], uvZ = (p) => [p[0] * 1.5, p[1] * 1.5];
  function prism(Btop, Bside, x0, x1, z0, z1, h00, h10, h01, h11, base, topC, sideC, sides) {
    quad(Btop, [x0, h00, z0], [x0, h01, z1], [x1, h11, z1], [x1, h10, z0], topC, [0, 1, 0], uvTop);
    if (!sides || sides[0]) quad(Bside, [x0, base, z0], [x1, base, z0], [x1, h10, z0], [x0, h00, z0], sideC, [0, 0, -1], uvZ);
    if (!sides || sides[1]) quad(Bside, [x1, base, z0], [x1, base, z1], [x1, h11, z1], [x1, h10, z0], sideC, [1, 0, 0], uvX);
    if (!sides || sides[2]) quad(Bside, [x1, base, z1], [x0, base, z1], [x0, h01, z1], [x1, h11, z1], sideC, [0, 0, 1], uvZ);
    if (!sides || sides[3]) quad(Bside, [x0, base, z1], [x0, base, z0], [x0, h00, z0], [x0, h01, z1], sideC, [-1, 0, 0], uvX);
  }
  const newBuf = () => ({ P: [], N: [], C: [], U: [] });
  function geomFrom(B) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(B.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(B.C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.U, 2));
    return g;
  }
  const matCache = {};
  function stdMat(hex, opts) {
    const key = hex + JSON.stringify(opts || {}, (k, v) => (v && v.isColor) ? v.getHexString() : (v && v.isTexture ? v.uuid : v));
    if (!matCache[key]) matCache[key] = new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(hex), roughness: 0.8, metalness: 0.05 }, opts || {}));
    return matCache[key];
  }
  const geoCache = {};
  function geo(kind, a, b, c, d, e) {
    const key = [kind, a, b, c, d, e].join('|');
    if (geoCache[key]) return geoCache[key];
    let g;
    switch (kind) {
      case 'box': g = new THREE.BoxGeometry(a, b, c); break;
      case 'cyl': g = new THREE.CylinderGeometry(a, b, c, d || 20, 1, !!e); break;
      case 'cone': g = new THREE.ConeGeometry(a, b, 14); break;
      case 'sphere': g = new THREE.SphereGeometry(a, 20, 14); break;
      case 'hemi': g = new THREE.SphereGeometry(a, 24, 12, 0, TAU, 0, Math.PI / 2); break;
      case 'dodeca': g = new THREE.DodecahedronGeometry(a, 0); break;
      case 'torus': g = new THREE.TorusGeometry(a, b, 10, c || 28, d || TAU); break;
      case 'plane': g = new THREE.PlaneGeometry(a, b); break;
      case 'circle': g = new THREE.CircleGeometry(a, 32); break;
    }
    geoCache[key] = g; return g;
  }
  function overlayMat(name) {
    const key = 'ov_' + name;
    if (!matCache[key]) matCache[key] = new THREE.MeshBasicMaterial({ map: makeTex(name), transparent: true, depthWrite: false });
    return matCache[key];
  }

