  // ================================================================ marcador (Tab)
  // Mantén pulsado Tab (o toca 📋 en el móvil) para ver cómo va la partida: golpes de cada jugador en cada hoyo,
  // los del hoyo actual en directo y el total respecto al par. Sirve en multijugador en línea y en partidas locales.
  const tabla = { el: null, on: false, t: 0, pars: {} };
  const tablaDisponible = () => (mode === 'online' && net.st && net.st.phase !== 'lobby') || (mode === 'match' && match.players.length > 1);
  function parDe(n) { if (!(n in tabla.pars)) { try { tabla.pars[n] = careerHole(n).par; } catch (e) { tabla.pars[n] = 0; } } return tabla.pars[n]; }
  // datos de la partida en un formato común: hoyos, hoyo actual y jugadores con sus golpes
  function tablaDatos() {
    if (mode === 'online' && net.st) {
      const holes = net.holes && net.holes.length ? net.holes : net.st.holes || [], idx = net.idx || 0;
      const players = net.st.players.map(p => {
        const me = p.id === net.id, g = ghosts.get(p.id);
        const done = me ? !!net.sentHoled : !!(g ? g.done : p.done);
        const live = me ? strokes : (g && g.strokes != null ? g.strokes : p.strokes || 0);
        return { name: p.name, me, scores: (p.scores || []).slice(), live, done };
      });
      return { holes, idx, players };
    }
    const holes = match.holes, idx = match.idx;
    const players = match.players.map((p, k) => ({ name: p.name, bot: p.bot, me: false, scores: (p.scores || []).slice(), live: k === match.turn ? strokes : 0, done: p.scores && p.scores[idx] != null, playing: k === match.turn }));
    return { holes, idx, players };
  }
  function renderTabla() {
    const d = tablaDatos(), pars = d.holes.map(n => typeof n === 'number' ? parDe(n) : 0);
    const rows = d.players.map(p => {
      const sc = p.scores.slice(0, d.idx); const cur = p.scores[d.idx] != null ? p.scores[d.idx] : (p.done ? p.live : null);
      const total = sc.reduce((a, b) => a + (b || 0), 0) + (cur != null ? cur : p.live || 0);
      let parHecho = 0; for (let i = 0; i < d.idx; i++) parHecho += pars[i] || 0; if (cur != null) parHecho += pars[d.idx] || 0;
      return { p, sc, cur, total, rel: total - parHecho, hechos: d.idx + (cur != null ? 1 : 0) };
    }).sort((a, b) => a.total - b.total || b.hechos - a.hechos);
    const fmtRel = (r, n) => !n ? '–' : r === 0 ? 'E' : (r > 0 ? '+' + r : String(r));
    const head = `<tr><th>#</th><th>Jugador</th>${d.holes.map((n, i) => `<th class="${i === d.idx ? 'cur' : ''}">${i + 1}</th>`).join('')}<th>Total</th><th>±Par</th></tr>`
      + `<tr class="par"><td></td><td>Par</td>${pars.map((p, i) => `<td class="${i === d.idx ? 'cur' : ''}">${p || '–'}</td>`).join('')}<td>${pars.reduce((a, b) => a + b, 0) || '–'}</td><td></td></tr>`;
    let pos = 0, last = null;
    const body = rows.map((r, k) => {
      if (r.total !== last) { pos = k + 1; last = r.total; }
      const cells = d.holes.map((n, i) => {
        if (i < d.idx) { const v = r.sc[i]; const cls = v == null ? '' : v < pars[i] ? 'bajo' : v > pars[i] ? 'alto' : ''; return `<td class="${cls}">${v != null ? v : '–'}</td>`; }
        if (i === d.idx) return `<td class="cur">${r.cur != null ? r.cur + ' ⛳' : (r.p.live || r.p.playing ? `<i>${r.p.live}</i>` : '·')}</td>`;
        return '<td class="fut">·</td>';
      }).join('');
      return `<tr class="${r.p.me ? 'yo' : ''}"><td>${pos}</td><td>${r.p.bot ? '🤖 ' : ''}${esc(r.p.name)}${r.p.me ? ' (tú)' : ''}</td>${cells}<td><b>${r.total}</b></td><td>${fmtRel(r.rel, r.hechos)}</td></tr>`;
    }).join('');
    tabla.el.innerHTML = `<div class="tit">📋 Hoyo ${d.idx + 1} de ${d.holes.length}</div><div class="scroll"><table>${head}${body}</table></div><div class="nota">${isTouch ? 'Toca 📋 para cerrar' : 'Suelta Tab para cerrar'}</div>`;
  }
  function mostrarTabla(on) {
    on = on && tablaDisponible();
    if (on === tabla.on) return;
    tabla.on = on;
    if (!tabla.el) { tabla.el = document.createElement('div'); tabla.el.id = 'tabla'; document.body.appendChild(tabla.el); }
    tabla.el.classList.toggle('show', on);
    if (on) renderTabla();
  }
  // mientras está abierta se actualiza 4 veces por segundo (los golpes de los demás llegan en directo)
  setInterval(() => { if (tabla.on) { if (!tablaDisponible()) mostrarTabla(false); else renderTabla(); } }, 250);
  setInterval(() => { const b = document.getElementById('btnTabla'); if (b) b.style.display = tablaDisponible() ? '' : 'none'; }, 500);
  window.addEventListener('keydown', (e) => { if (e.key === 'Tab') { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (tablaDisponible()) { e.preventDefault(); mostrarTabla(true); } } });
  window.addEventListener('keyup', (e) => { if (e.key === 'Tab') mostrarTabla(false); });
  window.addEventListener('blur', () => mostrarTabla(false));
  $('#btnTabla').onclick = () => { Snd.click(); mostrarTabla(!tabla.on); };
