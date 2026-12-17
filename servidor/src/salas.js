// Salas en línea (antes eran Durable Objects «Room» y «Lobby» de Cloudflare). Viven en memoria:
// si el servidor se reinicia, las partidas en curso se cortan, pero no se pierde nada guardado.
import { MAX_PLAYERS, TOTAL_HOLES, code } from './comun.js';

const salas = new Map();   // código -> Room
const FLUSH_MS = 50;       // cada cuánto manda la sala las posiciones juntas (20 veces por segundo)
const AUSENTE_MS = +process.env.HOYO_AUSENTE_MS || 20000;  // un jugador que no manda nada en este tiempo (móvil bloqueado, sin red) no hace esperar a los demás
let BUILD = '';            // versión de la web que sirve el servidor (dist/version.json)
export function setBuild(v) { BUILD = v || ''; }

export function getRoom(nombre, protocolVersion = 1) {
  let r = salas.get(nombre);
  if (!r) { r = new Room(nombre, protocolVersion); salas.set(nombre, r); }
  return r;
}
export const salasAbiertas = () => salas.size;

// Borra las salas vacías cada minuto
setInterval(() => {
  const ahora = Date.now();
  for (const [k, r] of salas) if (!r.socks.size && ahora - r.touched > 60000) { r.stop(); salas.delete(k); }
}, 60000).unref();

// ---------------------------------------------------------------- Lobby: emparejamiento rápido
let salaPublica = null;
export function quick(protocolVersion = 1) {
  protocolVersion = Math.max(1, Math.min(20, Math.round(+protocolVersion || 1)));
  const r = salaPublica && salas.get(salaPublica);
  // sala pública con hueco: en el vestíbulo, o ya jugando (quien entra espera y juega desde el siguiente hoyo)
  if (r && r.protocolVersion === protocolVersion && r.phase !== 'end' && r.socks.size < MAX_PLAYERS && Date.now() - r.created < 30 * 60 * 1000 && (r.phase === 'lobby' || r.idx + 1 < r.holes.length)) return { room: salaPublica, public: true };
  do salaPublica = 'P' + code(); while (salas.has(salaPublica));
  const nueva = getRoom(salaPublica, protocolVersion); nueva.public = true;
  return { room: salaPublica, public: true };
}

