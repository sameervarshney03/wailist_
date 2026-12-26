'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Bold, Code, Eye, Italic, Link2, MailCheck, Send } from 'lucide-react';
import {
  ANNOUNCEMENT_CATEGORIES,
  formatNowStamp,
  type DemoAnnouncement,
  type DemoAnnouncementCategory,
  type DemoBroadcast,
  type DemoBroadcastAudience,
  type DemoEmailLog,
  type DemoWaitlistMember,
} from '@/lib/demo/store';

interface AdminBroadcastsViewProps {
  members: DemoWaitlistMember[];
  broadcasts: DemoBroadcast[];
  senderAddress: string;
  smtpPreviewState: string;
  operatorName: string;
  onSendSimulated: (
    campaign: DemoBroadcast,
    logs: DemoEmailLog[],
    announcement?: DemoAnnouncement
  ) => void;
  onToast: (msg: string) => void;
}

export function AdminBroadcastsView({
  members,
  broadcasts,
  senderAddress,
  smtpPreviewState,
  operatorName,
  onSendSimulated,
  onToast,
}: AdminBroadcastsViewProps) {
  const [title, setTitle] = useState('Early Access Wave Update');
  const [subject, setSubject] = useState('SearchEngine Update: Development Progress');
  const [category, setCategory] = useState<DemoAnnouncementCategory>('Development Progress');
  const [audience, setAudience] = useState<DemoBroadcastAudience>('verified');
  const [targetRole, setTargetRole] = useState('AI Developer');
  const [body, setBody] = useState(
    'We continue refining hybrid retrieval, structured webpage slicing, and citation provenance ahead of cohort onboarding.'
  );
  const [publishToUpdates, setPublishToUpdates] = useState(true);
  const [includeUnsubscribe, setIncludeUnsubscribe] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formErr, setFormErr] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const recipients = useMemo(() => {
    return members.filter((m) => {
      if (m.status === 'Rejected') return false;
      if (audience === 'verified') return m.emailVerified;
      if (audience === 'pending') return !m.emailVerified;
      if (audience === 'invited') return m.status === 'Invited' || m.status === 'Approved';
      if (audience === 'role') return m.role === targetRole;
      return true;
    });
  }, [members, audience, targetRole]);

  const applyFormat = (before: string, after = '') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const selected = body.slice(start, end) || 'text';
    setBody(body.slice(0, start) + before + selected + after + body.slice(end));
  };

  const handleRequestSend = () => {
    setFormErr(null);
    if (title.trim().length < 3 || subject.trim().length < 3 || body.trim().length < 10) {
      setFormErr('Please complete campaign name, subject, and message body.');
      return;
    }
    if (recipients.length === 0) {
      setFormErr('No synthetic recipients match the selected audience filter.');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSend = () => {
    const stamp = formatNowStamp();
    const id = `bc-${Date.now()}`;
    const logs: DemoEmailLog[] = recipients.map((r, i) => {
      const skipped = !r.emailPreferences.announcements;
      return {
        id: `el-${Date.now()}-${i}`,
        campaignId: id,
        campaignTitle: title.trim(),
        recipientEmail: r.email,
        status: skipped ? 'skipped_unsubscribed' : 'sent',
        attempts: skipped ? 0 : 1,
        lastError: '',
        sentAt: stamp,
      };
    });
    const sentCount = logs.filter((l) => l.status === 'sent').length;
    const campaign: DemoBroadcast = {
      id,
      title: title.trim(),
      subject: subject.trim(),
      category,
      emailContent: body.trim(),
      targetAudience: audience,
      targetRole: audience === 'role' ? targetRole : '',
      recipientCount: recipients.length,
      sentCount,
      failedCount: 0,
      pendingCount: recipients.length - sentCount,
      status: 'Sent (Simulated)',
      publishToUpdates,
      includeUnsubscribe,
      completedAt: stamp,
      createdByName: operatorName,
    };

    const ann: DemoAnnouncement | undefined = publishToUpdates
      ? {
          id: `ann-${Date.now()}`,
          title: title.trim(),
          slug: title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
          shortDescription: subject.trim(),
          content: body.trim(),
          category,
          status: 'published',
          publishedAt: stamp.slice(0, 10),
          authorName: operatorName,
        }
      : undefined;

    onSendSimulated(campaign, logs, ann);
    onToast(`Simulated broadcast sent to ${sentCount} recipient(s). No real emails were sent.`);
    setConfirmOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* SMTP Status Preview Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] px-4 py-3 text-[13px]">
        <span className="inline-flex items-center gap-2 text-[var(--foreground)]">
          <MailCheck className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <strong>SMTP Status:</strong> {smtpPreviewState}
        </span>
        <span className="font-mono text-[12px] text-[var(--foreground-muted)]">
          Sender: {senderAddress}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        {/* Composer */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[17px] font-medium text-[var(--foreground)]">
              Campaign composer
            </h2>
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1 text-[12px] hover:border-[var(--accent)]"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {showPreview ? 'Hide preview' : 'Preview'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-[12.5px]">
              <span className="text-[var(--foreground-muted)]">Campaign name</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="se-input px-3 py-2 text-[13.5px]" />
            </label>
            <label className="flex flex-col gap-1 text-[12.5px]">
              <span className="text-[var(--foreground-muted)]">Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value as DemoAnnouncementCategory)} className="se-input px-3 py-2 text-[13.5px]">
                {ANNOUNCEMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1 text-[12.5px]">
            <span className="text-[var(--foreground-muted)]">Email subject</span>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} className="se-input px-3 py-2 text-[13.5px]" />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-[12.5px]">
              <span className="text-[var(--foreground-muted)]">Target audience</span>
              <select value={audience} onChange={(e) => setAudience(e.target.value as DemoBroadcastAudience)} className="se-input px-3 py-2 text-[13.5px]">
                <option value="all">All active applicants</option>
                <option value="verified">Verified members only</option>
                <option value="pending">Pending verification</option>
                <option value="invited">Invited / Approved</option>
                <option value="role">Specific role</option>
              </select>
            </label>
            {audience === 'role' ? (
              <label className="flex flex-col gap-1 text-[12.5px]">
                <span className="text-[var(--foreground-muted)]">Role</span>
                <select value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className="se-input px-3 py-2 text-[13.5px]">
                  {(['AI Developer', 'Agent Builder', 'Startup Founder', 'Researcher', 'Product Engineer'] as const).map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="flex items-end">
                <div className="w-full rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3.5 py-2 font-mono text-[12.5px] text-[var(--accent)]">
                  Estimated recipients: {recipients.length}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[12.5px] text-[var(--foreground-muted)]">Message body</span>
              <div className="flex items-center gap-1">
                <button type="button" aria-label="Bold" onClick={() => applyFormat('**', '**')} className="cursor-pointer rounded border border-[var(--border)] p-1 hover:border-[var(--accent)]"><Bold className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label="Italic" onClick={() => applyFormat('_', '_')} className="cursor-pointer rounded border border-[var(--border)] p-1 hover:border-[var(--accent)]"><Italic className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label="Code" onClick={() => applyFormat('`', '`')} className="cursor-pointer rounded border border-[var(--border)] p-1 hover:border-[var(--accent)]"><Code className="h-3.5 w-3.5" /></button>
                <button type="button" aria-label="Insert link" onClick={() => applyFormat('[', '](https://leedfintech.in)')} className="cursor-pointer rounded border border-[var(--border)] p-1 hover:border-[var(--accent)]"><Link2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <textarea
              ref={textareaRef}
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="se-input w-full resize-y px-3 py-2.5 text-[13.5px]"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-[13px]">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={publishToUpdates} onChange={(e) => setPublishToUpdates(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
              Also publish to /updates
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={includeUnsubscribe} onChange={(e) => setIncludeUnsubscribe(e.target.checked)} className="h-4 w-4 accent-[var(--accent)]" />
              Include unsubscribe note
            </label>
          </div>

          {formErr && <p role="alert" className="text-[13px] text-[var(--error)]">{formErr}</p>}

          <button
            type="button"
            onClick={handleRequestSend}
            className="btn-primary-gloss inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-[14px] font-medium text-white"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Send Simulated Campaign ({recipients.length})
          </button>
        </section>

        {/* Email Preview + History */}
        <div className="flex flex-col gap-5">
          {showPreview && (
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5 space-y-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                Email preview
              </p>
              <p className="font-body text-[12.5px] text-[var(--foreground-muted)]">From: {senderAddress}</p>
              <p className="font-display text-[16px] font-medium text-[var(--foreground)]">{subject || 'Untitled'}</p>
              <div className="mt-2 whitespace-pre-wrap border-t border-[var(--border)] pt-3 text-[13.5px] leading-[1.6] text-[var(--foreground-secondary)]">
                {body}
              </div>
              {includeUnsubscribe && (
                <p className="border-t border-[var(--border)] pt-2.5 text-[11.5px] text-[var(--foreground-muted)]">
                  Manage email preferences from your SearchEngine account dashboard.
                </p>
              )}
            </section>
          )}

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
            <h2 className="font-display text-[16px] font-medium text-[var(--foreground)]">
              Campaign history
            </h2>
            <ul className="mt-3 divide-y divide-[var(--border)]">
              {broadcasts.map((b) => (
                <li key={b.id} className="py-3 text-[13px]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-[var(--foreground)]">{b.title}</p>
                    <span className="shrink-0 rounded-full bg-[var(--success)]/12 px-2 py-0.5 font-mono text-[10.5px] text-[var(--success)]">
                      {b.sentCount}/{b.recipientCount}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[12px] text-[var(--foreground-muted)]">
                    {b.completedAt ?? 'Draft'} · {b.targetAudience}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Confirm Simulated Send Modal */}
      {confirmOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--glass-border)] bg-[var(--surface)] p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-[18px] font-medium text-[var(--foreground)]">
              Confirm simulated send
            </h3>
            <p className="text-[13.5px] text-[var(--foreground-secondary)]">
              Queue simulated campaign <strong>{title}</strong> for <strong>{recipients.length}</strong> synthetic recipient(s)?
              No real emails will be transmitted.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmOpen(false)} className="cursor-pointer rounded-xl border border-[var(--border)] px-4 py-2 text-[13px]">Cancel</button>
              <button type="button" onClick={handleConfirmSend} className="cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2 text-[13px] font-medium text-white">Send (Simulated)</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
