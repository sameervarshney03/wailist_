'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  FlaskConical,
  LogOut,
  MailCheck,
  Settings,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { QueuePositionCounter } from '@/components/waitlist/QueuePositionCounter';
import { useAuth } from '@/hooks/useAuth';
import { useDemoStore } from '@/components/demo/useDemoStore';
import { clearDemoSession, getDemoSession, isDemoModeEnabled } from '@/lib/demo/config';
import { DEMO_USER_PROFILE } from '@/lib/demo/users';
import { cn } from '@/lib/utils';

const TIMELINE_STEPS = [
  { label: 'Account created', detail: 'Profile registered for SearchEngine' },
  { label: 'Email verified', detail: 'Ownership confirmed via verification' },
  { label: 'Waitlist joined', detail: 'Recorded in early-access queue' },
  { label: 'Invitation received', detail: 'Pending cohort selection' },
  { label: 'Access granted', detail: 'Prelaunch onboarding unlocked' },
] as const;

export function MemberDashboard() {
  const router = useRouter();
  const { user, status, logout } = useAuth();
  const { state: demoStore, updateStore } = useDemoStore();
  const isLoading = status === 'checking';
  const isDemo = useSyncExternalStore(
    () => () => {},
    () => (isDemoModeEnabled() ? getDemoSession()?.role === 'user' : false),
    () => false
  );
  const hydrated = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [prefSavedMsg, setPrefSavedMsg] = useState<string | null>(null);

  const togglePref = (key: 'roadmap' | 'announcements', checked: boolean) => {
    updateStore((prev) => ({
      ...prev,
      userPrefs: { ...prev.userPrefs, [key]: checked },
    }));
    setPrefSavedMsg('Saved for this demo session.');
    window.setTimeout(() => setPrefSavedMsg(null), 2200);
  };

  useEffect(() => {
    if (!hydrated || isLoading) return;
    if (!user && !isDemo) {
      router.replace('/login?next=/dashboard');
    }
  }, [hydrated, isLoading, user, isDemo, router]);

  if (!hydrated || (isLoading && !isDemo) || (!user && !isDemo)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--background)] text-[var(--foreground-secondary)]">
        <p className="font-body text-[14.5px]">Checking account session…</p>
      </div>
    );
  }

  const profile = isDemo
    ? DEMO_USER_PROFILE
    : {
        ...DEMO_USER_PROFILE,
        name: user?.fullName || user?.email?.split('@')[0] || 'Member',
        email: user?.email ?? '',
        maskedEmail: user?.email ?? '',
        role: 'Member',
        organization: '—',
        useCase: 'Connect backend to load saved profile preferences.',
        position: null,
        peopleAhead: null,
        joinedDate: '—',
        emailVerified: Boolean(user?.emailVerified),
        accessLabel: 'Waiting for invitation',
        lastUpdated: 'Pending backend sync',
        timelineCompletedStep: user?.emailVerified ? 2 : 1,
      };

  const initials = profile.name
    .split(' ')
    .map((p: string) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSignOut = async () => {
    if (isDemo) {
      clearDemoSession();
      router.push('/login');
      return;
    }
    await logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      <Navbar />

      <main className="flex-1 pt-28 pb-20 sm:pt-32 sm:pb-24">
        <div className="mx-auto max-w-6xl px-[var(--page-gutter)] flex flex-col gap-6">
          {isDemo && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-4 py-3 font-body text-[13.5px] text-[var(--foreground)]"
            >
              <span className="inline-flex items-center gap-2">
                <FlaskConical className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>
                  <strong>Demo Mode</strong> — Viewing isolated synthetic member data. Real
                  accounts and production queues are untouched.
                </span>
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="cursor-pointer font-medium text-[var(--accent)] hover:underline"
              >
                Exit demo
              </button>
            </div>
          )}

          {/* Personalized Welcome Header */}
          <header className="glass-optical flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--glass-border)] p-6 sm:p-7">
            <div>
              <p className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-[var(--accent)]">
                Early Access Membership
              </p>
              <h1 className="mt-1 font-display text-[clamp(1.65rem,3vw,2.35rem)] font-normal tracking-[-0.03em] text-[var(--foreground)]">
                Welcome back, {profile.name}
              </h1>
              <p className="mt-1 font-body text-[14.5px] text-[var(--foreground-secondary)]">
                Prelaunch account overview · {profile.email}
              </p>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((p) => !p)}
                aria-expanded={menuOpen}
                aria-label="Open account menu"
                className="flex cursor-pointer items-center gap-3 rounded-full border border-[var(--glass-border)] bg-[var(--glass-subtle)] py-1.5 pl-1.5 pr-4 transition-colors hover:border-[var(--accent)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] font-mono text-[13px] font-medium text-white">
                  {initials || 'SE'}
                </span>
                <span className="text-left">
                  <span className="block font-body text-[13.5px] font-medium leading-tight text-[var(--foreground)]">
                    {profile.name}
                  </span>
                  <span className="block font-mono text-[11px] text-[var(--foreground-muted)]">
                    {isDemo ? 'Demo member' : 'Member'}
                  </span>
                </span>
              </button>

              {menuOpen && (
                <div className="glass-optical absolute right-0 mt-2 w-52 rounded-2xl border border-[var(--glass-border)] p-2 shadow-xl z-30">
                  <Link
                    href="/waitlist/status"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 font-body text-[13.5px] text-[var(--foreground-secondary)] hover:bg-[var(--glass-subtle)] hover:text-[var(--foreground)]"
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>Waitlist Status</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 font-body text-[13.5px] text-[var(--error)] hover:bg-[var(--error)]/10"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </header>

          {/* Primary KPI Row */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="glass-frosted rounded-2xl border border-[var(--glass-border)] p-5">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                Waitlist Position
              </p>
              <p className="mt-2 font-display text-[38px] font-medium leading-none tracking-[-0.04em] text-[var(--accent)] tabular-nums">
                {profile.position !== null ? (
                  <QueuePositionCounter value={profile.position} prefix="#" />
                ) : (
                  '—'
                )}
              </p>
            </div>

            <div className="glass-frosted rounded-2xl border border-[var(--glass-border)] p-5">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                People Ahead
              </p>
              <p className="mt-2 font-display text-[38px] font-medium leading-none tracking-[-0.04em] text-[var(--foreground)] tabular-nums">
                {profile.peopleAhead !== null ? (
                  <QueuePositionCounter value={profile.peopleAhead} />
                ) : (
                  '—'
                )}
              </p>
            </div>

            <div className="glass-frosted rounded-2xl border border-[var(--glass-border)] p-5">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                Email Verification
              </p>
              <p className="mt-2 inline-flex items-center gap-2 font-body text-[17px] font-medium text-[var(--success)]">
                <MailCheck className="h-5 w-5" aria-hidden="true" />
                <span>{profile.emailVerified ? 'Verified' : 'Pending'}</span>
              </p>
            </div>

            <div className="glass-frosted rounded-2xl border border-[var(--glass-border)] p-5">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                Early Access Status
              </p>
              <p className="mt-2 inline-flex items-center gap-2 font-body text-[16px] font-medium text-[var(--foreground)]">
                <Sparkles className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span>{profile.accessLabel}</span>
              </p>
              <p className="mt-1 font-mono text-[11.5px] text-[var(--foreground-muted)]">
                Joined {profile.joinedDate}
              </p>
            </div>
          </section>

          {/* Visual 5-Step Membership Timeline */}
          <section className="glass-frosted rounded-3xl border border-[var(--glass-border)] p-6 sm:p-7">
            <h2 className="font-display text-[20px] font-medium tracking-[-0.02em] text-[var(--foreground)]">
              Membership timeline
            </h2>
            <p className="mt-1 font-body text-[14px] text-[var(--foreground-secondary)]">
              Track your progression from account setup to early access onboarding.
            </p>

            <ol className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-5">
              {TIMELINE_STEPS.map((step, i) => {
                const stepNum = i + 1;
                const completed = stepNum <= profile.timelineCompletedStep;
                const isNext = stepNum === profile.timelineCompletedStep + 1;
                return (
                  <li
                    key={step.label}
                    className={cn(
                      'relative rounded-2xl border p-4 transition-colors',
                      completed
                        ? 'border-[var(--accent)]/45 bg-[var(--accent-soft)]/50'
                        : isNext
                          ? 'border-[var(--glass-border)] bg-[var(--glass-subtle)]'
                          : 'border-[var(--border)] bg-transparent opacity-70'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      {completed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      ) : (
                        <span className="h-4 w-4 shrink-0 rounded-full border border-[var(--foreground-muted)]/50" aria-hidden="true" />
                      )}
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--foreground-muted)]">
                        Step 0{stepNum}
                      </span>
                    </div>
                    <p className="mt-2 font-display text-[15px] font-medium text-[var(--foreground)]">
                      {step.label}
                    </p>
                    <p className="mt-1 font-body text-[12.5px] leading-[1.45] text-[var(--foreground-secondary)]">
                      {step.detail}
                    </p>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Profile Summary, Product Updates & Settings */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <section className="glass-frosted rounded-3xl border border-[var(--glass-border)] p-6">
              <div className="flex items-center gap-2">
                <UserIcon className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <h2 className="font-display text-[18px] font-medium text-[var(--foreground)]">
                  Profile &amp; Use Case
                </h2>
              </div>
              <dl className="mt-4 space-y-3 font-body text-[14px]">
                <div>
                  <dt className="text-[var(--foreground-muted)] text-[12.5px]">Role</dt>
                  <dd className="text-[var(--foreground)]">{profile.role}</dd>
                </div>
                <div>
                  <dt className="text-[var(--foreground-muted)] text-[12.5px]">Organization</dt>
                  <dd className="text-[var(--foreground)]">{profile.organization}</dd>
                </div>
                <div>
                  <dt className="text-[var(--foreground-muted)] text-[12.5px]">Intended Use Case</dt>
                  <dd className="text-[var(--foreground-secondary)] leading-[1.55]">
                    {profile.useCase}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="glass-frosted rounded-3xl border border-[var(--glass-border)] p-6">
              <h2 className="font-display text-[18px] font-medium text-[var(--foreground)]">
                Product Updates
              </h2>
              <ul className="mt-4 space-y-4">
                {profile.updates.map((upd) => (
                  <li key={upd.id} className="border-b border-[var(--border)] pb-3.5 last:border-b-0 last:pb-0">
                    <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--accent)]">
                      {upd.date}
                    </p>
                    <p className="mt-1 font-body text-[14.5px] font-medium text-[var(--foreground)]">
                      {upd.title}
                    </p>
                    <p className="mt-1 font-body text-[13px] leading-[1.5] text-[var(--foreground-secondary)]">
                      {upd.summary}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="glass-frosted flex flex-col justify-between rounded-3xl border border-[var(--glass-border)] p-6">
              <div>
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <h2 className="font-display text-[18px] font-medium text-[var(--foreground)]">
                    Account Settings
                  </h2>
                </div>
                <div className="mt-4 space-y-2.5">
                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--glass-subtle)] px-4 py-3">
                    <span className="font-body text-[13.5px] text-[var(--foreground)]">
                      Roadmap &amp; Development Updates
                    </span>
                    <input
                      type="checkbox"
                      checked={demoStore.userPrefs.roadmap}
                      onChange={(e) => togglePref('roadmap', e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--glass-subtle)] px-4 py-3">
                    <span className="font-body text-[13.5px] text-[var(--foreground)]">
                      Beta Launch Announcements
                    </span>
                    <input
                      type="checkbox"
                      checked={demoStore.userPrefs.announcements}
                      onChange={(e) => togglePref('announcements', e.target.checked)}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                  </label>
                </div>
                <p className="mt-3 font-body text-[12.5px] leading-[1.5] text-[var(--foreground-muted)]">
                  {prefSavedMsg
                    ? prefSavedMsg
                    : isDemo
                      ? 'Preference toggles save locally for this Demo Mode session.'
                      : 'Full profile editing will be enabled once account APIs are connected.'}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/roadmap"
                    className="editorial-link font-body text-[13px] text-[var(--accent)]"
                  >
                    Roadmap
                  </Link>
                  <Link
                    href="/updates"
                    className="editorial-link font-body text-[13px] text-[var(--accent)]"
                  >
                    Updates
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-body text-[13.5px] font-medium text-[var(--error)] hover:underline"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
