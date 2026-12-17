(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.H2KPortability = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const FORMAT = 'hoyo2000-save';
  const MAX_BYTES = 8 * 1024 * 1024;
  const PRIVATE_FIELDS = ['pid', 'ptoken', 'pcode', 'savedAt'];
  const UNSAFE_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

  function clean(value, depth) {
    if (depth > 40) throw new Error('El archivo tiene demasiados niveles de datos.');
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(item => clean(item, depth + 1));
    const result = {};
    for (const [key, item] of Object.entries(value)) {
      if (!UNSAFE_KEYS.has(key)) result[key] = clean(item, depth + 1);
    }
    return result;
  }

  function create(save, now) {
    const data = clean(JSON.parse(JSON.stringify(save)), 0);
    for (const key of PRIVATE_FIELDS) delete data[key];
    return JSON.stringify({
      format: FORMAT,
      version: 1,
      exportedAt: (now || new Date()).toISOString(),
      save: data
    }, null, 2);
  }

  function parse(text, currentSave, normalize, now) {
    if (typeof text !== 'string' || text.length > MAX_BYTES) throw new Error('El archivo supera el límite de 8 MB.');
    const payload = JSON.parse(text);
    const data = payload && payload.save;
    if (!payload || payload.format !== FORMAT || payload.version !== 1 ||
        !data || typeof data !== 'object' || Array.isArray(data) ||
        !Number.isFinite(data.coins) || data.coins < 0 || data.coins > 1e9 ||
        !data.holes || typeof data.holes !== 'object' || Array.isArray(data.holes)) {
      throw new Error('El archivo no es una copia válida de Hoyo 2000.');
    }
    const imported = normalize(clean(data, 0));
    for (const key of ['pid', 'ptoken', 'pcode']) {
      if (Object.prototype.hasOwnProperty.call(currentSave, key)) imported[key] = currentSave[key];
      else delete imported[key];
    }
    imported.savedAt = (now || new Date()).getTime();
    return imported;
  }

  return { FORMAT, MAX_BYTES, create, parse };
});
