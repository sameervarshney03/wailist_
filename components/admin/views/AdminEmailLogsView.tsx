'use client';

import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { DemoEmailLog, DemoEmailLogStatus } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

interface AdminEmailLogsViewProps {
  logs: DemoEmailLog[];
  smtpPreviewState: string;
}

export function AdminEmailLogsView({ logs, smtpPreviewState }: AdminEmailLogsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DemoEmailLogStatus>('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (statusFilter !== 'ALL' && l.status !== statusFilter) return false;
      if (q && !`${l.recipientEmail} ${l.campaignTitle} ${l.lastError}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [logs, search, statusFilter]);

  const badge = (s: DemoEmailLogStatus) => {
    if (s === 'sent') return 'bg-[var(--success)]/12 text-[var(--success)]';
    if (s === 'failed') return 'bg-[var(--error)]/12 text-[var(--error)]';
    if (s === 'skipped_unsubscribed') return 'bg-[var(--foreground-muted)]/15 text-[var(--foreground-secondary)]';
    return 'bg-[var(--accent-amber)]/15 text-[var(--accent-amber)]';
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--foreground-muted)]" aria-hidden="true" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search recipient or campaign..." className="se-input w-full py-2 pl-9 pr-3 text-[13.5px]" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'ALL' | DemoEmailLogStatus)} style={{ width: 'auto' }} className="se-input min-w-[160px] px-3 py-2 text-[13px]">
            <option value="ALL">All statuses</option>
            <option value="sent">sent</option>
            <option value="failed">failed</option>
            <option value="pending">pending</option>
            <option value="skipped_unsubscribed">skipped_unsubscribed</option>
          </select>
        </div>
        <span className="font-mono text-[11.5px] text-[var(--foreground-muted)]">{smtpPreviewState}</span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--glass-background)]">
        <table className="w-full min-w-[700px] text-left text-[13px]">
          <thead className="border-b border-[var(--border)] font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
            <tr>
              <th className="px-4 py-3">Recipient</th>
              <th className="px-4 py-3">Campaign</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Attempts</th>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-[var(--foreground-muted)]">No matching email delivery logs.</td></tr>
            ) : (
              filtered.map((l) => (
                <tr key={l.id} className="hover:bg-[var(--glass-subtle)]">
                  <td className="px-4 py-3 font-mono text-[12px] text-[var(--foreground)]">{l.recipientEmail}</td>
                  <td className="px-4 py-3 text-[var(--foreground-secondary)]">{l.campaignTitle}</td>
                  <td className="px-4 py-3"><span className={cn('rounded-full px-2.5 py-0.5 font-mono text-[11px]', badge(l.status))}>{l.status}</span></td>
                  <td className="px-4 py-3 font-mono tabular-nums">{l.attempts}</td>
                  <td className="px-4 py-3 font-mono text-[12px] text-[var(--foreground-muted)]">{l.sentAt}</td>
                  <td className="px-4 py-3 text-[12px] text-[var(--foreground-muted)]">{l.lastError || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
