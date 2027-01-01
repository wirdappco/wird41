export { Push } from './push.js';
export default {
  async fetch(request, env) {
    // Allows the installed Android app (origin https://localhost) to reach /api/time
    const app = request.headers.get('origin') === 'https://localhost';
    if (app && request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const u = new URL(request.url);
    if (u.pathname.startsWith('/api/push/')) return env.PUSH.get(env.PUSH.idFromName('all')).fetch(request);
    const res = u.pathname === '/api/time'
      ? Response.json({ now: Date.now() }, { headers: { 'cache-control': 'no-store' } })
      : await env.ASSETS.fetch(request);
    if (!app) return res;
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(CORS)) out.headers.set(k, v);
    return out;
  }
};
const CORS = {
  'access-control-allow-origin': 'https://localhost',
  'access-control-allow-headers': 'content-type',
  'access-control-allow-methods': 'GET'
};
