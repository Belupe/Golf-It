  // ================================================================ guardado
  const SAVE_KEY = 'hoyo2000_v3';
  const defaults = {
    name: 'Jugador' + Math.floor(100 + Math.random() * 900), coins: 250, xp: 0, level: 1,
    progressionVersion: PROG.VERSION, holes: {}, daily: {}, owned: { hat: ['none', 'gorra'], face: ['none', 'feliz', 'contento'], trail: ['ninguna', 'basica'], paint: ['custom', 'blanco'], acc: ['none'] },
    eq: { hat: 'gorra', face: 'none', trail: 'basica', paint: 'custom', acc: 'none' }, colors: { ball: '#f5f5f5', trailA: '#53e6ff', trailB: '#ff5c8a' },
    rewards: { last: -1, streak: 0 }, wheel: { last: -1 }, editor: [], edDraft: null,
    set: { sound: true, music: true, vol: 0.6, mvol: 0.35, sens: 1, invert: false, control: 'drag', quality: 'alta', shadows: true, guide: false, hints: true, vibration: true, reduceMotion: false }
  };
  let save = JSON.parse(JSON.stringify(defaults));
  let progressionNeedsSave = false;
  function normSave(s) {
    const source = s && typeof s === 'object' ? s : {};
    const normalized = Object.assign(JSON.parse(JSON.stringify(defaults)), source);
    normalized.rewards = Object.assign({}, defaults.rewards, source.rewards || {});
    normalized.wheel = Object.assign({}, defaults.wheel, source.wheel || {});
    if (!normalized.holes || typeof normalized.holes !== 'object' || Array.isArray(normalized.holes)) normalized.holes = {};
    if (!Array.isArray(normalized.editor)) normalized.editor = [];
    normalized.set = Object.assign({}, defaults.set, source.set || {});
    normalized.owned = Object.assign({}, defaults.owned, source.owned || {});
    normalized.eq = Object.assign({}, defaults.eq, source.eq || {});
    normalized.colors = Object.assign({}, defaults.colors, source.colors || {});
    for (const k in defaults.owned) if (!Array.isArray(normalized.owned[k])) normalized.owned[k] = defaults.owned[k].slice();
    for (const k of ['hat', 'face', 'trail', 'paint']) {
      const list = { hat: HATS, face: FACES, trail: TRAILS, paint: PAINTS }[k];
      if (!list.some(x => x.id === normalized.eq[k])) normalized.eq[k] = defaults.eq[k];
    }
    const version = Number.isInteger(+source.progressionVersion) ? +source.progressionVersion : 0;
    if (version < PROG.VERSION) {
      for (const hole of Object.values(normalized.holes)) if (hole && typeof hole === 'object') delete hole.s;
      normalized.progressionVersion = PROG.VERSION;
      progressionNeedsSave = true;
    }
    return normalized;
  }
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s) save = normSave(s);
    else { const old = JSON.parse(localStorage.getItem('hoyo2000_v1')); if (old && old.holes) save = normSave(old); }
  } catch (e) { }
  function persist() { if (typeof ACC !== 'undefined' && ACC.applying) return; save.savedAt = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } try { accDirty(); } catch (e) { } }
  if (progressionNeedsSave) setTimeout(() => persist(), 100);
