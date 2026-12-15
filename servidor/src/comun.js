// Constantes y utilidades compartidas por todo el servidor
export const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
export const MAX_PLAYERS = 6;
export const TOTAL_HOLES = 2700;
export const ADMIN_HASH = '142a18039be6b9aee3f8fef5d35240e8d65ece685d0eb84170742ab175b9d300';   // huella del código especial del editor

export function json(o, status) { return new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json', ...CORS } }); }

export function code() {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = ''; for (let i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)];
  return s;
}
