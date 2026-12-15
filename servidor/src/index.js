// Hoyo 2000 — servidor multijugador (Cloudflare Worker + Durable Objects)
// /api/quick            -> devuelve una sala pública con hueco
// /api/ws?room=CODE     -> WebSocket a la sala
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
const MAX_PLAYERS = 6;
const TOTAL_HOLES = 2700;
const ADMIN_HASH = '142a18039be6b9aee3f8fef5d35240e8d65ece685d0eb84170742ab175b9d300';   // huella del código especial del editor

function code() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = ''; for (let i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)];
  return s;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/^\/api/, '');
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (p === '/quick') {
      const stub = env.LOBBY.get(env.LOBBY.idFromName('main'));
      return stub.fetch('https://lobby/quick');
    }
    if (p === '/new') {
      return new Response(JSON.stringify({ room: code() }), { headers: { 'content-type': 'application/json', ...CORS } });
    }
    if (p === '/ws') {
      const room = (url.searchParams.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
      if (!room) return new Response('sala no válida', { status: 400, headers: CORS });
      const stub = env.ROOMS.get(env.ROOMS.idFromName(room));
      const u = new URL(req.url); u.searchParams.set('room', room);
      return stub.fetch(new Request(u.toString(), req));
    }
    if (p === '/holes' || p.startsWith('/holes/')) {
      // hoyos de la comunidad (aprobados por el robot del juego)
      const stub = env.COMMUNITY.get(env.COMMUNITY.idFromName('main'));
      if (req.method === 'POST' && p === '/holes') return stub.fetch(new Request('https://c/add', { method: 'POST', body: await req.text(), headers: { 'content-type': 'application/json', 'x-ip': req.headers.get('cf-connecting-ip') || '' } }));
      if (p === '/holes') return stub.fetch('https://c/list');
      return stub.fetch('https://c/hole/' + encodeURIComponent(p.slice(7)));
    }
    if (p.startsWith('/social/')) {
      // torneo semanal, ranking, amigos y desafíos
      const stub = env.COMMUNITY.get(env.COMMUNITY.idFromName('main'));
      const u = new URL(req.url);
      return stub.fetch(new Request('https://c/s/' + p.slice(8) + u.search, { method: req.method, body: req.method === 'POST' ? await req.text() : undefined, headers: { 'content-type': 'application/json', 'x-ip': req.headers.get('cf-connecting-ip') || '' } }));
    }
    if (p === '/career' || p.startsWith('/career/')) {
      // hoyos de la carrera arreglados a mano desde el editor (solo con el código especial)
      const stub = env.COMMUNITY.get(env.COMMUNITY.idFromName('main'));
      const sub = p === '/career' ? '/clist' : '/c' + p.slice(8);
      return stub.fetch(new Request('https://c' + sub, { method: req.method, body: req.method === 'POST' ? await req.text() : undefined, headers: { 'content-type': 'application/json', 'x-ip': req.headers.get('cf-connecting-ip') || '' } }));
    }
    if (p === '/ping') return new Response('ok', { headers: CORS });
    return new Response('Hoyo 2000 MP', { headers: CORS });
  }
};

