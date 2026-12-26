'use client';

import React, { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ArrowUpDown,
  BarChart3,
  Download,
  ExternalLink,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Search,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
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
import { useAuth } from '@/components/AuthContext';
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher';
import { clearDemoSession, getDemoSession, isDemoModeEnabled } from '@/lib/demo/config';
import { DEMO_ACTIVITY_LOG, DEMO_OVERVIEW_TOTALS } from '@/lib/demo/admin';
import {
  DEMO_ROLE_DISTRIBUTION,
  DEMO_SIGNUP_TRENDS,
  DEMO_USE_CASE_DISTRIBUTION,
} from '@/lib/demo/analytics';
import { DEMO_ADMIN_PROFILE } from '@/lib/demo/users';
import { DEMO_WAITLIST_ROWS, type DemoWaitlistRow } from '@/lib/demo/waitlist';
import { cn } from '@/lib/utils';

type AdminTab =
  | 'overview'
  | 'waitlist'
  | 'invitations'
  | 'analytics'
  | 'users'
  | 'activity'
  | 'settings';

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function AdminDashboardView() {
  const router = useRouter();
  const { user, isAdmin, loading, signOutAdmin } = useAuth();
  const isDemo = useSyncExternalStore(
    () => () => {},
    () => (isDemoModeEnabled() ? getDemoSession()?.role === 'admin' : false),
    () => false
  );
  const hydrated = useSyncExternalStore(() => () => {}, () => true, () => false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Local synthetic demo table state (never mutates production data!)
  const [rows, setRows] = useState<DemoWaitlistRow[]>(DEMO_WAITLIST_ROWS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Verified' | 'Pending' | 'Invited' | 'Access Granted'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [pageIdx, setPageIdx] = useState(0);
  const [selectedRow, setSelectedRow] = useState<DemoWaitlistRow | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    row: DemoWaitlistRow;
    action: 'verify' | 'invite' | 'grant';
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated || loading) return;
    if (!isDemo && (!user || !isAdmin)) {
      router.replace('/admin/login');
    }
  }, [hydrated, loading, isDemo, user, isAdmin, router]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (q && !`${r.name} ${r.email} ${r.organization} ${r.role}`.toLowerCase().includes(q)) {
          return false;
        }
        if (statusFilter === 'Verified' && r.verificationStatus !== 'Verified') return false;
        if (statusFilter === 'Pending' && r.verificationStatus !== 'Pending') return false;
        if (statusFilter === 'Invited' && r.invitationStatus !== 'Invited') return false;
        if (statusFilter === 'Access Granted' && r.invitationStatus !== 'Access Granted') return false;
        if (dateFrom && r.joinedDate < dateFrom) return false;
        return true;
      })
      .sort((a, b) => (sortDir === 'asc' ? a.position - b.position : b.position - a.position));
  }, [rows, search, statusFilter, dateFrom, sortDir]);

  const pageSize = 6;
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(pageIdx, pageCount - 1);
  const pagedRows = filteredRows.slice(safePage * pageSize, safePage * pageSize + pageSize);

  if (!hydrated || (loading && !isDemo) || (!isDemo && (!user || !isAdmin))) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)] text-[var(--foreground-secondary)]">
        <p className="font-body text-[14px]">Verifying operator access…</p>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'waitlist', label: 'Waitlist Members', icon: Users },
    { id: 'invitations', label: 'Invitations', icon: Mail },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: UserCheck },
    { id: 'activity', label: 'Activity Log', icon: Activity },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSignOut = async () => {
    if (isDemo) {
      clearDemoSession();
      router.replace('/admin/login');
      return;
    }
    await signOutAdmin();
    router.replace('/admin/login');
  };

  const handleExportCsv = () => {
    const headers = [
      'Position',
      'Name',
      'Email',
      'Role',
      'Organization',
      'Joined Date',
      'Verification',
      'Invitation',
    ];
    const csvLines = [
      headers.map(escapeCsvCell).join(','),
      ...filteredRows.map((r) =>
        [
          r.position,
          r.name,
          r.email,
          r.role,
          r.organization,
          r.joinedDate,
          r.verificationStatus,
          r.invitationStatus,
        ]
          .map(escapeCsvCell)
          .join(',')
      ),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'searchengine-demo-waitlist.csv';
    a.click();
    URL.revokeObjectURL(url);
    setToast('Exported synthetic demo CSV (no production records).');
  };

  const executeSimulatedAction = () => {
    if (!confirmAction) return;
    const { row, action } = confirmAction;
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== row.id) return r;
        if (action === 'verify') return { ...r, verificationStatus: 'Verified' };
        if (action === 'invite') return { ...r, verificationStatus: 'Verified', invitationStatus: 'Invited' };
        return { ...r, verificationStatus: 'Verified', invitationStatus: 'Access Granted' };
      })
    );
    setSelectedRow((prev) => {
      if (!prev || prev.id !== row.id) return prev;
      if (action === 'verify') return { ...prev, verificationStatus: 'Verified' };
      if (action === 'invite') return { ...prev, verificationStatus: 'Verified', invitationStatus: 'Invited' };
      return { ...prev, verificationStatus: 'Verified', invitationStatus: 'Access Granted' };
    });
    setToast(`Simulated ${action} applied locally to ${row.email}.`);
    setConfirmAction(null);
  };

  const renderOverview = () => (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { label: 'Total Registrations', value: DEMO_OVERVIEW_TOTALS.totalRegistrations },
          { label: 'Verified Members', value: DEMO_OVERVIEW_TOTALS.verifiedMembers },
          { label: 'Pending Verification', value: DEMO_OVERVIEW_TOTALS.pendingVerification },
          { label: 'Invitations Sent', value: DEMO_OVERVIEW_TOTALS.invitationsSent },
          { label: 'Access Granted', value: DEMO_OVERVIEW_TOTALS.accessGranted },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-4"
          >
            <p className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
              {kpi.label}
            </p>
            <p className="mt-1.5 font-display text-[28px] font-medium leading-none tracking-[-0.03em] text-[var(--foreground)] tabular-nums">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
          <h2 className="font-display text-[16px] font-medium text-[var(--foreground)]">
            Signup trends (illustrative demo data)
          </h2>
          <div className="mt-4 h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DEMO_SIGNUP_TRENDS}>
                <defs>
                  <linearGradient id="seDemoArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d131f',
                    border: '1px solid rgba(147,197,253,0.2)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#seDemoArea)"
                />
                <Area
                  type="monotone"
                  dataKey="verified"
                  stroke="#818cf8"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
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
                <Pie
                  data={DEMO_USE_CASE_DISTRIBUTION}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={76}
                  paddingAngle={3}
                >
                  {DEMO_USE_CASE_DISTRIBUTION.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d131f',
                    border: '1px solid rgba(147,197,253,0.2)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11.5px] text-[var(--foreground-secondary)]">
            {DEMO_USE_CASE_DISTRIBUTION.map((item) => (
              <span key={item.name} className="inline-flex items-center gap-1.5 truncate">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="truncate">{item.name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
          <h2 className="font-display text-[16px] font-medium text-[var(--foreground)]">
            Role distribution
          </h2>
          <div className="mt-4 h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMO_ROLE_DISTRIBUTION} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis type="category" dataKey="role" width={110} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d131f',
                    border: '1px solid rgba(147,197,253,0.2)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[16px] font-medium text-[var(--foreground)]">
              Recent registrations
            </h2>
            <button
              type="button"
              onClick={() => setTab('waitlist')}
              className="cursor-pointer font-mono text-[11.5px] text-[var(--accent)] hover:underline"
            >
              View all →
            </button>
          </div>
          <ul className="mt-3 divide-y divide-[var(--border)]">
            {rows.slice(0, 5).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-[13.5px]">
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--foreground)]">{r.name}</p>
                  <p className="truncate font-mono text-[11.5px] text-[var(--foreground-muted)]">
                    {r.email}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[12px] text-[var(--accent)] tabular-nums">
                  #{r.position}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  const renderWaitlistTable = () => (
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
            placeholder="Search name, email, role, org..."
            className="se-input w-full py-2 pl-9 pr-3 text-[13.5px]"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as typeof statusFilter);
            setPageIdx(0);
          }}
          style={{ width: 'auto' }}
          className="se-input min-w-[160px] px-3 py-2 text-[13px]"
        >
          <option value="all">All statuses</option>
          <option value="Verified">Verified</option>
          <option value="Pending">Pending verification</option>
          <option value="Invited">Invited</option>
          <option value="Access Granted">Access Granted</option>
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
          className="se-input min-w-[155px] px-3 py-2 text-[13px]"
        />

        <button
          type="button"
          onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
          className="glass-frosted inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border)] px-3 py-2 text-[13px] text-[var(--foreground)] hover:border-[var(--accent)]"
        >
          <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Queue {sortDir === 'asc' ? '↑' : '↓'}</span>
        </button>

        <button
          type="button"
          onClick={handleExportCsv}
          className="btn-primary-gloss inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-[13px] font-medium text-white"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--glass-background)]">
        <table className="w-full min-w-[780px] text-left text-[13px]">
          <thead className="border-b border-[var(--border)] font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
            <tr>
              <th className="px-4 py-3">Pos</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Organization</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Verification</th>
              <th className="px-4 py-3">Invitation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {pagedRows.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-[var(--foreground-muted)]">
                  No demo records match your current filters.
                </td>
              </tr>
            ) : (
              pagedRows.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => setSelectedRow(r)}
                  className="cursor-pointer transition-colors hover:bg-[var(--glass-subtle)]"
                >
                  <td className="px-4 py-3 font-mono font-medium text-[var(--accent)] tabular-nums">
                    #{r.position}
                  </td>
                  <td className="px-4 py-3 font-medium text-[var(--foreground)]">{r.name}</td>
                  <td className="px-4 py-3 font-mono text-[12px] text-[var(--foreground-secondary)]">
                    {r.email}
                  </td>
                  <td className="px-4 py-3 text-[var(--foreground-secondary)]">{r.role}</td>
                  <td className="px-4 py-3 text-[var(--foreground-secondary)]">{r.organization}</td>
                  <td className="px-4 py-3 font-mono text-[12px] text-[var(--foreground-muted)]">
                    {r.joinedDate}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 font-mono text-[11px]',
                        r.verificationStatus === 'Verified'
                          ? 'bg-[var(--success)]/12 text-[var(--success)]'
                          : 'bg-[var(--accent-amber)]/15 text-[var(--accent-amber)]'
                      )}
                    >
                      {r.verificationStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent)]">
                      {r.invitationStatus}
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
        <span>
          Showing {pagedRows.length} of {filteredRows.length} synthetic records
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
            className="cursor-pointer rounded-lg border border-[var(--border)] px-3 py-1 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="font-mono tabular-nums">
            {safePage + 1} / {pageCount}
          </span>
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
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--background)] text-[var(--foreground)]">
      {/* Compact Responsive Sidebar */}
      <aside className="w-full lg:w-60 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border)] bg-[var(--background-secondary)] flex flex-col justify-between p-4">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]">
                <Search className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-[14px] font-medium leading-none text-[var(--foreground)]">
                  SearchEngine
                </p>
                <p className="mt-0.5 font-mono text-[10.5px] text-[var(--accent)]">
                  Admin Console
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen((p) => !p)}
              aria-label="Toggle admin sidebar"
              className="lg:hidden rounded-lg border border-[var(--border)] p-2 text-[var(--foreground)] cursor-pointer"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>

          <nav
            aria-label="Admin dashboard navigation"
            className={cn(mobileNavOpen ? 'flex' : 'hidden', 'lg:flex flex-col gap-1')}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={cn(
                    'flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left font-body text-[13.5px] transition-colors',
                    active
                      ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                      : 'text-[var(--foreground-secondary)] hover:bg-[var(--glass-subtle)] hover:text-[var(--foreground)]'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <Link
              href="/"
              className="mt-2 flex items-center gap-2.5 rounded-xl px-3 py-2 font-body text-[12.5px] text-[var(--foreground-muted)] hover:text-[var(--foreground)]"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Public Website</span>
            </Link>
          </nav>
        </div>

        <div
          className={cn(
            mobileNavOpen ? 'flex' : 'hidden',
            'lg:flex flex-col gap-2 border-t border-[var(--border)] pt-4'
          )}
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="truncate font-body text-[12.5px] font-medium text-[var(--foreground)]">
                {isDemo ? DEMO_ADMIN_PROFILE.name : user?.displayName || 'Operator'}
              </p>
              <p className="truncate font-mono text-[10.5px] text-[var(--foreground-muted)]">
                {isDemo ? DEMO_ADMIN_PROFILE.email : user?.email || ''}
              </p>
            </div>
            <ThemeSwitcher />
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 font-body text-[13px] text-[var(--error)] hover:bg-[var(--error)]/10"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-7 max-w-7xl w-full flex flex-col gap-5">
        {isDemo && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-4 py-2.5 font-body text-[13px] text-[var(--foreground)]"
          >
            <span className="inline-flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>
                <strong>Demo Mode</strong> — Synthetic preview data only. Actions never send emails
                or mutate production records.
              </span>
            </span>
          </div>
        )}

        <header className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-[24px] font-medium tracking-[-0.025em] text-[var(--foreground)] capitalize">
            {tab === 'waitlist' ? 'Waitlist Members' : tab === 'activity' ? 'Activity Log' : tab}
          </h1>
          <span className="font-mono text-[11.5px] text-[var(--foreground-muted)]">
            {isDemo ? 'Isolated synthetic dataset' : 'Live operator session'}
          </span>
        </header>

        {toast && (
          <div
            role="status"
            className="rounded-xl border border-[var(--success)]/40 bg-[var(--success)]/10 px-4 py-2.5 font-body text-[13px] text-[var(--success)]"
          >
            {toast}
          </div>
        )}

        {tab === 'overview' && renderOverview()}
        {tab === 'waitlist' && renderWaitlistTable()}
        {tab === 'invitations' && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
            <p className="mb-4 font-body text-[14px] text-[var(--foreground-secondary)]">
              Simulated cohort invitations — use the Waitlist Members table to test inviting or
              granting access locally.
            </p>
            <ul className="divide-y divide-[var(--border)]">
              {rows
                .filter((r) => r.invitationStatus !== 'Waiting')
                .map((r) => (
                  <li key={r.id} className="flex items-center justify-between py-3 text-[13.5px]">
                    <div>
                      <p className="font-medium text-[var(--foreground)]">{r.name}</p>
                      <p className="font-mono text-[12px] text-[var(--foreground-muted)]">{r.email}</p>
                    </div>
                    <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent)]">
                      {r.invitationStatus}
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        )}
        {tab === 'analytics' && renderOverview()}
        {tab === 'users' && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
            <ul className="divide-y divide-[var(--border)]">
              {rows
                .filter((r) => r.verificationStatus === 'Verified')
                .map((r) => (
                  <li key={r.id} className="flex items-center justify-between py-3 text-[13.5px]">
                    <div>
                      <p className="font-medium text-[var(--foreground)]">{r.name}</p>
                      <p className="font-mono text-[12px] text-[var(--foreground-muted)]">
                        {r.email} · {r.role}
                      </p>
                    </div>
                    <span className="font-mono text-[11.5px] text-[var(--success)]">Verified</span>
                  </li>
                ))}
            </ul>
          </div>
        )}
        {tab === 'activity' && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
            <ul className="divide-y divide-[var(--border)]">
              {DEMO_ACTIVITY_LOG.map((entry) => (
                <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[13.5px]">
                  <div>
                    <p className="text-[var(--foreground)]">
                      <strong>{entry.actor}</strong> — {entry.action}
                    </p>
                    <p className="font-mono text-[11.5px] text-[var(--foreground-muted)]">
                      Target: {entry.target}
                    </p>
                  </div>
                  <span className="font-mono text-[11.5px] text-[var(--foreground-muted)]">
                    {entry.timestamp}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {tab === 'settings' && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-6 space-y-3 text-[14px] text-[var(--foreground-secondary)]">
            <p className="font-display text-[17px] font-medium text-[var(--foreground)]">
              Console configuration
            </p>
            <p>
              Demo Mode is isolated to non-production builds or deployments where{' '}
              <code className="rounded bg-[var(--glass-subtle)] px-1.5 py-0.5 font-mono text-[12px]">
                NEXT_PUBLIC_DEMO_MODE=true
              </code>{' '}
              is explicitly configured. Production endpoints must verify real operator JWTs or
              server-side session cookies.
            </p>
          </div>
        )}
      </main>

      {/* Member Detail Drawer */}
      {selectedRow && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
          onClick={() => setSelectedRow(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-sm flex-col justify-between border-l border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[12px] text-[var(--accent)]">
                    Position #{selectedRow.position}
                  </p>
                  <h3 className="font-display text-[21px] font-medium text-[var(--foreground)]">
                    {selectedRow.name}
                  </h3>
                  <p className="font-mono text-[12px] text-[var(--foreground-muted)]">
                    {selectedRow.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRow(null)}
                  aria-label="Close drawer"
                  className="cursor-pointer rounded-lg border border-[var(--border)] p-1.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <dl className="space-y-2.5 border-t border-[var(--border)] pt-4 text-[13.5px]">
                <div><dt className="text-[var(--foreground-muted)] text-[12px]">Role</dt><dd>{selectedRow.role}</dd></div>
                <div><dt className="text-[var(--foreground-muted)] text-[12px]">Organization</dt><dd>{selectedRow.organization}</dd></div>
                <div><dt className="text-[var(--foreground-muted)] text-[12px]">Use Case</dt><dd>{selectedRow.useCase}</dd></div>
                <div><dt className="text-[var(--foreground-muted)] text-[12px]">Joined Date</dt><dd className="font-mono">{selectedRow.joinedDate}</dd></div>
                <div><dt className="text-[var(--foreground-muted)] text-[12px]">Verification</dt><dd>{selectedRow.verificationStatus}</dd></div>
                <div><dt className="text-[var(--foreground-muted)] text-[12px]">Invitation</dt><dd>{selectedRow.invitationStatus}</dd></div>
              </dl>
            </div>

            <div className="flex flex-col gap-2 border-t border-[var(--border)] pt-4">
              <button
                type="button"
                onClick={() => setConfirmAction({ row: selectedRow, action: 'verify' })}
                className="cursor-pointer rounded-xl border border-[var(--border)] px-4 py-2 text-[13.5px] font-medium hover:border-[var(--accent)]"
              >
                Mark Verified (Simulated)
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction({ row: selectedRow, action: 'invite' })}
                className="cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2 text-[13.5px] font-medium text-white"
              >
                Send Invitation (Simulated)
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction({ row: selectedRow, action: 'grant' })}
                className="cursor-pointer rounded-xl border border-[var(--success)]/50 px-4 py-2 text-[13.5px] font-medium text-[var(--success)]"
              >
                Grant Access (Simulated)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog for Simulated Actions */}
      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[var(--glass-border)] bg-[var(--surface)] p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-[18px] font-medium text-[var(--foreground)]">
              Confirm simulated action
            </h3>
            <p className="font-body text-[13.5px] text-[var(--foreground-secondary)]">
              Apply simulated <strong>{confirmAction.action}</strong> to{' '}
              <span className="font-mono">{confirmAction.row.email}</span>? No real email will be
              sent and no production data is affected.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="cursor-pointer rounded-xl border border-[var(--border)] px-4 py-2 text-[13.5px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeSimulatedAction}
                className="cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2 text-[13.5px] font-medium text-white"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
