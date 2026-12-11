import { json } from './_lib/http.js';
import { pushReady, sendPush } from './_lib/push.js';
import { storeReady, allSubs, saveSub, deleteSub } from './_lib/store.js';
import { buildChecklist, notificationFor } from '../shared/data.js';

// Roda de hora em hora (vercel.json). Para cada pessoa inscrita, olha a hora local dela:
// - 18h e 20h com checklist incompleto -> lembrete
// - 8h, 10h, 12h, 14h, 16h (e 18h/20h se estiver tudo feito) -> dica
export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return json({ error: 'Não autorizado.' }, 401);
  }
  if (!pushReady() || !storeReady()) return json({ error: 'Push não configurado.' }, 503);

  const now = Date.now();
  const subs = await allSubs();
  const stats = { total: subs.length, sent: 0, removed: 0, skipped: 0, errors: 0 };

  const work = subs.map(([id, sub]) => async () => {
    if (!sub?.subscription) { stats.skipped++; return; }
    const local = new Date(now + (sub.tzOffset ?? -180) * 60_000);
    const hour = local.getUTCHours();
    const key = local.toISOString().slice(0, 10);
    const slot = `${key}-${hour}`;
    if (sub.lastSlot === slot) { stats.skipped++; return; }

    let pendingCount;
    let pendingLabels;
    if (sub.today?.date === key) {
      pendingCount = Math.max(0, sub.today.total - sub.today.done);
      pendingLabels = sub.today.pending || [];
    } else {
      // A pessoa ainda não abriu o app hoje: tudo está pendente
      const items = buildChecklist(sub.profile?.species, key);
      pendingCount = items.length;
      pendingLabels = items.map((i) => i.short);
    }

    const n = notificationFor({
      speciesId: sub.profile?.species, birdName: sub.profile?.name, hour, dateKey: key, pendingCount, pendingLabels,
    });
    if (!n) { stats.skipped++; return; }

    const r = await sendPush(sub.subscription, { title: n.title, body: n.body, url: n.url, tag: `piu-${n.kind}` });
    if (r === 'gone') { await deleteSub(id); stats.removed++; return; }
    if (r === 'error') { stats.errors++; return; }
    await saveSub(id, { ...sub, lastSlot: slot });
    stats.sent++;
  });

  // Envia em lotes de 25
  for (let i = 0; i < work.length; i += 25) {
    await Promise.all(work.slice(i, i + 25).map((fn) => fn().catch((e) => { stats.errors++; console.error(e); })));
  }
  return json(stats);
}
