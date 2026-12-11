// Armazena as inscrições de push num Redis (Upstash) pela API REST.
// Aceita as variáveis criadas pela integração Upstash da Vercel (KV_REST_API_*)
// ou as do próprio Upstash (UPSTASH_REDIS_REST_*).
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const HASH = 'piu:subs';

export const storeReady = () => Boolean(URL_ && TOKEN);

async function cmd(...args) {
  const res = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(`Redis: ${json.error || res.status}`);
  return json.result;
}

export async function getSub(id) {
  const v = await cmd('HGET', HASH, id);
  return v ? JSON.parse(v) : null;
}

export async function saveSub(id, data) {
  await cmd('HSET', HASH, id, JSON.stringify(data));
}

export async function deleteSub(id) {
  await cmd('HDEL', HASH, id);
}

export async function allSubs() {
  const flat = (await cmd('HGETALL', HASH)) || [];
  const out = [];
  for (let i = 0; i < flat.length; i += 2) {
    try { out.push([flat[i], JSON.parse(flat[i + 1])]); } catch { /* registro inválido */ }
  }
  return out;
}
