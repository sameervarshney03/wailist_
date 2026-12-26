'use client';

import React, { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  BarChart3,
  ExternalLink,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Mail,
  Map as MapIcon,
  Megaphone,
  Menu,
  RotateCcw,
  ScrollText,
  Search,
  Send,
  Settings,
  Users,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '@/components/AuthContext';
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher';
import { useDemoStore } from '@/components/demo/useDemoStore';
import { AdminAnalyticsView } from '@/components/admin/views/AdminAnalyticsView';
import { AdminWaitlistView } from '@/components/admin/views/AdminWaitlistView';
import { AdminBroadcastsView } from '@/components/admin/views/AdminBroadcastsView';
import { AdminEmailLogsView } from '@/components/admin/views/AdminEmailLogsView';
import { AdminAnnouncementsView } from '@/components/admin/views/AdminAnnouncementsView';
import { AdminRoadmapView } from '@/components/admin/views/AdminRoadmapView';
import { AdminSettingsView } from '@/components/admin/views/AdminSettingsView';
import { clearDemoSession, getDemoSession, isDemoModeEnabled } from '@/lib/demo/config';
import { formatNowStamp } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

type AdminTab =
  | 'dashboard'
  | 'analytics'
  | 'waitlist'
  | 'invitations'
  | 'broadcasts'
  | 'announcements'
  | 'email-logs'
  | 'roadmap'
  | 'activity'
  | 'settings';

const NAV_GROUPS: Array<{
  heading: string;
  items: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }>;
}> = [
  {
    heading: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    heading: 'Management',
    items: [
      { id: 'waitlist', label: 'Waitlist Members', icon: Users },
      { id: 'invitations', label: 'Invitations', icon: Mail },
    ],
  },
  {
    heading: 'Communication',
    items: [
      { id: 'broadcasts', label: 'Broadcasts', icon: Send },
      { id: 'announcements', label: 'Announcements', icon: Megaphone },
      { id: 'email-logs', label: 'Email Logs', icon: ScrollText },
    ],
  },
  {
    heading: 'Product',
    items: [{ id: 'roadmap', label: 'Roadmap', icon: MapIcon }],
  },
  {
    heading: 'System',
    items: [
      { id: 'activity', label: 'Activity Logs', icon: Activity },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const OVERVIEW_TREND = [
  { week: 'Nov W1', registrations: 14, verified: 11 },
  { week: 'Nov W2', registrations: 22, verified: 18 },
  { week: 'Nov W3', registrations: 31, verified: 26 },
  { week: 'Nov W4', registrations: 28, verified: 24 },
  { week: 'Dec W1', registrations: 39, verified: 33 },
  { week: 'Dec W2', registrations: 45, verified: 38 },
  { week: 'Dec W3', registrations: 52, verified: 44 },
];

const TAB_TITLES: Record<AdminTab, string> = {
  dashboard: 'Dashboard',
  analytics: 'Analytics',
  waitlist: 'Waitlist Members',
  invitations: 'Invitations',
  broadcasts: 'Broadcasts',
  announcements: 'Announcements',
  'email-logs': 'Email Logs',
  roadmap: 'Roadmap Management',
  activity: 'Activity Logs',
  settings: 'Settings',
};

export function AdminDashboardView() {
  const router = useRouter();
  const { user, isAdmin, loading, signOutAdmin } = useAuth();
  const { state, updateStore, appendActivity, resetAll } = useDemoStore();

  const isDemo = useSyncExternalStore(
    () => () => {},
    () => (isDemoModeEnabled() ? getDemoSession()?.role === 'admin' : false),
    () => false
  );
  const hydrated = useSyncExternalStore(() => () => {}, () => true, () => false);

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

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

  const kpis = useMemo(() => {
    const total = state.members.length;
    const verified = state.members.filter((m) => m.emailVerified).length;
    const pending = state.members.filter(
      (m) => m.status === 'Pending' || m.status === 'Under Review' || m.status === 'Info Requested'
    ).length;
    const invited = state.members.filter((m) => m.status === 'Invited').length;
    const approved = state.members.filter((m) => m.status === 'Approved').length;
    const publishedAnn = state.announcements.filter((a) => a.status === 'published').length;
    return { total, verified, pending, invited, approved, publishedAnn };
  }, [state.members, state.announcements]);

  if (!hydrated || (loading && !isDemo) || (!isDemo && (!user || !isAdmin))) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)] text-[var(--foreground-secondary)]">
        <p className="font-body text-[14px]">Verifying operator access…</p>
      </div>
    );
  }

  const handleSignOut = async () => {
    if (isDemo) {
      clearDemoSession();
      router.replace('/admin/login');
      return;
    }
    await signOutAdmin();
    router.replace('/admin/login');
  };

  const handleResetDemoData = () => {
    resetAll();
    setResetConfirmOpen(false);
    setToast('Demo dataset restored to initial synthetic seed.');
  };

  const invitedMembers = state.members.filter(
    (m) => m.status === 'Invited' || m.status === 'Approved'
  );

  const renderOverview = () => (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {[
          { label: 'Total Applicants', value: kpis.total },
          { label: 'Verified Members', value: kpis.verified },
          { label: 'Pending / Review', value: kpis.pending },
          { label: 'Invitations Sent', value: kpis.invited },
          { label: 'Access Granted', value: kpis.approved },
          { label: 'Published Updates', value: kpis.publishedAnn },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
              {k.label}
            </p>
            <p className="mt-1.5 font-display text-[28px] font-medium leading-none tracking-[-0.03em] text-[var(--foreground)] tabular-nums">
              {k.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-[16px] font-medium text-[var(--foreground)]">
              Registration overview (illustrative)
            </h2>
            <button type="button" onClick={() => setTab('analytics')} className="cursor-pointer font-mono text-[11.5px] text-[var(--accent)] hover:underline">
              Full analytics →
            </button>
          </div>
          <div className="mt-4 h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={OVERVIEW_TREND}>
                <defs>
                  <linearGradient id="seDashArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0d131f', border: '1px solid rgba(147,197,253,0.2)', borderRadius: '10px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="registrations" stroke="#3b82f6" strokeWidth={2} fill="url(#seDashArea)" />
                <Area type="monotone" dataKey="verified" stroke="#818cf8" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[16px] font-medium text-[var(--foreground)]">Recent activity</h2>
            <button type="button" onClick={() => setTab('activity')} className="cursor-pointer font-mono text-[11.5px] text-[var(--accent)] hover:underline">
              All logs →
            </button>
          </div>
          <ul className="mt-3 divide-y divide-[var(--border)]">
            {state.activityLogs.slice(0, 5).map((entry) => (
              <li key={entry.id} className="py-2.5 text-[12.5px]">
                <p className="font-medium text-[var(--foreground)]">{entry.action}</p>
                <p className="truncate text-[var(--foreground-muted)]">{entry.details}</p>
                <p className="mt-0.5 font-mono text-[10.5px] text-[var(--foreground-muted)]">{entry.timestamp}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { tab: 'waitlist' as AdminTab, title: 'Manage Waitlist', desc: `${kpis.total} synthetic applicants` },
          { tab: 'broadcasts' as AdminTab, title: 'Send Broadcast', desc: `${state.broadcasts.length} campaigns logged` },
          { tab: 'announcements' as AdminTab, title: 'Announcements', desc: `${kpis.publishedAnn} published to /updates` },
          { tab: 'roadmap' as AdminTab, title: 'Roadmap Editor', desc: `${state.roadmap.filter((r) => r.isPublished).length} published phases` },
        ].map((card) => (
          <button
            key={card.tab}
            type="button"
            onClick={() => setTab(card.tab)}
            className="cursor-pointer rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-4 text-left transition-colors hover:border-[var(--accent)]/50"
          >
            <p className="font-display text-[15.5px] font-medium text-[var(--foreground)]">{card.title}</p>
            <p className="mt-0.5 text-[12.5px] text-[var(--foreground-secondary)]">{card.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--background)] text-[var(--foreground)]">
      {/* Grouped Responsive Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border)] bg-[var(--background-secondary)] flex flex-col justify-between p-4">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]">
                <Search className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-[14.5px] font-medium leading-none text-[var(--foreground)]">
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
              className="lg:hidden cursor-pointer rounded-lg border border-[var(--border)] p-2 text-[var(--foreground)]"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>

          <nav aria-label="Admin dashboard navigation" className={cn(mobileNavOpen ? 'flex' : 'hidden', 'lg:flex flex-col gap-4')}>
            {NAV_GROUPS.map((group) => (
              <div key={group.heading} className="flex flex-col gap-1">
                <p className="px-3 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--foreground-muted)]">
                  {group.heading}
                </p>
                {group.items.map((item) => {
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
              </div>
            ))}

            <div className="flex flex-col gap-1 border-t border-[var(--border)] pt-3">
              <Link href="/" className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 font-body text-[12.5px] text-[var(--foreground-muted)] hover:text-[var(--foreground)]">
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Public Website</span>
              </Link>
              <Link href="/roadmap" className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 font-body text-[12.5px] text-[var(--foreground-muted)] hover:text-[var(--foreground)]">
                <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Public Roadmap</span>
              </Link>
              <Link href="/updates" className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 font-body text-[12.5px] text-[var(--foreground-muted)] hover:text-[var(--foreground)]">
                <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Public Updates</span>
              </Link>
            </div>
          </nav>
        </div>

        <div className={cn(mobileNavOpen ? 'flex' : 'hidden', 'lg:flex flex-col gap-2 border-t border-[var(--border)] pt-4 mt-4')}>
          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="truncate font-body text-[12.5px] font-medium text-[var(--foreground)]">
                {isDemo ? state.settings.operatorName : user?.displayName || 'Operator'}
              </p>
              <p className="truncate font-mono text-[10.5px] text-[var(--foreground-muted)]">
                {isDemo ? state.settings.operatorEmail : user?.email || ''}
              </p>
            </div>
            <ThemeSwitcher />
          </div>
          {isDemo && (
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 font-body text-[12.5px] text-[var(--foreground-secondary)] hover:bg-[var(--glass-subtle)] hover:text-[var(--foreground)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 font-body text-[13px] text-[var(--error)] hover:bg-[var(--error)]/10"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 sm:p-7 max-w-7xl w-full flex flex-col gap-5">
        {isDemo && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-4 py-2.5 font-body text-[13px] text-[var(--foreground)]">
            <span className="inline-flex items-center gap-2">
              <FlaskConical className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <span>
                <strong>Demo Mode</strong> — Changes persist locally in this browser session only. No real emails, databases, or production records are touched.
              </span>
            </span>
          </div>
        )}

        <header className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-[24px] font-medium tracking-[-0.025em] text-[var(--foreground)]">
            {TAB_TITLES[tab]}
          </h1>
          <span className="font-mono text-[11.5px] text-[var(--foreground-muted)]">
            {isDemo ? 'Isolated synthetic dataset' : 'Live operator session'}
          </span>
        </header>

        {toast && (
          <div role="status" className="rounded-xl border border-[var(--success)]/40 bg-[var(--success)]/10 px-4 py-2.5 font-body text-[13px] text-[var(--success)]">
            {toast}
          </div>
        )}

        {tab === 'dashboard' && renderOverview()}
        {tab === 'analytics' && (
          <AdminAnalyticsView members={state.members} broadcasts={state.broadcasts} />
        )}
        {tab === 'waitlist' && (
          <AdminWaitlistView
            members={state.members}
            operatorName={state.settings.operatorName}
            onUpdateMembers={(updater) =>
              updateStore((prev) => ({ ...prev, members: updater(prev.members) }))
            }
            onLog={(action, entityId, details) =>
              appendActivity({
                adminName: state.settings.operatorName,
                action,
                entityType: 'waitlist',
                entityId,
                details,
              })
            }
            onToast={setToast}
          />
        )}
        {tab === 'invitations' && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[14px] text-[var(--foreground-secondary)]">
                Showing {invitedMembers.length} invited / approved synthetic members. Use Waitlist Members to send or revoke simulated invitations.
              </p>
              <button type="button" onClick={() => setTab('waitlist')} className="cursor-pointer font-mono text-[12px] text-[var(--accent)] hover:underline">
                Open Waitlist Members →
              </button>
            </div>
            {invitedMembers.length === 0 ? (
              <p className="py-6 text-center text-[13.5px] text-[var(--foreground-muted)]">No invitations sent yet.</p>
            ) : (
              <ul className="divide-y divide-[var(--border)]">
                {invitedMembers.map((m) => (
                  <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[13.5px]">
                    <div>
                      <p className="font-medium text-[var(--foreground)]">#{m.position} · {m.fullName}</p>
                      <p className="font-mono text-[12px] text-[var(--foreground-muted)]">{m.email} · {m.role}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[11.5px] text-[var(--foreground-muted)]">{m.invitationSentAt ?? '—'}</span>
                      <span className={cn('rounded-full px-2.5 py-0.5 font-mono text-[11px]', m.status === 'Approved' ? 'bg-[var(--success)]/12 text-[var(--success)]' : 'bg-[var(--accent-soft)] text-[var(--accent)]')}>
                        {m.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {tab === 'broadcasts' && (
          <AdminBroadcastsView
            members={state.members}
            broadcasts={state.broadcasts}
            senderAddress={state.settings.senderAddress}
            smtpPreviewState={state.settings.smtpPreviewState}
            operatorName={state.settings.operatorName}
            onSendSimulated={(campaign, logs, ann) =>
              updateStore((prev) => ({
                ...prev,
                broadcasts: [campaign, ...prev.broadcasts],
                emailLogs: [...logs, ...prev.emailLogs],
                announcements: ann ? [ann, ...prev.announcements] : prev.announcements,
                settings: {
                  ...prev.settings,
                  dailyEmailsSent: prev.settings.dailyEmailsSent + campaign.sentCount,
                },
                activityLogs: [
                  {
                    id: `act-${Date.now()}`,
                    adminName: prev.settings.operatorName,
                    action: 'Sent simulated broadcast campaign',
                    entityType: 'broadcast',
                    entityId: campaign.id,
                    details: `${campaign.title} (${campaign.sentCount} sent, simulated)`,
                    timestamp: formatNowStamp(),
                  },
                  ...prev.activityLogs,
                ],
              }))
            }
            onToast={setToast}
          />
        )}
        {tab === 'announcements' && (
          <AdminAnnouncementsView
            announcements={state.announcements}
            operatorName={state.settings.operatorName}
            onUpdate={(updater) =>
              updateStore((prev) => ({ ...prev, announcements: updater(prev.announcements) }))
            }
            onLog={(action, entityId, details) =>
              appendActivity({
                adminName: state.settings.operatorName,
                action,
                entityType: 'announcement',
                entityId,
                details,
              })
            }
            onToast={setToast}
          />
        )}
        {tab === 'email-logs' && (
          <AdminEmailLogsView
            logs={state.emailLogs}
            smtpPreviewState={state.settings.smtpPreviewState}
          />
        )}
        {tab === 'roadmap' && (
          <AdminRoadmapView
            milestones={state.roadmap}
            onUpdate={(updater) =>
              updateStore((prev) => ({ ...prev, roadmap: updater(prev.roadmap) }))
            }
            onLog={(action, entityId, details) =>
              appendActivity({
                adminName: state.settings.operatorName,
                action,
                entityType: 'roadmap',
                entityId,
                details,
              })
            }
            onToast={setToast}
          />
        )}
        {tab === 'activity' && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--glass-background)] p-5">
            <ul className="divide-y divide-[var(--border)]">
              {state.activityLogs.map((entry) => (
                <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-[13.5px]">
                  <div>
                    <p className="text-[var(--foreground)]">
                      <strong>{entry.adminName}</strong> — {entry.action}
                    </p>
                    <p className="font-mono text-[11.5px] text-[var(--foreground-muted)]">
                      [{entry.entityType}] {entry.details}
                    </p>
                  </div>
                  <span className="font-mono text-[11.5px] text-[var(--foreground-muted)]">{entry.timestamp}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {tab === 'settings' && (
          <AdminSettingsView
            settings={state.settings}
            onSave={(next) => {
              updateStore((prev) => ({ ...prev, settings: next }));
              appendActivity({
                adminName: next.operatorName,
                action: 'Updated platform settings (demo)',
                entityType: 'settings',
                entityId: 'platform',
                details: `Sender: ${next.senderAddress}, Quota: ${next.dailyQuotaLimit}`,
              });
            }}
            onToast={setToast}
          />
        )}
      </main>

      {/* Reset Demo Data Confirmation */}
      {resetConfirmOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--glass-border)] bg-[var(--surface)] p-6 shadow-2xl space-y-4">
            <h3 className="font-display text-[18px] font-medium text-[var(--foreground)]">Reset demo data?</h3>
            <p className="text-[13.5px] text-[var(--foreground-secondary)]">
              This clears all local edits to members, broadcasts, announcements, roadmap milestones, email logs, and settings in this browser session.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setResetConfirmOpen(false)} className="cursor-pointer rounded-xl border border-[var(--border)] px-4 py-2 text-[13px]">Cancel</button>
              <button type="button" onClick={handleResetDemoData} className="cursor-pointer rounded-xl bg-[var(--error)] px-4 py-2 text-[13px] font-medium text-white">Reset Data</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
