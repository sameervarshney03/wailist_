'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Download, Search, Trash2, X } from 'lucide-react';
import {
  formatNowStamp,
  type DemoWaitlistMember,
  type DemoWaitlistStatus,
} from '@/lib/demo/store';
import { cn } from '@/lib/utils';

const STATUS_OPTIONS: DemoWaitlistStatus[] = [
  'Pending',
  'Under Review',
  'Info Requested',
  'Verified',
  'Invited',
  'Approved',
  'Rejected',
];

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function badgeClass(status: DemoWaitlistStatus): string {
  if (status === 'Approved' || status === 'Verified') return 'bg-[var(--success)]/12 text-[var(--success)]';
  if (status === 'Rejected') return 'bg-[var(--error)]/12 text-[var(--error)]';
  if (status === 'Invited') return 'bg-[var(--accent-soft)] text-[var(--accent)]';
  return 'bg-[var(--accent-amber)]/15 text-[var(--accent-amber)]';
}

interface AdminWaitlistViewProps {
  members: DemoWaitlistMember[];
  operatorName: string;
  onUpdateMembers: (updater: (prev: DemoWaitlistMember[]) => DemoWaitlistMember[]) => void;
  onLog: (action: string, entityId: string, details: string) => void;
  onToast: (msg: string) => void;
}

