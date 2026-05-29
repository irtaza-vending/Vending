// app/components/Charts.js
'use client';

import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, PolarAngleAxis,
} from 'recharts';

const COLORS = {
  accent: '#e8ff3a',
  violet: '#7c5cff',
  success: '#3ae8a0',
  danger: '#ff5c7c',
  warn: '#ffb23a',
  grid: '#23232f',
  muted: '#6b6b80',
};

function TipBox({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="panel px-3 py-2 text-xs">
      <div className="mb-1 text-muted">{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="inline-block h-2 w-2" style={{ background: p.color }} />
          <span className="text-white">{p.name}</span>
          <span className="ml-auto font-mono text-white">{p.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

export function VolumeArea({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="gEmail" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.accent} stopOpacity={0.5} />
            <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gSms" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.violet} stopOpacity={0.5} />
            <stop offset="100%" stopColor={COLORS.violet} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={COLORS.grid} strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: COLORS.muted, fontSize: 10 }} tickLine={false} axisLine={{ stroke: COLORS.grid }} minTickGap={24} />
        <YAxis tick={{ fill: COLORS.muted, fontSize: 10 }} tickLine={false} axisLine={false} />
        <Tooltip content={<TipBox />} />
        <Area type="monotone" dataKey="emailSent" name="Email" stroke={COLORS.accent} strokeWidth={2} fill="url(#gEmail)" />
        <Area type="monotone" dataKey="smsSent" name="SMS" stroke={COLORS.violet} strokeWidth={2} fill="url(#gSms)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function FunnelBars({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid stroke={COLORS.grid} strokeDasharray="2 4" horizontal={false} />
        <XAxis type="number" tick={{ fill: COLORS.muted, fontSize: 10 }} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="stage" tick={{ fill: '#e7e7ef', fontSize: 11 }} tickLine={false} axisLine={false} width={86} />
        <Tooltip content={<TipBox />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="value" name="Count" fill={COLORS.accent} radius={[0, 2, 2, 0]} barSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function EngagementLines({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid stroke={COLORS.grid} strokeDasharray="2 4" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: COLORS.muted, fontSize: 10 }} tickLine={false} axisLine={{ stroke: COLORS.grid }} minTickGap={24} />
        <YAxis tick={{ fill: COLORS.muted, fontSize: 10 }} tickLine={false} axisLine={false} />
        <Tooltip content={<TipBox />} />
        <Line type="monotone" dataKey="emailOpened" name="Opens" stroke={COLORS.success} strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="emailClicked" name="Clicks" stroke={COLORS.warn} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function RateGauge({ value, label, color = COLORS.accent }) {
  const data = [{ name: label, value, fill: color }];
  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={150}>
        <RadialBarChart innerRadius="72%" outerRadius="100%" data={data} startAngle={90} endAngle={-270}>
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar background={{ fill: COLORS.grid }} dataKey="value" cornerRadius={2} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-semibold text-white">{value}%</span>
        <span className="text-[10px] uppercase tracking-widest text-muted">{label}</span>
      </div>
    </div>
  );
}
