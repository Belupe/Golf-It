  // ================================================================ SOCIAL: torneo semanal, ranking, amigos y desafíos
  // Sin cuentas: cada navegador tiene un id y una clave secreta (en su partida guardada) y un código de amigo.
  const SOC = { code: save.pcode || '', lastSync: 0, chal: [], chalT: 0, tab: 'tour', rankBy: 'stars' };
  function hexRand(n) { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => x.toString(16).padStart(2, '0')).join(''); }
  function socId() { if (!save.pid || !save.ptoken) { save.pid = hexRand(10); save.ptoken = hexRand(16); persist(); } return { pid: save.pid, token: save.ptoken }; }
  async function socPost(op, body) {
    const r = await fetch(API + '/social/' + op, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign(socId(), body || {})) });
    const t = await r.text(); if (!r.ok) throw new Error(t || ('Error ' + r.status)); return JSON.parse(t);
  }
  async function socGet(op, q) { const r = await fetch(API + '/social/' + op + '?' + new URLSearchParams(Object.assign({ pid: socId().pid }, q || {}))); if (!r.ok) throw new Error('Error ' + r.status); return r.json(); }
  const utcDay = () => Math.floor(Date.now() / 86400000);
  async function socSync(force) {
    if (!force && Date.now() - SOC.lastSync < 30000) return; SOC.lastSync = Date.now();
    try {
      const j = await socPost('me', { name: save.name, stars: totalStars(), hio: (save.ms && save.ms.cnt && save.ms.cnt.hio) || 0, holes: Object.keys(save.holes).length, dday: utcDay(), dbest: save.daily['d' + dayIndex()] || 0 });
      if (j.code && j.code !== save.pcode) { save.pcode = j.code; persist(); } SOC.code = j.code || SOC.code;
    } catch (e) { }
  }
  async function socChalRefresh() {
    if (Date.now() - SOC.chalT < 20000) return SOC.chal; SOC.chalT = Date.now();
    try { const j = await socPost('chal_list'); SOC.chal = j.list || []; } catch (e) { }
    const d = document.getElementById('dotSocial'); if (d) d.classList.toggle('on', SOC.chal.some(c => !c.mine && c.my == null));
    return SOC.chal;
  }
  setTimeout(() => { socSync(true); socChalRefresh(); }, 2500);
  // ---- torneo de la semana: 9 hoyos iguales para todos, cada vez más difíciles
  function tourHoles(wk) { const r = mulberry32(hashSeed('torneo' + wk)); return Array.from({ length: 9 }, (_, k) => Math.min(G.TOTAL, 1 + Math.floor((k + r()) / 9 * G.TOTAL))); }
  const TOUR_PRIZE = [{ c: 5000, ch: 'o' }, { c: 3000, ch: 's' }, { c: 2000, ch: 'b' }];
  const medal = (i) => ['🥇', '🥈', '🥉'][i] || (i + 1) + '.';
  async function tourPrizeCheck() {
    const wk = weekIndex() - 1; save.tourPrize = save.tourPrize || {};
    if (save.tourPrize[wk]) return;
    try {
      const j = await socGet('tourney', { week: wk });
      if (j.me && j.me.pos <= 3) { save.tourPrize[wk] = true; persist(); const html = grant(TOUR_PRIZE[j.me.pos - 1]); Snd.coin(); popup(`<h2>${medal(j.me.pos - 1)} ¡Premio del torneo!</h2><div class="center">Quedaste <b>${j.me.pos}.º</b> en el torneo de la semana pasada con ${j.me.total} golpes.</div>${html}`); }
      else if (j.me) { save.tourPrize[wk] = true; persist(); }
    } catch (e) { }
  }
  function openSocial(tab) {
    Snd.click(); if (tab) SOC.tab = tab;
    socSync(); tourPrizeCheck();
    const tabs = [['tour', '🏆', 'Torneo'], ['rank', '📊', 'Ranking'], ['friends', '👥', 'Amigos']].map(([k, ic, nm]) => `<button data-st="${k}" class="${SOC.tab === k ? 'on' : ''}"><span>${ic}</span><small>${nm}</small>${k === 'friends' && SOC.chal.some(c => !c.mine && c.my == null) ? '<i class="msdotn">!</i>' : ''}</button>`).join('');
    const m = modal(`<h2>👥 Con los demás</h2><div class="tabs mstabs">${tabs}</div><div class="mslist" id="socBody"><div class="center">Cargando…</div></div>`, [{ label: 'Cerrar', cls: 'dark', fn: () => { } }]);
    m.querySelectorAll('[data-st]').forEach(b => b.onclick = () => openSocial(b.dataset.st));
    const body = m.querySelector('#socBody');
    const fail = (e) => { body.innerHTML = `<div class="center">No se ha podido conectar con el servidor.<br><span style="color:#bcd3ff">${esc(String(e && e.message || ''))}</span></div>`; };
    if (SOC.tab === 'tour') socTour(body).catch(fail); else if (SOC.tab === 'rank') socRank(body).catch(fail); else socFriends(body).catch(fail);
  }
  async function socTour(body) {
    const wk = weekIndex(), holes = tourHoles(wk), now = new Date(), end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (7 - ((now.getDay() + 6) % 7)));
    const j = await socGet('tourney', { week: wk });
    const rows = (j.top || []).map((r, i) => `<div class="msrow${r.me ? ' me' : ''}"><div class="msic">${medal(i)}</div><div class="msmid"><div class="mst">${esc(r.name)}${r.me ? ' (tú)' : ''}</div></div><div class="msrw"><b>${r.total} golpes</b></div></div>`).join('');
    body.innerHTML = `<div class="msinfo">Torneo de la semana · termina en <b>${fmtLeft(end - now)}</b> · ${j.count || 0} jugador${j.count === 1 ? '' : 'es'}<br>Los mismos 9 hoyos para todos. Puedes intentarlo las veces que quieras: cuenta tu mejor resultado.<br>Premios: 🥇 5.000 + cofre de oro · 🥈 3.000 + plata · 🥉 2.000 + bronce</div>
      <div class="center" style="margin:6px 0;font-weight:800">Hoyos: ${holes.map(n => `<span class="tourh">${n}</span>`).join(' ')}</div>
      <div class="center" style="margin:8px 0">${j.me ? `Tu mejor: <b>${j.me.total} golpes</b> · puesto <b>${j.me.pos}.º</b>` : 'Todavía no lo has jugado esta semana.'}</div>
      <div class="center" style="margin-bottom:8px"><button class="gbtn y" id="tourGo" style="font-size:18px">▶ Jugar el torneo</button></div>${rows || '<div class="center">Nadie lo ha jugado todavía. ¡Sé el primero!</div>'}`;
    body.querySelector('#tourGo').onclick = () => { Snd.click(); closeModal(); startMatch([{ name: save.name, bot: false, me: true, scores: [] }], holes, { kind: 'tour', week: wk }); };
  }
  async function socRank(body) {
    const by = SOC.rankBy, j = await socGet('rank', { by });
    const seg = [['stars', '⭐ Estrellas'], ['hio', '🏌️ Hoyos en uno'], ['daily', '📅 Reto de hoy']].map(([k, nm]) => `<button data-rb="${k}" class="${by === k ? 'on' : ''}">${nm}</button>`).join('');
    const unit = by === 'stars' ? '★' : (by === 'hio' ? 'hoyos en uno' : 'golpes');
    const rows = (j.top || []).map((r, i) => `<div class="msrow${r.me ? ' me' : ''}"><div class="msic">${medal(i)}</div><div class="msmid"><div class="mst">${esc(r.name)}${r.me ? ' (tú)' : ''}</div></div><div class="msrw"><b>${r.v.toLocaleString('es-ES')} ${unit}</b></div></div>`).join('');
    body.innerHTML = `<div class="seg rankseg">${seg}</div><div class="msinfo">${j.me ? `Tu puesto: <b>${j.me.pos}.º</b> (${j.me.v.toLocaleString('es-ES')} ${unit})` : (by === 'daily' ? 'Juega el reto diario para salir aquí.' : 'Juega hoyos para salir aquí.')}</div>${rows || '<div class="center">Todavía no hay nadie.</div>'}`;
    body.querySelectorAll('[data-rb]').forEach(b => b.onclick = () => { SOC.rankBy = b.dataset.rb; openSocial('rank'); });
  }
  const ago = (t) => { const m = Math.floor((Date.now() - t) / 60000); return m < 2 ? 'ahora' : (m < 60 ? `hace ${m} min` : (m < 1440 ? `hace ${Math.floor(m / 60)} h` : `hace ${Math.floor(m / 1440)} d`)); };
  async function socFriends(body) {
    await socSync(true);
    save.friends = save.friends || [];
    const [fr] = await Promise.all([socPost('friends', { codes: save.friends }), (SOC.chalT = 0, socChalRefresh())]);
    const pend = SOC.chal.filter(c => !c.mine && c.my == null), wait = SOC.chal.filter(c => c.mine && c.their == null), done = SOC.chal.filter(c => c.my != null && c.their != null).slice(0, 10);
    const res = (c) => c.my < c.their ? '<b style="color:#76ff03">¡Ganaste!</b>' : (c.my > c.their ? '<b style="color:#ff8a80">Perdiste</b>' : '<b>Empate</b>');
    body.innerHTML = `<div class="msinfo">Tu código de amigo: <b style="font-size:20px;letter-spacing:2px;color:#ffd54f">${esc(save.pcode || SOC.code || '…')}</b> <button class="gbtn" id="frCopy" style="font-size:12px;padding:3px 8px">Copiar</button><br>Pásaselo a tus amigos para que te añadan.</div>
      <div style="display:flex;gap:6px;justify-content:center;margin:6px 0"><input id="frCode" maxlength="6" placeholder="Código de tu amigo" autocomplete="off" autocapitalize="characters" spellcheck="false" style="width:170px;padding:7px;border-radius:8px;border:0;font-weight:800;text-transform:uppercase"><button class="gbtn g" id="frAdd">➕ Añadir</button></div>
      ${pend.length ? '<div class="mst" style="margin-top:6px">⚔️ Te han retado</div>' + pend.map(c => `<div class="msrow"><div class="msic">⚔️</div><div class="msmid"><div class="mst">${esc(c.other)} te reta en el hoyo ${c.n}</div><div class="mss">Su resultado lo verás cuando juegues · ${ago(c.at)}</div></div><div class="msrw"><button class="gbtn y" data-ans="${c.id}" data-n="${c.n}">Jugar</button></div></div>`).join('') : ''}
      <div class="mst" style="margin-top:6px">👥 Tus amigos (${fr.friends.length})</div>
      ${fr.friends.map(f => `<div class="msrow"><div class="msic">🙂</div><div class="msmid"><div class="mst">${esc(f.name)}</div><div class="mss">⭐ ${f.stars} · 🏌️ ${f.hio} · visto ${ago(f.seen)}</div></div><div class="msrw"><button class="gbtn" data-ch="${f.code}" data-nm="${esc(f.name)}">⚔️ Retar</button><button class="gbtn dark" data-del="${f.code}" style="font-size:11px;padding:3px 6px">Quitar</button></div></div>`).join('') || '<div class="center" style="color:#bcd3ff">Aún no tienes amigos añadidos.</div>'}
      ${wait.length ? '<div class="mst" style="margin-top:6px">⏳ Esperando a que jueguen</div>' + wait.map(c => `<div class="msrow"><div class="msic">⏳</div><div class="msmid"><div class="mst">${esc(c.other)} · hoyo ${c.n}</div><div class="mss">Tú: ${c.my} golpes · ${ago(c.at)}</div></div></div>`).join('') : ''}
      ${done.length ? '<div class="mst" style="margin-top:6px">📜 Resultados</div>' + done.map(c => `<div class="msrow"><div class="msic">${c.my < c.their ? '🏆' : (c.my > c.their ? '😓' : '🤝')}</div><div class="msmid"><div class="mst">Contra ${esc(c.other)} · hoyo ${c.n}</div><div class="mss">Tú ${c.my} · ${esc(c.other)} ${c.their}</div></div><div class="msrw">${res(c)}</div></div>`).join('') : ''}`;
    const q = (x) => body.querySelector(x);
    q('#frCopy').onclick = () => { try { navigator.clipboard.writeText(save.pcode || SOC.code); toast('Código copiado'); } catch (e) { } };
    q('#frAdd').onclick = async () => {
      const c = (q('#frCode').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (c.length !== 6) return toast('El código tiene 6 letras o números');
      if (c === (save.pcode || SOC.code)) return toast('Ese es tu propio código');
      try { const j = await socPost('friends', { codes: [c] }); if (!j.friends.length) return toast('No existe ese código'); if (!save.friends.includes(c)) save.friends.push(c); persist(); toast('➕ ' + j.friends[0].name + ' añadido'); openSocial('friends'); } catch (e) { toast('Sin conexión'); }
    };
    body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { save.friends = save.friends.filter(x => x !== b.dataset.del); persist(); openSocial('friends'); });
    body.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => chalPick(b.dataset.ch, b.dataset.nm));
    body.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => { Snd.click(); closeModal(); startMatch([{ name: save.name, bot: false, me: true, scores: [] }], [+b.dataset.n], { kind: 'chal_ans', id: +b.dataset.ans }); });
  }
  function chalPick(code, name) {
    Snd.click();
    const played = Object.keys(save.holes).map(Number), top = Math.min(G.TOTAL, Math.max(135, played.length ? Math.max(...played) : 135));
    const rnd = played.length ? played[Math.floor(Math.random() * played.length)] : 1 + Math.floor(Math.random() * 135);
    const m = modal(`<h2>⚔️ Retar a ${esc(name)}</h2><div class="center">Juegas tú primero el hoyo y luego le llega el reto. Gana quien lo haga en menos golpes.</div>
      <div class="center" style="margin-top:10px;font-weight:800">Número del hoyo (del 1 al ${G.TOTAL})</div>
      <div class="chpick"><button class="gbtn dark" id="chMinus">−</button><input id="chN" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" value="${rnd}" autocomplete="off"><button class="gbtn dark" id="chPlus">+</button><button class="gbtn" id="chRnd" title="Hoyo al azar">🎲</button></div>
      <div class="center" id="chInfo" style="min-height:20px;color:#bcd3ff"></div>`,
      [{ label: '▶ Jugar el reto', cls: 'y', keep: true, fn: () => { const n = val(); if (!n) return toast(`Escribe un número de hoyo del 1 al ${G.TOTAL}`, 2200); closeModal(); startMatch([{ name: save.name, bot: false, me: true, scores: [] }], [n], { kind: 'chal_new', to: code, name }); } }, { label: 'Cancelar', cls: 'dark', fn: () => openSocial('friends') }]);
    const inp = m.querySelector('#chN'), info = m.querySelector('#chInfo');
    function val() { const t = inp.value.replace(/[^0-9]/g, ''); const n = +t; return t && n >= 1 && n <= G.TOTAL ? n : 0; }
    function show() {
      const t = inp.value.replace(/[^0-9]/g, ''); if (t !== inp.value) inp.value = t;
      const n = val();
      if (!n) { info.innerHTML = t ? `<span style="color:#ff8a80">No existe el hoyo ${esc(t)}: tiene que ser del 1 al ${G.TOTAL}</span>` : 'Escribe el número del hoyo'; return; }
      let par = ''; try { par = ' · Par ' + careerHole(n).par; } catch (e) { }
      const h = save.holes[n]; info.innerHTML = `Hoyo <b>${n}</b>${par}${h ? ` · tu mejor: ${h.b} golpes` : ' · aún no lo has jugado'}`;
    }
    const set = (n) => { inp.value = String(clamp(n, 1, G.TOTAL)); show(); };
    inp.addEventListener('input', show);
    inp.addEventListener('focus', () => setTimeout(() => inp.select(), 0));
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') m.querySelector('.gbtn.y').click(); });
    m.querySelector('#chMinus').onclick = () => set((val() || 2) - 1);
    m.querySelector('#chPlus').onclick = () => set((val() || 0) + 1);
    m.querySelector('#chRnd').onclick = () => set(1 + Math.floor(Math.random() * top));
    show();
  }
  async function specialDone(sp, scores) {
    const total = scores.reduce((a, x) => a + (x || 0), 0);
    modal('<h2>Enviando resultado…</h2>', [], true);
    try {
      if (sp.kind === 'tour') {
        const j = await socPost('tourney', { week: sp.week, scores }); addCoins(30); Snd.coin();
        const t = await socGet('tourney', { week: sp.week });
        modal(`<h2>🏆 Torneo de la semana</h2><div class="center" style="font-size:20px;font-weight:900">${total} golpes en 9 hoyos</div><div class="center" style="margin-top:6px">${j.best < total ? `Tu mejor sigue siendo <b>${j.best}</b>.` : '¡Es tu mejor resultado de la semana!'}${t.me ? `<br>Vas <b>${t.me.pos}.º</b> de ${t.count}.` : ''}</div><div class="center rewards"><span><span class="coin"></span>+30</span></div>`,
          [{ label: '📊 Ver clasificación', cls: 'y', fn: () => openSocial('tour') }, { label: '↺ Otra vez', fn: () => startMatch([{ name: save.name, bot: false, me: true, scores: [] }], tourHoles(sp.week), sp) }, { label: '🏠 Menú', cls: 'dark', fn: openMenu }]);
      } else if (sp.kind === 'chal_new') {
        await socPost('chal_new', { to: sp.to, n: match.holes[0], s: total }); Snd.coin();
        modal(`<h2>⚔️ ¡Reto enviado!</h2><div class="center">Lo has hecho en <b>${total}</b> golpes. Ahora ${esc(sp.name)} tiene que superarte. Verás el resultado en 👥 Amigos.</div>`, [{ label: '👥 Amigos', cls: 'y', fn: () => openSocial('friends') }, { label: '🏠 Menú', cls: 'dark', fn: openMenu }]);
      } else if (sp.kind === 'chal_ans') {
        const j = await socPost('chal_answer', { id: sp.id, s: total }); SOC.chalT = 0; socChalRefresh();
        const win = total < j.their, tie = total === j.their;
        if (win) { addCoins(50); Snd.coin(); }
        modal(`<h2>${win ? '🏆 ¡Has ganado el reto!' : (tie ? '🤝 Empate' : '😓 Has perdido el reto')}</h2><div class="center" style="font-size:18px">Tú: <b>${total}</b> golpes · Tu rival: <b>${j.their}</b></div>${win ? '<div class="center rewards"><span><span class="coin"></span>+50</span></div>' : ''}`, [{ label: '👥 Amigos', cls: 'y', fn: () => openSocial('friends') }, { label: '🏠 Menú', cls: 'dark', fn: openMenu }]);
      }
    } catch (e) {
      modal(`<h2>No se ha podido enviar</h2><div class="center">${esc(String(e.message || 'Sin conexión'))}</div>`, [{ label: '🏠 Menú', cls: 'dark', fn: openMenu }]);
    }
  }
  $('#btnSocial').onclick = () => { Snd.init(); openSocial(); };
  $('#btnAcc').onclick = () => { Snd.init(); openAccount(); };
  // en móvil la barra del editor ocupa dos filas: el panel y el lienzo empiezan debajo
  const edTopH = () => { const t = document.getElementById('edTop'); if (t && t.offsetHeight) document.documentElement.style.setProperty('--edTopH', t.offsetHeight + 'px'); };
  addEventListener('resize', edTopH); setInterval(edTopH, 1000);
