// ===================== HOYO 2000 — motor del juego (v3) =====================
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;
  function lerpAngle(a, b, t) { let d = ((b - a) % TAU + TAU * 1.5) % TAU - Math.PI; return a + d * t; }
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  if (typeof THREE === 'undefined') { document.body.innerHTML = '<div style="color:#fff;font:18px system-ui;padding:40px;text-align:center">No se ha podido cargar el motor 3D. Abre el juego con Chrome o Edge actualizados.</div>'; return; }
  if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  // El servidor sirve la web y la API en el mismo sitio (/api). Abriendo el archivo suelto (file://) se usa el servidor publicado.
  const API_PUBLICA = 'https://golfit.belucm.me/api';
  const BUILD = '__BUILD__';   // lo cambia herramientas/construir.mjs por la versión de la web
  const API = new URLSearchParams(location.search).get('api') || (location.protocol === 'http:' || location.protocol === 'https:' ? location.origin + '/api' : API_PUBLICA);
  const M_PER_CELL = 2;
