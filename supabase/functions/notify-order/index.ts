/* Boda Store: يبعت إشعار للمالك أول ما طلب جديد يتسجل في public.orders
   بيتنادى من Database Webhook على insert، وبيرسل عبر FCM HTTP v1 */
const enc = new TextEncoder();

const b64u = (bytes: Uint8Array | string) => {
  const raw = typeof bytes === 'string' ? bytes : String.fromCharCode(...bytes);
  return btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const importKey = async (pem: string) => {
  const b64 = pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
};

const accessToken = async (sa: Record<string, string>) => {
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64u(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600
    })
  )}`;
  const key = await importKey(sa.private_key);
  const sig = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(unsigned)));
  const jwt = `${unsigned}.${b64u(sig)}`;
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`
  });
  const json = await res.json();
  if (!json.access_token) throw new Error('no_access_token: ' + JSON.stringify(json).slice(0, 200));
  return json.access_token as string;
};

Deno.serve(async (req) => {
  const secret = Deno.env.get('ORDER_WEBHOOK_SECRET') || '';
  if (secret && req.headers.get('x-boda-secret') !== secret) {
    return new Response(JSON.stringify({ error: 'forbidden' }), { status: 403 });
  }

  let payload: any = {};
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'bad_json' }), { status: 400 });
  }
  const o = payload.record || payload;
  if (!o || !o.id) return new Response(JSON.stringify({ error: 'no_record' }), { status: 400 });

  const saRaw = Deno.env.get('FCM_SERVICE_ACCOUNT') || '';
  if (!saRaw) return new Response(JSON.stringify({ error: 'no_service_account' }), { status: 500 });
  const sa = JSON.parse(saRaw);

  const supaUrl = Deno.env.get('SUPABASE_URL')!;
  const svc = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const tokensRes = await fetch(`${supaUrl}/rest/v1/push_tokens?select=token,platform`, {
    headers: { apikey: svc, Authorization: `Bearer ${svc}` }
  });
  const tokens: { token: string; platform?: string }[] = await tokensRes.json().catch(() => []);
  if (!Array.isArray(tokens) || !tokens.length) {
    return new Response(JSON.stringify({ sent: 0, reason: 'no_tokens' }), { status: 200 });
  }

  const bearer = await accessToken(sa);
  const total = Number(o.total || 0);
  const name = String(o.customer_name || '');
  const ref = String(o.public_ref || '');
  const url = `https://bodastore.web.app/#order=${encodeURIComponent(String(o.id))}`;
  const title = 'طلب جديد';
  const bodyText = `${name}${ref ? ' — #' + ref : ''} — ${total.toLocaleString('ar-EG')} ج.م`;

  let sent = 0;
  const failures: string[] = [];
  for (const t of tokens) {
    const message = {
      token: t.token,
      notification: { title, body: bodyText },
      data: { order_id: String(o.id), public_ref: ref, url, kind: 'new_order' },
      android: {
        priority: 'HIGH',
        notification: { channel_id: 'orders', sound: 'order', click_action: 'OPEN_ORDER' }
      },
      webpush: { fcm_options: { link: url }, headers: { Urgency: 'high' } }
    };
    const r = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    if (r.ok) sent++;
    else failures.push((await r.text()).slice(0, 160));
  }
  return new Response(JSON.stringify({ sent, total: tokens.length, failures: failures.slice(0, 3) }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
});