// ---------------------------------------------------------------- Lobby: emparejamiento rápido
export class Lobby {
  constructor(state, env) { this.state = state; this.env = env; this.cur = null; }
  async fetch(req) {
    // ¿la sala pública actual sigue aceptando jugadores?
    if (this.cur) {
      try {
        const stub = this.env.ROOMS.get(this.env.ROOMS.idFromName(this.cur));
        const r = await stub.fetch('https://room/info');
        const info = await r.json();
        if (info.phase === 'lobby' && info.count < MAX_PLAYERS && Date.now() - info.created < 10 * 60 * 1000) {
          return json({ room: this.cur, public: true });
        }
      } catch (e) { }
    }
    this.cur = 'P' + code();
    const stub = this.env.ROOMS.get(this.env.ROOMS.idFromName(this.cur));
    await stub.fetch('https://room/init?public=1&room=' + this.cur);
    return json({ room: this.cur, public: true });
  }
}
function json(o) { return new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json', ...CORS } }); }

// ---------------------------------------------------------------- Room
export class Room {
  constructor(state, env) {
    this.state = state; this.env = env;
    this.socks = new Map();      // id -> {ws, p}
    this.phase = 'lobby'; this.public = false; this.room = ''; this.created = Date.now();
    this.hostId = null; this.holes = []; this.idx = 0; this.nextId = 1;
    this.holeDeadline = 0; this.autoStartAt = 0; this.timer = null;
  }
  players() { return [...this.socks.values()].map(s => s.p); }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch (e) { } }
  broadcast(o, exceptId) { const m = JSON.stringify(o); for (const [id, s] of this.socks) if (id !== exceptId) { try { s.ws.send(m); } catch (e) { } } }
  stateMsg() {
    return { t: 'state', room: this.room, public: this.public, phase: this.phase, host: this.hostId, holes: this.holes, idx: this.idx,
      players: this.players().map(p => ({ id: p.id, name: p.name, cos: p.cos, scores: p.scores, done: p.done, strokes: p.strokes })),
      deadline: this.holeDeadline ? this.holeDeadline - Date.now() : 0, autoStart: this.autoStartAt ? this.autoStartAt - Date.now() : 0 };
  }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/info') return json({ phase: this.phase, count: this.socks.size, created: this.created });
    if (url.pathname === '/init') { this.public = url.searchParams.get('public') === '1'; this.room = url.searchParams.get('room') || ''; this.created = Date.now(); return json({ ok: true }); }
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('esperaba websocket', { status: 426 });
    if (!this.room) this.room = url.searchParams.get('room') || '';
    if (this.room.startsWith('P')) this.public = true;
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    if (this.socks.size >= MAX_PLAYERS || (this.phase !== 'lobby' && this.public)) {
      this.send(server, { t: 'error', msg: this.socks.size >= MAX_PLAYERS ? 'La sala está llena' : 'La partida ya ha empezado' });
      server.close(1000, 'full');
      return new Response(null, { status: 101, webSocket: client });
    }
    const id = 'p' + (this.nextId++);
    const p = { id, name: 'Jugador', cos: {}, scores: [], done: false, strokes: 0 };
    this.socks.set(id, { ws: server, p });
    if (!this.hostId) this.hostId = id;
    server.addEventListener('message', (ev) => this.onMsg(id, ev.data));
    const bye = () => this.leave(id);
    server.addEventListener('close', bye); server.addEventListener('error', bye);
    this.send(server, { t: 'welcome', id });
    return new Response(null, { status: 101, webSocket: client });
  }
  leave(id) {
    if (!this.socks.has(id)) return;
    this.socks.delete(id);
    if (this.hostId === id) this.hostId = this.socks.size ? [...this.socks.keys()][0] : null;
    if (!this.socks.size) { this.phase = 'lobby'; this.holes = []; this.idx = 0; this.holeDeadline = 0; this.autoStartAt = 0; this.nextAt = 0; return; }
    this.broadcast({ t: 'left', id });
    this.checkHoleEnd();
    this.broadcast(this.stateMsg());
  }
  onMsg(id, raw) {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    const s = this.socks.get(id); if (!s) return;
    const p = s.p;
    switch (m.t) {
      case 'hello':
        p.name = String(m.name || 'Jugador').slice(0, 16);
        { const cs = m.cos && typeof m.cos === 'object' ? JSON.stringify(m.cos) : '{}'; p.cos = cs.length <= 600 ? JSON.parse(cs) : {}; }
        if (this.phase !== 'lobby') { this.broadcast(this.stateMsg()); break; }
        if (this.public && this.socks.size >= 2 && !this.autoStartAt) { this.autoStartAt = Date.now() + 15000; this.schedule(); }
        if (this.public && this.socks.size >= MAX_PLAYERS && (!this.autoStartAt || this.autoStartAt - Date.now() > 3000)) { this.autoStartAt = Date.now() + 3000; this.schedule(); }
        this.broadcast(this.stateMsg());
        break;
      case 'start':
        if (id !== this.hostId || this.phase !== 'lobby') return;
        this.startGame(m.holes);
        break;
      case 'pos':
        this.broadcast({ t: 'pos', id, x: +m.x || 0, y: +m.y || 0, z: +m.z || 0, m: m.m ? 1 : 0 }, id);
        break;
      case 'aim': {
        // cómo apunta y su cámara (para los que le están mirando)
        const n = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
        this.broadcast({ t: 'aim', id, a: n(m.a, -100, 100), p: n(m.p, -1, 1), y: n(m.y, -1000, 1000), pi: n(m.pi, 0, 2), d: n(m.d, 1, 30) }, id);
        break;
      }
      case 'react': {
        // la ve toda la sala; 'to' (opcional) dice a quién va dirigida
        const now = Date.now(); if (now - (p.reactAt || 0) < 800) break; p.reactAt = now;
        const to = m.to && this.socks.has(String(m.to)) ? String(m.to) : '';
        this.broadcast({ t: 'react', id, to, e: Math.max(0, Math.min(3, m.e | 0)) }, id);
        break;
      }
      case 'shot':
        p.strokes = (p.strokes || 0) + 1;
        this.broadcast({ t: 'shot', id, strokes: p.strokes }, id);
        break;
      case 'holed':
        if (this.phase !== 'playing' || p.done) return;
        p.done = true; p.strokes = Math.max(1, Math.min(20, m.strokes | 0));
        p.scores[this.idx] = p.strokes;
        if (!this.holeDeadline) { this.holeDeadline = Date.now() + 45000; this.schedule(); }
        this.broadcast({ t: 'holed', id, strokes: p.strokes });
        this.checkHoleEnd();
        this.broadcast(this.stateMsg());
        break;
      case 'chat':
        this.broadcast({ t: 'chat', id, name: p.name, text: String(m.text || '').slice(0, 80) });
        break;
      case 'again':
        if (id === this.hostId && this.phase === 'end') { this.phase = 'lobby'; for (const pl of this.players()) { pl.scores = []; pl.done = false; pl.strokes = 0; } this.broadcast(this.stateMsg()); }
        break;
    }
  }
  startGame(holes) {
    this.nextAt = 0;
    let list = Array.isArray(holes) ? holes.map(h => h | 0).filter(h => h >= 1 && h <= TOTAL_HOLES).slice(0, 18) : [];
    if (!list.length) { const s = 1 + Math.floor(Math.random() * 900); list = [s, s + 1, s + 2]; }
    this.holes = list; this.idx = 0; this.phase = 'playing'; this.autoStartAt = 0; this.holeDeadline = 0;
    for (const p of this.players()) { p.scores = []; p.done = false; p.strokes = 0; }
    this.broadcast({ t: 'begin', holes: this.holes, idx: 0 });
    this.broadcast(this.stateMsg());
  }
  checkHoleEnd() {
    if (this.phase !== 'playing') return;
    const ps = this.players();
    if (ps.length && ps.every(p => p.done)) this.endHole();
  }
  endHole() {
    // los que no han terminado: golpes actuales + 2 (máx. 12)
    for (const p of this.players()) if (!p.done) { p.scores[this.idx] = Math.min(12, (p.strokes || 0) + 2); p.done = true; }
    this.holeDeadline = 0;
    this.broadcast({ t: 'holeEnd', idx: this.idx, players: this.players().map(p => ({ id: p.id, name: p.name, scores: p.scores })) });
    if (this.idx + 1 >= this.holes.length) {
      this.phase = 'end';
      this.broadcast({ t: 'end', players: this.players().map(p => ({ id: p.id, name: p.name, scores: p.scores, total: p.scores.reduce((a, b) => a + (b || 0), 0) })) });
      this.broadcast(this.stateMsg());
      return;
    }
    this.nextAt = Date.now() + 5000; this.schedule();
  }
  schedule() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      const now = Date.now();
      if (this.phase === 'lobby' && this.autoStartAt && now >= this.autoStartAt) {
        this.autoStartAt = 0;
        if (this.socks.size >= 1) this.startGame(null);
      }
      if (this.phase === 'playing' && this.holeDeadline && now >= this.holeDeadline) this.endHole();
      if (this.phase === 'playing' && this.nextAt && now >= this.nextAt) {
        this.nextAt = 0; this.idx++;
        for (const p of this.players()) { p.done = false; p.strokes = 0; }
        this.broadcast({ t: 'begin', holes: this.holes, idx: this.idx });
        this.broadcast(this.stateMsg());
      }
      if (!this.autoStartAt && !this.holeDeadline && !this.nextAt) { clearInterval(this.timer); this.timer = null; }
    }, 500);
  }
}

