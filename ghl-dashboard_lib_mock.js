// lib/mock.js
// Generates realistic-looking demo data when GHL credentials are absent,
// so the dashboard renders on first deploy.

function seedRand(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function mockStats(days = 30) {
  const rand = seedRand(42);
  const series = [];
  let cumEmailSent = 0;
  let cumSmsSent = 0;

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const date = d.toISOString().slice(0, 10);
    const weekend = [0, 6].includes(d.getDay());
    const base = weekend ? 0.5 : 1;

    const emailSent = Math.round((180 + rand() * 220) * base);
    const emailDelivered = Math.round(emailSent * (0.92 + rand() * 0.06));
    const emailOpened = Math.round(emailDelivered * (0.34 + rand() * 0.18));
    const emailClicked = Math.round(emailOpened * (0.12 + rand() * 0.1));

    const smsSent = Math.round((90 + rand() * 130) * base);
    const smsDelivered = Math.round(smsSent * (0.95 + rand() * 0.04));

    cumEmailSent += emailSent;
    cumSmsSent += smsSent;

    series.push({
      date,
      emailSent,
      emailDelivered,
      emailOpened,
      emailClicked,
      smsSent,
      smsDelivered,
    });
  }

  const sum = (k) => series.reduce((a, b) => a + b[k], 0);
  const emailSent = sum('emailSent');
  const emailDelivered = sum('emailDelivered');
  const emailOpened = sum('emailOpened');
  const emailClicked = sum('emailClicked');
  const smsSent = sum('smsSent');
  const smsDelivered = sum('smsDelivered');

  const pct = (n, d) => (d > 0 ? +((n / d) * 100).toFixed(1) : 0);

  return {
    demo: true,
    range: { days },
    conversationsScanned: 1240,
    email: {
      total: emailSent,
      sent: emailSent,
      delivered: emailDelivered,
      opened: emailOpened,
      clicked: emailClicked,
      replied: Math.round(emailOpened * 0.08),
      failed: emailSent - emailDelivered,
      bounced: Math.round(emailSent * 0.012),
      outbound: emailSent,
      inbound: Math.round(emailOpened * 0.08),
      deliveryRate: pct(emailDelivered, emailSent),
      openRate: pct(emailOpened, emailDelivered),
      clickRate: pct(emailClicked, emailDelivered),
      replyRate: 8.0,
      failRate: pct(emailSent - emailDelivered, emailSent),
    },
    sms: {
      total: smsSent,
      sent: smsSent,
      delivered: smsDelivered,
      opened: 0,
      clicked: 0,
      replied: Math.round(smsSent * 0.21),
      failed: smsSent - smsDelivered,
      bounced: 0,
      outbound: smsSent,
      inbound: Math.round(smsSent * 0.21),
      deliveryRate: pct(smsDelivered, smsSent),
      openRate: 0,
      clickRate: 0,
      replyRate: 21.0,
      failRate: pct(smsSent - smsDelivered, smsSent),
    },
    series,
  };
}

export function mockContacts() {
  return { demo: true, total: 8420, withEmail: 7980, withPhone: 6210, dnd: 340, reachableEmail: 7640 };
}
