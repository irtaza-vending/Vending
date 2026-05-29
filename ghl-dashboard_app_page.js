// app/page.js
'use client';

import { useEffect, useState } from 'react';
import {
  Mail, MessageSquare, Send, CheckCircle2, Eye, MousePointerClick,
  Users, AlertTriangle, Activity, RefreshCw,
} from 'lucide-react';
import StatCard from './components/StatCard';
import { VolumeArea, FunnelBars, EngagementLines, RateGauge } from './components/Charts';

const RANGES = [7, 14, 30, 90];

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState(null);
  const [contacts, setContacts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  async function load(d = days) {
    setLoading(true);
    setErr(null);
    try {
      const [s, c] = await Promise.all([
        fetch(`/api/stats?days=${d}`).then((r) => r.json()),
        fetch('/api/contacts').then((r) => r.json()),
      ]);
      setStats(s.fallback || s);
      setContacts(c.fallback || c);
      if (s.error) setErr(s.error);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(days); /* eslint-disable-next-line */ }, [days]);

  const fmt = (n) => (n ?? 0).toLocaleString();
  const demo = stats?.demo;

  const emailFunnel = stats
    ? [
        { stage: 'Sent', value: stats.email.sent },
        { stage: 'Delivered', value: stats.email.delivered },
        { stage: 'Opened', value: stats.email.opened },
        { stage: 'Clicked', value: stats.email.clicked },
        { stage: 'Replied', value: stats.email.replied },
      ]
    : [];

  return (
    <main className="relative z-10 mx-auto max-w-7xl px-5 py-8 md:px-8">
      {/* Header */}
      <header className="mb-8 flex flex-col gap-4 border-b border-edge pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-muted">
            <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-success" />
            {demo ? 'Demo data · connect GHL to go live' : 'Live · GoHighLevel'}
          </div>
          <h1 className="mt-2 font-display text-5xl font-black leading-none tracking-tight text-white">
            Signal<span className="text-accent">.</span>
          </h1>
          <p className="mt-2 max-w-md text-sm text-muted">
            Email &amp; SMS performance across your location — delivery, engagement, and reach.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex overflow-hidden border border-edge">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setDays(r)}
                className={`px-3 py-2 text-xs transition-colors ${
                  days === r ? 'bg-accent text-ink' : 'text-muted hover:text-white'
                }`}
              >
                {r}d
              </button>
            ))}
          </div>
          <button
            onClick={() => load(days)}
            className="flex items-center gap-2 border border-edge px-3 py-2 text-xs text-muted transition-colors hover:text-accent"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </header>

      {err && (
        <div className="mb-6 flex items-center gap-2 border border-danger/40 bg-danger/5 px-4 py-3 text-xs text-danger">
          <AlertTriangle size={14} /> API error: {err} — showing fallback data.
        </div>
      )}

      {!stats ? (
        <div className="grid h-64 place-items-center text-muted">Loading signal…</div>
      ) : (
        <>
          {/* Top KPI row */}
          <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Emails Sent" value={fmt(stats.email.sent)} sub={`${stats.email.deliveryRate}% delivered`} accent="accent" delay={0} icon={Mail} />
            <StatCard label="SMS Sent" value={fmt(stats.sms.sent)} sub={`${stats.sms.deliveryRate}% delivered`} accent="violet" delay={60} icon={MessageSquare} />
            <StatCard label="Email Open Rate" value={`${stats.email.openRate}%`} sub={`${fmt(stats.email.opened)} opens`} accent="success" delay={120} icon={Eye} />
            <StatCard label="SMS Reply Rate" value={`${stats.sms.replyRate}%`} sub={`${fmt(stats.sms.replied)} replies`} accent="warn" delay={180} icon={MessageSquare} />
          </section>

          {/* Volume chart */}
          <section className="mt-6 panel rise p-6" style={{ animationDelay: '220ms' }}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl text-white">Send Volume</h2>
              <div className="flex items-center gap-4 text-xs text-muted">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-accent" />Email</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-accent2" />SMS</span>
              </div>
            </div>
            <VolumeArea data={stats.series} />
          </section>

          {/* Funnel + engagement */}
          <section className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="panel rise p-6" style={{ animationDelay: '260ms' }}>
              <h2 className="mb-4 font-display text-xl text-white">Email Funnel</h2>
              <FunnelBars data={emailFunnel} />
            </div>
            <div className="panel rise p-6" style={{ animationDelay: '300ms' }}>
              <h2 className="mb-4 font-display text-xl text-white">Engagement Over Time</h2>
              <EngagementLines data={stats.series} />
            </div>
          </section>

          {/* Rate gauges */}
          <section className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="panel rise p-5" style={{ animationDelay: '340ms' }}>
              <RateGauge value={stats.email.deliveryRate} label="Email Deliv." color="#e8ff3a" />
            </div>
            <div className="panel rise p-5" style={{ animationDelay: '380ms' }}>
              <RateGauge value={stats.email.clickRate} label="Click Rate" color="#3ae8a0" />
            </div>
            <div className="panel rise p-5" style={{ animationDelay: '420ms' }}>
              <RateGauge value={stats.sms.deliveryRate} label="SMS Deliv." color="#7c5cff" />
            </div>
            <div className="panel rise p-5" style={{ animationDelay: '460ms' }}>
              <RateGauge value={stats.email.failRate} label="Fail Rate" color="#ff5c7c" />
            </div>
          </section>

          {/* Contacts / reach */}
          {contacts && (
            <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <StatCard label="Total Contacts" value={fmt(contacts.total)} accent="violet" delay={500} icon={Users} />
              <StatCard label="With Email" value={fmt(contacts.withEmail)} sub={`${fmt(contacts.reachableEmail)} reachable`} accent="accent" delay={540} icon={Mail} />
              <StatCard label="With Phone" value={fmt(contacts.withPhone)} accent="success" delay={580} icon={MessageSquare} />
              <StatCard label="DND / Opted Out" value={fmt(contacts.dnd)} accent="danger" delay={620} icon={AlertTriangle} />
            </section>
          )}

          {/* Raw breakdown table */}
          <section className="mt-6 panel rise overflow-x-auto p-6" style={{ animationDelay: '660ms' }}>
            <h2 className="mb-4 font-display text-xl text-white">Channel Breakdown</h2>
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-muted">
                <tr className="border-b border-edge">
                  <th className="py-2">Metric</th>
                  <th className="py-2 text-right text-accent">Email</th>
                  <th className="py-2 text-right text-accent2">SMS</th>
                </tr>
              </thead>
              <tbody className="text-white">
                {[
                  ['Sent', 'sent'], ['Delivered', 'delivered'], ['Opened', 'opened'],
                  ['Clicked', 'clicked'], ['Replied', 'replied'], ['Failed', 'failed'],
                  ['Bounced', 'bounced'], ['Inbound', 'inbound'],
                ].map(([label, key]) => (
                  <tr key={key} className="border-b border-edge/50">
                    <td className="py-2 text-muted">{label}</td>
                    <td className="py-2 text-right font-mono">{fmt(stats.email[key])}</td>
                    <td className="py-2 text-right font-mono">{fmt(stats.sms[key])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <footer className="mt-10 flex items-center justify-between border-t border-edge pt-6 text-[11px] text-muted">
            <span>Scanned {fmt(stats.conversationsScanned)} conversations · last {days} days</span>
            <span className="flex items-center gap-1.5"><Activity size={12} /> GHL Signal v1.0</span>
          </footer>
        </>
      )}
    </main>
  );
}
