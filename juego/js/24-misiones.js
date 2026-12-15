  // ================================================================ MISIONES
  // diarias (3 al día), semanales (5 por semana, empiezan el lunes), temporada (1 mes, 50 escalones),
  // logros, habilidad y multijugador (cada misión con 15 niveles, del I al XV) y nivel de misiones del 1 al 30
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
  const MS_MAXLV = 30, SEASON_STEPS = 50, SEASON_PTS = 30;
  const msNeed = (lv) => 150 + (lv - 1) * 100;
  const r5 = (x) => Math.max(5, Math.round(x / 5) * 5);
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  // cosas que se cuentan "de siempre" a partir de lo que ya hay guardado
  function campoStats() {
    let done = 0, perfect = 0, worlds = 0;
    for (let w = 1; w <= G.WORLDS; w++) {
      let wAll = true;
      for (let k = 0; k < G.CAMPOS_PER_WORLD; k++) {
        const c = (w - 1) * G.CAMPOS_PER_WORLD + k + 1; if (c > G.CAMPOS) break;
        let all = true, st = 0; const f = (c - 1) * 9 + 1;
        for (let n = f; n < f + 9 && n <= G.TOTAL; n++) { const h = save.holes[n]; if (!h) { all = false; break; } st += h.st || 0; }
        if (all) { done++; if (st >= 27) perfect++; } else wAll = false;
      }
      if (wAll) worlds++;
    }
    return { done, perfect, worlds };
  }
  let _cs = null, _csT = 0;
  const cs = () => { const now = Date.now(); if (!_cs || now - _csT > 400) { _cs = campoStats(); _csT = now; } return _cs; };
  const holes3 = () => { let t = 0; for (const k in save.holes) if (save.holes[k].st >= 3) t++; return t; };
  // pone el número en el texto y, si es 1, pasa a singular («1 hoyo», «1 vez»…)
  const SING = { hoyos: 'hoyo', saltos: 'salto', veces: 'vez', estrellas: 'estrella', nuevas: 'nueva', tubos: 'tubo', partidas: 'partida', carambolas: 'carambola', objetos: 'objeto', exclusivos: 'exclusivo', campos: 'campo', enteros: 'entero', mundos: 'mundo', retos: 'reto', diarios: 'diario', días: 'día', misiones: 'misión', diarias: 'diaria', semanales: 'semanal', distintos: 'distinto', tuyos: 'tuyo', aprobados: 'aprobado', monedas: 'moneda', 'hoyo(s)': 'hoyo' };
  function fmtN(t, n) {
    const i = t.indexOf('{n}'), a = t.slice(0, i), rest = t.slice(i + 3);
    return a + n.toLocaleString('es-ES') + (n === 1 ? rest.split(' ').map(w => SING[w] || w).join(' ') : rest.replace('hoyo(s)', 'hoyos'));
  }
  const msCnt = (k) => (save.ms && save.ms.cnt[k]) || 0;
  // ---------- logros, habilidad y multijugador: 15 niveles cada uno ----------
  const ACH = [
    // 🏆 logros
    { id: 'a_holes', cat: 'logro', ic: '⛳', t: 'Completa {n} hoyos distintos de la carrera', val: () => Object.keys(save.holes).length, g: [5, 10, 25, 50, 100, 150, 250, 400, 600, 800, 1000, 1300, 1700, 2200, 2700], w: 1 },
    { id: 'a_stars', cat: 'logro', ic: '⭐', t: 'Consigue {n} estrellas en la carrera', val: () => totalStars(), g: [10, 30, 75, 150, 300, 500, 800, 1200, 1800, 2500, 3500, 4500, 5800, 7000, 8100], w: 1 },
    { id: 'a_three', cat: 'logro', ic: '🌟', t: 'Saca 3 ★ en {n} hoyos', val: holes3, g: [3, 10, 25, 50, 100, 175, 275, 400, 600, 850, 1100, 1450, 1850, 2300, 2700], w: 1.1 },
    { id: 'a_hio', cat: 'logro', ic: '🏌️', t: 'Haz {n} hoyos en uno', key: 'hio', g: [1, 2, 3, 5, 8, 12, 16, 20, 25, 30, 40, 50, 65, 80, 100], w: 1.4 },
    { id: 'a_min', cat: 'logro', ic: '💎', t: 'Mete {n} hoyos en el mínimo de golpes (par − 2)', key: 'minHole', g: [1, 3, 6, 10, 20, 35, 55, 80, 120, 170, 230, 300, 400, 520, 700], w: 1.3 },
    { id: 'a_campos', cat: 'logro', ic: '🗺️', t: 'Completa {n} campos enteros (los 9 hoyos)', val: () => cs().done, g: [1, 2, 3, 5, 8, 12, 18, 25, 35, 50, 70, 100, 150, 220, 300], w: 1.2 },
    { id: 'a_perf', cat: 'logro', ic: '👑', t: 'Saca las 27 ★ en {n} campos', val: () => cs().perfect, g: [1, 2, 3, 4, 6, 9, 13, 18, 25, 35, 50, 70, 100, 150, 220], w: 1.4 },
    { id: 'a_worlds', cat: 'logro', ic: '🌍', t: 'Completa {n} mundos enteros', val: () => cs().worlds, g: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20], w: 1.6 },
    { id: 'a_daily', cat: 'logro', ic: '📅', t: 'Completa {n} retos diarios', key: 'dailyHole', g: [1, 3, 5, 7, 10, 15, 20, 30, 45, 60, 90, 120, 180, 250, 365], w: 1.1 },
    { id: 'a_streak', cat: 'logro', ic: '🎁', t: 'Recoge el premio diario {n} días seguidos', key: 'streakBest', g: [2, 3, 5, 7, 10, 14, 21, 30, 45, 60, 90, 120, 180, 270, 365], w: 1.1 },
    { id: 'a_wheel', cat: 'logro', ic: '🎡', t: 'Gira la ruleta {n} veces', key: 'wheel', g: [1, 3, 5, 10, 15, 25, 40, 60, 80, 100, 140, 180, 230, 290, 365], w: 0.8 },
    { id: 'a_coins', cat: 'logro', ic: '🪙', t: 'Gana {n} monedas en total', key: 'coinsEarned', g: [500, 1500, 4000, 8000, 15000, 25000, 40000, 60000, 90000, 130000, 180000, 250000, 350000, 500000, 750000], w: 1 },
    { id: 'a_spent', cat: 'logro', ic: '💸', t: 'Gasta {n} monedas en la tienda', key: 'coinsSpent', g: [200, 600, 1500, 3000, 6000, 10000, 16000, 25000, 40000, 60000, 90000, 130000, 180000, 250000, 400000], w: 0.9 },
    { id: 'a_items', cat: 'logro', ic: '🛍️', t: 'Compra {n} objetos en la tienda', key: 'itemsBought', g: [1, 2, 3, 5, 8, 12, 16, 20, 30, 40, 55, 70, 90, 110, 140], w: 0.9 },
    { id: 'a_shots', cat: 'logro', ic: '🏑', t: 'Da {n} golpes', key: 'shots', g: [50, 150, 400, 800, 1500, 2500, 4000, 6000, 9000, 13000, 18000, 25000, 35000, 50000, 75000], w: 0.8 },
    { id: 'a_mday', cat: 'logro', ic: '📋', t: 'Completa {n} misiones diarias', key: 'msDaily', g: [3, 9, 20, 35, 55, 80, 110, 150, 200, 260, 330, 420, 520, 650, 800], w: 1 },
    { id: 'a_mweek', cat: 'logro', ic: '🗓️', t: 'Completa {n} misiones semanales', key: 'msWeekly', g: [1, 3, 5, 10, 15, 22, 30, 40, 52, 66, 82, 100, 125, 155, 200], w: 1.1 },
    { id: 'a_level', cat: 'logro', ic: '🛡️', t: 'Llega al nivel de jugador {n}', val: () => save.level, g: [2, 3, 5, 8, 11, 15, 20, 25, 30, 38, 46, 55, 65, 80, 100], w: 1 },
    { id: 'a_excl', cat: 'logro', ic: '✨', t: 'Consigue {n} objetos exclusivos de misiones', val: () => (save.ms.excl || []).length, g: [1, 2, 3, 4, 5, 7, 9, 11, 14, 17, 21, 25, 30, 35, 40], w: 1.3 },
    { id: 'a_safe', cat: 'logro', ic: '🛟', t: 'Mete {n} hoyos sin caerte al agua ni fuera', key: 'safeHole', g: [5, 15, 35, 70, 120, 200, 300, 450, 650, 900, 1200, 1600, 2100, 2700, 3500], w: 0.9 },
    // 🎯 habilidad
    { id: 'h_nowall', cat: 'hab', ic: '🧱', t: 'Mete {n} hoyos en el par o menos sin tocar ninguna pared', key: 'noWall', g: [1, 3, 6, 10, 18, 30, 45, 65, 90, 120, 160, 210, 270, 340, 450], w: 1.3 },
    { id: 'h_bank', cat: 'hab', ic: '↩️', t: 'Mete {n} carambolas (rebota en una pared y entra en el mismo golpe)', key: 'bank', g: [1, 3, 6, 10, 16, 24, 35, 50, 70, 95, 125, 160, 200, 250, 320], w: 1.3 },
    { id: 'h_tube', cat: 'hab', ic: '🟩', t: 'Pasa por {n} tubos', key: 'tubes', g: [1, 3, 6, 10, 18, 30, 45, 65, 90, 120, 160, 210, 270, 340, 450], w: 1 },
    { id: 'h_jump', cat: 'hab', ic: '🟠', t: 'Da {n} saltos con rampas de salto', key: 'jumps', g: [3, 10, 25, 50, 90, 150, 230, 330, 460, 620, 820, 1060, 1350, 1700, 2200], w: 1 },
    { id: 'h_spring', cat: 'hab', ic: '🟢', t: 'Sube {n} veces con trampolines', key: 'springs', g: [1, 3, 6, 10, 18, 30, 45, 65, 90, 120, 160, 210, 270, 340, 450], w: 1 },
    { id: 'h_fast', cat: 'hab', ic: '⏱️', t: 'Acaba {n} hoyos en menos de 15 segundos', key: 'fast', g: [1, 3, 6, 10, 18, 30, 45, 65, 90, 120, 160, 210, 270, 340, 450], w: 1.1 },
    { id: 'h_row3', cat: 'hab', ic: '🔥', t: 'Saca 3 ★ en {n} hoyos seguidos', key: 'best3', g: [2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 22, 27, 33, 40, 50], w: 1.5 },
    { id: 'h_bighio', cat: 'hab', ic: '🚀', t: 'Haz {n} hoyos en uno en hoyos de par 5 o más', key: 'bigHio', g: [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 17, 20, 24, 28, 35], w: 2 },
    { id: 'h_hard', cat: 'hab', ic: '🏔️', t: 'Mete {n} hoyos de par 8 o más en el par o menos', key: 'hardPar', g: [1, 2, 4, 6, 9, 13, 18, 24, 32, 42, 55, 70, 90, 115, 150], w: 1.6 },
    { id: 'h_bump', cat: 'hab', ic: '🍄', t: 'Rebota {n} veces en las setas', key: 'bumps', g: [3, 10, 25, 50, 90, 150, 230, 330, 460, 620, 820, 1060, 1350, 1700, 2200], w: 0.9 },
    { id: 'h_safe', cat: 'hab', ic: '🎯', t: 'Mete {n} hoyos seguidos sin caerte al agua ni fuera', key: 'bestSafe', g: [3, 5, 8, 12, 16, 22, 30, 40, 52, 66, 82, 100, 125, 155, 200], w: 1.3 },
    { id: 'h_birdie', cat: 'hab', ic: '🐦', t: 'Mete {n} hoyos en 1 golpe menos que el par o mejor', key: 'birdie', g: [2, 6, 12, 25, 45, 75, 115, 165, 230, 310, 410, 530, 680, 860, 1100], w: 1.1 },
    // 👥 multijugador y comunidad
    { id: 'm_online', cat: 'multi', ic: '🌐', t: 'Juega {n} partidas en línea', key: 'onlinePlayed', g: [1, 3, 5, 10, 15, 25, 40, 60, 80, 100, 140, 180, 230, 290, 365], w: 1.2 },
    { id: 'm_win', cat: 'multi', ic: '🏆', t: 'Gana {n} partidas en línea', key: 'onlineWins', g: [1, 2, 4, 7, 10, 15, 22, 30, 40, 52, 66, 82, 100, 125, 160], w: 1.6 },
    { id: 'm_bots', cat: 'multi', ic: '🤖', t: 'Gana {n} partidas contra robots', key: 'botWins', g: [1, 3, 5, 8, 12, 18, 25, 35, 48, 62, 80, 100, 125, 155, 200], w: 1.2 },
    { id: 'm_local', cat: 'multi', ic: '🎮', t: 'Juega {n} partidas con amigos en este dispositivo', key: 'localGames', g: [1, 2, 3, 5, 8, 12, 16, 20, 25, 32, 40, 50, 62, 76, 100], w: 1 },
    { id: 'm_comm', cat: 'multi', ic: '🌍', t: 'Juega {n} hoyos de la comunidad', key: 'commPlayed', g: [1, 3, 6, 10, 18, 30, 45, 65, 90, 120, 160, 210, 270, 340, 450], w: 1 },
    { id: 'm_comm3', cat: 'multi', ic: '⭐', t: 'Saca 3 ★ en {n} hoyos de la comunidad', key: 'comm3', g: [1, 2, 4, 7, 12, 20, 30, 42, 58, 78, 100, 130, 165, 210, 280], w: 1.2 },
    { id: 'm_made', cat: 'multi', ic: '📨', t: 'Publica {n} hoyos tuyos aprobados por el robot', key: 'commMade', g: [1, 2, 3, 4, 5, 7, 9, 12, 15, 19, 24, 30, 37, 45, 60], w: 1.8 },
    { id: 'm_test', cat: 'multi', ic: '✏️', t: 'Prueba {n} veces tus hoyos en el editor', key: 'edTests', g: [1, 3, 5, 10, 15, 22, 30, 40, 52, 66, 82, 100, 125, 155, 200], w: 0.9 }
  ];
  const ACH_BY = {}; for (const a of ACH) ACH_BY[a.id] = a;
  const achVal = (a) => a.val ? a.val() : msCnt(a.key);
  const achTier = (a) => (save.ms.tiers[a.id] || 0);              // niveles ya reclamados (0..15)
  const achReward = (a, t) => {                                    // t = 1..15
    const r = { c: r5(a.w * (8 + 5 * t + t * t)), xp: 20 + 8 * t };
    if (t === 5) r.ch = 'b'; if (t === 10) r.ch = 's'; if (t === 15) r.ch = 'o';
    if (t === EXCL_TIER && EXCL_ACH[a.id]) r.it = EXCL_ACH[a.id];
    return r;
  };
  // ---------- plantillas de las misiones diarias y semanales (L = nivel de misiones) ----------
  const DTPL = [
    { k: 'holeAny', ic: '⛳', t: 'Juega {n} hoyos de la carrera', g: L => 3 + Math.floor(L / 2), w: 1 },
    { k: 'starsNew', ic: '⭐', t: 'Consigue {n} estrellas nuevas', g: L => 5 + L, w: 1 },
    { k: 'parOk', ic: '🎯', t: 'Mete {n} hoyos en el par o menos', g: L => 2 + Math.floor(L / 3), w: 1.1 },
    { k: 'birdie', ic: '🐦', t: 'Mete {n} hoyos en 1 golpe menos que el par', g: L => 1 + Math.floor(L / 4), w: 1.3 },
    { k: 'minHole', ic: '💎', t: 'Mete {n} hoyos en el mínimo de golpes (par − 2)', g: L => 1 + Math.floor(L / 6), w: 1.6 },
    { k: 'jumps', ic: '🟠', t: 'Da {n} saltos con rampas de salto', g: L => 3 + Math.floor(L / 2), w: 0.9 },
    { k: 'springs', ic: '🟢', t: 'Sube {n} veces con trampolines', g: L => 1 + Math.floor(L / 6), w: 1 },
    { k: 'tubes', ic: '🟩', t: 'Pasa por {n} tubos', g: L => 1 + Math.floor(L / 6), w: 1 },
    { k: 'noWall', ic: '🧱', t: 'Mete {n} hoyos en el par o menos sin tocar paredes', g: L => 1 + Math.floor(L / 5), w: 1.4 },
    { k: 'bank', ic: '↩️', t: 'Mete {n} carambolas (rebota en una pared y entra)', g: L => 1 + Math.floor(L / 8), w: 1.4 },
    { k: 'fast', ic: '⏱️', t: 'Acaba {n} hoyos en menos de 15 segundos', g: L => 1 + Math.floor(L / 4), w: 1.1 },
    { k: 'bumps', ic: '🍄', t: 'Rebota {n} veces en las setas', g: L => 2 + Math.floor(L / 3), w: 0.9 },
    { k: 'dailyHole', ic: '📅', t: 'Completa el reto diario', g: () => 1, wg: () => 5, w: 0.8 },
    { k: 'wheel', ic: '🎡', t: 'Gira la ruleta de la suerte', g: () => 1, wg: () => 5, w: 0.5 },
    { k: 'mpPlayed', ic: '👥', t: 'Juega {n} partidas de multijugador', g: L => 1 + Math.floor(L / 12), w: 1.3 },
    { k: 'commPlayed', ic: '🌍', t: 'Juega {n} hoyos de la comunidad', g: L => 1 + Math.floor(L / 8), w: 1 },
    { k: 'hio', ic: '🏌️', t: 'Haz {n} hoyo(s) en uno', g: () => 1, wg: L => 2 + Math.floor(L / 10), w: 2, minL: 6 },
    { k: 'row3', ic: '🔥', t: 'Saca 3 ★ en {n} hoyos seguidos', g: L => 2 + Math.floor(L / 8), wg: L => 4 + Math.floor(L / 5), w: 1.5, minL: 4, max: true }
  ];
  const TPL_BY = {}; for (const p of DTPL) TPL_BY[p.k] = p;
  const weekIndex = () => Math.floor((dayIndex() + 3) / 7);          // las semanas empiezan el lunes
  const seasonKey = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };
  function pickTpl(seed, count, L, avoid) {
    const rnd = mulberry32(hashSeed(seed)), pool = DTPL.filter(p => !(p.minL > L) && !(avoid || []).includes(p.k)), out = [];
    while (out.length < count && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    return out;
  }
  function msEnsure() {
    if (!save.ms || typeof save.ms !== 'object') save.ms = {};
    const m = save.ms;
    m.lv = m.lv || 1; m.xp = m.xp || 0; m.cnt = m.cnt || {}; m.tiers = m.tiers || {}; m.excl = m.excl || []; m.tab = m.tab || 'day';
    const L = m.lv, d = dayIndex(), wk = weekIndex(), sk = seasonKey();
    if (!m.day || m.day.key !== d) {
      m.day = { key: d, bonus: false, list: pickTpl('dia' + d, 3, L).map(p => ({ k: p.k, goal: p.g(L), prog: 0, rew: { c: r5((20 + 4 * L) * p.w), xp: 35 }, got: false })) };
    }
    if (!m.week || m.week.key !== wk) {
      m.week = { key: wk, bonus: false, list: pickTpl('sem' + wk, 5, L).map(p => ({ k: p.k, goal: p.wg ? p.wg(L) : Math.ceil(p.g(L) * 5), prog: 0, rew: { c: r5((120 + 25 * L) * p.w), xp: 120 }, got: false })) };
    }
    if (!m.season || m.season.key !== sk) m.season = { key: sk, pts: 0, got: [] };
    return m;
  }
  const seasonItems = () => EXCL_SEASON[(((save.ms && save.ms.season ? save.ms.season.key : seasonKey()) % 5) + 5) % 5];
  const seasonReward = (s) => {                                     // s = 1..50
    const r = { c: r5(20 + s * 4) };
    if (s % 5 === 0) r.ch = s === 50 ? 'o' : (s % 10 === 0 ? 's' : 'b');
    if (s === 25) r.it = seasonItems()[0]; if (s === 50) r.it = seasonItems()[1];
    return r;
  };
  const levelReward = (lv) => { const r = { c: 40 * lv }; if (lv % 5 === 0) r.ch = lv >= 20 ? 'o' : (lv >= 10 ? 's' : 'b'); if (EXCL_LEVEL[lv]) r.it = EXCL_LEVEL[lv]; return r; };
  // ---------- objetos exclusivos ----------
  const CAT_LIST = () => ({ hat: HATS, face: FACES, trail: TRAILS, paint: PAINTS, acc: ACCS });
  const CAT_NAME = { hat: 'Gorro', face: 'Cara', trail: 'Estela', paint: 'Pintura', acc: 'Accesorio' };
  const itemOf = (code) => { const [cat, id] = code.split(':'); return { cat, id, it: (CAT_LIST()[cat] || []).find(x => x.id === id) }; };
  function itemIconHTML(cat, it, px) {
    if (!it) return '';
    if (cat === 'hat' || cat === 'acc') return `<span style="font-size:${px * 0.8}px;line-height:1">${it.ic}</span>`;
    const src = cat === 'face' ? faceIcon(it) : (cat === 'trail' ? trailIcon(it) : paintIcon(it));
    return `<img src="${src}" style="width:${px}px;height:${px}px;vertical-align:middle;object-fit:contain">`;
  }
  // dónde se consigue un exclusivo (para la tienda)
  function exclSource(cat, id) {
    const code = cat + ':' + id;
    for (const lv in EXCL_LEVEL) if (EXCL_LEVEL[lv] === code) return `Llega al <b>nivel de misiones ${lv}</b>.`;
    for (const aid in EXCL_ACH) if (EXCL_ACH[aid] === code) { const a = ACH_BY[aid]; return `Reclama el <b>nivel X</b> de la misión ${a.cat === 'logro' ? 'de logros' : (a.cat === 'hab' ? 'de habilidad' : 'de multijugador')}: «${fmtN(a.t, a.g[EXCL_TIER - 1])}».`; }
    for (let k = 0; k < EXCL_SEASON.length; k++) { const j = EXCL_SEASON[k].indexOf(code); if (j >= 0) { const months = []; for (let mm = 0; mm < 12; mm++) if (mm % 5 === k) months.push(MESES[mm]); return `Escalón <b>${j ? 50 : 25}</b> de la temporada de <b>${months.join(', ')}</b>.`; } }
    return 'Premio de misiones.';
  }
  function giveItem(code) {
    const m = msEnsure(), { cat, id, it } = itemOf(code);
    if (!it) return '';
    if (save.owned[cat].includes(id)) { addCoins(500, true); return `<div class="mschest" style="--cc:#e040fb">${itemIconHTML(cat, it, 54)}<div><b>${esc(it.name)}</b></div><div style="font-size:14px;color:#bcd3ff">Ya lo tenías, así que te damos</div><div><span class="coin"></span> +500</div></div>`; }
    save.owned[cat].push(id); if (!m.excl.includes(code)) m.excl.push(code);
    return `<div class="mschest excl" style="--cc:#e040fb"><div style="font-size:13px;color:#ffd54f">✨ ¡OBJETO EXCLUSIVO! ✨</div>${itemIconHTML(cat, it, 72)}<div><b>${esc(it.name)}</b> · ${CAT_NAME[cat]}</div><div style="font-size:13px;color:#bcd3ff">Póntelo en 🎨 Personalizar pelota</div></div>`;
  }
  // ---------- cofres ----------
  const CHESTS = { b: { name: 'Cofre de bronce', ic: '🟫', c: [60, 150], col: '#cd7f32' }, s: { name: 'Cofre de plata', ic: '⬜', c: [200, 450], col: '#cfd8dc' }, o: { name: 'Cofre de oro', ic: '🟨', c: [600, 1200], col: '#ffc107' } };
  function openChest(kind) {
    const ch = CHESTS[kind]; if (!ch) return '';
    const coins = r5(ch.c[0] + Math.random() * (ch.c[1] - ch.c[0]));
    addCoins(coins, true);
    return `<div class="mschest" style="--cc:${ch.col}"><div class="mschic">🧰</div><b>${ch.name}</b><div><span class="coin"></span> +${coins.toLocaleString('es-ES')}</div></div>`;
  }
  const rewText = (r) => `${r.c ? `<span class="coin"></span>${r.c.toLocaleString('es-ES')}` : ''}${r.ch ? ` <span title="${CHESTS[r.ch].name}">🧰${r.ch === 'b' ? '🥉' : (r.ch === 's' ? '🥈' : '🥇')}</span>` : ''}${r.it ? (() => { const o = itemOf(r.it); return ` <span class="msit" title="Exclusivo: ${o.it ? esc(o.it.name) : ''}">✨${itemIconHTML(o.cat, o.it, 24)}</span>`; })() : ''}`;
  // da un premio y devuelve el html de lo que ha salido
  function grant(r, what) {
    const m = msEnsure(); let html = '';
    if (r.c) { addCoins(r.c, true); html += `<div class="center" style="font-size:20px;font-weight:900"><span class="coin" style="width:20px;height:20px;vertical-align:middle"></span> +${r.c.toLocaleString('es-ES')}</div>`; }
    if (r.ch) html += openChest(r.ch);
    if (r.it) html += giveItem(r.it);
    if (r.xp) html += msAddXP(r.xp);
    if (r.sp) html += msSeason(r.sp);
    return html;
  }
  function msAddXP(n) {
    const m = msEnsure(); if (m.lv >= MS_MAXLV) return '';
    m.xp += n; let html = '';
    while (m.lv < MS_MAXLV && m.xp >= msNeed(m.lv)) {
      m.xp -= msNeed(m.lv); m.lv++;
      const r = levelReward(m.lv);
      html += `<div class="center" style="margin-top:10px;font-size:19px;font-weight:900;color:#ffd54f">🛡️ ¡Nivel de misiones ${m.lv}!</div><div class="center" style="color:#bcd3ff;font-weight:700">Las nuevas misiones diarias y semanales serán más difíciles y darán más premio.</div>`;
      html += grant({ c: r.c, ch: r.ch, it: r.it });
    }
    if (m.lv >= MS_MAXLV) m.xp = 0;
    return html;
  }
  function msSeason(p) {
    const m = msEnsure(), before = Math.floor(m.season.pts / SEASON_PTS);
    m.season.pts = Math.min(SEASON_STEPS * SEASON_PTS, m.season.pts + p);
    const after = Math.floor(m.season.pts / SEASON_PTS);
    return after > before ? `<div class="center" style="margin-top:8px;color:#9cf;font-weight:900">🏅 Temporada: escalón ${after} de ${SEASON_STEPS}</div>` : '';
  }
  // ---------- contar lo que pasa en el juego ----------
  const hs = { walls: 0, strokeWall: false, tubes: 0, hazards: 0 };      // lo que pasa en el hoyo actual
  const msResetHole = () => { hs.walls = 0; hs.strokeWall = false; hs.tubes = 0; hs.hazards = 0; };
  let msNotified = new Set();
  function msBot() { try { return auto.on || botDrv.on; } catch (e) { return false; } }
  // suma n a un contador (y a las diarias/semanales de ese tipo)
  function msEv(k, n) {
    if (msBot()) return;
    const m = msEnsure(); n = n == null ? 1 : n; if (!n) return;
    m.cnt[k] = (m.cnt[k] || 0) + n;
    for (const it of m.day.list.concat(m.week.list)) if (it.k === k && !TPL_BY[k].max) it.prog = Math.min(it.goal, it.prog + n);
  }
  // guarda el mejor valor de una racha
  function msMax(k, v, tplK) {
    if (msBot()) return;
    const m = msEnsure();
    if (v > (m.cnt[k] || 0)) m.cnt[k] = v;
    if (tplK) for (const it of m.day.list.concat(m.week.list)) if (it.k === tplK) it.prog = Math.min(it.goal, Math.max(it.prog, v));
  }
  // al acabar un hoyo (carrera, reto diario o comunidad)
  function msHoleDone(o) {
    if (msBot()) return;
    const m = msEnsure();
    const { strokes: s, par, st, kind } = o;
    if (kind === 'career') { msEv('holeAny'); if (o.newStars > 0) msEv('starsNew', o.newStars); }
    if (kind === 'daily' && o.first) msEv('dailyHole');
    if (kind === 'community') { msEv('commPlayed'); if (st >= 3) msEv('comm3'); }
    if (s <= par) msEv('parOk');
    if (s <= par - 1) msEv('birdie');
    if (s <= par - 2) msEv('minHole');
    if (s === 1) { msEv('hio'); if (par >= 5) msEv('bigHio'); }
    if (par >= 8 && s <= par) msEv('hardPar');
    if (hs.walls === 0 && s <= par) msEv('noWall');
    if (hs.strokeWall) msEv('bank');
    if (o.time < 15) msEv('fast');
    if (hs.hazards === 0) { msEv('safeHole'); m.cnt.curSafe = (m.cnt.curSafe || 0) + 1; } else m.cnt.curSafe = 0;
    msMax('bestSafe', m.cnt.curSafe);
    if (kind === 'career') { if (st >= 3) m.cnt.cur3 = (m.cnt.cur3 || 0) + 1; else m.cnt.cur3 = 0; msMax('best3', m.cnt.cur3, 'row3'); }
    msAfter();
  }
  // cuántas cosas hay para reclamar y avisa de las que se acaban de completar
  function msClaimable(tab) {
    const m = msEnsure(); let n = 0;
    const lists = { day: m.day.list, week: m.week.list };
    for (const t of ['day', 'week']) if (!tab || tab === t) for (const it of lists[t]) if (!it.got && it.prog >= it.goal) n++;
    if (!tab || tab === 'day') if (!m.day.bonus && m.day.list.every(i => i.got)) n++;
    if (!tab || tab === 'week') if (!m.week.bonus && m.week.list.every(i => i.got)) n++;
    for (const a of ACH) if (!tab || tab === a.cat) { const t = achTier(a); if (t < 15 && achVal(a) >= a.g[t]) n++; }
    if (!tab || tab === 'season') { const steps = Math.floor(m.season.pts / SEASON_PTS); for (let s = 1; s <= steps; s++) if (!m.season.got.includes(s)) n++; }
    return n;
  }
  function msAfter() {
    const m = msEnsure();
    const say = (key, txt) => { if (!msNotified.has(key)) { msNotified.add(key); setTimeout(() => toast('🎯 ¡Misión completada! ' + txt, 2600), 1600); } };
    for (const it of m.day.list) if (!it.got && it.prog >= it.goal) say('d' + m.day.key + it.k, tplText(it));
    for (const it of m.week.list) if (!it.got && it.prog >= it.goal) say('w' + m.week.key + it.k, tplText(it));
    for (const a of ACH) { const t = achTier(a); if (t < 15 && achVal(a) >= a.g[t]) say(a.id + t, fmtN(a.t, a.g[t]) + ' (' + ROMAN[t] + ')'); }
    persist(); msDot();
  }
  function msDot() { const d = document.getElementById('dotMissions'); if (d) d.classList.toggle('on', msClaimable() > 0); }
  const tplText = (it) => fmtN(TPL_BY[it.k].t, it.goal);
  // ---------- pantalla de misiones ----------
  const MS_TABS = [['day', '📋', 'Diarias'], ['week', '🗓️', 'Semanales'], ['season', '🏅', 'Temporada'], ['logro', '🏆', 'Logros'], ['hab', '🎯', 'Habilidad'], ['multi', '👥', 'Multi']];
  function fmtLeft(ms) {
    const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, mi = Math.floor(s / 60) % 60;
    return d > 0 ? `${d} d ${h} h` : `${h} h ${String(mi).padStart(2, '0')} min`;
  }
  function msRow(ic, title, sub, prog, goal, rew, btnId, done) {
    const f = Math.min(1, prog / goal);
    return `<div class="msrow${done ? ' done' : ''}"><div class="msic">${ic}</div><div class="msmid"><div class="mst">${title}</div>${sub ? `<div class="mss">${sub}</div>` : ''}<div class="msbar"><i style="width:${(f * 100).toFixed(1)}%"></i><span>${Math.min(prog, goal).toLocaleString('es-ES')} / ${goal.toLocaleString('es-ES')}</span></div></div><div class="msrw">${done ? '✅' : `<div class="msrew">${rewText(rew)}</div>${btnId ? `<button class="gbtn g mscl" data-cl="${btnId}">Reclamar</button>` : ''}`}</div></div>`;
  }
  function openMissions(tab) {
    Snd.click();
    const m = msEnsure(); if (tab) m.tab = tab; persist();
    const now = new Date();
    let body = '';
    if (m.tab === 'day' || m.tab === 'week') {
      const isD = m.tab === 'day', L = isD ? m.day : m.week;
      const end = isD ? new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) : new Date(now.getFullYear(), now.getMonth(), now.getDate() + (7 - ((now.getDay() + 6) % 7)));
      body += `<div class="msinfo">${isD ? 'Misiones nuevas en' : 'Misiones nuevas el lunes, en'} <b>${fmtLeft(end - now)}</b></div>`;
      L.list.forEach((it, i) => { body += msRow(TPL_BY[it.k].ic, tplText(it), '', it.prog, it.goal, it.rew, !it.got && it.prog >= it.goal ? (isD ? 'd' : 'w') + i : null, it.got); });
      const all = L.list.every(i => i.got), bon = { ch: isD ? 'b' : 'o' };
      body += msRow('🎁', isD ? 'Completa las 3 misiones de hoy' : 'Completa las 5 misiones de la semana', '', L.list.filter(i => i.got).length, L.list.length, bon, all && !L.bonus ? (isD ? 'db' : 'wb') : null, L.bonus);
    } else if (m.tab === 'season') {
      const steps = Math.floor(m.season.pts / SEASON_PTS), end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      body += `<div class="msinfo">Temporada de <b>${MESES[now.getMonth()]}</b> · termina en <b>${fmtLeft(end - now)}</b><br>Ganas puntos de temporada con cada misión: diaria 10, semanal 40, nivel de logro 15.</div>`;
      body += `<div class="msbar big"><i style="width:${(m.season.pts / (SEASON_STEPS * SEASON_PTS) * 100).toFixed(1)}%"></i><span>Escalón ${steps} / ${SEASON_STEPS} · ${m.season.pts % SEASON_PTS} / ${SEASON_PTS} pts para el siguiente</span></div><div class="msseason">`;
      for (let s = 1; s <= SEASON_STEPS; s++) {
        const got = m.season.got.includes(s), can = s <= steps && !got, r = seasonReward(s);
        body += `<div class="msstep${got ? ' got' : ''}${can ? ' can' : ''}${s % 5 === 0 ? ' big' : ''}"${can ? ` data-cl="s${s}"` : ''}><div class="msn">${s}</div><div>${rewText(r)}</div>${got ? '<div>✅</div>' : (can ? '<div class="mstap">¡Toca!</div>' : '<div>🔒</div>')}</div>`;
      }
      body += '</div>';
    } else {
      const list = ACH.filter(a => a.cat === m.tab);
      list.sort((a, b) => { const ca = achTier(a) < 15 && achVal(a) >= a.g[achTier(a)], cb = achTier(b) < 15 && achVal(b) >= b.g[achTier(b)]; return (cb - ca) || ((achTier(a) >= 15) - (achTier(b) >= 15)); });
      body += `<div class="msinfo">Cada misión tiene <b>15 niveles</b> (del I al XV). Al reclamar un nivel se abre el siguiente, más difícil y con más premio.</div>`;
      for (const a of list) {
        const t = achTier(a), v = achVal(a);
        if (t >= 15) { body += msRow(a.ic, fmtN(a.t, a.g[14]), '<b>Nivel XV · ¡completada!</b>', 1, 1, {}, null, true); continue; }
        const can = v >= a.g[t];
        body += msRow(a.ic, fmtN(a.t, a.g[t]), `Nivel <b>${ROMAN[t]}</b> de XV`, v, a.g[t], achReward(a, t + 1), can ? 'a' + a.id : null, false);
      }
    }
    const tabs = MS_TABS.map(([k, ic, nm]) => { const n = msClaimable(k); return `<button data-mt="${k}" class="${m.tab === k ? 'on' : ''}"><span>${ic}</span><small>${nm}</small>${n ? `<i class="msdotn">${n}</i>` : ''}</button>`; }).join('');
    const lvl = m.lv >= MS_MAXLV ? `<b>Nivel de misiones ${m.lv}</b> (máximo)` : `<b>Nivel de misiones ${m.lv}</b> de ${MS_MAXLV}`;
    const html = `<h2>🎯 Misiones</h2><div class="mslv"><div class="shield">${m.lv}</div><div style="flex:1">${lvl}<div class="msbar"><i style="width:${m.lv >= MS_MAXLV ? 100 : (m.xp / msNeed(m.lv) * 100).toFixed(1)}%"></i><span>${m.lv >= MS_MAXLV ? '¡Al máximo!' : `${m.xp} / ${msNeed(m.lv)} XP de misiones`}</span></div></div></div><div class="tabs mstabs">${tabs}</div><div class="mslist">${body}</div>`;
    const total = msClaimable();
    const md = modal(html, [total > 1 ? { label: `🎁 Reclamar todo (${total})`, cls: 'y', keep: true, fn: () => msClaimAll() } : null, { label: 'Cerrar', cls: 'dark', fn: () => { msDot(); } }].filter(Boolean), false, () => msDot());
    md.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => openMissions(b.dataset.mt));
    md.querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { const h = msClaim(b.dataset.cl); if (h) { Snd.coin(); popup(`<h2>🎁 ¡Premio!</h2>${h}`); } openMissions(); });
    const ml = md.querySelector('.mslist'); if (ml && openMissions._scroll && openMissions._tab === m.tab) ml.scrollTop = openMissions._scroll;
    if (ml) ml.onscroll = () => { openMissions._scroll = ml.scrollTop; openMissions._tab = m.tab; };
  }
  // reclama una cosa por su id y devuelve el html del premio
  function msClaim(id) {
    const m = msEnsure(); let r = null, html = '';
    if (id[0] === 'd' || id[0] === 'w') {
      const L = id[0] === 'd' ? m.day : m.week, isD = id[0] === 'd';
      if (id[1] === 'b') { if (L.bonus || !L.list.every(i => i.got)) return ''; L.bonus = true; r = { ch: isD ? 'b' : 'o' }; }
      else { const it = L.list[+id.slice(1)]; if (!it || it.got || it.prog < it.goal) return ''; it.got = true; r = Object.assign({}, it.rew, { sp: isD ? 10 : 40 }); msEv(isD ? 'msDaily' : 'msWeekly'); }
    } else if (id[0] === 's') {
      const s = +id.slice(1); if (m.season.got.includes(s) || s > Math.floor(m.season.pts / SEASON_PTS)) return ''; m.season.got.push(s); r = seasonReward(s);
    } else if (id[0] === 'a') {
      const a = ACH_BY[id.slice(1)]; if (!a) return ''; const t = achTier(a); if (t >= 15 || achVal(a) < a.g[t]) return '';
      m.tiers[a.id] = t + 1; r = Object.assign({}, achReward(a, t + 1), { sp: 15 });
    }
    if (!r) return '';
    html = grant(r);
    persist(); msAfter();
    return html;
  }
  const CHEST_AVG = { b: 105, s: 325, o: 900 };
  function msPlanFor(falta) {
    const m = msEnsure(), C = [];
    const push = (o) => { o.coins = (o.rew.c || 0) + (o.rew.ch ? CHEST_AVG[o.rew.ch] : 0); o.chest = !!o.rew.ch; o.done = o.prog >= o.goal; if (o.coins > 0) C.push(o); };
    m.day.list.forEach(it => { if (!it.got) push({ ic: TPL_BY[it.k].ic, title: tplText(it), where: '📋 Misión diaria', prog: it.prog, goal: it.goal, rew: it.rew, tab: 'day' }); });
    m.week.list.forEach(it => { if (!it.got) push({ ic: TPL_BY[it.k].ic, title: tplText(it), where: '🗓️ Misión semanal', prog: it.prog, goal: it.goal, rew: it.rew, tab: 'week' }); });
    for (const a of ACH) { const t = achTier(a); if (t < 15) push({ ic: a.ic, title: fmtN(a.t, a.g[t]), where: (a.cat === 'logro' ? '🏆 Logro' : (a.cat === 'hab' ? '🎯 Habilidad' : '👥 Multijugador')) + ' · nivel ' + ROMAN[t], prog: achVal(a), goal: a.g[t], rew: achReward(a, t + 1), tab: a.cat }); }
    const st = Math.floor(m.season.pts / SEASON_PTS);
    for (let s = 1; s <= SEASON_STEPS; s++) if (!m.season.got.includes(s)) { push({ ic: '🏅', title: 'Escalón ' + s + ' de la temporada', where: '🏅 Temporada', prog: s <= st ? 1 : (s === st + 1 ? (m.season.pts % SEASON_PTS) / SEASON_PTS : 0), goal: 1, rew: seasonReward(s), tab: 'season' }); if (s > st) break; }
    const frac = (o) => Math.min(1, o.prog / o.goal);
    C.sort((a, b) => (frac(b) - frac(a)) || (b.coins - a.coins));
    const single = C.filter(o => o.coins >= falta)[0];
    if (single) return { list: [single], enough: true, sum: single.coins };
    const list = []; let sum = 0;
    for (const o of C) { list.push(o); sum += o.coins; if (sum >= falta || list.length >= 6) break; }
    if (sum >= falta) return { list, enough: true, sum };
    return { list: list.slice(0, 4), enough: false, sum: list.slice(0, 4).reduce((a, o) => a + o.coins, 0) };
  }
  function msClaimAll() {
    const m = msEnsure(); let html = '', guard = 0, coins0 = save.coins;
    const ids = () => {
      const out = [];
      m.day.list.forEach((it, i) => { if (!it.got && it.prog >= it.goal) out.push('d' + i); });
      m.week.list.forEach((it, i) => { if (!it.got && it.prog >= it.goal) out.push('w' + i); });
      if (!m.day.bonus && m.day.list.every(i => i.got)) out.push('db');
      if (!m.week.bonus && m.week.list.every(i => i.got)) out.push('wb');
      for (const a of ACH) { const t = achTier(a); if (t < 15 && achVal(a) >= a.g[t]) out.push('a' + a.id); }
      const steps = Math.floor(m.season.pts / SEASON_PTS); for (let s = 1; s <= steps; s++) if (!m.season.got.includes(s)) out.push('s' + s);
      return out;
    };
    let list = ids(), extra = '';
    while (list.length && guard++ < 400) { for (const id of list) { const h = msClaim(id); const ch = h.match(/<div class="mschest[\s\S]*?<\/div><\/div>/g); if (ch) extra += ch.join(''); const lv = h.match(/🛡️ ¡Nivel de misiones \d+!/g); if (lv) extra += lv.map(x => `<div class="center" style="font-weight:900;color:#ffd54f">${x}</div>`).join(''); } list = ids(); }
    const got = save.coins - coins0;
    html = `<h2>🎁 ¡Premios reclamados!</h2><div class="center" style="font-size:22px;font-weight:900"><span class="coin" style="width:22px;height:22px;vertical-align:middle"></span> +${got.toLocaleString('es-ES')} en total</div>${extra}`;
    Snd.coin(); openMissions(); popup(html);
  }
  $('#btnMissions').onclick = () => { Snd.init(); openMissions(); };
