  // ================================================================ hoyos de la carrera arreglados a mano
  // Con el código especial, desde el editor se puede abrir cualquier hoyo de la carrera, cambiarlo y guardarlo:
  // se guarda en el servidor y todos los jugadores juegan esa versión en vez de la generada.
  let careerFix = {};
  try { careerFix = JSON.parse(localStorage.getItem('hoyo2000_career') || '{}') || {}; } catch (e) { careerFix = {}; }
  const careerFixCache = {};
  function careerHole(n) {
    const f = careerFix[n];
    if (f && f.data) {
      try {
        if (!careerFixCache[n] || careerFixCache[n].key !== f.updated + ':' + f.progVersion) careerFixCache[n] = { key: f.updated + ':' + f.progVersion, d: decodeLevel(f.data) };
        const c = edToCourse(careerFixCache[n].d);
        if (c.start && c.hole) {
          c.custom = false; c.fixed = true; c.n = n; c.par = f.par || c.par;
          c.world = Math.floor((n - 1) / G.PER_WORLD) + 1;
          c.campo = campoOf(n); c.campoName = campoName(c.campo); c.inCampo = ((n - 1) % G.PER_CAMPO) + 1;
          c.manualVersion = f.progVersion || 0;
          return applyCareerProgression(c, n);
        }
      } catch (e) { }
    }
    return PROG.generate(n);
  }
  async function loadCareerFixes() {
    try {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 6000);
      const r = await fetch(API + '/career', { signal: ctl.signal }); clearTimeout(to);
      if (!r.ok) return;
      const j = await r.json(); careerFix = j.holes || {};
      for (const fix of Object.values(careerFix)) if (fix) fix.progVersion = fix.progVersion || fix.prog || 1;
      try { localStorage.setItem('hoyo2000_career', JSON.stringify(careerFix)); } catch (e) { }
    } catch (e) { }
  }
  setTimeout(loadCareerFixes, 400);


