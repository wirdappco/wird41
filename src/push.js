// Wakes each subscribed phone at its reminder times. It stores only the push address and times.
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const HOSTS = /(\.push\.apple\.com|fcm\.googleapis\.com|\.mozilla\.com|\.windows\.com)$/;
export class Push {
  constructor(ctx) { this.db = ctx.storage; }
  async keys() {
    let k = await this.db.get('keys');
    if (!k) {
      const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
      k = { jwk: await crypto.subtle.exportKey('jwk', p.privateKey), pub: b64(await crypto.subtle.exportKey('raw', p.publicKey)) };
      await this.db.put('keys', k);
    }
    return k;
  }
  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === '/api/push/key') return Response.json({ key: (await this.keys()).pub });
    if (u.pathname !== '/api/push/save' || req.method !== 'POST') return new Response('Not found', { status: 404 });
    let d; try { d = await req.json(); if (new URL(d.sub).protocol !== 'https:' || !HOSTS.test(new URL(d.sub).hostname) || !Array.isArray(d.times)) throw 0; } catch { return new Response('Bad request', { status: 400 }); }
    await this.db.put('s:' + d.sub, { times: d.times.filter(Number.isFinite).slice(0, 500), origin: u.origin });
    await this.arm();
    return Response.json({ ok: true });
  }
  async arm() {
    const all = await this.db.list({ prefix: 's:' });
    const next = Math.min(...[...all.values()].flatMap(v => v.times));
    if (Number.isFinite(next)) await this.db.setAlarm(next);
  }
  async send(endpoint, origin) {
    const { jwk, pub } = await this.keys(), enc = o => b64(new TextEncoder().encode(JSON.stringify(o)));
    const data = enc({ typ: 'JWT', alg: 'ES256' }) + '.' + enc({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 3600, sub: origin });
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    const sig = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(data)));
    return fetch(endpoint, { method: 'POST', headers: { TTL: '600', Urgency: 'high', Authorization: `vapid t=${data}.${sig}, k=${pub}` } });
  }
  async alarm() {
    const now = Date.now() + 15000;
    await Promise.all([...await this.db.list({ prefix: 's:' })].map(async ([k, v]) => {
      if (!v.times.some(t => t <= now)) return;
      v.times = v.times.filter(t => t > now);
      const r = await this.send(k.slice(2), v.origin).catch(() => null);
      if (r && (r.status === 404 || r.status === 410)) await this.db.delete(k);
      else await this.db.put(k, v);
    }));
    await this.arm();
  }
}
