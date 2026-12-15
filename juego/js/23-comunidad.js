  // ================================================================ hoyos de la comunidad
  // «Enviar» en el editor: el robot del juego prueba el hoyo; si lo mete en el par o menos, se publica
  // en el servidor y aparece para todos en Carrera → Comunidad.
  const comm = { list: [], idx: -1, cur: null };
  async function apiJSON(path, opts) {
    const r = await fetch(API + path, opts);
    const txt = await r.text();
    if (!r.ok) throw new Error(txt || ('Error ' + r.status));
    return JSON.parse(txt);
  }
  async function autoVerify(par, tries, onStep) {
    auto.buildField();
    let best = 99;
    for (let t = 0; t < tries && best > par; t++) {
      let from = { x: course.start.x, y: course.start.y + R, z: course.start.z }, tt = 3 + t * 1.37, k = 0, ok = false;
      while (k < par) {
        k++; if (onStep) onStep(t, k);
        await new Promise(r => setTimeout(r, 30));
        const c = auto.choose(from, tt), r = auto.sim(from, c.ang, c.pow, tt);
        if (r.ev === 'hole') { ok = true; break; }
        if (!r.ev) from = { x: r.s.x, y: r.s.y, z: r.s.z }; else k++;
        tt += r.s.movingTime + 2;
      }
      if (ok) best = Math.min(best, k);
    }
    return best;
  }
  async function edSend() {
    Snd.click();
    ed.title = $('#edTitle').value || 'Mi hoyo'; ed.par = clamp(+$('#edPar').value || 3, 1, 20); save.edDraft = ed; persist();
    const v = edValidate(); if (!v.ok) { toast('Necesitas 1 salida, 1 hoyo y al menos 7 casillas'); return; }
    edRebuild();
    modal(`<h2>🤖 El robot está probando tu hoyo</h2><div class="center" style="color:#bcd3ff;font-weight:700">Tiene que meterla en <b>${ed.par}</b> golpe${ed.par === 1 ? '' : 's'} o menos (el par que has puesto).</div><div class="center" id="vfStep" style="font-size:24px;font-weight:900;margin-top:14px">Preparando…</div>`, [], true);
    let best = 99;
    edv.verifying = true; const wasMax = auto.max; auto.max = false;
    try { best = await autoVerify(ed.par, 2, (t, k) => { const el = document.getElementById('vfStep'); if (el) el.textContent = `Intento ${t + 1} · golpe ${k}`; }); } catch (e) { best = 99; } finally { edv.verifying = false; auto.max = wasMax; }
    if (best > ed.par) {
      modal(`<h2>❌ No se ha podido aprobar</h2><div class="center">El robot no ha conseguido meterla en <b>${ed.par}</b> golpes o menos. Sube el par o haz el hoyo un poco más fácil y vuelve a enviarlo.</div>`, [{ label: 'Vale', fn: () => { } }]);
      return;
    }
    modal(`<h2>📨 Enviando…</h2><div class="center">El robot lo ha hecho en ${best} golpe${best === 1 ? '' : 's'}.</div>`, [], true);
    try {
      await apiJSON('/holes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ title: ed.title, par: ed.par, author: save.name, theme: ed.theme || 0, robot: best, data: encodeLevel(ed) }) });
      modal(`<h2>✅ ¡Hoyo aprobado y publicado!</h2><div class="center" style="font-size:17px">El robot lo ha metido en <b>${best}</b> golpe${best === 1 ? '' : 's'} (par ${ed.par}).<br>Ya está en <b>Carrera → 🌍 Comunidad</b> para que lo juegue todo el mundo.</div>`, [{ label: '¡Genial!', cls: 'g', fn: () => { } }]);
      save.sentHashes = save.sentHashes || []; const ecode = encodeLevel(ed); let hh = 5381; for (let q = 0; q < ecode.length; q++) hh = ((hh * 33) ^ ecode.charCodeAt(q)) >>> 0; const hk = hh.toString(36) + ':' + ecode.length; if (!save.sentHashes.includes(hk)) { save.sentHashes.push(hk); Snd.coin(); addCoins(25); msEv('commMade'); msAfter(); }
    } catch (e) {
      modal(`<h2>No se ha podido enviar</h2><div class="center">El robot lo ha aprobado (${best} golpes), pero el servidor ha dicho: <b>${esc(String(e.message || 'sin conexión'))}</b></div>`, [{ label: 'Vale', fn: () => { } }]);
    }
  }
  async function openCommunity() {
    Snd.click();
    modal('<h2>🌍 Hoyos de la comunidad</h2><div class="center">Cargando…</div>', [{ label: 'Cerrar', cls: 'dark', fn: () => { } }]);
    try { const r = await apiJSON('/holes'); comm.list = r.holes || []; }
    catch (e) { modal(`<h2>🌍 Hoyos de la comunidad</h2><div class="center">No se ha podido conectar con el servidor del juego.<br><span style="color:#bcd3ff">${esc(String(e.message || ''))}</span></div>`, [{ label: 'Cerrar', cls: 'dark', fn: () => { } }]); return; }
    save.comm = save.comm || {};
    const rows = comm.list.map((h, i) => { const my = save.comm[h.id]; const st = my ? '★'.repeat(my.st) + '☆'.repeat(3 - my.st) : '☆☆☆'; return `<div class="lvitem"><span>⛳ <b>${esc(h.title)}</b> · par ${h.par}<br><span style="font-size:12px;color:#bcd3ff">de ${esc(h.author)} · ${THEMES[h.theme] ? THEMES[h.theme].name : ''} · <span style="color:#ffd54f">${st}</span></span></span><button class="gbtn g" data-cp="${i}">▶</button></div>`; }).join('');
    const m = modal(`<h2>🌍 Hoyos de la comunidad</h2><div style="color:#bcd3ff;font-weight:700;margin-bottom:8px;text-align:center">${comm.list.length} hoyo${comm.list.length === 1 ? '' : 's'} creados por jugadores y aprobados por el robot. Crea el tuyo en el editor y pulsa «📨 Enviar».</div><div class="lvlist" style="max-height:55vh;overflow:auto">${rows || '<div class="center">Todavía no hay ninguno. ¡Sé el primero!</div>'}</div>`, [{ label: '✏️ Crear hoyo', cls: 'y', fn: () => openEditor() }, { label: 'Cerrar', cls: 'dark', fn: () => { } }]);
    m.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => playCommunity(+b.dataset.cp));
  }
  async function playCommunity(i) {
    const h = comm.list[i]; if (!h) return openCommunity();
    try {
      const r = await apiJSON('/holes/' + encodeURIComponent(h.id));
      const d = decodeLevel(r.data); d.par = r.par; d.title = r.title;
      const c = edToCourse(d); c.commId = h.id; c.author = h.author;
      comm.idx = i; comm.cur = h; mode = 'community';
      startPlay(c, { title: h.title, sub: `de ${h.author} · Par ${h.par}` });
    } catch (e) { toast('No se ha podido cargar el hoyo'); }
  }
  function showCommResult() {
    if (state !== 'holed') return;
    state = 'result';
    const par = course.par, st = starsFor(strokes, par), id = course.commId;
    save.comm = save.comm || {};
    const prev = save.comm[id], first = !prev;
    if (!prev) save.comm[id] = { s: strokes, st }; else { prev.s = Math.min(prev.s, strokes); prev.st = Math.max(prev.st, st); }
    persist();
    msHoleDone({ kind: 'community', strokes, par, st, time: holeClock });
    const coins = first ? 5 + st * 3 : 1;
    let html = `<h2>${strokes <= par ? '¡Muy bien!' : 'Hoyo completado'}</h2><div class="center" style="font-size:18px;font-weight:800">${strokes} golpe${strokes === 1 ? '' : 's'} · Par ${par} · ${fmtTime(holeClock)}</div><div id="resStars">`;
    for (let k = 1; k <= 3; k++) html += `<span class="star${k <= st ? ' on' : ''}" style="animation-delay:${0.15 * k}s">★</span>`;
    html += `</div><div class="center" style="color:#bcd3ff;font-weight:700">Hoyo de ${esc(course.author || 'la comunidad')}</div>`;
    const btns = [];
    if (comm.idx + 1 < comm.list.length) btns.push({ label: 'Siguiente ▶', cls: 'y', fn: () => playCommunity(comm.idx + 1) });
    btns.push({ label: '↺ Repetir', fn: () => playCommunity(comm.idx) });
    btns.push({ label: '🌍 Comunidad', cls: 'dark', fn: openCommunity });
    btns.push({ label: '🏠 Menú', cls: 'dark', fn: openMenu });
    modal(html, btns, true);
    for (let k = 1; k <= st; k++) setTimeout(() => Snd.star(), 150 * k + 200);
    setTimeout(() => Snd.coin(), 700); addCoins(coins);
  }
  $('#edSend').onclick = edSend;
  $('#careerComm').onclick = openCommunity;

  // ================================================================ botones del menú
  $('#btnPlay').onclick = () => { Snd.init(); Snd.click(); openCareer(); };
  $('#btnMP').onclick = () => { Snd.init(); Snd.click(); openMultiplayer(); };
  $('#btnDailyHole').onclick = () => { Snd.init(); Snd.click(); loadDaily(); };