// ---------------------------------------------------------------- Room
export class Room {
  constructor(room, protocolVersion = 1) {
    this.socks = new Map();      // id -> {ws, p}
    this.phase = 'lobby'; this.room = room; this.protocolVersion = protocolVersion; this.public = room.startsWith('P'); this.created = this.touched = Date.now();
    this.hostId = null; this.holes = []; this.idx = 0; this.nextId = 1;
    this.holeDeadline = 0; this.autoStartAt = 0; this.timer = null;
    this.pend = new Map(); this.flushT = null;
  }
  stop() { if (this.timer) { clearInterval(this.timer); this.timer = null; } clearTimeout(this.flushT); this.flushT = null; this.pend.clear(); }
  // Posiciones y apuntados: en vez de reenviar cada mensaje al momento, la sala los junta y 20 veces por
  // segundo manda un solo paquete {t:'b', m:[...]} a todos, con solo el último de cada jugador.
  // Así el servidor hace muchísimos menos envíos (cada jugador manda hasta 30 mensajes por segundo).
  // El paquete llega también a quien lo mandó; el juego ignora los mensajes con su propio id.
  relay(msg) {
    this.pend.set(msg.t + msg.id, msg);
    if (!this.flushT) this.flushT = setTimeout(() => this.flush(), FLUSH_MS);
  }
  flush() {
    this.flushT = null;
    if (!this.pend.size) return;
    const m = JSON.stringify({ t: 'b', m: [...this.pend.values()] });
    this.pend.clear();
    for (const s of this.socks.values()) if (s.ws.readyState === 1) { try { s.ws.send(m); } catch (e) { } }
  }
  // un jugador entra con su WebSocket (librería «ws»)
  join(ws, protocolVersion = 1) {
    this.touched = Date.now();
    if (this.protocolVersion !== protocolVersion) {
      this.send(ws, { t: 'error', msg: 'Esta sala usa una versión distinta del generador de hoyos. Actualiza el juego o crea otra sala.' });
      ws.close(1000, 'version mismatch');
      return;
    }
    if (this.socks.size >= MAX_PLAYERS) {
      this.send(ws, { t: 'error', msg: 'La sala está llena' });
      ws.close(1000, 'full');
      return;
    }
    const id = 'p' + (this.nextId++);
    const p = { id, name: 'Jugador', cos: {}, scores: [], done: false, strokes: 0, seen: Date.now() };
    // si la partida ya está en marcha, espera (viendo a los demás) y juega desde el siguiente hoyo:
    // así no hace esperar a nadie en el hoyo actual
    if (this.phase === 'playing') { p.waiting = true; p.done = true; }
    this.socks.set(id, { ws, p });
    if (!this.hostId) this.hostId = id;
    // límite de mensajes por segundo para que nadie pueda inundar la sala
    let cupo = 60, t0 = Date.now();
    ws.on('message', (data, isBinary) => {
      if (isBinary) return;
      const now = Date.now(); if (now - t0 >= 1000) { t0 = now; cupo = 60; }
      if (--cupo < 0) return;
      this.touched = now; p.seen = now;
      this.onMsg(id, data.toString());
    });
    const bye = () => this.leave(id);
    ws.on('close', bye); ws.on('error', bye);
    this.send(ws, { t: 'welcome', id, v: BUILD, prog: this.protocolVersion });
  }
  players() { return [...this.socks.values()].map(s => s.p); }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch (e) { } }
  broadcast(o, exceptId) { const m = JSON.stringify(o); for (const [id, s] of this.socks) if (id !== exceptId) { try { s.ws.send(m); } catch (e) { } } }
  stateMsg() {
    return { t: 'state', room: this.room, public: this.public, phase: this.phase, host: this.hostId, holes: this.holes, idx: this.idx,
      players: this.players().map(p => ({ id: p.id, name: p.name, cos: p.cos, scores: p.scores, done: p.done, strokes: p.strokes, waiting: !!p.waiting })),
      t0: this.holeT0 || 0, now: Date.now(),
      deadline: this.holeDeadline ? this.holeDeadline - Date.now() : 0, autoStart: this.autoStartAt ? this.autoStartAt - Date.now() : 0 };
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
        { const v = (x) => Math.max(-20, Math.min(20, +x || 0));
          this.relay({ t: 'pos', id, x: +m.x || 0, y: +m.y || 0, z: +m.z || 0, m: m.m ? 1 : 0, vx: v(m.vx), vz: v(m.vz) }); }
        break;
      case 'aim': {
        // cómo apunta y su cámara (para los que le están mirando)
        const n = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
        this.relay({ t: 'aim', id, a: n(m.a, -100, 100), p: n(m.p, -1, 1), y: n(m.y, -1000, 1000), pi: n(m.pi, 0, 2), d: n(m.d, 1, 30) });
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
        if (this.phase !== 'playing' || p.done || p.waiting) return;
        p.done = true; p.strokes = Math.max(1, Math.min(20, m.strokes | 0));
        p.scores[this.idx] = p.strokes;
        if (!this.holeDeadline) { this.holeDeadline = Date.now() + 45000; this.schedule(); }
        this.broadcast({ t: 'holed', id, strokes: p.strokes });
        this.checkHoleEnd();
        this.broadcast(this.stateMsg());
        break;
      case 'ping':
        // latido del cliente (cada pocos segundos): sirve para medir el ping y saber que sigue ahí
        this.send(s.ws, { t: 'pong', c: +m.c || 0, w: +m.w || 0, s: Date.now() });
        break;
      case 'st': {
        // ping y FPS de cada jugador, para el marcador (Tab)
        const n = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0)));
        this.relay({ t: 'st', id, f: n(m.f, 0, 999), p: n(m.p, 0, 9999) });
        break;
      }
      case 'bump': {
        // mi bola ha chocado con la de otro jugador: solo se lo decimos a él
        const to = this.socks.get(String(m.to || '')); if (!to || to === s || this.phase !== 'playing') break;
        const now = Date.now(); if (now - (p.bumpAt || 0) < 150) break; p.bumpAt = now;
        const n = (v) => Math.max(-12, Math.min(12, +v || 0));
        this.send(to.ws, { t: 'bump', id, to: m.to, vx: n(m.vx), vz: n(m.vz) });
        break;
      }
      case 'chat':
        this.broadcast({ t: 'chat', id, name: p.name, text: String(m.text || '').slice(0, 80) });
        break;
      case 'again':
        if (id === this.hostId && this.phase === 'end') { this.phase = 'lobby'; for (const pl of this.players()) { pl.scores = []; pl.done = false; pl.strokes = 0; pl.waiting = false; } this.broadcast(this.stateMsg()); }
        break;
    }
  }
  startGame(holes) {
    this.nextAt = 0;
    let list = Array.isArray(holes) ? holes.map(h => h | 0).filter(h => h >= 1 && h <= TOTAL_HOLES).slice(0, 18) : [];
    if (!list.length) { const s = 1 + Math.floor(Math.random() * 900); list = [s, s + 1, s + 2]; }
    this.holes = list; this.idx = 0; this.phase = 'playing'; this.autoStartAt = 0; this.holeDeadline = 0;
    for (const p of this.players()) { p.scores = []; p.done = false; p.strokes = 0; p.waiting = false; }
    this.holeT0 = Date.now();
    this.broadcast({ t: 'begin', holes: this.holes, idx: 0, t0: this.holeT0 });
    this.broadcast(this.stateMsg());
    this.schedule();
  }
  checkHoleEnd() {
    if (this.phase !== 'playing') return;
    const ps = this.players(), now = Date.now();
    if (ps.length && ps.every(p => p.done || now - p.seen > AUSENTE_MS) && ps.some(p => p.done && !p.waiting)) this.endHole();
  }
  endHole() {
    // los que no han terminado: golpes actuales + 2 (máx. 12)
    for (const p of this.players()) if (!p.done) { p.scores[this.idx] = Math.min(12, (p.strokes || 0) + 2); p.done = true; }
    const peor = Math.max(1, ...this.players().filter(p => !p.waiting).map(p => p.scores[this.idx] || 0));
    for (const p of this.players()) if (p.waiting) for (let i = 0; i <= this.idx; i++) if (p.scores[i] == null) p.scores[i] = Math.min(12, peor + 1);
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
      if (this.phase === 'playing' && !this.nextAt) this.checkHoleEnd();
      if (this.phase === 'playing' && this.nextAt && now >= this.nextAt) {
        this.nextAt = 0; this.idx++;
        for (const p of this.players()) { p.done = false; p.strokes = 0; p.waiting = false; }
        this.holeT0 = Date.now();
        this.broadcast({ t: 'begin', holes: this.holes, idx: this.idx, t0: this.holeT0 });
        this.broadcast(this.stateMsg());
      }
      if (!this.autoStartAt && !this.holeDeadline && !this.nextAt && this.phase !== 'playing') { clearInterval(this.timer); this.timer = null; }
    }, 500);
  }
}
