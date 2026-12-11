import { json, isId, str, rateLimited } from './_lib/http.js';
import { pushReady } from './_lib/push.js';
import { storeReady, getSub, saveSub, deleteSub } from './_lib/store.js';

// POST { id, action: 'subscribe' | 'sync' | 'unsubscribe', subscription?, tzOffset, profile, today }
export async function POST(request) {
  if (!pushReady() || !storeReady()) return json({ error: 'Push não configurado no servidor.' }, 503);
  if (rateLimited(request, { limit: 120 })) return json({ error: 'Muitas requisições.' }, 429);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'JSON inválido.' }, 400); }
  const { id, action } = body || {};
  if (!isId(id)) return json({ error: 'id inválido.' }, 400);

  if (action === 'unsubscribe') {
    await deleteSub(id);
    return json({ ok: true });
  }

  const tzOffset = Number.isFinite(body.tzOffset) ? Math.max(-840, Math.min(840, Math.round(body.tzOffset))) : -180;
  const profile = { species: str(body.profile?.species, 32), name: str(body.profile?.name, 40) };
  const t = body.today || {};
  const today = {
    date: /^\d{4}-\d{2}-\d{2}$/.test(t.date) ? t.date : '',
    done: Math.max(0, Math.min(50, Number(t.done) || 0)),
    total: Math.max(0, Math.min(50, Number(t.total) || 0)),
    pending: Array.isArray(t.pending) ? t.pending.slice(0, 12).map((p) => str(p, 120)) : [],
  };

  if (action === 'subscribe') {
    const s = body.subscription;
    if (!s || typeof s.endpoint !== 'string' || !s.endpoint.startsWith('https://') || !s.keys?.p256dh || !s.keys?.auth) {
      return json({ error: 'Inscrição de push inválida.' }, 400);
    }
    const prev = (await getSub(id)) || {};
    await saveSub(id, {
      ...prev,
      subscription: { endpoint: s.endpoint, keys: { p256dh: str(s.keys.p256dh, 200), auth: str(s.keys.auth, 100) } },
      tzOffset, profile, today, updatedAt: Date.now(),
    });
    return json({ ok: true });
  }

  if (action === 'sync') {
    const prev = await getSub(id);
    if (!prev) return json({ error: 'Não inscrito.' }, 404);
    await saveSub(id, { ...prev, tzOffset, profile, today, updatedAt: Date.now() });
    return json({ ok: true });
  }

  return json({ error: 'Ação desconhecida.' }, 400);
}
