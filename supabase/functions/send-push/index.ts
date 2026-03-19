// Supabase Edge Function: send-push
// Deploy with: supabase functions deploy send-push
// Triggered by Database Webhooks on visitors, deliveries, announcements tables.

import webpush from 'npm:web-push';

const VAPID_PUBLIC_KEY = Deno.env.get('VAPID_PUBLIC_KEY')!;
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

webpush.setVapidDetails(
  'mailto:admin@watchin.app',
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);

async function getSubscriptions(params: Record<string, string>) {
  const qs = Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&');
  const res = await fetch(`${SUPABASE_URL}/rest/v1/push_subscriptions?${qs}`, {
    headers: {
      'apikey': SUPABASE_SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    },
  });
  return res.json();
}

async function sendPush(subscription: any, payload: object) {
  try {
    await webpush.sendNotification({
      endpoint: subscription.endpoint,
      keys: { p256dh: subscription.p256dh, auth: subscription.auth },
    }, JSON.stringify(payload));
  } catch (e) {
    console.error('Push failed:', e);
  }
}

Deno.serve(async (req: Request) => {
  const body = await req.json();
  const { type, table, record } = body;

  // ─── VISITORS ─────────────────────────────────────────────────────────────
  if (table === 'visitors') {
    if (type === 'INSERT') {
      // New visitor → notify matching resident
      const subs = await getSubscriptions({ user_type: 'eq.resident', flat_number: `eq.${record.flat_number}` });
      for (const sub of subs) {
        await sendPush(sub, {
          title: '🔔 Visitor at the Gate!',
          body: `${record.name} wants to visit you. Please approve or reject.`,
        });
      }
    } else if (type === 'UPDATE') {
      const { status, name } = record;
      if (status === 'approved' || status === 'rejected') {
        // Notify all guards
        const subs = await getSubscriptions({ user_type: 'eq.guard' });
        const title = status === 'approved' ? '✅ Visitor Approved' : '❌ Visitor Rejected';
        const msgBody = status === 'approved'
          ? `${name} has been approved. Let them in!`
          : `${name} has been rejected. Do not allow entry.`;
        for (const sub of subs) await sendPush(sub, { title, body: msgBody });
      }
    }
  }

  // ─── DELIVERIES ───────────────────────────────────────────────────────────
  if (table === 'deliveries' && type === 'INSERT') {
    // New package → notify matching resident
    const subs = await getSubscriptions({ user_type: 'eq.resident', flat_number: `eq.${record.flat_number}` });
    for (const sub of subs) {
      await sendPush(sub, {
        title: '📦 Package Arrived!',
        body: `A package from ${record.courier || 'a courier'} is waiting at the Guard's office.`,
      });
    }
  }

  // ─── ANNOUNCEMENTS ────────────────────────────────────────────────────────
  if (table === 'announcements' && type === 'INSERT') {
    // New announcement → notify ALL residents
    const subs = await getSubscriptions({ user_type: 'eq.resident' });
    for (const sub of subs) {
      await sendPush(sub, {
        title: `📢 ${record.title}`,
        body: record.message,
      });
    }
  }

  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
