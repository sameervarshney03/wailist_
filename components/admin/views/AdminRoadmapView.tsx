'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from 'lucide-react';
import {
  ROADMAP_STATUSES,
  type DemoRoadmapMilestone,
  type DemoRoadmapStatus,
} from '@/lib/demo/store';
import { cn } from '@/lib/utils';

interface AdminRoadmapViewProps {
  milestones: DemoRoadmapMilestone[];
  onUpdate: (updater: (prev: DemoRoadmapMilestone[]) => DemoRoadmapMilestone[]) => void;
  onLog: (action: string, entityId: string, details: string) => void;
  onToast: (msg: string) => void;
}

export function AdminRoadmapView({
  milestones,
  onUpdate,
  onLog,
  onToast,
}: AdminRoadmapViewProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [phaseLabel, setPhaseLabel] = useState('Phase 07');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<DemoRoadmapStatus>('Planned');
  const [deleteTarget, setDeleteTarget] = useState<DemoRoadmapMilestone | null>(null);

  const sorted = useMemo(
    () => [...milestones].sort((a, b) => a.displayOrder - b.displayOrder),
    [milestones]
  );

  const move = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const copy = [...sorted];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    const reordered = copy.map((m, i) => ({ ...m, displayOrder: i + 1 }));
    onUpdate(() => reordered);
    onToast('Reordered milestones (reflected on /roadmap preview).');
  };

  const patchField = (id: string, patch: Partial<DemoRoadmapMilestone>) => {
    onUpdate((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const id = `rm-${Date.now()}`;
    onUpdate((prev) => [
      ...prev,
      {
        id,
        phaseLabel: phaseLabel.trim() || `Phase ${prev.length + 1}`,
        title: title.trim(),
        description: description.trim(),
        status,
        expectedDate: status,
        displayOrder: prev.length + 1,
        isPublished: false,
      },
    ]);
    onLog('Added roadmap milestone', id, title.trim());
    onToast('Milestone created as draft.');
    setTitle('');
    setDescription('');
    setShowAdd(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    onUpdate((prev) =>
      prev
        .filter((m) => m.id !== deleteTarget.id)
        .map((m, i) => ({ ...m, displayOrder: i + 1 }))
    );
    onLog('Deleted roadmap milestone', deleteTarget.id, deleteTarget.title);
    onToast('Milestone deleted.');
    setDeleteTarget(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <p className="text-[13.5px] text-[var(--foreground-secondary)]">
          Changes save locally and update the public <Link href="/roadmap" className="text-[var(--accent)] hover:underline">/roadmap</Link> preview immediately.
        </p>
        <div className="flex items-center gap-2">
          <Link href="/roadmap" className="glass-frosted inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-[13px] hover:border-[var(--accent)]">
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Public Preview
          </Link>
          <button type="button" onClick={() => setShowAdd((p) => !p)} className="btn-primary-gloss inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-[13px] font-medium text-white">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Milestone
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--glass-background)] p-5 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input value={phaseLabel} onChange={(e) => setPhaseLabel(e.target.value)} placeholder="Phase label" className="se-input px-3 py-2 text-[13.5px]" />
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Milestone title" className="se-input px-3 py-2 text-[13.5px]" />
            <select value={status} onChange={(e) => setStatus(e.target.value as DemoRoadmapStatus)} className="se-input px-3 py-2 text-[13.5px]">
              {ROADMAP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Milestone summary..." className="se-input w-full px-3 py-2 text-[13.5px]" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="cursor-pointer rounded-xl border border-[var(--border)] px-4 py-2 text-[13px]">Cancel</button>
            <button type="submit" className="cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2 text-[13px] font-medium text-white">Create</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {sorted.map((m, idx) => (
          <div key={m.id} className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11.5px] text-[var(--foreground-muted)]">#{m.displayOrder}</span>
                <input
                  value={m.phaseLabel}
                  onChange={(e) => patchField(m.id, { phaseLabel: e.target.value })}
                  style={{ width: 'auto' }}
                  className="se-input max-w-[110px] px-2.5 py-1 font-mono text-[12px]"
                />
                <select
                  value={m.status}
                  onChange={(e) => {
                    const nextStatus = e.target.value as DemoRoadmapStatus;
                    patchField(m.id, { status: nextStatus });
                    onLog('Updated roadmap status', m.id, `${m.title} → ${nextStatus}`);
                  }}
                  style={{ width: 'auto' }}
                  className="se-input min-w-[130px] px-2.5 py-1 text-[12.5px]"
                >
                  {ROADMAP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" disabled={idx === 0} onClick={() => move(idx, -1)} aria-label="Move up" className="cursor-pointer rounded-lg border border-[var(--border)] p-1.5 disabled:opacity-35"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" disabled={idx === sorted.length - 1} onClick={() => move(idx, 1)} aria-label="Move down" className="cursor-pointer rounded-lg border border-[var(--border)] p-1.5 disabled:opacity-35"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button
                  type="button"
                  onClick={() => patchField(m.id, { isPublished: !m.isPublished })}
                  className={cn(
                    'cursor-pointer rounded-lg px-2.5 py-1 font-mono text-[11px] font-medium',
                    m.isPublished
                      ? 'bg-[var(--success)]/12 text-[var(--success)]'
                      : 'bg-[var(--foreground-muted)]/15 text-[var(--foreground-secondary)]'
                  )}
                >
                  {m.isPublished ? 'Published' : 'Draft'}
                </button>
                <button type="button" onClick={() => setDeleteTarget(m)} aria-label={`Delete ${m.title}`} className="cursor-pointer rounded-lg border border-[var(--error)]/35 p-1.5 text-[var(--error)]"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
            <input value={m.title} onChange={(e) => patchField(m.id, { title: e.target.value })} className="se-input w-full px-3 py-2 font-medium text-[14.5px]" />
            <textarea rows={2} value={m.description} onChange={(e) => patchField(m.id, { description: e.target.value })} className="se-input w-full resize-y px-3 py-2 text-[13.5px]" />
          </div>
        ))}
      </div>

      {deleteTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--glass-border)] bg-[var(--surface)] p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-[18px] font-medium text-[var(--foreground)]">Delete milestone?</h3>
            <p className="text-[13.5px] text-[var(--foreground-secondary)]">Remove <strong>{deleteTarget.title}</strong> from the roadmap?</p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="cursor-pointer rounded-xl border border-[var(--border)] px-4 py-2 text-[13px]">Cancel</button>
              <button type="button" onClick={confirmDelete} className="cursor-pointer rounded-xl bg-[var(--error)] px-4 py-2 text-[13px] font-medium text-white">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
