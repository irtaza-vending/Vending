// lib/ghl.js
// GoHighLevel API v2 client. Handles auth, pagination, and rate limits.

const GHL_BASE = 'https://services.leadconnectorhq.com';
const API_VERSION = '2021-07-28';

function headers() {
  const token = process.env.GHL_API_KEY;
  if (!token) throw new Error('GHL_API_KEY is not set');
  return {
    Authorization: `Bearer ${token}`,
    Version: API_VERSION,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

function locationId() {
  const id = process.env.GHL_LOCATION_ID;
  if (!id) throw new Error('GHL_LOCATION_ID is not set');
  return id;
}

async function ghlFetch(path, params = {}) {
  const url = new URL(`${GHL_BASE}${path}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });

  let attempt = 0;
  while (attempt < 4) {
    const res = await fetch(url.toString(), { headers: headers(), cache: 'no-store' });
    if (res.status === 429) {
      // rate limited — back off
      const wait = Math.min(1000 * 2 ** attempt, 8000);
      await new Promise((r) => setTimeout(r, wait));
      attempt++;
      continue;
    }
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`GHL ${res.status} on ${path}: ${body}`);
    }
    return res.json();
  }
  throw new Error(`GHL rate limit exceeded on ${path}`);
}

// --- Conversations / Messages ---------------------------------------------

// Search conversations for the location. Returns list with last message info.
export async function searchConversations({ limit = 100, startAfterDate, lastMessageType } = {}) {
  return ghlFetch('/conversations/search', {
    locationId: locationId(),
    limit,
    startAfterDate,
    lastMessageType, // e.g. TYPE_EMAIL, TYPE_SMS
  });
}

// Get all messages within a single conversation.
export async function getMessages(conversationId, { limit = 100 } = {}) {
  return ghlFetch(`/conversations/${conversationId}/messages`, { limit });
}

// --- Contacts ---------------------------------------------------------------

export async function searchContacts({ limit = 100, startAfter, startAfterId } = {}) {
  return ghlFetch('/contacts/', {
    locationId: locationId(),
    limit,
    startAfter,
    startAfterId,
  });
}

// --- Aggregation helpers ----------------------------------------------------

// Pull conversations and classify messages into email / sms buckets with
// delivery + engagement stats. GHL message statuses include:
// delivered, sent, read, opened, clicked, undelivered, failed, bounced, etc.
export async function collectMessageStats({ days = 30 } = {}) {
  const since = Date.now() - days * 24 * 60 * 60 * 1000;

  // Page through conversations.
  let conversations = [];
  let cursor;
  for (let page = 0; page < 10; page++) {
    const data = await searchConversations({ limit: 100, startAfterDate: cursor });
    const batch = data.conversations || [];
    conversations = conversations.concat(batch);
    if (batch.length < 100) break;
    const last = batch[batch.length - 1];
    cursor = last?.lastMessageDate || last?.dateUpdated;
    if (!cursor) break;
  }

  const buckets = {
    email: emptyChannel(),
    sms: emptyChannel(),
  };
  const daily = {}; // date -> { email:{sent,..}, sms:{...} }

  // Limit message fetches to keep within rate budget.
  const toScan = conversations.slice(0, 200);

  for (const convo of toScan) {
    let messages = [];
    try {
      const m = await getMessages(convo.id);
      messages = m?.messages?.messages || m?.messages || [];
    } catch (e) {
      continue;
    }

    for (const msg of messages) {
      const ts = new Date(msg.dateAdded || msg.dateCreated || convo.lastMessageDate).getTime();
      if (ts < since) continue;

      const channel = classifyChannel(msg);
      if (!channel) continue;

      const dayKey = new Date(ts).toISOString().slice(0, 10);
      daily[dayKey] = daily[dayKey] || { email: emptyChannel(), sms: emptyChannel() };

      tallyMessage(buckets[channel], msg);
      tallyMessage(daily[dayKey][channel], msg);
    }
  }

  const series = Object.keys(daily)
    .sort()
    .map((date) => ({
      date,
      emailSent: daily[date].email.sent,
      emailDelivered: daily[date].email.delivered,
      emailOpened: daily[date].email.opened,
      emailClicked: daily[date].email.clicked,
      smsSent: daily[date].sms.sent,
      smsDelivered: daily[date].sms.delivered,
    }));

  return {
    range: { days, since: new Date(since).toISOString() },
    conversationsScanned: toScan.length,
    email: withRates(buckets.email),
    sms: withRates(buckets.sms),
    series,
  };
}

function emptyChannel() {
  return {
    total: 0,
    sent: 0,
    delivered: 0,
    opened: 0,
    clicked: 0,
    replied: 0,
    failed: 0,
    bounced: 0,
    inbound: 0,
    outbound: 0,
  };
}

function classifyChannel(msg) {
  const t = (msg.messageType || msg.type || '').toUpperCase();
  if (t.includes('EMAIL')) return 'email';
  if (t.includes('SMS') || t.includes('TEXT')) return 'sms';
  return null;
}

function tallyMessage(b, msg) {
  b.total++;
  const dir = (msg.direction || '').toLowerCase();
  if (dir === 'inbound') b.inbound++;
  else b.outbound++;

  const status = (msg.status || '').toLowerCase();
  if (['sent', 'delivered', 'read', 'opened', 'clicked'].includes(status)) b.sent++;
  if (['delivered', 'read', 'opened', 'clicked'].includes(status)) b.delivered++;
  if (['opened', 'read', 'clicked'].includes(status)) b.opened++;
  if (status === 'clicked') b.clicked++;
  if (['failed', 'undelivered'].includes(status)) b.failed++;
  if (status === 'bounced') b.bounced++;
  if (dir === 'inbound') b.replied++;
}

function withRates(b) {
  const pct = (n, d) => (d > 0 ? +((n / d) * 100).toFixed(1) : 0);
  return {
    ...b,
    deliveryRate: pct(b.delivered, b.sent),
    openRate: pct(b.opened, b.delivered),
    clickRate: pct(b.clicked, b.delivered),
    replyRate: pct(b.replied, b.outbound),
    failRate: pct(b.failed + b.bounced, b.sent),
  };
}

export async function collectContactStats() {
  let contacts = [];
  let startAfter, startAfterId;
  for (let page = 0; page < 5; page++) {
    const data = await searchContacts({ limit: 100, startAfter, startAfterId });
    const batch = data.contacts || [];
    contacts = contacts.concat(batch);
    const meta = data.meta || {};
    if (batch.length < 100) break;
    startAfter = meta.startAfter;
    startAfterId = meta.startAfterId;
    if (!startAfter) break;
  }

  const total = contacts.length;
  const withEmail = contacts.filter((c) => c.email).length;
  const withPhone = contacts.filter((c) => c.phone).length;
  const dnd = contacts.filter((c) => c.dnd).length;

  return { total, withEmail, withPhone, dnd, reachableEmail: withEmail - dnd };
}
