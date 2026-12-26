'use client';

import React, { useState } from 'react';
import { MailCheck, RotateCcw, Save } from 'lucide-react';
import type { DemoPlatformSettings } from '@/lib/demo/store';

interface AdminSettingsViewProps {
  settings: DemoPlatformSettings;
  onSave: (next: DemoPlatformSettings) => void;
  onToast: (msg: string) => void;
}

export function AdminSettingsView({ settings, onSave, onToast }: AdminSettingsViewProps) {
  const [draft, setDraft] = useState<DemoPlatformSettings>(settings);

  const pct = Math.min(100, Math.round((draft.dailyEmailsSent / Math.max(1, draft.dailyQuotaLimit)) * 100));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onToast('Settings saved for this demo session.');
  };

  const handleReset = () => {
    setDraft(settings);
    onToast('Reverted unsaved changes.');
  };

  return (
    <form onSubmit={handleSave} className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Operator Profile */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5 space-y-4">
        <h2 className="font-display text-[17px] font-medium text-[var(--foreground)]">
          Operator profile
        </h2>
        <label className="flex flex-col gap-1 text-[12.5px]">
          <span className="text-[var(--foreground-muted)]">Display name</span>
          <input
            value={draft.operatorName}
            onChange={(e) => setDraft((p) => ({ ...p, operatorName: e.target.value }))}
            className="se-input px-3 py-2 text-[14px]"
          />
        </label>
        <label className="flex flex-col gap-1 text-[12.5px]">
          <span className="text-[var(--foreground-muted)]">Operator email</span>
          <input
            value={draft.operatorEmail}
            disabled
            className="se-input px-3 py-2 text-[14px] opacity-70"
          />
        </label>
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--glass-subtle)] px-4 py-3 text-[13.5px]">
          <span>Registration spike alerts</span>
          <input
            type="checkbox"
            checked={draft.notifyOnSpike}
            onChange={(e) => setDraft((p) => ({ ...p, notifyOnSpike: e.target.checked }))}
            className="h-4 w-4 accent-[var(--accent)]"
          />
        </label>
      </section>

      {/* Email & Quota Settings */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5 space-y-4">
        <h2 className="font-display text-[17px] font-medium text-[var(--foreground)]">
          Email &amp; SMTP preview
        </h2>
        <label className="flex flex-col gap-1 text-[12.5px]">
          <span className="text-[var(--foreground-muted)]">Sender email address</span>
          <input
            type="email"
            value={draft.senderAddress}
            onChange={(e) => setDraft((p) => ({ ...p, senderAddress: e.target.value }))}
            className="se-input px-3 py-2 text-[14px]"
          />
        </label>
        <label className="flex flex-col gap-1 text-[12.5px]">
          <span className="text-[var(--foreground-muted)]">Daily email quota limit</span>
          <input
            type="number"
            min={100}
            value={draft.dailyQuotaLimit}
            onChange={(e) => setDraft((p) => ({ ...p, dailyQuotaLimit: Math.max(100, Number(e.target.value) || 100) }))}
            className="se-input px-3 py-2 font-mono text-[14px]"
          />
        </label>
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[12px] text-[var(--foreground-secondary)]">
            <span>Daily consumption (simulated)</span>
            <span className="font-mono tabular-nums">{draft.dailyEmailsSent} / {draft.dailyQuotaLimit} ({pct}%)</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--foreground-muted)]/15">
            <div className="h-full rounded-full bg-[var(--accent)] transition-all" style={{ width: `${Math.max(2, pct)}%` }} />
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--glass-subtle)] px-3.5 py-2.5 text-[12.5px] text-[var(--foreground-secondary)]">
          <MailCheck className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>SMTP Status: <strong>{draft.smtpPreviewState}</strong> (no credentials stored client-side)</span>
        </div>
      </section>

      <div className="lg:col-span-2 flex flex-wrap justify-end gap-2.5">
        <button type="button" onClick={handleReset} className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] px-4 py-2 text-[13.5px]">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset Changes
        </button>
        <button type="submit" className="btn-primary-gloss inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2 text-[13.5px] font-medium text-white">
          <Save className="h-4 w-4" aria-hidden="true" />
          Save Settings
        </button>
      </div>
    </form>
  );
}
