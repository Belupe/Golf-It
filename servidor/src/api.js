// Rutas de /api. Reciben un Request (estándar web) y devuelven un Response.
import { CORS, json, code } from './comun.js';
import { quick } from './salas.js';

export function crearApi(comunidad) {
  // reenvía a la comunidad con la misma forma que usaba Cloudflare (ruta interna + cabecera x-ip)
  const aComunidad = async (req, ruta, ip) => comunidad.fetch(new Request('http://c' + ruta, {
    method: req.method,
    body: req.method === 'POST' ? await req.text() : undefined,
    headers: { 'content-type': 'application/json', 'x-ip': ip }
  }));

  return async function api(req, ip) {
    const url = new URL(req.url);
    const p = url.pathname.replace(/^\/api/, '');
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (p === '/quick') return json(quick(url.searchParams.get('v')));
    if (p === '/new') return json({ room: code() });
    if (p === '/holes') return req.method === 'POST' ? aComunidad(req, '/add', ip) : aComunidad(req, '/list', ip);
    if (p.startsWith('/holes/')) return comunidad.fetch(new Request('http://c/hole/' + encodeURIComponent(decodeURIComponent(p.slice(7)))));
    if (p.startsWith('/social/')) return aComunidad(req, '/s/' + p.slice(8) + url.search, ip);
    if (p === '/career') return aComunidad(req, '/clist', ip);
    if (p.startsWith('/career/')) return aComunidad(req, '/c' + p.slice(8), ip);
    if (p === '/ping') return new Response('ok', { headers: CORS });
    return new Response('Hoyo 2000', { headers: CORS });
  };
}
