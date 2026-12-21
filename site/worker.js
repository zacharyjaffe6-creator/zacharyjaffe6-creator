// Worker Cloudflare : protège TOUT l'aperçu par Basic Auth avant de servir le moindre fichier.
// - Secrets BASIC_USER / BASIC_PASS absents → 503 (fermé par défaut).
// - Identifiants absents ou faux → 401.
// - noindex partout : en-tête X-Robots-Tag sur chaque réponse ; /robots.txt « Disallow: / ».

const NOINDEX = 'noindex, nofollow, noarchive, nosnippet, noimageindex';
const ROBOTS = 'User-agent: *\nDisallow: /\n';
const enc = new TextEncoder();

function withHeaders(res, extra = {}) {
  const r = new Response(res.body, res);
  r.headers.set('X-Robots-Tag', NOINDEX);
  r.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin'); // YouTube exige l'origine (erreur 153 sinon) ; jamais le chemin de la page
  r.headers.set('X-Content-Type-Options', 'nosniff');
  for (const [k, v] of Object.entries(extra)) r.headers.set(k, v);
  return r;
}

function text(body, status, extra = {}) {
  return withHeaders(new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } }), extra);
}

// comparaison à temps constant (hachage SHA-256 des deux côtés, longueurs identiques)
async function same(a, b) {
  const [ha, hb] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  return crypto.subtle.timingSafeEqual(ha, hb);
}

async function authorized(request, env) {
  const h = request.headers.get('Authorization') || '';
  const m = h.match(/^Basic\s+([A-Za-z0-9+/=]+)$/i);
  if (!m) return false;
  let decoded;
  try { decoded = new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0))); } catch { return false; }
  const i = decoded.indexOf(':');
  if (i < 0) return false;
  const okUser = await same(decoded.slice(0, i), env.BASIC_USER);
  const okPass = await same(decoded.slice(i + 1), env.BASIC_PASS);
  return okUser && okPass;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // robots.txt public (il ne révèle rien) pour que les robots n'insistent pas
    if (url.pathname === '/robots.txt') return text(ROBOTS, 200, { 'Cache-Control': 'public, max-age=3600' });

    // fermé par défaut si les secrets ne sont pas configurés
    if (!env.BASIC_USER || !env.BASIC_PASS) return text('Service indisponible : identifiants non configurés.', 503);

    if (!(await authorized(request, env))) {
      return text('Authentification requise.', 401, { 'WWW-Authenticate': 'Basic realm="SN Zurich - Apercu", charset="UTF-8"' });
    }

    const res = await env.ASSETS.fetch(request);
    // pages privées : pas de cache partagé
    return withHeaders(res, { 'Cache-Control': res.headers.get('Content-Type')?.includes('text/html') ? 'private, no-store' : 'private, max-age=3600' });
  },
};
