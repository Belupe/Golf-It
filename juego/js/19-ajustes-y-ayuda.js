  // ================================================================ AJUSTES Y AYUDA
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
      <div class="set">💡 Consejos <input type="checkbox" id="sHt" ${s.hints ? 'checked' : ''}></div>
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
    $('#sHt').onchange = (e) => { s.hints = e.target.checked; persist(); };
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

