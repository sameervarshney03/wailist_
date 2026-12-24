'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  ServerOff,
  Sparkles,
  UserPlus,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { QueuePositionCounter } from '@/components/waitlist/QueuePositionCounter';
import { SpecularButton } from '@/components/ui/SpecularButton';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuth } from '@/hooks/useAuth';
import { useWaitlist } from '@/hooks/useWaitlist';
import { cn } from '@/lib/utils';

function formatIsoDate(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function membershipStatusLabel(status?: string): string {
  switch (status) {
    case 'invited':
      return 'Invited to early access';
    case 'approved':
      return 'Approved for access';
    case 'under_review':
      return 'Under review';
    case 'rejected':
      return 'Not selected for this cohort';
    case 'waiting':
    default:
      return 'Waiting for early access';
  }
}

export function WaitlistStatusView() {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const { user, status: authStatus, checkSession, logout } = useAuth();
  const { statusData, viewState, error, isRefreshing, fetchStatus } = useWaitlist();

  useEffect(() => {
    const controller = new AbortController();

    async function init() {
      if (authStatus === 'authenticated' && user) {
        await fetchStatus();
        return;
      }
      if (authStatus === 'idle') {
        const sessionUser = await checkSession(controller.signal);
        if (sessionUser && !controller.signal.aborted) {
          await fetchStatus();
        }
        return;
      }
    }

    void init();
    return () => controller.abort();
  }, [authStatus, checkSession, fetchStatus, user]);

  const isLoading = authStatus === 'checking' || viewState === 'loading';
  const isUnauthenticated =
    authStatus === 'unauthenticated' || viewState === 'unauthenticated';

  const handleRefresh = () => {
    void fetchStatus({ background: true });
  };

  const handleSignOut = async () => {
    await logout();
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center gap-3 py-10 text-center"
        >
          <Loader2 className="h-7 w-7 animate-spin text-[var(--accent)]" aria-hidden="true" />
          <p className="font-body text-[15px] text-[var(--foreground-secondary)]">
            Checking your waitlist membership…
          </p>
        </div>
      );
    }

    if (viewState === 'backend_unavailable') {
      return (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center gap-4 py-6 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-amber)]/45 bg-[var(--accent-amber)]/12 text-[var(--accent-amber)]">
            <ServerOff className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[22px] font-medium text-[var(--foreground)]">
            Status service unavailable
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            {error?.message ||
              'The authenticated waitlist status service is not connected yet. Real queue positions are never fabricated.'}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login?next=/waitlist/status"
              className="btn-primary-gloss inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 font-body text-[14.5px] font-medium text-white"
            >
              <span>Sign in</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleRefresh}
              className="glass-frosted inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      );
    }

    if (viewState === 'network_error') {
      return (
        <div
          role="alert"
          aria-live="assertive"
          className="flex flex-col items-center gap-4 py-6 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--error)]/40 bg-[var(--error)]/12 text-[var(--error)]">
            <WifiOff className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[22px] font-medium text-[var(--foreground)]">
            Network connection issue
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            {error?.message || 'Unable to reach the server. Check your connection and retry.'}
          </p>
          <button
            type="button"
            onClick={handleRefresh}
            className="glass-frosted inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      );
    }

    if (isUnauthenticated) {
      return (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[22px] font-medium text-[var(--foreground)]">
            Sign in to view your position
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            For your privacy, queue positions are only visible after signing in to your verified
            account. Public email-only lookup is disabled.
          </p>

          <div className="mt-2 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <SpecularButton
              href="/login?next=/waitlist/status"
              size="lg"
              radius={14}
              tint={isLight ? '#1e3a8a' : '#ffffff'}
              tintOpacity={isLight ? 0.08 : 0.04}
              textColor="#ffffff"
              lineColor={isLight ? '#1e3a8a' : '#ffffff'}
              baseColor={isLight ? '#312e81' : '#525252'}
              intensity={isLight ? 1.25 : 1}
              idleIntensity={isLight ? 0.62 : 0.35}
              shineSize={isLight ? 18 : 10}
              shineFade={isLight ? 42 : 34}
              thickness={isLight ? 2.2 : 1.2}
              glow={isLight ? 0.95 : 1}
              followMouse
              proximity={260}
              className={cn(
                'btn-primary-gloss bg-[var(--accent)] px-6 py-3 font-body text-[15px] font-medium text-white',
                isLight && 'specular-button--royal-border btn-continue-royal'
              )}
              contentClassName="gap-2"
            >
              <span>Sign in</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </SpecularButton>

            <Link
              href="/signup"
              className="btn-secondary-glass glass-frosted inline-flex items-center justify-center gap-2 rounded-[14px] px-5 py-3 font-body text-[15px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Create account</span>
            </Link>
          </div>
        </div>
      );
    }

    if (viewState === 'not_registered') {
      return (
        <div className="flex flex-col items-center gap-4 py-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)]">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[22px] font-medium text-[var(--foreground)]">
            Not on the waitlist yet
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            {statusData?.message ||
              'Your account is signed in, but we did not find a waitlist membership attached to it yet.'}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/#waitlist"
              className="btn-primary-gloss inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 font-body text-[14.5px] font-medium text-white"
            >
              <span>Join the Waitlist</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="glass-frosted inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
            >
              <RefreshCw
                className={cn('h-4 w-4', isRefreshing && 'animate-spin')}
                aria-hidden="true"
              />
              <span>Refresh status</span>
            </button>
          </div>
        </div>
      );
    }

    if (viewState === 'error') {
      return (
        <div role="alert" className="flex flex-col items-center gap-4 py-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--error)]/40 bg-[var(--error)]/12 text-[var(--error)]">
            <XCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[22px] font-medium text-[var(--foreground)]">
            Unable to load waitlist status
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            {error?.message || 'An unexpected error occurred. Please try again.'}
          </p>
          <button
            type="button"
            onClick={handleRefresh}
            className="glass-frosted inline-flex cursor-pointer items-center gap-2 rounded-xl px-5 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      );
    }

    // Registered / Invited / Approved states — displaying real backend-supplied values only
    const hasNumericPosition =
      typeof statusData?.position === 'number' && Number.isFinite(statusData.position);
    const hasPeopleAhead =
      typeof statusData?.peopleAhead === 'number' && Number.isFinite(statusData.peopleAhead);
    const isInvitedOrApproved = viewState === 'invited' || viewState === 'approved';

    return (
      <div className="flex flex-col gap-5" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-2 text-center">
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-full border',
              isInvitedOrApproved
                ? 'border-[var(--success)]/45 bg-[var(--success)]/12 text-[var(--success)]'
                : 'border-[var(--accent)]/45 bg-[var(--accent-soft)] text-[var(--accent)]'
            )}
          >
            {isInvitedOrApproved ? (
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            )}
          </div>

          <h2 className="font-display text-[24px] font-normal tracking-[-0.02em] text-[var(--foreground)]">
            {isInvitedOrApproved
              ? viewState === 'approved'
                ? 'You are approved!'
                : 'You have been invited!'
              : "You're on the waitlist!"}
          </h2>
        </div>

        {hasNumericPosition && (
          <div className="glass-subtle rounded-2xl border border-[var(--glass-border)] p-6 text-center">
            <p className="font-body text-[13.5px] font-medium text-[var(--foreground-secondary)]">
              Your position
            </p>
            <p className="mt-1 font-display text-[clamp(2.5rem,5vw,3.5rem)] font-medium leading-none tracking-[-0.04em] text-[var(--accent)] tabular-nums">
              <QueuePositionCounter value={statusData!.position!} prefix="#" />
            </p>
            {hasPeopleAhead && (
              <p className="mt-2.5 font-body text-[14.5px] text-[var(--foreground-secondary)]">
                <QueuePositionCounter
                  value={statusData!.peopleAhead!}
                  className="font-medium text-[var(--foreground)] tabular-nums"
                />{' '}
                {statusData!.peopleAhead === 1 ? 'person is' : 'people are'} ahead of you.
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="glass-subtle rounded-xl border border-[var(--border)] p-4">
            <p className="font-body text-[12.5px] text-[var(--foreground-muted)]">Status</p>
            <p className="mt-1 font-body text-[14.5px] font-medium text-[var(--foreground)]">
              {membershipStatusLabel(statusData?.status)}
            </p>
          </div>
          <div className="glass-subtle rounded-xl border border-[var(--border)] p-4">
            <p className="font-body text-[12.5px] text-[var(--foreground-muted)]">
              Registration date
            </p>
            <p className="mt-1 font-mono text-[14px] text-[var(--foreground)] tabular-nums">
              {formatIsoDate(statusData?.registeredAt)}
            </p>
          </div>
        </div>

        {statusData?.referenceId && (
          <div className="glass-subtle flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] px-4 py-3">
            <span className="font-body text-[13px] text-[var(--foreground-muted)]">
              Reference ID
            </span>
            <span className="font-mono text-[13.5px] text-[var(--accent-amber)] tabular-nums">
              {statusData.referenceId}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="glass-frosted inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <RefreshCw
              className={cn('h-4 w-4', isRefreshing && 'animate-spin')}
              aria-hidden="true"
            />
            <span>{isRefreshing ? 'Refreshing…' : 'Refresh status'}</span>
          </button>

          <Link
            href="/"
            className="btn-secondary-glass glass-subtle inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
          >
            <span>Return to homepage</span>
          </Link>
        </div>
      </div>
    );
  };

  return (
    <AuthShell
      title="Waitlist status"
      subtitle="View your verified membership status and queue position."
      maxWidthClass="max-w-[540px]"
      footer={
        user ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="truncate font-body text-[13.5px] text-[var(--foreground-secondary)]">
              Signed in as <strong className="text-[var(--foreground)]">{user.email}</strong>
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="editorial-link inline-flex cursor-pointer items-center gap-1.5 font-body text-[13.5px] font-medium text-[var(--foreground-secondary)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        ) : (
          <Link
            href="/"
            className="editorial-link text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          >
            Return to homepage
          </Link>
        )
      }
    >
      {renderContent()}
    </AuthShell>
  );
}
