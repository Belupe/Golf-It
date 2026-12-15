  // ================================================================ PERSONALIZAR
  let shopTab = 'hat';
  function openShop() { shopTry = null; tryBar(); state = 'menu'; renderMode = 'show'; showOffsetX = 0; showFit = true; rebuildShow(); screen('shop'); refreshTop(); renderShop(); }
  function renderShop() {
    $$('#shop .tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === shopTab));
    const box = $('#shopItems'); box.innerHTML = ''; box.style.display = 'grid';
    const cat = shopTab === 'color' ? 'paint' : shopTab;
    const list = { hat: HATS, face: FACES, trail: TRAILS, paint: PAINTS, acc: ACCS }[cat];
    const owned = save.owned[cat], eqId = save.eq[cat];
    const cur = list.find(x => x.id === eqId); $('#shopTitle').textContent = cur ? cur.name : '';
    for (const it of list) {
      const b = document.createElement('button'), has = owned.includes(it.id);
      b.className = 'it' + (it.id === eqId ? ' sel' : '') + (shopTry && shopTry.cat === cat && shopTry.id === it.id ? ' try' : '');
      let icon;
      if (cat === 'trail' || cat === 'face' || ((cat === 'hat' || cat === 'acc') && it.id === 'none')) icon = cat === 'hat' || cat === 'acc' ? `<span>${it.ic}</span>` : `<img src="${cat === 'face' ? faceIcon(it) : trailIcon(it)}" style="width:78%;height:78%;object-fit:contain;pointer-events:none">`;
      else {
        const th = thumbFor(cat === 'hat' || cat === 'acc' ? { only: cat, id: it.id } : { only: 'paint', id: it.id, color: it.custom ? save.colors.ball : null });
        const ph = cat === 'hat' || cat === 'acc' ? `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text x='50' y='62' font-size='52' text-anchor='middle'>${it.ic}</text></svg>`)}` : (cat === 'face' ? faceIcon(it) : paintIcon(it));
        icon = `<img class="ph" src="${ph}" style="width:78%;height:78%;object-fit:contain;pointer-events:none"><canvas data-thumb="${esc(th.k)}" width="144" height="144" style="display:none;height:92%;width:auto;aspect-ratio:1/1;max-width:100%;pointer-events:none"></canvas>`;
        if (th.url) setTimeout(() => { const cv = b.querySelector('canvas[data-thumb]'); if (cv) showThumb(cv, th.url); }, 0);
      }
      b.innerHTML = `${icon}${it.ex ? '<span class="exb">✨</span>' : ''}${has ? (it.id === eqId ? '<span class="own">✅</span>' : '') : (it.ex ? '<span class="price">🔒 Misiones</span>' : `<span class="price"><span class="coin"></span>${it.price >= 10000 ? (it.price / 1000).toLocaleString('es-ES') + ' mil' : it.price.toLocaleString('es-ES')}</span>`)}`;
      b.title = it.name;
      b.onmouseenter = () => { $('#shopTitle').textContent = it.name + (has ? '' : (it.ex ? ' · exclusivo de misiones' : ` · ${it.price.toLocaleString('es-ES')}`)); };
      b.onclick = () => {
        Snd.click();
        if (has) { save.eq[cat] = it.id; if (shopTry && shopTry.cat === cat) shopTry = null; persist(); rebuildShow(); renderShop(); tryBar(); return; }
        if (it.ex) { exclInfo(cat, it); return; }
        const tryIt = { label: '👀 Probar', cls: 'y', fn: () => { shopTry = { cat, id: it.id }; rebuildShow(); renderShop(); tryBar(); } };
        if (save.coins < it.price) { missingInfo(cat, it); return; }
        modal(`<h2>${esc(it.name)}</h2><div class="center" style="margin-bottom:8px">${itemIconHTML(cat, it, 80)}</div><div class="center" style="font-size:18px">¿Comprar por <span class="coin" style="width:18px;height:18px;vertical-align:middle"></span> <b>${it.price.toLocaleString('es-ES')}</b>?</div>`, [{ label: 'Comprar', cls: 'g', fn: () => buyItem(cat, it) }, tryIt, { label: 'Cancelar', cls: 'dark', fn: () => { } }]);
        return;
        if (it.ex) { modal(`<h2>✨ ${esc(it.name)}</h2><div class="center" style="margin-bottom:8px">${itemIconHTML(cat, it, 90)}</div><div class="center" style="font-size:17px">Objeto <b>exclusivo</b>: no se vende, solo se consigue con las misiones.</div><div class="center" style="margin-top:8px;font-size:16px;color:#ffd54f">${exclSource(cat, it.id)}</div>`, [{ label: '🎯 Ver misiones', cls: 'y', fn: () => openMissions() }, { label: 'Cerrar', cls: 'dark', fn: () => { } }]); return; }
        if (save.coins < it.price) { modal(`<h2>${esc(it.name)}</h2><div class="center">Te faltan <b>${it.price - save.coins}</b> monedas. Juega hoyos, completa el reto diario y gira la ruleta para conseguir más.</div>`, [{ label: 'Vale', fn: () => { } }]); return; }
        modal(`<h2>${esc(it.name)}</h2><div class="center" style="font-size:18px">¿Comprar por <span class="coin" style="width:18px;height:18px;vertical-align:middle"></span> <b>${it.price}</b>?</div>`, [{ label: 'Comprar', cls: 'g', fn: () => { save.coins -= it.price; msEv('coinsSpent', it.price); msEv('itemsBought'); msAfter(); save.owned[cat].push(it.id); save.eq[cat] = it.id; persist(); Snd.coin(); refreshTop(); rebuildShow(); renderShop(); } }, { label: 'Cancelar', cls: 'dark', fn: () => { } }]);
      };
      box.appendChild(b);
    }
    // colores a elegir: el de la pintura personalizada y los de las estelas personalizables
    const rows = cat === 'paint' ? [['ball', 'Color personalizado de la bola']] : (cat === 'trail' ? [['trailA', 'Estela · inicio'], ['trailB', 'Estela · final']] : []);
    if (rows.length) {
      const d = document.createElement('div'); d.style.cssText = 'grid-column:1/-1;margin-top:6px';
      d.innerHTML = rows.map(([k, l]) => `<label class="colrow"><span>${l}</span><input type="color" data-col="${k}" value="${save.colors[k]}"></label>`).join('') + `<div style="padding:6px;font-size:12px;color:#bcd3ff;font-weight:700">${cat === 'paint' ? 'Se usa con la pintura «Color personalizado». La cara siempre toma el color de la bola.' : 'Se usan en las estelas Básica, Fina, Gruesa, Punteada, Doble, Chispas, Estrellas y Burbujas.'}</div>`;
      box.appendChild(d);
      d.querySelectorAll('[data-col]').forEach(inp => inp.oninput = () => { save.colors[inp.dataset.col] = inp.value; if (inp.dataset.col === 'ball' && save.owned.paint.includes('custom')) save.eq.paint = 'custom'; persist(); rebuildShow(); });
      d.querySelectorAll('[data-col]').forEach(inp => inp.onchange = () => renderShop());
    }
  }
  $$('#shop .tabs [data-tab]').forEach(b => b.onclick = () => { Snd.click(); shopTab = b.dataset.tab; renderShop(); });
  $('#shopBack').onclick = () => { Snd.click(); shopTry = null; tryBar(); openMenu(); };
  // barra de «Probando…» encima de la bola
  function tryBar() {
    const el = document.getElementById('tryBar'); if (!el) return;
    if (!shopTry) { el.classList.remove('show'); el.innerHTML = ''; return; }
    const L = CAT_LIST()[shopTry.cat], it = L.find(x => x.id === shopTry.id); if (!it) { el.classList.remove('show'); return; }
    const can = !it.ex && save.coins >= it.price;
    el.innerHTML = `<div class="trytxt">👀 Probando: <b>${esc(it.name)}</b>${it.ex ? '<br><small>✨ Exclusivo de misiones</small>' : `<br><small><span class="coin"></span> ${it.price.toLocaleString('es-ES')}${can ? '' : ` · te faltan ${(it.price - save.coins).toLocaleString('es-ES')}`}</small>`}</div><div class="trybtns">${it.ex ? '<button class="gbtn y" id="tryWhere">¿Dónde se consigue?</button>' : `<button class="gbtn ${can ? 'g' : 'y'}" id="tryBuy">${can ? 'Comprar' : '¿Cómo lo consigo?'}</button>`}<button class="gbtn dark" id="tryOff">Quitar</button></div>`;
    el.classList.add('show');
    const cat = shopTry.cat;
    el.querySelector('#tryOff').onclick = () => { Snd.click(); shopTry = null; rebuildShow(); renderShop(); tryBar(); };
    const w = el.querySelector('#tryWhere'); if (w) w.onclick = () => { Snd.click(); exclInfo(cat, it); };
    const bb = el.querySelector('#tryBuy'); if (bb) bb.onclick = () => { Snd.click(); if (can) buyItem(cat, it); else missingInfo(cat, it); };
  }
  function buyItem(cat, it) {
    if (save.coins < it.price || save.owned[cat].includes(it.id)) return;
    save.coins -= it.price; msEv('coinsSpent', it.price); msEv('itemsBought'); msAfter(); save.owned[cat].push(it.id); save.eq[cat] = it.id; shopTry = null; persist(); Snd.coin(); refreshTop(); rebuildShow(); renderShop(); tryBar();
    toast('🛍️ ¡' + it.name + ' es tuyo!', 2200);
  }
  function exclInfo(cat, it) {
    modal(`<h2>✨ ${esc(it.name)}</h2><div class="center" style="margin-bottom:8px">${itemIconHTML(cat, it, 90)}</div><div class="center" style="font-size:17px">Objeto <b>exclusivo</b>: no se vende, solo se consigue con las misiones.</div><div class="center" style="margin-top:8px;font-size:16px;color:#ffd54f">${exclSource(cat, it.id)}</div>`,
      [shopTry && shopTry.id === it.id ? null : { label: '👀 Probar', cls: 'y', fn: () => { shopTry = { cat, id: it.id }; rebuildShow(); renderShop(); tryBar(); } }, { label: '🎯 Ver misiones', fn: () => openMissions() }, { label: 'Cerrar', cls: 'dark', fn: () => { } }].filter(Boolean));
  }
  // te falta dinero: cuánto, cuánto se tarda y qué misiones te lo dan
  function missingInfo(cat, it) {
    const falta = it.price - save.coins, hrs = falta / 2500;
    const plan = msPlanFor(falta);
    const rows = plan.list.map(c => `<div class="msrow"><div class="msic">${c.ic}</div><div class="msmid"><div class="mst">${c.title}</div><div class="mss">${c.where}</div><div class="msbar"><i style="width:${(Math.min(1, c.prog / c.goal) * 100).toFixed(1)}%"></i><span>${c.done ? '¡Completada! Reclámala' : `${Math.min(c.prog, c.goal).toLocaleString('es-ES')} / ${c.goal.toLocaleString('es-ES')}`}</span></div></div><div class="msrw"><div class="msrew"><span class="coin"></span>${c.coins.toLocaleString('es-ES')}${c.chest ? ' 🧰' : ''}</div></div></div>`).join('');
    const head = plan.enough ? (plan.list.length === 1 ? 'Esta misión te da el dinero que te falta y es la que tienes más cerca de terminar:' : `Si completas estas ${plan.list.length} misiones (las que tienes más cerca de terminar) tendrás suficiente:`) : `Las misiones que tienes más cerca de terminar te dan <b>${plan.sum.toLocaleString('es-ES')}</b>; el resto lo consigues jugando hoyos nuevos:`;
    modal(`<h2>${esc(it.name)}</h2><div class="center" style="font-size:18px">Te faltan <b><span class="coin" style="width:18px;height:18px;vertical-align:middle"></span> ${falta.toLocaleString('es-ES')}</b></div><div class="center" style="color:#bcd3ff;font-weight:700;margin:4px 0 10px">Jugando, unas <b>${hrs < 1 ? 'menos de 1 hora' : (Math.round(hrs) === 1 ? '1 hora' : Math.round(hrs) + ' horas')}</b> de juego.</div>${msClaimable() ? `<div class="center" style="color:#ffd54f;font-weight:900;margin-bottom:8px">🎁 ¡Tienes ${msClaimable()} premio(s) de misiones sin reclamar!</div>` : ''}<div class="msinfo">${head}</div><div class="mslist" style="max-height:40vh">${rows || '<div class="center">No hay misiones pendientes ahora mismo.</div>'}</div>`,
      [{ label: '🎯 Ir a misiones', cls: 'y', fn: () => openMissions(plan.list[0] ? plan.list[0].tab : null) }, shopTry && shopTry.id === it.id ? null : { label: '👀 Probar', fn: () => { shopTry = { cat, id: it.id }; rebuildShow(); renderShop(); tryBar(); } }, { label: 'Cerrar', cls: 'dark', fn: () => { } }].filter(Boolean));
  }