// ---------------------------------------------------------------- Comunidad: hoyos creados por los jugadores
export class Community {
  constructor(state, env) {
    this.state = state; this.sql = state.storage.sql; this.rate = new Map();
    this.sql.exec(`CREATE TABLE IF NOT EXISTS accounts (user TEXT PRIMARY KEY, display TEXT, salt TEXT, ph TEXT, save TEXT, updated INTEGER, created INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS sessions (sh TEXT PRIMARY KEY, user TEXT, created INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS players (pid TEXT PRIMARY KEY, th TEXT, code TEXT UNIQUE, name TEXT, stars INTEGER, hio INTEGER, holes INTEGER, dday INTEGER, dbest INTEGER, seen INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS tourney (week INTEGER, pid TEXT, total INTEGER, scores TEXT, at INTEGER, PRIMARY KEY (week, pid))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS chal (id INTEGER PRIMARY KEY AUTOINCREMENT, a TEXT, b TEXT, n INTEGER, sa INTEGER, sb INTEGER, at INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS career (n INTEGER PRIMARY KEY, par INTEGER, data TEXT, updated INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS holes (id TEXT PRIMARY KEY, title TEXT, author TEXT, par INTEGER, theme INTEGER, robot INTEGER, created INTEGER, hash TEXT UNIQUE, data TEXT)`);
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
      const rows = this.sql.exec('SELECT n, par, data, updated FROM career').toArray();
      const out = {}; for (const r of rows) out[r.n] = { par: r.par, data: r.data, updated: r.updated };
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
        if (!(par >= 1 && par <= 20)) return new Response('Par no válido', { status: 400, headers: CORS });
        if (data.length < 20 || data.length > 120000 || !/^[A-Za-z0-9+/=]+$/.test(data)) return new Response('Hoyo no válido', { status: 400, headers: CORS });
        this.sql.exec('INSERT OR REPLACE INTO career (n, par, data, updated) VALUES (?, ?, ?, ?)', n, par, data, Date.now());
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
