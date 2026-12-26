'use client';

import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DemoBroadcast, DemoWaitlistMember } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

type RangeDays = 7 | 30 | 90 | 365;

const COLORS = ['#3b82f6', '#6366f1', '#60a5fa', '#818cf8', '#93c5fd'];

const TREND_SERIES: Record<RangeDays, Array<{ label: string; registrations: number; verified: number }>> = {
  7: [
    { label: 'Day 1', registrations: 4, verified: 3 },
    { label: 'Day 2', registrations: 7, verified: 6 },
    { label: 'Day 3', registrations: 5, verified: 4 },
    { label: 'Day 4', registrations: 9, verified: 7 },
    { label: 'Day 5', registrations: 6, verified: 5 },
    { label: 'Day 6', registrations: 8, verified: 7 },
    { label: 'Today', registrations: 11, verified: 9 },
  ],
  30: [
    { label: 'Wk 1', registrations: 18, verified: 14 },
    { label: 'Wk 2', registrations: 29, verified: 24 },
    { label: 'Wk 3', registrations: 41, verified: 34 },
    { label: 'Wk 4', registrations: 37, verified: 31 },
  ],
  90: [
    { label: 'Oct', registrations: 64, verified: 51 },
    { label: 'Nov', registrations: 108, verified: 89 },
    { label: 'Dec', registrations: 142, verified: 121 },
  ],
  365: [
    { label: 'Q1', registrations: 38, verified: 30 },
    { label: 'Q2', registrations: 92, verified: 76 },
    { label: 'Q3', registrations: 145, verified: 122 },
    { label: 'Q4', registrations: 314, verified: 261 },
  ],
};

interface AdminAnalyticsViewProps {
  members: DemoWaitlistMember[];
  broadcasts: DemoBroadcast[];
}

export function AdminAnalyticsView({ members, broadcasts }: AdminAnalyticsViewProps) {
  const [range, setRange] = useState<RangeDays>(30);

  const scaleFactor = range === 7 ? 0.55 : range === 30 ? 1 : range === 90 ? 1.8 : 2.6;

  const verificationData = useMemo(() => {
    const verified = members.filter((m) => m.emailVerified).length;
    const pending = members.filter((m) => !m.emailVerified && m.status !== 'Rejected').length;
    const rejected = members.filter((m) => m.status === 'Rejected').length;
    return [
      { status: 'Verified', count: Math.max(1, Math.round(verified * scaleFactor)) },
      { status: 'Pending / Review', count: Math.max(1, Math.round(pending * scaleFactor)) },
      { status: 'Rejected', count: Math.round(rejected * scaleFactor) },
    ];
  }, [members, scaleFactor]);

  const roleData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of members) counts.set(m.role, (counts.get(m.role) ?? 0) + 1);
    return Array.from(counts.entries()).map(([role, count]) => ({
      role,
      count: Math.max(1, Math.round(count * scaleFactor)),
    }));
  }, [members, scaleFactor]);

  const useCaseData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of members) counts.set(m.useCase, (counts.get(m.useCase) ?? 0) + 1);
    return Array.from(counts.entries()).map(([name, value], idx) => ({
      name,
      value: Math.max(1, Math.round(value * scaleFactor)),
      color: COLORS[idx % COLORS.length],
    }));
  }, [members, scaleFactor]);

  const inviteStats = useMemo(() => {
    const invited = members.filter((m) => m.status === 'Invited').length;
    const approved = members.filter((m) => m.status === 'Approved').length;
    const waiting = members.filter((m) => m.status === 'Verified' || m.status === 'Under Review').length;
    return { invited, approved, waiting };
  }, [members]);

  const broadcastMetrics = useMemo(() => {
    const targeted = broadcasts.reduce((s, b) => s + b.recipientCount, 0);
    const sent = broadcasts.reduce((s, b) => s + b.sentCount, 0);
    const failed = broadcasts.reduce((s, b) => s + b.failedCount, 0);
    const pending = broadcasts.reduce((s, b) => s + b.pendingCount, 0);
    return { targeted, sent, failed, pending };
  }, [broadcasts]);

  const tooltipStyle = {
    backgroundColor: '#0d131f',
    border: '1px solid rgba(147,197,253,0.22)',
    borderRadius: '10px',
    fontSize: '12px',
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Range Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-body text-[13.5px] text-[var(--foreground-secondary)]">
          Windowed synthetic cohort analytics (updates dynamically with waitlist &amp; campaign actions).
        </p>
        <div
          role="tablist"
          aria-label="Analytics date range"
          className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--glass-subtle)] p-1"
        >
          {([7, 30, 90, 365] as const).map((d) => (
            <button
              key={d}
              type="button"
              role="tab"
              aria-selected={range === d}
              onClick={() => setRange(d)}
              className={cn(
                'cursor-pointer rounded-lg px-3 py-1 font-mono text-[12px] font-medium transition-colors',
                range === d
                  ? 'bg-[var(--accent)] text-white'
                  : 'text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
              )}
            >
              {d === 365 ? '1Y' : `${d}D`}
            </button>
          ))}
        </div>
      </div>

      {/* Invitation & Broadcast Delivery KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {[
          { label: 'Invited', value: inviteStats.invited },
          { label: 'Approved', value: inviteStats.approved },
          { label: 'In Review / Waiting', value: inviteStats.waiting },
          { label: 'Broadcast Targeted', value: broadcastMetrics.targeted },
          { label: 'Emails Sent (Sim)', value: broadcastMetrics.sent },
          { label: 'Delivery Failed (Sim)', value: broadcastMetrics.failed },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
              {k.label}
            </p>
            <p className="mt-1.5 font-display text-[26px] font-medium leading-none text-[var(--foreground)] tabular-nums">
              {k.value}
            </p>
          </div>
        ))}
      </div>

      {/* Registration Trends + Verification Breakdown */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
          <h2 className="font-display text-[16px] font-medium text-[var(--foreground)]">
            Registration trends ({range === 365 ? '1Y' : `${range}D`})
          </h2>
          <div className="mt-4 h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TREND_SERIES[range]}>
                <defs>
                  <linearGradient id="seAnaArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="registrations" stroke="#3b82f6" strokeWidth={2} fill="url(#seAnaArea)" />
                <Area type="monotone" dataKey="verified" stroke="#818cf8" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
          <h2 className="font-display text-[16px] font-medium text-[var(--foreground)]">
            Verification breakdown
          </h2>
          <div className="mt-4 h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={verificationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Role Distribution + Use-Case Distribution */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
          <h2 className="font-display text-[16px] font-medium text-[var(--foreground)]">
            Role distribution
          </h2>
          <div className="mt-4 h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roleData} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis type="category" dataKey="role" width={115} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
          <h2 className="font-display text-[16px] font-medium text-[var(--foreground)]">
            Use-case distribution
          </h2>
          <div className="mt-4 h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={useCaseData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {useCaseData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11.5px] text-[var(--foreground-secondary)]">
            {useCaseData.map((item) => (
              <span key={item.name} className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                {item.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
