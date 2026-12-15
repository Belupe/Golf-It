const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
const MAX_PLAYERS = 6;
const TOTAL_HOLES = 2700;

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


function json(o) { return new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json', ...CORS } }); }
