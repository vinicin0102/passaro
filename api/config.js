import { json } from './_lib/http.js';
import { pushReady } from './_lib/push.js';
import { storeReady } from './_lib/store.js';

// Diz ao app o que o servidor oferece
export function GET() {
  const push = pushReady() && storeReady();
  return json({
    push,
    vapidPublicKey: push ? process.env.VAPID_PUBLIC_KEY : null,
    vet: Boolean(process.env.ANTHROPIC_API_KEY),
  });
}
