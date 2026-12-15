  // ================================================================ CARRERA (campos de 9)
  let careerCampo = 1, careerSel = 1;
  function openCareer(c) {
    closeModal(); state = 'menu'; renderMode = 'course';
    careerCampo = c ? clamp(c, 1, G.CAMPOS) : campoOf(nextHole());
    careerSel = 0;
    screen('career');
    const ws = $('#worldSel');
    ws.innerHTML = '';
    for (let w = 1; w <= G.WORLDS; w++) { const o = document.createElement('option'); o.value = w; const fc = (w - 1) * G.CAMPOS_PER_WORLD + 1; o.textContent = `${campoOpen(fc) ? '' : '🔒 '}Mundo ${w} · ${THEMES[w - 1].name}${campoOpen(fc) ? '' : ` (${campoNeed(fc)} ★)`}`; ws.appendChild(o); }
    renderCampo();
  }
  function renderCampo() {
    const c = careerCampo, first = (c - 1) * 9 + 1, w = worldOfCampo(c);
    $('#worldSel').value = w;
    $('#campoTitle').textContent = `Campo ${c}`;
    $('#campoName').textContent = campoName(c);
    let st = 0; for (let n = first; n < first + 9; n++) if (save.holes[n]) st += save.holes[n].st;
    $('#campoStars').textContent = `${st}/27`;
    $('#campoNum').textContent = `${c} / ${G.CAMPOS}`;
    const ts = totalStars(), nextChest = STAR_CHESTS[save.chests || 0];
    $('#careerStars').textContent = `${ts.toLocaleString('es-ES')}` + (nextChest ? ` · 🎁 ${nextChest}` : '');
    const open = campoOpen(c), need = campoNeed(c);
    let lc = $('#lockCard');
    if (!lc) { lc = document.createElement('div'); lc.id = 'lockCard'; lc.style.cssText = 'position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);background:rgba(12,30,75,.92);border:3px solid #ffd54f;border-radius:18px;padding:22px 30px;text-align:center;color:#fff;z-index:4;min-width:280px;box-shadow:0 8px 0 rgba(0,0,0,.3)'; $('#career').appendChild(lc); }
    lc.style.display = open ? 'none' : 'block';
    if (!open) { const pct = Math.min(100, ts / need * 100); lc.innerHTML = `<div style="font-size:54px">🔒</div><div style="font-size:24px;font-weight:900">Campo ${c} bloqueado</div><div style="font-size:16px;font-weight:700;margin:6px 0 12px;color:#bcd3ff">Consigue <b style="color:#ffd54f">${need} ★</b> para ver y jugar sus hoyos</div><div style="background:#0a1a44;border-radius:10px;height:18px;overflow:hidden"><div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#ffd54f,#ffb300)"></div></div><div style="margin-top:8px;font-weight:900">${ts} / ${need} ★ · te faltan ${Math.max(0, need - ts)}</div><div style="margin-top:8px;font-size:13px;color:#bcd3ff">Consigue más estrellas repitiendo hoyos en menos golpes (3 ★ = meterla en el par o menos).</div>`; }
    const grid = $('#grid9'); grid.innerHTML = '';
    if (careerSel < first || careerSel > first + 8) { careerSel = first; while (careerSel < first + 8 && save.holes[careerSel]) careerSel++; if (!isUnlocked(careerSel)) careerSel = first; }
    for (let n = first; n < first + 9 && n <= G.TOTAL; n++) {
      const b = document.createElement('button'), done = save.holes[n], unl = isUnlocked(n);
      b.className = 'hb' + (unl ? '' : ' locked') + (n === careerSel ? ' sel' : '');
      b.innerHTML = `${open ? n - first + 1 : '?'}${unl ? '' : '<span class="lk">🔒</span>'}${done ? `<span class="st">${'★'.repeat(done.st)}<i>${'★'.repeat(3 - done.st)}</i></span>` : ''}`;
      b.onclick = () => { Snd.click(); if (careerSel === n && unl) { loadHole(n); return; } careerSel = n; renderCampo(); };
      grid.appendChild(b);
    }
    const unl = isUnlocked(careerSel);
    $('#careerPlay').disabled = !unl;
    mode = 'preview';
    const pc = careerHole(careerSel); buildCourse(pc); state = 'menu';
    if (!open && courseGroup) { for (const o of courseGroup.children) { const big = o === skyDome || (o.geometry && o.geometry.parameters && o.geometry.parameters.width >= 500) || o.isPoints; if (!big) o.visible = false; } if (player) player.root.visible = false; }
    $('#pvTitle').textContent = `Hoyo ${pc.inCampo} · Par ${pc.par}`;
    $('#pvSub').textContent = `${THEMES[pc.world - 1].name} · Hoyo ${careerSel} de ${G.TOTAL}` + (save.holes[careerSel] ? ` · mejor: ${save.holes[careerSel].s}` : (unl ? '' : ' · 🔒'));
    if (!open) { $('#pvTitle').textContent = `🔒 Campo ${c}`; $('#pvSub').textContent = `Necesitas ${need} ★`; }
  }
  $('#campoPrev').onclick = () => { Snd.click(); careerCampo = careerCampo > 1 ? careerCampo - 1 : G.CAMPOS; careerSel = 0; renderCampo(); };
  $('#campoNext').onclick = () => { Snd.click(); careerCampo = careerCampo < G.CAMPOS ? careerCampo + 1 : 1; careerSel = 0; renderCampo(); };
  $('#worldSel').onchange = (e) => { careerCampo = (e.target.value - 1) * G.CAMPOS_PER_WORLD + 1; careerSel = 0; renderCampo(); };
  $('#careerHome').onclick = () => { Snd.click(); openMenu(); };
  $('#careerPlay').onclick = () => { Snd.click(); if (isUnlocked(careerSel)) loadHole(careerSel); };