export function AdminWaitlistView({
  members,
  operatorName,
  onUpdateMembers,
  onLog,
  onToast,
}: AdminWaitlistViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DemoWaitlistStatus>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pageIdx, setPageIdx] = useState(0);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Drawer + Edit state
  const [activeId, setActiveId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editOrg, setEditOrg] = useState('');
  const [editRole, setEditRole] = useState<DemoWaitlistMember['role']>('AI Developer');
  const [editStatus, setEditStatus] = useState<DemoWaitlistStatus>('Pending');
  const [editNotes, setEditNotes] = useState('');
  const [editRejection, setEditRejection] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DemoWaitlistMember | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members
      .filter((m) => {
        if (q && !`${m.fullName} ${m.email} ${m.referenceId} ${m.organization} ${m.role}`.toLowerCase().includes(q)) {
          return false;
        }
        if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
        if (dateFrom && m.joinedDate < dateFrom) return false;
        return true;
      })
      .sort((a, b) => (sortDir === 'asc' ? a.position - b.position : b.position - a.position));
  }, [members, search, statusFilter, dateFrom, sortDir]);

  const pageSize = 7;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(pageIdx, pageCount - 1);
  const paged = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const activeMember = useMemo(
    () => members.find((m) => m.id === activeId) ?? null,
    [members, activeId]
  );

  const openDrawer = (m: DemoWaitlistMember) => {
    setActiveId(m.id);
    setEditName(m.fullName);
    setEditOrg(m.organization);
    setEditRole(m.role);
    setEditStatus(m.status);
    setEditNotes(m.adminNotes);
    setEditRejection(m.rejectionReason);
  };

  const toggleAllVisible = () => {
    const allSelected = paged.length > 0 && paged.every((m) => selectedIds.has(m.id));
    const next = new Set(selectedIds);
    for (const m of paged) {
      if (allSelected) next.delete(m.id);
      else next.add(m.id);
    }
    setSelectedIds(next);
  };

  const toggleOne = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleBulkStatus = (nextStatus: DemoWaitlistStatus) => {
    if (selectedIds.size === 0) return;
    const count = selectedIds.size;
    const stamp = formatNowStamp();
    onUpdateMembers((prev) =>
      prev.map((m) => {
        if (!selectedIds.has(m.id)) return m;
        return {
          ...m,
          status: nextStatus,
          emailVerified:
            nextStatus === 'Verified' || nextStatus === 'Invited' || nextStatus === 'Approved'
              ? true
              : m.emailVerified,
          history: [
            {
              id: `h-${Date.now()}-${m.id}`,
              at: stamp,
              actor: operatorName,
              fromStatus: m.status,
              toStatus: nextStatus,
              note: 'Bulk status update (demo)',
            },
            ...m.history,
          ],
        };
      })
    );
    onLog('Bulk updated waitlist status', `${count} members`, `Changed to ${nextStatus}`);
    onToast(`Updated ${count} selected member(s) to ${nextStatus}.`);
    setSelectedIds(new Set());
  };

  const handleSaveDrawer = () => {
    if (!activeMember) return;
    const stamp = formatNowStamp();
    const statusChanged = editStatus !== activeMember.status;
    onUpdateMembers((prev) =>
      prev.map((m) => {
        if (m.id !== activeMember.id) return m;
        return {
          ...m,
          fullName: editName.trim() || m.fullName,
          organization: editOrg.trim(),
          role: editRole,
          status: editStatus,
          emailVerified:
            editStatus === 'Verified' || editStatus === 'Invited' || editStatus === 'Approved'
              ? true
              : m.emailVerified,
          adminNotes: editNotes,
          rejectionReason: editStatus === 'Rejected' ? editRejection : '',
          invitationSentAt:
            editStatus === 'Invited' && !m.invitationSentAt ? stamp.slice(0, 10) : m.invitationSentAt,
          history: statusChanged
            ? [
                {
                  id: `h-${Date.now()}`,
                  at: stamp,
                  actor: operatorName,
                  fromStatus: m.status,
                  toStatus: editStatus,
                  note:
                    editStatus === 'Rejected' && editRejection
                      ? editRejection
                      : editNotes || 'Updated via detail drawer',
                },
                ...m.history,
              ]
            : m.history,
        };
      })
    );
    onLog('Updated waitlist applicant', activeMember.referenceId, `${activeMember.email} → ${editStatus}`);
    onToast(`Saved changes for ${activeMember.email}.`);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onUpdateMembers((prev) => prev.filter((m) => m.id !== deleteTarget.id));
    onLog('Deleted waitlist applicant (demo)', deleteTarget.referenceId, deleteTarget.email);
    onToast(`Removed synthetic record ${deleteTarget.email}.`);
    if (activeId === deleteTarget.id) setActiveId(null);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(deleteTarget.id);
      return next;
    });
    setDeleteTarget(null);
  };

  const handleExportCsv = () => {
    const headers = ['Position', 'Ref ID', 'Name', 'Email', 'Role', 'Organization', 'Use Case', 'Joined', 'Verified', 'Status'];
    const lines = [
      headers.map(escapeCsvCell).join(','),
      ...filtered.map((m) =>
        [m.position, m.referenceId, m.fullName, m.email, m.role, m.organization, m.useCase, m.joinedDate, m.emailVerified ? 'Yes' : 'No', m.status]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'searchengine-demo-waitlist.csv';
    a.click();
    URL.revokeObjectURL(url);
    onToast('Exported synthetic demo CSV.');
  };

  const allVisibleSelected = paged.length > 0 && paged.every((m) => selectedIds.has(m.id));

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--foreground-muted)]" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPageIdx(0);
            }}
            placeholder="Search name, email, ref ID, org..."
            className="se-input w-full py-2 pl-9 pr-3 text-[13.5px]"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'ALL' | DemoWaitlistStatus);
            setPageIdx(0);
          }}
          style={{ width: 'auto' }}
          className="se-input min-w-[155px] px-3 py-2 text-[13px]"
        >
          <option value="ALL">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <input
          type="date"
          aria-label="Joined on or after"
          value={dateFrom}
          onChange={(e) => {
            setDateFrom(e.target.value);
            setPageIdx(0);
          }}
          style={{ width: 'auto' }}
          className="se-input min-w-[150px] px-3 py-2 text-[13px]"
        />

        <button
          type="button"
          onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
          className="glass-frosted inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-[13px] hover:border-[var(--accent)]"
        >
          <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
          Queue {sortDir === 'asc' ? '↑' : '↓'}
        </button>

        <button
          type="button"
          onClick={handleExportCsv}
          className="btn-primary-gloss inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-[13px] font-medium text-white"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Export CSV
        </button>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-2.5 text-[13px]">
          <span className="font-medium text-[var(--foreground)]">
            {selectedIds.size} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {(['Verified', 'Invited', 'Approved', 'Rejected'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => handleBulkStatus(st)}
                className="cursor-pointer rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)]/85 px-3 py-1 font-body text-[12.5px] font-medium hover:border-[var(--accent)]"
              >
                Mark {st}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="cursor-pointer px-2 text-[12px] text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Data Table */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--glass-background)]">
        <table className="w-full min-w-[820px] text-left text-[13px]">
          <thead className="border-b border-[var(--border)] font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  aria-label="Select all visible rows"
                  checked={allVisibleSelected}
                  onChange={toggleAllVisible}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </th>
              <th className="px-3 py-3">Pos</th>
              <th className="px-3 py-3">Applicant</th>
              <th className="px-3 py-3">Role / Org</th>
              <th className="px-3 py-3">Use Case</th>
              <th className="px-3 py-3">Joined</th>
              <th className="px-3 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {paged.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[var(--foreground-muted)]">
                  No matching demo records found.
                </td>
              </tr>
            ) : (
              paged.map((m) => (
                <tr
                  key={m.id}
                  className="transition-colors hover:bg-[var(--glass-subtle)]"
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Select ${m.email}`}
                      checked={selectedIds.has(m.id)}
                      onChange={() => toggleOne(m.id)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                  </td>
                  <td
                    onClick={() => openDrawer(m)}
                    className="cursor-pointer px-3 py-3 font-mono font-medium text-[var(--accent)] tabular-nums"
                  >
                    #{m.position}
                  </td>
                  <td onClick={() => openDrawer(m)} className="cursor-pointer px-3 py-3">
                    <p className="font-medium text-[var(--foreground)]">{m.fullName}</p>
                    <p className="font-mono text-[11.5px] text-[var(--foreground-muted)]">{m.email}</p>
                  </td>
                  <td onClick={() => openDrawer(m)} className="cursor-pointer px-3 py-3">
                    <p className="text-[var(--foreground)]">{m.role}</p>
                    <p className="text-[12px] text-[var(--foreground-muted)]">{m.organization || '—'}</p>
                  </td>
                  <td onClick={() => openDrawer(m)} className="cursor-pointer px-3 py-3 text-[var(--foreground-secondary)]">
                    {m.useCase}
                  </td>
                  <td onClick={() => openDrawer(m)} className="cursor-pointer px-3 py-3 font-mono text-[12px] text-[var(--foreground-muted)]">
                    {m.joinedDate}
                  </td>
                  <td onClick={() => openDrawer(m)} className="cursor-pointer px-3 py-3">
                    <span className={cn('rounded-full px-2.5 py-0.5 font-mono text-[11px]', badgeClass(m.status))}>
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-[12.5px] text-[var(--foreground-secondary)]">
        <span>Showing {paged.length} of {filtered.length} synthetic applicants</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
            className="cursor-pointer rounded-lg border border-[var(--border)] px-3 py-1 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="font-mono tabular-nums">{safePage + 1} / {pageCount}</span>
          <button
            type="button"
            disabled={safePage >= pageCount - 1}
            onClick={() => setPageIdx((p) => Math.min(pageCount - 1, p + 1))}
            className="cursor-pointer rounded-lg border border-[var(--border)] px-3 py-1 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {/* Applicant Detail / Edit Drawer */}
      {activeMember && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
          onClick={() => setActiveId(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-[11.5px] text-[var(--accent)]">
                    #{activeMember.position} · {activeMember.referenceId}
                  </p>
                  <h2 className="font-display text-[20px] font-medium text-[var(--foreground)]">
                    {activeMember.fullName}
                  </h2>
                  <p className="font-mono text-[12px] text-[var(--foreground-muted)]">{activeMember.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  aria-label="Close applicant drawer"
                  className="cursor-pointer rounded-lg border border-[var(--border)] p-1.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-[var(--border)] pt-4">
                <label className="flex flex-col gap-1 text-[12.5px]">
                  <span className="text-[var(--foreground-muted)]">Full name</span>
                  <input value={editName} onChange={(e) => setEditName(e.target.value)} className="se-input px-3 py-2 text-[13.5px]" />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[12.5px]">
                    <span className="text-[var(--foreground-muted)]">Organization</span>
                    <input value={editOrg} onChange={(e) => setEditOrg(e.target.value)} className="se-input px-3 py-2 text-[13.5px]" />
                  </label>
                  <label className="flex flex-col gap-1 text-[12.5px]">
                    <span className="text-[var(--foreground-muted)]">Role</span>
                    <select value={editRole} onChange={(e) => setEditRole(e.target.value as DemoWaitlistMember['role'])} className="se-input px-3 py-2 text-[13.5px]">
                      {(['AI Developer', 'Agent Builder', 'Startup Founder', 'Researcher', 'Product Engineer'] as const).map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="flex flex-col gap-1 text-[12.5px]">
                  <span className="text-[var(--foreground-muted)]">Status</span>
                  <select value={editStatus} onChange={(e) => setEditStatus(e.target.value as DemoWaitlistStatus)} className="se-input px-3 py-2 text-[13.5px]">
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
                {editStatus === 'Rejected' && (
                  <label className="flex flex-col gap-1 text-[12.5px]">
                    <span className="text-[var(--error)]">Rejection reason</span>
                    <input value={editRejection} onChange={(e) => setEditRejection(e.target.value)} placeholder="Brief reason recorded in history" className="se-input px-3 py-2 text-[13.5px]" />
                  </label>
                )}
                <label className="flex flex-col gap-1 text-[12.5px]">
                  <span className="text-[var(--foreground-muted)]">Internal admin notes</span>
                  <textarea rows={3} value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Private reviewer notes (demo only)..." className="se-input resize-y px-3 py-2 text-[13.5px]" />
                </label>
              </div>

              {/* Status History Timeline */}
              <div className="border-t border-[var(--border)] pt-4">
                <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                  Status History
                </p>
                {activeMember.history.length === 0 ? (
                  <p className="text-[12.5px] text-[var(--foreground-muted)]">No status transitions recorded yet.</p>
                ) : (
                  <ol className="space-y-3 border-l border-[var(--border)] pl-3.5">
                    {activeMember.history.map((ev) => (
                      <li key={ev.id} className="relative text-[12.5px]">
                        <span className="absolute -left-[19px] top-1.5 h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                        <p className="font-medium text-[var(--foreground)]">
                          {ev.fromStatus} → {ev.toStatus}
                        </p>
                        <p className="text-[var(--foreground-secondary)]">{ev.note}</p>
                        <p className="font-mono text-[10.5px] text-[var(--foreground-muted)]">
                          {ev.actor} · {ev.at}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
              <button
                type="button"
                onClick={() => setDeleteTarget(activeMember)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--error)]/40 px-3 py-2 text-[13px] font-medium text-[var(--error)] hover:bg-[var(--error)]/10"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </button>
              <button
                type="button"
                onClick={handleSaveDrawer}
                className="btn-primary-gloss cursor-pointer rounded-xl bg-[var(--accent)] px-5 py-2 text-[13.5px] font-medium text-white"
              >
                Save Changes
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--glass-border)] bg-[var(--surface)] p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-[18px] font-medium text-[var(--foreground)]">
              Delete synthetic applicant?
            </h3>
            <p className="text-[13.5px] text-[var(--foreground-secondary)]">
              Remove <span className="font-mono">{deleteTarget.email}</span> from this demo session?
              Real production data is never affected.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="cursor-pointer rounded-xl border border-[var(--border)] px-4 py-2 text-[13px]">
                Cancel
              </button>
              <button type="button" onClick={handleConfirmDelete} className="cursor-pointer rounded-xl bg-[var(--error)] px-4 py-2 text-[13px] font-medium text-white">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
