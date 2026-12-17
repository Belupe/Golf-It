  // ================================================================ AJUSTES Y AYUDA
  function exportSave() {
    const file = new Blob([H2KPortability.create(save)], { type: 'application/json' });
    const url = URL.createObjectURL(file), link = document.createElement('a');
    link.href = url;
    link.download = `hoyo2000-partida-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Copia de la partida descargada');
  }
  async function importSaveFile(file) {
    if (!file || file.size > H2KPortability.MAX_BYTES) {
      toast('El archivo no es válido o supera el límite de 8 MB', 2600);
      return;
    }
    let imported;
    try { imported = H2KPortability.parse(await file.text(), save, normSave); }
    catch (e) { toast(e.message || 'La copia contiene datos no válidos', 2600); return; }
    modal('<h2>¿Importar partida?</h2><div class="center">Esto reemplazará la partida guardada en este navegador. La copia actual no se modifica en el archivo que seleccionaste.</div>',
      [{ label: 'Importar y reemplazar', cls: 'y', fn: () => {
        imported.savedAt = Date.now();
        save = imported;
        persist();
        location.reload();
      } }, { label: 'Cancelar', cls: 'dark', fn: () => { } }]);
  }
  function openSettings() {
    const s = save.set;
    modal(`<h2>Ajustes</h2>
      <div class="set">🔊 Sonido <input type="range" id="sVol" min="0" max="1" step="0.05" value="${s.sound ? s.vol : 0}"></div>
      <div class="set">🎵 Música <input type="range" id="sMus" min="0" max="1" step="0.05" value="${s.music ? s.mvol : 0}"></div>
      <div class="set">🖱️ Sensibilidad <input type="range" id="sSens" min="0.4" max="2" step="0.05" value="${s.sens}"></div>
      <div class="set">↕️ Invertir el ratón <input type="checkbox" id="sInv" ${s.invert ? 'checked' : ''}></div>
      <div class="set">⛳ Controles de golpe <select id="sCtl"><option value="drag">Arrastrar y soltar</option><option value="push">Apuntar y empujar</option></select></div>
      <div class="set">📱 Calidad <select id="sQ"><option value="alta">Alta</option><option value="media">Media</option><option value="baja">Baja</option></select></div>
      <div class="set">🌗 Sombras <input type="checkbox" id="sSh" ${s.shadows ? 'checked' : ''}></div>
      <div class="set">〰️ Guía de trayectoria <input type="checkbox" id="sGuide" ${s.guide ? 'checked' : ''}></div>
      <div class="set">📳 Vibración <input type="checkbox" id="sVibration" ${s.vibration ? 'checked' : ''}></div>
      <div class="set">♿ Reducir movimiento <input type="checkbox" id="sReduceMotion" ${s.reduceMotion ? 'checked' : ''}></div>
      <div class="set">💡 Consejos <input type="checkbox" id="sHt" ${s.hints ? 'checked' : ''}></div>
      <div class="set">💾 Copia de seguridad <span><button class="gbtn dark" id="saveExport">Extraer datos</button> <button class="gbtn dark" id="saveImport">Importar</button></span></div>
      <input id="saveFile" type="file" accept="application/json,.json" hidden>
      <div class="set">🇪🇸 Idioma <select disabled><option>Español</option></select></div>`,
      [{ label: 'Listo', cls: 'g', fn: () => { } }, { label: 'Borrar progreso', cls: 'r', fn: () => modal('<h2>¿Borrar todo?</h2><div class="center">Se perderán hoyos, estrellas, monedas y objetos.</div>', [{ label: 'Sí, borrar', cls: 'r', fn: () => { const name = save.name; save = JSON.parse(JSON.stringify(defaults)); save.name = name; persist(); try { net.leave(true); } catch (e) { } Snd.applyVol(); applyQuality(); openMenu(); toast('Progreso borrado'); } }, { label: 'Cancelar', cls: 'dark', fn: () => { } }]) }]);
    $('#sCtl').value = s.control; $('#sQ').value = s.quality;
    $('#sVol').oninput = (e) => { s.vol = +e.target.value; s.sound = s.vol > 0; Snd.init(); Snd.applyVol(); persist(); };
    $('#sMus').oninput = (e) => { s.mvol = +e.target.value; s.music = s.mvol > 0; Snd.init(); Snd.applyVol(); persist(); };
    $('#sSens').oninput = (e) => { s.sens = +e.target.value; persist(); };
    $('#sInv').onchange = (e) => { s.invert = e.target.checked; persist(); };
    $('#sCtl').onchange = (e) => { s.control = e.target.value; persist(); };
    $('#sQ').onchange = (e) => { s.quality = e.target.value; applyQuality(); persist(); };
    $('#sSh').onchange = (e) => { s.shadows = e.target.checked; applyQuality(); scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); persist(); };
    $('#sGuide').onchange = (e) => { s.guide = e.target.checked; aim.dirty = true; persist(); };
    $('#sVibration').onchange = (e) => { s.vibration = e.target.checked; persist(); };
    $('#sReduceMotion').onchange = (e) => { s.reduceMotion = e.target.checked; if (s.reduceMotion) cam.shake = 0; persist(); };
    $('#sHt').onchange = (e) => { s.hints = e.target.checked; persist(); };
    $('#saveExport').onclick = exportSave;
    $('#saveImport').onclick = () => $('#saveFile').click();
    $('#saveFile').onchange = (e) => importSaveFile(e.target.files && e.target.files[0]);
  }
  function openHelp() {
    modal(`<h2>Cómo se juega</h2><div class="help">
      <p><b>Objetivo:</b> meter la bola en el hoyo con los menos golpes posibles. El par es el mínimo de golpes + 2. En el par o menos ganas <b>3 ★</b>, hasta 2 golpes más que el par 2 ★ y si te pasas más 1 ★.</p>
      <p><b>Teclado:</b> <span class="kbd">←</span><span class="kbd">→</span> dirección · <span class="kbd">↑</span><span class="kbd">↓</span> fuerza · <span class="kbd">Espacio</span> golpear · <span class="kbd">C</span> vista general · <span class="kbd">R</span> reiniciar · <span class="kbd">Esc</span> pausa.</p>
      <p><b>Ratón / dedo:</b> arrastra desde la bola hacia atrás como un tirachinas (o elige «Apuntar y empujar» en Ajustes). Arrastra fuera de la bola para mirar alrededor y usa la rueda para el zoom.</p>
      <p><b>Carrera:</b> ${G.TOTAL.toLocaleString('es-ES')} hoyos en ${G.CAMPOS} campos de 9 y ${G.WORLDS} mundos. Dentro de un campo, completa un hoyo para abrir el siguiente. Los campos se abren con <b>estrellas</b> (unas 20 por campo): 3 ★ = en el par o menos, 2 ★ = hasta 2 golpes más que el par, 1 ★ = más. Al llegar a ciertas estrellas ganas <b>cofres</b> con monedas.</p>
      <p><b>🎯 Misiones:</b> diarias (3 cada día), semanales (5 cada lunes), temporada de 50 escalones cada mes, y logros, habilidad y multijugador con 15 niveles cada una. Dan monedas, cofres y <b>objetos exclusivos</b> (✨) que no se venden en la tienda. En la tienda puedes <b>probar</b> cualquier objeto antes de comprarlo.</p>
      <p><b>Obstáculos:</b> arena (frena), hielo (resbala), aceleradores naranjas, trampolines, agua y fosos (+1 golpe), agujeros trampa, rampas, cajas, topes, puertas automáticas, aspas y portales.</p>
      <p><b>Monedas:</b> se ganan jugando, con las recompensas diarias y la ruleta. Gástalas en Personalizar pelota.</p>
      <p><b>Multijugador:</b> juega en línea con cualquiera, crea una sala con código para tus amigos o juega contra robots.</p></div>`, [{ label: 'Entendido', cls: 'g', fn: () => { } }]);
  }

