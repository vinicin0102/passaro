import webpush from 'web-push';

let configured = false;

export function pushReady() {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return false;
  if (!configured) {
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:contato@example.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    configured = true;
  }
  return true;
}

// Retorna 'ok', 'gone' (inscrição expirou: apagar) ou 'error'
export async function sendPush(subscription, payload) {
  try {
    await webpush.sendNotification(subscription, JSON.stringify(payload), { TTL: 60 * 60, urgency: 'normal' });
    return 'ok';
  } catch (err) {
    if (err && (err.statusCode === 404 || err.statusCode === 410)) return 'gone';
    console.error('Falha no push', err?.statusCode, err?.body || err?.message);
    return 'error';
  }
}
