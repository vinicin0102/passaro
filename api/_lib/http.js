export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export const isId = (v) => typeof v === 'string' && /^[a-z0-9-]{8,64}$/i.test(v);

export const str = (v, max = 200) => (typeof v === 'string' ? v.slice(0, max) : '');

// Limite simples por IP (por instância da função; suficiente para um app pequeno)
const hits = new Map();
export function rateLimited(request, { limit = 20, windowMs = 10 * 60 * 1000 } = {}) {
  const ip = (request.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > limit;
}
