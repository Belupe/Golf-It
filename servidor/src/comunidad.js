// Hoyos de la comunidad, carrera editada, cuentas, ranking, torneo y desafíos (SQLite).
// Es la misma lógica que tenía el Durable Object «Community» de Cloudflare: recibe un Request y devuelve un Response.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { CORS, json, TOTAL_HOLES, ADMIN_HASH } from './comun.js';

// Envoltorio para usar node:sqlite con la misma forma que el SQL de los Durable Objects: sql.exec(q, ...args).toArray()
export function abrirBaseDeDatos(archivo) {
  if (archivo !== ':memory:') mkdirSync(dirname(archivo), { recursive: true });
  const db = new DatabaseSync(archivo);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 5000;');
  const cache = new Map();
  return {
    db,
    exec(q, ...args) {
      let st = cache.get(q);
      if (!st) { st = db.prepare(q); cache.set(q, st); }
      const rows = st.all(...args);
      return { toArray: () => rows };
    },
    close() { db.close(); }
  };
}

// ---------------------------------------------------------------- Comunidad: hoyos creados por los jugadores
export class Community {
  constructor(sql) {
    this.sql = sql; this.rate = new Map();
    this.sql.exec(`CREATE TABLE IF NOT EXISTS accounts (user TEXT PRIMARY KEY, display TEXT, salt TEXT, ph TEXT, save TEXT, updated INTEGER, created INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS sessions (sh TEXT PRIMARY KEY, user TEXT, created INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS players (pid TEXT PRIMARY KEY, th TEXT, code TEXT UNIQUE, name TEXT, stars INTEGER, hio INTEGER, holes INTEGER, dday INTEGER, dbest INTEGER, seen INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS tourney (week INTEGER, pid TEXT, total INTEGER, scores TEXT, at INTEGER, PRIMARY KEY (week, pid))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS chal (id INTEGER PRIMARY KEY AUTOINCREMENT, a TEXT, b TEXT, n INTEGER, sa INTEGER, sb INTEGER, at INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS career (n INTEGER PRIMARY KEY, par INTEGER, data TEXT, updated INTEGER, prog INTEGER NOT NULL DEFAULT 1)`);
    if (!this.sql.exec('PRAGMA table_info(career)').toArray().some(c => c.name === 'prog')) this.sql.db.exec('ALTER TABLE career ADD COLUMN prog INTEGER NOT NULL DEFAULT 1');
    this.sql.exec(`CREATE TABLE IF NOT EXISTS holes (id TEXT PRIMARY KEY, title TEXT, author TEXT, par INTEGER, theme INTEGER, robot INTEGER, created INTEGER, hash TEXT UNIQUE, data TEXT)`);
    // índices para que el ranking, el torneo y los desafíos no recorran la tabla entera
    this.sql.exec('CREATE INDEX IF NOT EXISTS players_stars ON players (stars DESC, seen)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS players_hio ON players (hio DESC, seen)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS players_daily ON players (dday, dbest)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS tourney_week ON tourney (week, total, at)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS chal_a ON chal (a, at)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS chal_b ON chal (b, at)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS holes_created ON holes (created DESC)');
  }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/list') {
      const rows = this.sql.exec('SELECT id, title, author, par, theme, robot, created FROM holes ORDER BY created DESC LIMIT 1000').toArray();
      return json({ holes: rows });
    }
    if (url.pathname.startsWith('/hole/')) {
      const id = decodeURIComponent(url.pathname.slice(6));
      const rows = this.sql.exec('SELECT id, title, author, par, theme, robot, created, data FROM holes WHERE id = ?', id).toArray();
      return rows.length ? json(rows[0]) : new Response('Ese hoyo no existe', { status: 404, headers: CORS });
    }
    // ---- hoyos de la carrera editados (código especial; solo se guarda su huella sha-256)
    // ---- social: jugadores (sin cuenta: id + clave secreta guardadas en su navegador), ranking, torneo y desafíos
    if (url.pathname.startsWith('/s/')) {
      const op = url.pathname.slice(3), ip = req.headers.get('x-ip') || 'x', day = Math.floor(Date.now() / 86400000);
      if (day !== this.rateDay) { this.rate.clear(); this.rateDay = day; }
      const rk = 'soc:' + ip; if ((this.rate.get(rk) || 0) > 3000) return new Response('Demasiadas peticiones', { status: 429, headers: CORS });
      this.rate.set(rk, (this.rate.get(rk) || 0) + 1);
      const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(t))))].map(x => x.toString(16).padStart(2, '0')).join('');
      const one = (q, ...a) => { const r = this.sql.exec(q, ...a).toArray(); return r[0] || null; };
      const pubName = (n) => String(n || 'Jugador').slice(0, 16);
      if (req.method === 'GET') {
        const pid = url.searchParams.get('pid') || '';
        if (op === 'rank') {
          const by = url.searchParams.get('by') || 'stars';
          let rows, mine = null;
          if (by === 'daily') {
            rows = this.sql.exec('SELECT pid, name, code, dbest AS v FROM players WHERE dday = ? AND dbest > 0 ORDER BY dbest ASC, seen ASC LIMIT 50', day).toArray();
            const me = one('SELECT dbest AS v FROM players WHERE pid = ? AND dday = ? AND dbest > 0', pid, day);
            if (me) mine = { v: me.v, pos: one('SELECT COUNT(*) AS c FROM players WHERE dday = ? AND dbest > 0 AND dbest < ?', day, me.v).c + 1 };
          } else {
            const col = by === 'hio' ? 'hio' : 'stars';
            rows = this.sql.exec(`SELECT pid, name, code, ${col} AS v FROM players WHERE ${col} > 0 ORDER BY ${col} DESC, seen ASC LIMIT 50`).toArray();
            const me = one(`SELECT ${col} AS v FROM players WHERE pid = ?`, pid);
            if (me) mine = { v: me.v, pos: one(`SELECT COUNT(*) AS c FROM players WHERE ${col} > ?`, me.v).c + 1 };
          }
          return json({ top: rows.map(r => ({ name: r.name, code: r.code, v: r.v, me: r.pid === pid })), me: mine });
        }
        if (op === 'tourney') {
          const wk = Math.round(+url.searchParams.get('week'));
          const rows = this.sql.exec('SELECT t.pid, t.total, p.name, p.code FROM tourney t LEFT JOIN players p ON p.pid = t.pid WHERE t.week = ? ORDER BY t.total ASC, t.at ASC LIMIT 50', wk).toArray();
          const me = one('SELECT total, at FROM tourney WHERE week = ? AND pid = ?', wk, pid);
          const cnt = one('SELECT COUNT(*) AS c FROM tourney WHERE week = ?', wk).c;
          return json({ count: cnt, top: rows.map(r => ({ name: pubName(r.name), code: r.code, total: r.total, me: r.pid === pid })), me: me ? { total: me.total, pos: one('SELECT COUNT(*) AS c FROM tourney WHERE week = ? AND (total < ? OR (total = ? AND at < ?))', wk, me.total, me.total, me.at).c + 1 } : null });
        }
        return new Response('?', { status: 404, headers: CORS });
      }
      let b; try { b = await req.json(); } catch (e) { return new Response('Datos no válidos', { status: 400, headers: CORS }); }
      // ---- cuentas: usuario + contraseña (sin correo). La partida guardada viaja con la cuenta.
      if (op.startsWith('acc_')) {
        const err = (t, st) => new Response(t, { status: st || 400, headers: CORS });
        const pbk = async (pass, salt) => { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']); const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, k, 256); return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, '0')).join(''); };
        const rnd = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map(x => x.toString(16).padStart(2, '0')).join('');
        const newSess = async (user) => { const t = rnd(24); this.sql.exec('INSERT INTO sessions (sh, user, created) VALUES (?, ?, ?)', await sha(t), user, Date.now()); return t; };
        const bySess = async () => { const t = String(b.session || ''); if (t.length < 20) return null; const r = one('SELECT user FROM sessions WHERE sh = ?', await sha(t)); return r ? one('SELECT * FROM accounts WHERE user = ?', r.user) : null; };
        const saveOk = (x) => typeof x === 'string' && x.length >= 2 && x.length <= 900000 && x[0] === '{';
        if (op === 'acc_register' || op === 'acc_login') {
          const fk = 'fail:' + ip; if ((this.rate.get(fk) || 0) >= 30) return err('Demasiados intentos. Vuelve mañana.', 429);
          const display = String(b.user || '').trim(), user = display.toLowerCase(), pass = String(b.pass || '');
          if (!/^[a-zA-Z0-9_ñÑ]{3,16}$/.test(display)) return err('El usuario tiene que tener de 3 a 16 letras, números o _');
          if (pass.length < 6 || pass.length > 64) return err('La contraseña tiene que tener al menos 6 caracteres');
          if (op === 'acc_register') {
            if (one('SELECT user FROM accounts WHERE user = ?', user)) return err('Ese usuario ya existe, elige otro', 409);
            const rk2 = 'reg:' + ip; if ((this.rate.get(rk2) || 0) >= 10) return err('Demasiadas cuentas creadas hoy desde aquí', 429); this.rate.set(rk2, (this.rate.get(rk2) || 0) + 1);
            const salt = rnd(16), sv = saveOk(b.save) ? b.save : '{}';
            this.sql.exec('INSERT INTO accounts (user, display, salt, ph, save, updated, created) VALUES (?, ?, ?, ?, ?, ?, ?)', user, display, salt, await pbk(pass, salt), sv, Date.now(), Date.now());
            return json({ session: await newSess(user), user: display, updated: Date.now() });
          }
          const a = one('SELECT * FROM accounts WHERE user = ?', user);
          if (!a || a.ph !== await pbk(pass, a.salt)) { this.rate.set(fk, (this.rate.get(fk) || 0) + 1); return err('Usuario o contraseña incorrectos', 403); }
          return json({ session: await newSess(user), user: a.display, save: a.save, updated: a.updated });
        }
        const a = await bySess(); if (!a) return err('Sesión caducada, vuelve a entrar', 401);
        if (op === 'acc_load') return json({ user: a.display, save: a.save, updated: a.updated });
        if (op === 'acc_save') {
          if (!saveOk(b.save)) return err('Partida no válida');
          const at = Math.min(Date.now(), Math.round(+b.at || Date.now()));
          if (at < (a.updated || 0) && !b.force) return json({ ok: false, newer: true, updated: a.updated });
          this.sql.exec('UPDATE accounts SET save = ?, updated = ? WHERE user = ?', b.save, at, a.user);
          return json({ ok: true, updated: at });
        }
        if (op === 'acc_logout') { this.sql.exec('DELETE FROM sessions WHERE sh = ?', await sha(String(b.session || ''))); return json({ ok: true }); }
        return err('?', 404);
      }
      const pid = String(b.pid || ''), token = String(b.token || '');
      if (!/^[a-f0-9]{16,40}$/.test(pid) || token.length < 16) return new Response('Jugador no válido', { status: 400, headers: CORS });
      const th = await sha(token);
      let me = one('SELECT * FROM players WHERE pid = ?', pid);
      if (me && me.th !== th) return new Response('Jugador no válido', { status: 403, headers: CORS });
      const n0 = (v, max) => Math.max(0, Math.min(max, Math.round(+v || 0)));
      if (!me) {
        const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let code = '';
        for (let t = 0; t < 20; t++) { code = ''; for (let i = 0; i < 6; i++) code += A[Math.floor(Math.random() * A.length)]; if (!one('SELECT pid FROM players WHERE code = ?', code)) break; }
        this.sql.exec('INSERT INTO players (pid, th, code, name, stars, hio, holes, dday, dbest, seen) VALUES (?, ?, ?, ?, 0, 0, 0, 0, 0, ?)', pid, th, code, pubName(b.name), Date.now());
        me = one('SELECT * FROM players WHERE pid = ?', pid);
      }
      if (op === 'me') {
        const dd = n0(b.dday, 1e6), db = n0(b.dbest, 99);
        const keepDay = dd === day && db > 0 ? (me.dday === day && me.dbest > 0 ? Math.min(me.dbest, db) : db) : (me.dday === day ? me.dbest : 0);
        this.sql.exec('UPDATE players SET name = ?, stars = ?, hio = ?, holes = ?, dday = ?, dbest = ?, seen = ? WHERE pid = ?', pubName(b.name), n0(b.stars, 8100), n0(b.hio, 100000), n0(b.holes, 2700), keepDay ? day : 0, keepDay, Date.now(), pid);
        return json({ code: me.code });
      }
      if (op === 'tourney') {
        const wk = n0(b.week, 1e5), scores = Array.isArray(b.scores) ? b.scores.slice(0, 9).map(x => n0(x, 20)) : [];
        if (scores.length !== 9 || scores.some(x => x < 1)) return new Response('Resultado no válido', { status: 400, headers: CORS });
        const total = scores.reduce((a, x) => a + x, 0), old = one('SELECT total FROM tourney WHERE week = ? AND pid = ?', wk, pid);
        if (!old || total < old.total) this.sql.exec('INSERT OR REPLACE INTO tourney (week, pid, total, scores, at) VALUES (?, ?, ?, ?, ?)', wk, pid, total, JSON.stringify(scores), Date.now());
        return json({ ok: true, best: old ? Math.min(old.total, total) : total });
      }
      if (op === 'friends') {
        const codes = (Array.isArray(b.codes) ? b.codes : []).slice(0, 50).map(c => String(c).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));
        const out = [];
        for (const c of codes) { const r = one('SELECT name, code, stars, hio, seen FROM players WHERE code = ?', c); if (r) out.push({ name: r.name, code: r.code, stars: r.stars, hio: r.hio, seen: r.seen }); }
        return json({ friends: out });
      }
      if (op === 'chal_new') {
        const to = one('SELECT pid FROM players WHERE code = ?', String(b.to || '').toUpperCase());
        if (!to || to.pid === pid) return new Response('No existe ese jugador', { status: 404, headers: CORS });
        const cnt = one('SELECT COUNT(*) AS c FROM chal WHERE a = ? AND at > ?', pid, Date.now() - 86400000).c; if (cnt > 40) return new Response('Demasiados desafíos hoy', { status: 429, headers: CORS });
        this.sql.exec('INSERT INTO chal (a, b, n, sa, sb, at) VALUES (?, ?, ?, ?, NULL, ?)', pid, to.pid, n0(b.n, 2700), n0(b.s, 20), Date.now());
        return json({ ok: true });
      }
      if (op === 'chal_list') {
        const rows = this.sql.exec('SELECT c.*, pa.name AS na, pa.code AS ca, pb.name AS nb, pb.code AS cb FROM chal c LEFT JOIN players pa ON pa.pid = c.a LEFT JOIN players pb ON pb.pid = c.b WHERE c.a = ? OR c.b = ? ORDER BY c.at DESC LIMIT 40', pid, pid).toArray();
        return json({ list: rows.map(r => ({ id: r.id, n: r.n, mine: r.a === pid, other: r.a === pid ? pubName(r.nb) : pubName(r.na), code: r.a === pid ? r.cb : r.ca, my: r.a === pid ? r.sa : r.sb, their: r.a === pid ? r.sb : r.sa, at: r.at })) });
      }
      if (op === 'chal_answer') {
        const c = one('SELECT * FROM chal WHERE id = ?', n0(b.id, 1e9));
        if (!c || c.b !== pid || c.sb != null) return new Response('Ese desafío ya no está', { status: 404, headers: CORS });
        this.sql.exec('UPDATE chal SET sb = ? WHERE id = ?', Math.max(1, n0(b.s, 20)), c.id);
        return json({ ok: true, their: c.sa });
      }
      return new Response('?', { status: 404, headers: CORS });
    }
    if (url.pathname === '/clist') {
      const rows = this.sql.exec('SELECT n, par, data, updated, prog FROM career').toArray();
      const out = {}; for (const r of rows) out[r.n] = { par: r.par, data: r.data, updated: r.updated, prog: r.prog };
      return json({ holes: out });
    }
    if (url.pathname.startsWith('/c') && req.method === 'POST') {
      const ip = req.headers.get('x-ip') || 'x', day = Math.floor(Date.now() / 86400000), rk = 'bad:' + ip + ':' + day;
      if (day !== this.rateDay) { this.rate.clear(); this.rateDay = day; }
      if ((this.rate.get(rk) || 0) >= 20) return new Response('Demasiados intentos. Vuelve mañana.', { status: 429, headers: CORS });
      let b; try { b = await req.json(); } catch (e) { return new Response('Datos no válidos', { status: 400, headers: CORS }); }
      const code = String(b.code || '').trim().toUpperCase();
      const dig = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
      const hex = [...new Uint8Array(dig)].map(x => x.toString(16).padStart(2, '0')).join('');
      if (hex !== ADMIN_HASH) { this.rate.set(rk, (this.rate.get(rk) || 0) + 1); return new Response('Código incorrecto', { status: 403, headers: CORS }); }
      const op = url.pathname.slice(2).replace(/^\//, ''), n = Math.round(+b.n);
      if (op === 'check') return json({ ok: true });
      if (!(n >= 1 && n <= TOTAL_HOLES)) return new Response('Número de hoyo no válido', { status: 400, headers: CORS });
      if (op === 'reset') { this.sql.exec('DELETE FROM career WHERE n = ?', n); return json({ ok: true }); }
      if (op === 'save') {
        const par = Math.round(+b.par), data = String(b.data || '');
        const prog = Math.max(1, Math.min(20, Math.round(+b.progVersion || 1)));
        if (!(par >= 1 && par <= 20)) return new Response('Par no válido', { status: 400, headers: CORS });
        if (data.length < 20 || data.length > 120000 || !/^[A-Za-z0-9+/=]+$/.test(data)) return new Response('Hoyo no válido', { status: 400, headers: CORS });
        this.sql.exec('INSERT OR REPLACE INTO career (n, par, data, updated, prog) VALUES (?, ?, ?, ?, ?)', n, par, data, Date.now(), prog);
        return json({ ok: true });
      }
      return new Response('?', { status: 404, headers: CORS });
    }
    if (url.pathname === '/add' && req.method === 'POST') {
      const ip = req.headers.get('x-ip') || 'x', day = Math.floor(Date.now() / 86400000), rk = ip + ':' + day;
      if (day !== this.rateDay) { this.rate.clear(); this.rateDay = day; }
      const n = (this.rate.get(rk) || 0) + 1; this.rate.set(rk, n);
      if (n > 30) return new Response('Has enviado demasiados hoyos hoy. Vuelve mañana.', { status: 429, headers: CORS });
      let b; try { b = await req.json(); } catch (e) { return new Response('Datos no válidos', { status: 400, headers: CORS }); }
      const title = String(b.title || 'Mi hoyo').slice(0, 40), author = String(b.author || 'Anónimo').slice(0, 24);
      const par = Math.round(+b.par), robot = Math.round(+b.robot), theme = Math.max(0, Math.min(19, Math.round(+b.theme || 0)));
      const data = String(b.data || '');
      if (!(par >= 1 && par <= 20) || !(robot >= 1 && robot <= par)) return new Response('El hoyo no ha pasado la prueba del robot', { status: 400, headers: CORS });
      if (data.length < 20 || data.length > 120000 || !/^[A-Za-z0-9+/=]+$/.test(data)) return new Response('Archivo de hoyo no válido', { status: 400, headers: CORS });
      let head = ''; try { head = atob(data.slice(0, 8)); } catch (e) { }
      if (head.slice(0, 6) !== 'HOYO20' && head.slice(0, 4) !== 'H2KB') return new Response('Archivo de hoyo no válido', { status: 400, headers: CORS });
      let h = 2166136261; for (let i = 0; i < data.length; i++) { h ^= data.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
      const hash = h.toString(36) + ':' + data.length;
      if (this.sql.exec('SELECT id FROM holes WHERE hash = ?', hash).toArray().length) return new Response('Ese hoyo ya estaba enviado', { status: 409, headers: CORS });
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      this.sql.exec('INSERT INTO holes (id, title, author, par, theme, robot, created, hash, data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', id, title, author, par, theme, robot, Date.now(), hash, data);
      return json({ ok: true, id });
    }
    return new Response('?', { status: 404, headers: CORS });
  }
}
