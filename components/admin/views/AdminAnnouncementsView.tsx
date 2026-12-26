'use client';

import React, { useMemo, useState } from 'react';
import { Eye, Plus, Search, Trash2 } from 'lucide-react';
import {
  ANNOUNCEMENT_CATEGORIES,
  formatNowStamp,
  type DemoAnnouncement,
  type DemoAnnouncementCategory,
  type DemoAnnouncementStatus,
} from '@/lib/demo/store';
import { cn } from '@/lib/utils';

interface AdminAnnouncementsViewProps {
  announcements: DemoAnnouncement[];
  operatorName: string;
  onUpdate: (updater: (prev: DemoAnnouncement[]) => DemoAnnouncement[]) => void;
  onLog: (action: string, entityId: string, details: string) => void;
  onToast: (msg: string) => void;
}

export function AdminAnnouncementsView({
  announcements,
  operatorName,
  onUpdate,
  onLog,
  onToast,
}: AdminAnnouncementsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DemoAnnouncementStatus>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [shortDesc, setShortDesc] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<DemoAnnouncementCategory>('Product Update');
  const [status, setStatus] = useState<DemoAnnouncementStatus>('draft');
  const [previewItem, setPreviewItem] = useState<DemoAnnouncement | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DemoAnnouncement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return announcements.filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (q && !`${a.title} ${a.shortDescription} ${a.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [announcements, search, statusFilter]);

  const startNew = () => {
    setEditingId('new');
    setTitle('');
    setShortDesc('');
    setContent('');
    setCategory('Product Update');
    setStatus('draft');
  };

  const startEdit = (a: DemoAnnouncement) => {
    setEditingId(a.id);
    setTitle(a.title);
    setShortDesc(a.shortDescription);
    setContent(a.content);
    setCategory(a.category);
    setStatus(a.status);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const today = formatNowStamp().slice(0, 10);
    const slug = title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (editingId === 'new') {
      const id = `ann-${Date.now()}`;
      onUpdate((prev) => [
        {
          id,
          title: title.trim(),
          slug,
          shortDescription: shortDesc.trim(),
          content: content.trim(),
          category,
          status,
          publishedAt: status === 'published' ? today : null,
          authorName: operatorName,
        },
        ...prev,
      ]);
      onLog('Created announcement', id, title.trim());
      onToast('Announcement created in demo store.');
    } else if (editingId) {
      onUpdate((prev) =>
        prev.map((a) =>
          a.id === editingId
            ? {
                ...a,
                title: title.trim(),
                slug,
                shortDescription: shortDesc.trim(),
                content: content.trim(),
                category,
                status,
                publishedAt: status === 'published' ? a.publishedAt ?? today : null,
              }
            : a
        )
      );
      onLog('Updated announcement', editingId, title.trim());
      onToast('Announcement updated.');
    }
    setEditingId(null);
  };

  const togglePublish = (a: DemoAnnouncement) => {
    const nextStatus: DemoAnnouncementStatus = a.status === 'published' ? 'draft' : 'published';
    onUpdate((prev) =>
      prev.map((item) =>
        item.id === a.id
          ? {
              ...item,
              status: nextStatus,
              publishedAt: nextStatus === 'published' ? item.publishedAt ?? formatNowStamp().slice(0, 10) : null,
            }
          : item
      )
    );
    onLog(nextStatus === 'published' ? 'Published announcement' : 'Unpublished announcement', a.id, a.title);
    onToast(nextStatus === 'published' ? 'Published to /updates preview.' : 'Moved back to draft.');
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    onUpdate((prev) => prev.filter((a) => a.id !== deleteTarget.id));
    onLog('Deleted announcement', deleteTarget.id, deleteTarget.title);
    onToast('Announcement removed from demo store.');
    setDeleteTarget(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--foreground-muted)]" aria-hidden="true" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search announcements..." className="se-input w-full py-2 pl-9 pr-3 text-[13.5px]" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'ALL' | DemoAnnouncementStatus)} style={{ width: 'auto' }} className="se-input min-w-[140px] px-3 py-2 text-[13px]">
            <option value="ALL">All states</option>
            <option value="published">published</option>
            <option value="scheduled">scheduled</option>
            <option value="draft">draft</option>
          </select>
        </div>
        <button type="button" onClick={startNew} className="btn-primary-gloss inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-[13.5px] font-medium text-white">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Announcement
        </button>
      </div>

      {editingId && (
        <form onSubmit={handleSave} className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--glass-background)] p-5 space-y-3">
          <h2 className="font-display text-[17px] font-medium text-[var(--foreground)]">
            {editingId === 'new' ? 'Create announcement' : 'Edit announcement'}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Announcement title" className="se-input sm:col-span-2 px-3 py-2 text-[13.5px]" />
            <select value={category} onChange={(e) => setCategory(e.target.value as DemoAnnouncementCategory)} className="se-input px-3 py-2 text-[13.5px]">
              {ANNOUNCEMENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <input value={shortDesc} onChange={(e) => setShortDesc(e.target.value)} placeholder="Short description" className="se-input w-full px-3 py-2 text-[13.5px]" />
          <textarea rows={4} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Full update content..." className="se-input w-full resize-y px-3 py-2 text-[13.5px]" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select value={status} onChange={(e) => setStatus(e.target.value as DemoAnnouncementStatus)} style={{ width: 'auto' }} className="se-input min-w-[140px] px-3 py-2 text-[13px]">
              <option value="draft">draft</option>
              <option value="scheduled">scheduled</option>
              <option value="published">published</option>
            </select>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditingId(null)} className="cursor-pointer rounded-xl border border-[var(--border)] px-4 py-2 text-[13px]">Cancel</button>
              <button type="submit" className="cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2 text-[13px] font-medium text-white">Save</button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((a) => (
          <article key={a.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--accent)]">{a.category}</span>
                <span className={cn('rounded-full px-2.5 py-0.5 font-mono text-[10.5px]', a.status === 'published' ? 'bg-[var(--success)]/12 text-[var(--success)]' : 'bg-[var(--accent-amber)]/15 text-[var(--accent-amber)]')}>
                  {a.status}
                </span>
              </div>
              <h3 className="mt-2 font-display text-[17.5px] font-medium text-[var(--foreground)]">{a.title}</h3>
              <p className="mt-1 text-[13.5px] text-[var(--foreground-secondary)]">{a.shortDescription}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3 text-[12.5px]">
              <span className="font-mono text-[11.5px] text-[var(--foreground-muted)]">{a.publishedAt ?? 'Unpublished'}</span>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setPreviewItem(a)} className="cursor-pointer rounded-lg border border-[var(--border)] px-2.5 py-1 hover:border-[var(--accent)]"><Eye className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => startEdit(a)} className="cursor-pointer rounded-lg border border-[var(--border)] px-2.5 py-1 hover:border-[var(--accent)]">Edit</button>
                <button type="button" onClick={() => togglePublish(a)} className="cursor-pointer rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 font-medium text-[var(--accent)]">
                  {a.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button type="button" onClick={() => setDeleteTarget(a)} aria-label={`Delete ${a.title}`} className="cursor-pointer rounded-lg border border-[var(--error)]/35 p-1 text-[var(--error)] hover:bg-[var(--error)]/10"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {previewItem && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs" onClick={() => setPreviewItem(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl border border-[var(--glass-border)] bg-[var(--surface)] p-6 shadow-2xl space-y-3">
            <span className="font-mono text-[11px] uppercase text-[var(--accent)]">{previewItem.category} · {previewItem.status}</span>
            <h3 className="font-display text-[22px] font-medium text-[var(--foreground)]">{previewItem.title}</h3>
            <p className="text-[14.5px] leading-[1.65] text-[var(--foreground-secondary)]">{previewItem.content}</p>
            <div className="flex justify-end pt-2">
              <button type="button" onClick={() => setPreviewItem(null)} className="cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2 text-[13px] font-medium text-white">Close Preview</button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--glass-border)] bg-[var(--surface)] p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-[18px] font-medium text-[var(--foreground)]">Delete announcement?</h3>
            <p className="text-[13.5px] text-[var(--foreground-secondary)]">Remove <strong>{deleteTarget.title}</strong> from this demo session?</p>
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
