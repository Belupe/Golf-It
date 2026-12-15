  // ================================================================ cuenta (opcional): usuario y contraseña
  // La partida se guarda en el servidor y se recupera en cualquier móvil u ordenador.
  const ACC = { sess: '', user: '', timer: null, busy: false };
  try { ACC.sess = localStorage.getItem('h2k_sess') || ''; ACC.user = localStorage.getItem('h2k_user') || ''; } catch (e) { }
  async function accPost(op, body, keep) {
    const r = await fetch(API + '/social/' + op, { method: 'POST', keepalive: !!keep, headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ session: ACC.sess }, body || {})) });
    const t = await r.text(); if (!r.ok) { const e = new Error(t || ('Error ' + r.status)); e.status = r.status; throw e; } return JSON.parse(t);
  }
  function accDirty() { if (!ACC.sess) return; clearTimeout(ACC.timer); ACC.timer = setTimeout(() => accPush(), 15000); }
  async function accPush(keep) {
    if (!ACC.sess || ACC.busy || ACC.applying) return; ACC.busy = true; clearTimeout(ACC.timer);
    try { const j = await accPost('acc_save', { save: JSON.stringify(save), at: save.savedAt || Date.now() }, keep); if (j.newer) accPull(); }
    catch (e) { if (e.status === 401) accForget(); }
    finally { ACC.busy = false; }
  }
  function accForget() { ACC.sess = ''; ACC.user = ''; try { localStorage.removeItem('h2k_sess'); localStorage.removeItem('h2k_user'); } catch (e) { } accBtn(); }
  // ¿se puede guardar en este navegador? (en algunos ordenadores, como los del colegio, el navegador no deja)
  const canStore = (() => { try { const k = '__h2k'; localStorage.setItem(k, '1'); const ok = localStorage.getItem(k) === '1'; localStorage.removeItem(k); return ok; } catch (e) { return false; } })();
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  function accApply(txt) {
    // cambia la partida de este dispositivo por la de la cuenta
    if (!canStore) {
      // sin almacenamiento: se cambia la partida en memoria, sin recargar (si se recargara se perdería la sesión)
      try { const o = JSON.parse(txt); if (!o || typeof o !== 'object') return; const n = normSave(o); for (const k in save) delete save[k]; Object.assign(save, n); } catch (e) { return; }
      try { closeModal(); } catch (e) { } try { rebuildPlayer(); } catch (e) { } try { openMenu(); } catch (e) { }
      toast('☁️ Partida de tu cuenta cargada', 2200); return;
    }
    try { const o = JSON.parse(txt); if (!o || typeof o !== 'object') return; ACC.applying = true; clearTimeout(ACC.timer); localStorage.setItem(SAVE_KEY, txt); location.reload(); } catch (e) { }
  }
  async function accPull() {
    if (!ACC.sess) return;
    try {
      const j = await accPost('acc_load');
      if (j.save && j.save.length > 2 && (j.updated || 0) > (save.savedAt || 0) + 2000) accApply(j.save);
      else if ((save.savedAt || 0) > (j.updated || 0) + 2000) accPush();
    } catch (e) { if (e.status === 401) accForget(); }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') accPush(true); else accPull(); });
  addEventListener('pagehide', () => accPush(true));
  setTimeout(accPull, 1200);
  const saveInfo = (o) => { let st = 0; for (const k in (o.holes || {})) st += o.holes[k].st || 0; return `⭐ ${st} · 🪙 ${(o.coins || 0).toLocaleString('es-ES')} · ${Object.keys(o.holes || {}).length} hoyos`; };
  function accBtn() { const b = document.getElementById('btnAcc'); if (!b) return; b.textContent = ACC.sess ? '👤' : '🔑'; b.title = ACC.sess ? 'Cuenta: ' + ACC.user : 'Iniciar sesión'; b.classList.toggle('on', !!ACC.sess); }
  function openAccount(tab) {
    Snd.click();
    if (ACC.sess) {
      modal(`<h2>👤 Tu cuenta</h2><div class="center" style="font-size:18px">Conectado como <b>${esc(ACC.user)}</b></div><div class="center" style="color:#bcd3ff;margin-top:6px">Tu partida se guarda sola en el servidor. Entra con este usuario en otro móvil u ordenador y seguirás donde lo dejaste.<br>${saveInfo(save)}</div>`,
        [{ label: '☁️ Guardar ahora', cls: 'g', fn: async () => { await accPush(); toast('☁️ Partida guardada', 1600); } }, { label: 'Cerrar sesión', cls: 'r', fn: async () => { await accPush(); try { await accPost('acc_logout'); } catch (e) { } accForget(); toast('Sesión cerrada. La partida sigue en este dispositivo.', 2400); } }, { label: 'Cerrar', cls: 'dark', fn: () => { } }]);
      return;
    }
    tab = tab || 'login';
    const reg = tab === 'reg';
    const m = modal(`<h2>${reg ? '✨ Crear cuenta' : '🔑 Iniciar sesión'}</h2><div class="center" style="color:#bcd3ff;font-size:13px;margin-bottom:8px">Es opcional. Con una cuenta tu partida (monedas, estrellas, objetos y misiones) se guarda en el servidor y la tienes en cualquier dispositivo. No se pide correo ni datos personales.</div>
      <div class="accf"><input id="acUser" placeholder="Usuario" maxlength="16" autocomplete="username" autocapitalize="off" spellcheck="false"><input id="acPass" type="password" placeholder="Contraseña (mínimo 6)" maxlength="64" autocomplete="${reg ? 'new-password' : 'current-password'}">${reg ? '<input id="acPass2" type="password" placeholder="Repite la contraseña" maxlength="64" autocomplete="new-password">' : ''}</div>
      ${canStore ? '' : '<div class="center" style="font-size:12px;color:#80d8ff;margin-top:6px">En este ordenador el navegador no deja guardar nada. Con tu cuenta la partida se guarda en el servidor; al cerrar la pestaña tendrás que volver a entrar.</div>'}
      ${reg ? '<div class="center" style="font-size:12px;color:#ffcc80;margin-top:6px">No uses la misma contraseña que en otras webs. Si la olvidas no se puede recuperar.</div>' : ''}
      <div class="center" style="margin-top:8px"><a href="#" id="acSwitch" style="color:#80d8ff;font-weight:800">${reg ? '¿Ya tienes cuenta? Entra aquí' : '¿No tienes cuenta? Créala aquí'}</a></div>`,
      [{ label: reg ? 'Crear cuenta' : 'Entrar', cls: 'g', keep: true, fn: () => accSubmit(m, reg) }, { label: 'Cancelar', cls: 'dark', fn: () => { } }]);
    m.querySelector('#acSwitch').onclick = (e) => { e.preventDefault(); openAccount(reg ? 'login' : 'reg'); };
    m.querySelectorAll('input').forEach(i => i.onkeydown = (e) => { if (e.key === 'Enter') accSubmit(m, reg); });
  }
  async function accSubmit(m, reg) {
    const user = (m.querySelector('#acUser').value || '').trim(), pass = m.querySelector('#acPass').value || '';
    if (reg && pass !== m.querySelector('#acPass2').value) return toast('Las contraseñas no coinciden');
    if (!/^[a-zA-Z0-9_ñÑ]{3,16}$/.test(user)) return toast('Usuario: de 3 a 16 letras, números o _', 2400);
    if (pass.length < 6) return toast('La contraseña tiene que tener al menos 6 caracteres', 2400);
    try {
      if (reg) {
        const j = await accPost('acc_register', { user, pass, save: JSON.stringify(save) });
        ACC.sess = j.session; ACC.user = j.user; lsSet('h2k_sess', ACC.sess); lsSet('h2k_user', ACC.user);
        accBtn(); closeModal(); Snd.coin(); toast('✨ Cuenta creada: tu partida ya está guardada', 2600); return;
      }
      const j = await accPost('acc_login', { user, pass });
      ACC.sess = j.session; ACC.user = j.user; lsSet('h2k_sess', ACC.sess); lsSet('h2k_user', ACC.user); accBtn();
      let remote = null; try { remote = JSON.parse(j.save || '{}'); } catch (e) { }
      const remoteHas = remote && Object.keys(remote.holes || {}).length + (remote.coins || 0) > 0, localHas = Object.keys(save.holes).length > 0;
      if (!remoteHas) { closeModal(); accPush(); toast('Sesión iniciada: se ha guardado la partida de este dispositivo', 2600); return; }
      if (!localHas) { accApply(j.save); return; }
      // se queda siempre con la mejor partida entera (la que va más avanzada en la carrera), con su pelota y sus objetos, sin mezclar
      const score = (o) => { const h = o.holes || {}; let mx = 0, st = 0; for (const k in h) { mx = Math.max(mx, +k || 0); st += h[k].st || 0; } return [mx, st, o.coins || 0]; };
      const a = score(remote), l = score(save); const accWins = a[0] !== l[0] ? a[0] > l[0] : a[1] !== l[1] ? a[1] > l[1] : a[2] >= l[2];
      closeModal();
      if (accWins) { toast(`☁️ Tu cuenta iba más avanzada (hoyo ${a[0]}): se usa la partida de tu cuenta`, 2600); setTimeout(() => accApply(j.save), 900); }
      else { save.savedAt = Date.now(); await accPost('acc_save', { save: JSON.stringify(save), at: save.savedAt, force: true }); toast(`💻 Este dispositivo iba más avanzado (hoyo ${l[0]}): se guarda esta partida en tu cuenta`, 2800); }
    } catch (e) { toast(String(e.message || 'Sin conexión'), 2600); }
  }
  const totalStars = () => { let t = 0; for (const k in save.holes) t += save.holes[k].st || 0; return t; };
  // las estrellas abren campos: cada campo pide un mínimo de estrellas (unas 20 por campo)
  const campoNeed = (c) => c <= 1 ? 0 : Math.round((c - 1) * 20);
  const campoPlayed = (c) => { const f = (c - 1) * 9 + 1; for (let n = f; n < f + 9; n++) if (save.holes[n]) return true; return false; };
  const campoOpen = (c) => totalStars() >= campoNeed(c) || campoPlayed(c);
  const isUnlocked = (n) => { const c = campoOf(n), f = (c - 1) * 9 + 1; return campoOpen(c) && (n === f || !!save.holes[n - 1] || !!save.holes[n]); };
  function nextHole() {
    // el primer hoyo sin hacer que esté abierto
    for (let n = 1; n <= G.TOTAL; n++) if (!save.holes[n] && isUnlocked(n)) return n;
    return 1;
  }
  // cofres: premios al llegar a ciertas estrellas
  const STAR_CHESTS = [10, 25, 50, 75, 100, 150, 200, 300, 400, 500, 650, 800, 1000, 1250, 1500, 2000, 2500, 3000, 3500, 4000, 5000, 6000, 7000, 8100];
  const chestCoins = (k) => 50 + k * 38;
  function checkStarRewards(before) {
    const now = totalStars();
    save.chests = save.chests || 0;
    let got = 0, last = 0;
    while (save.chests < STAR_CHESTS.length && now >= STAR_CHESTS[save.chests]) { got += chestCoins(save.chests); last = STAR_CHESTS[save.chests]; save.chests++; }
    if (got) {
      addCoins(got);
      setTimeout(() => { popup(`<h2>🎁 ¡Cofre de estrellas!</h2><div class="center" style="font-size:18px">Has llegado a <b>${last} ★</b>.<br>Premio: <span class="coin" style="width:18px;height:18px;vertical-align:middle"></span> <b>${got}</b> monedas</div>`); Snd.coin(); }, 1400);
    }
    // campos que se acaban de abrir con estas estrellas
    if (before != null) for (let c = 2; c <= G.CAMPOS; c++) { const nd = campoNeed(c); if (nd > before && nd <= now && !campoPlayed(c)) { setTimeout(() => toast(`🔓 ¡Campo ${c} desbloqueado con tus estrellas!`, 3200), 1800); break; } if (nd > now) break; }
    persist();
  }
  // el par es el mínimo de golpes + 2 · 3 ★ = el par o menos · 2 ★ = hasta 2 más que el par · 1 ★ = más
  const starsFor = (s, par) => s <= par ? 3 : (s <= par + 2 ? 2 : 1);
  const xpNeed = (lv) => 120 + lv * 60;
  function addXP(n) {
    save.xp += n; let up = false;
    while (save.xp >= xpNeed(save.level)) { save.xp -= xpNeed(save.level); save.level++; save.coins += 50; up = true; }
    persist(); refreshTop();
    if (up) setTimeout(() => toast(`⭐ ¡Nivel ${save.level}! +50 monedas`, 2400), 500);
  }
  function addCoins(n, fromMissions) { if (n > 0 && !fromMissions) try { msEv('coinsEarned', n); } catch (e) { } save.coins += n; persist(); refreshTop(); }

