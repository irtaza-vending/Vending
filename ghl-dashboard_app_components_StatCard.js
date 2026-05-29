// app/components/StatCard.js
'use client';

export default function StatCard({ label, value, sub, accent = 'accent', delay = 0, icon: Icon }) {
  const accentMap = {
    accent: 'text-accent',
    violet: 'text-accent2',
    success: 'text-success',
    danger: 'text-danger',
    warn: 'text-warn',
  };
  return (
    <div
      className="panel rise relative overflow-hidden p-5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <span className="text-[11px] uppercase tracking-[0.18em] text-muted">{label}</span>
        {Icon && <Icon size={16} className={accentMap[accent]} strokeWidth={1.6} />}
      </div>
      <div className="mt-3 font-display text-4xl font-semibold leading-none text-white">
        {value}
      </div>
      {sub && <div className={`mt-2 text-xs ${accentMap[accent]}`}>{sub}</div>}
      <div className={`absolute bottom-0 left-0 h-[2px] w-full bg-current opacity-40 ${accentMap[accent]}`} />
    </div>
  );
}
