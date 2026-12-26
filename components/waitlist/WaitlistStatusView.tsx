'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FlaskConical,
  MailCheck,
  RefreshCw,
  ServerOff,
  Sparkles,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { QueuePositionCounter } from '@/components/waitlist/QueuePositionCounter';
import { SectionLink } from '@/components/ui/SectionLink';
import StarBorder from '@/components/ui/StarBorder';
import { LoadingButton, LoadingButtonContent } from '@/components/ui/LoadingButton';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuth } from '@/hooks/useAuth';
import { useWaitlist } from '@/hooks/useWaitlist';
import { emailSchema, maskEmailAddress, OTP_LENGTH } from '@/lib/validation';
import { isDemoModeEnabled } from '@/lib/demo/config';
import { lookupDemoWaitlistEmail, type DemoWaitlistLookupRecord } from '@/lib/demo/waitlist';
import { ApiClientError } from '@/types/api';
import { cn } from '@/lib/utils';

type LookupStep =
  | 'email'
  | 'loading'
  | 'otp'
  | 'demo_result'
  | 'result'
  | 'backend_unavailable'
  | 'network_error'
  | 'error';

const DEMO_QUICK_EMAILS = [
  { email: 'demo@example.com', label: 'Verified #128' },
  { email: 'invited@example.com', label: 'Invited' },
  { email: 'pending@example.com', label: 'Pending' },
  { email: 'newuser@example.com', label: 'Not found' },
] as const;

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
      return 'Waiting for invitation';
  }
}

function QueueDots({ position }: { position: number }) {
  const totalSlots = 24;
  const markerIndex = Math.min(totalSlots - 1, Math.max(1, Math.round((Math.min(position, 240) / 240) * (totalSlots - 1))));
  return (
    <div
      aria-hidden="true"
      className="mt-4 flex items-center justify-center gap-1.5"
    >
      {Array.from({ length: totalSlots }).map((_, idx) => {
        const isCurrent = idx === markerIndex;
        const isAhead = idx < markerIndex;
        return (
          <span
            key={idx}
            className={cn(
              'rounded-full transition-all duration-500',
              isCurrent
                ? 'h-3 w-3 bg-[var(--accent)] shadow-[0_0_12px_var(--accent)] ring-4 ring-[var(--accent-soft)]'
                : isAhead
                  ? 'h-1.5 w-1.5 bg-[var(--accent)]/45'
                  : 'h-1.5 w-1.5 bg-[var(--foreground-muted)]/25'
            )}
          />
        );
      })}
    </div>
  );
}

export function WaitlistStatusView() {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const { user, checkSession, resendOtp, verifyOtp } = useAuth();
  const { statusData, isRefreshing, fetchStatus, resetWaitlist } = useWaitlist();
  const demoEnabled = isDemoModeEnabled();

  const emailId = useId();
  const otpLegendId = useId();

  const [step, setStep] = useState<LookupStep>('email');
  const [email, setEmail] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [demoRecord, setDemoRecord] = useState<DemoWaitlistLookupRecord | null>(null);

  const [digits, setDigits] = useState<string[]>(() => Array(OTP_LENGTH).fill(''));
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpErrorKind, setOtpErrorKind] = useState<'invalid' | 'expired' | 'generic' | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const lookupAbortRef = useRef<AbortController | null>(null);
  const demoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      lookupAbortRef.current?.abort();
      if (demoTimerRef.current) window.clearTimeout(demoTimerRef.current);
      setDigits(Array(OTP_LENGTH).fill(''));
    };
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const cancelPendingRequest = () => {
    lookupAbortRef.current?.abort();
    lookupAbortRef.current = null;
    if (demoTimerRef.current) {
      window.clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }
  };

  const resetToEmail = () => {
    cancelPendingRequest();
    resetWaitlist();
    setDemoRecord(null);
    setStep('email');
    setEmailError(null);
    setStatusMessage(null);
    setOtpError(null);
    setOtpErrorKind(null);
    setDigits(Array(OTP_LENGTH).fill(''));
    setCountdown(0);
    setVerifiedEmail('');
  };

  const previewDemoEmail = (targetEmail: string) => {
    if (!demoEnabled) return;
    const record = lookupDemoWaitlistEmail(targetEmail);
    if (!record) return;
    cancelPendingRequest();
    setEmail(targetEmail);
    setEmailError(null);
    setStatusMessage(null);
    setStep('loading');
    demoTimerRef.current = window.setTimeout(() => {
      setDemoRecord(record);
      setStep('demo_result');
    }, 450);
  };

  const loadAuthenticatedStatus = async () => {
    const data = await fetchStatus();
    if (data) {
      setStep('result');
      return;
    }
    setStep('backend_unavailable');
    setStatusMessage(
      'The waitlist status service is not connected yet. Real queue positions are never fabricated.'
    );
  };

  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setEmailError(null);
    setStatusMessage(null);
    setOtpError(null);
    setOtpErrorKind(null);

    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? 'Enter a valid email address.');
      return;
    }

    const normalized = parsed.data;

    // Isolated demo preview lookup (ONLY active when demo mode is explicitly enabled)
    if (demoEnabled) {
      const demoMatch = lookupDemoWaitlistEmail(normalized);
      if (demoMatch) {
        previewDemoEmail(normalized);
        return;
      }
    }

    cancelPendingRequest();
    const controller = new AbortController();
    lookupAbortRef.current = controller;

    setSubmitting(true);
    setStep('loading');
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await checkSession(controller.signal);
      }

      if (controller.signal.aborted) return;

      if (activeUser && activeUser.emailVerified && activeUser.email.toLowerCase() === normalized) {
        setVerifiedEmail(normalized);
        await loadAuthenticatedStatus();
        return;
      }

      const res = await resendOtp({ email: normalized });
      if (controller.signal.aborted) return;
      setVerifiedEmail(normalized);
      setCountdown(res.resendCooldownSeconds ?? 30);
      setDigits(Array(OTP_LENGTH).fill(''));
      setStatusMessage(
        `If ${res.maskedEmail} matches a waitlist record, a verification code has been sent.`
      );
      setStep('otp');
      window.setTimeout(() => inputRefs.current[0]?.focus(), 80);
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof ApiClientError) {
        if (err.code === 'ABORTED') return;
        if (err.code === 'BACKEND_UNAVAILABLE' || err.code === 'NOT_FOUND') {
          setStatusMessage(err.message);
          setStep('backend_unavailable');
          return;
        }
        if (err.code === 'NETWORK_ERROR' || err.code === 'TIMEOUT') {
          setStatusMessage(err.message);
          setStep('network_error');
          return;
        }
        setStatusMessage(err.message);
        setStep('error');
        return;
      }
      setStatusMessage('Unable to verify your waitlist request right now. Please try again.');
      setStep('error');
    } finally {
      if (lookupAbortRef.current === controller) {
        lookupAbortRef.current = null;
      }
      setSubmitting(false);
    }
  };

  const applyOtpAt = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    setOtpError(null);
    setOtpErrorKind(null);

    if (cleaned.length > 1) {
      const next = [...digits];
      const chars = cleaned.slice(0, OTP_LENGTH).split('');
      for (let i = 0; i < OTP_LENGTH; i++) {
        if (i < chars.length) next[i] = chars[i];
      }
      setDigits(next);
      inputRefs.current[Math.min(OTP_LENGTH - 1, chars.length - 1)]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });
    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      e.preventDefault();
      setDigits((prev) => {
        const next = [...prev];
        next[index - 1] = '';
        return next;
      });
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    pasted
      .slice(0, OTP_LENGTH)
      .split('')
      .forEach((ch, idx) => {
        next[idx] = ch;
      });
    setDigits(next);
    setOtpError(null);
    setOtpErrorKind(null);
    inputRefs.current[Math.min(OTP_LENGTH - 1, pasted.length - 1)]?.focus();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifying || !verifiedEmail) return;

    const code = digits.join('');
    if (code.length !== OTP_LENGTH) {
      setOtpErrorKind('invalid');
      setOtpError(`Enter all ${OTP_LENGTH} digits from your verification email.`);
      return;
    }

    setVerifying(true);
    setOtpError(null);
    setOtpErrorKind(null);
    try {
      await verifyOtp({ email: verifiedEmail, otp: code });
      setDigits(Array(OTP_LENGTH).fill(''));
      await loadAuthenticatedStatus();
    } catch (err) {
      setDigits(Array(OTP_LENGTH).fill(''));
      if (err instanceof ApiClientError && err.code === 'OTP_EXPIRED') {
        setOtpErrorKind('expired');
        setOtpError(err.message);
      } else if (err instanceof ApiClientError && err.code === 'INVALID_OTP') {
        setOtpErrorKind('invalid');
        setOtpError(err.message);
      } else if (err instanceof ApiClientError && err.code === 'BACKEND_UNAVAILABLE') {
        setStatusMessage(err.message);
        setStep('backend_unavailable');
      } else if (err instanceof ApiClientError && err.code === 'NETWORK_ERROR') {
        setStatusMessage(err.message);
        setStep('network_error');
      } else {
        setOtpErrorKind('generic');
        setOtpError(err instanceof Error ? err.message : 'Verification failed. Please retry.');
      }
      inputRefs.current[0]?.focus();
    } finally {
      setVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0 || resending || !verifiedEmail) return;
    setResending(true);
    setOtpError(null);
    setOtpErrorKind(null);
    try {
      const res = await resendOtp({ email: verifiedEmail });
      setCountdown(res.resendCooldownSeconds ?? 30);
      setDigits(Array(OTP_LENGTH).fill(''));
      setStatusMessage(`A new verification code was requested for ${res.maskedEmail}.`);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setOtpErrorKind('generic');
      setOtpError(err instanceof Error ? err.message : 'Unable to resend code right now.');
    } finally {
      setResending(false);
    }
  };

  const handleRefresh = async () => {
    await fetchStatus({ background: true });
  };

  const masked = maskEmailAddress(verifiedEmail || email);
  const otpComplete = digits.every((d) => d.length === 1);

  const renderFooter = () => (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13.5px]">
      {step === 'result' || step === 'demo_result' ? (
        <button
          type="button"
          onClick={resetToEmail}
          className="editorial-link cursor-pointer rounded font-medium text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Check another email
        </button>
      ) : (
        <SectionLink
          sectionId="waitlist"
          className="editorial-link rounded font-medium text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Haven&apos;t joined yet? Join the Waitlist
        </SectionLink>
      )}
      <span className="h-3 w-px bg-[var(--border)]" aria-hidden="true" />
      <Link
        href="/login"
        className="editorial-link rounded text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
      >
        Sign in
      </Link>
      <span className="h-3 w-px bg-[var(--border)]" aria-hidden="true" />
      <Link
        href="/contact"
        className="editorial-link rounded text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
      >
        Contact support
      </Link>
      <span className="h-3 w-px bg-[var(--border)]" aria-hidden="true" />
      <Link
        href="/"
        className="editorial-link rounded text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
      >
        Back to homepage
      </Link>
    </div>
  );

  const renderMembershipCard = (opts: {
    isDemo?: boolean;
    name?: string;
    emailMasked: string;
    state: 'verified' | 'invited' | 'approved' | 'pending_verification' | 'not_registered';
    position: number | null;
    peopleAhead: number | null;
    verificationLabel: string;
    accessLabel: string;
    joinedDate: string | null;
    lastUpdated: string;
    message: string;
  }) => {
    if (opts.state === 'not_registered') {
      return (
        <div className="flex flex-col items-center gap-4 py-4 text-center" role="status">
          {opts.isDemo && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent)]">
              <FlaskConical className="h-3 w-3" aria-hidden="true" />
              Demo Mode · Illustrative
            </span>
          )}
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)]">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[22px] font-medium text-[var(--foreground)]">
            Email not found on the waitlist
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            {opts.message}
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
            <SectionLink
              sectionId="waitlist"
              className="btn-primary-gloss inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 font-body text-[14.5px] font-medium text-white"
            >
              <span>Join the Waitlist</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </SectionLink>
            <button
              type="button"
              onClick={resetToEmail}
              className="glass-frosted cursor-pointer rounded-xl border border-[var(--glass-border)] px-4 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
            >
              Try another email
            </button>
          </div>
        </div>
      );
    }

    if (opts.state === 'pending_verification') {
      return (
        <div className="flex flex-col items-center gap-4 py-3 text-center" role="status">
          {opts.isDemo && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent)]">
              <FlaskConical className="h-3 w-3" aria-hidden="true" />
              Demo Mode · Illustrative
            </span>
          )}
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-amber)]/45 bg-[var(--accent-amber)]/12 text-[var(--accent-amber)]">
            <MailCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-[22px] font-medium text-[var(--foreground)]">
              {opts.name ? `${opts.name}, verification pending` : 'Email verification pending'}
            </h2>
            <p className="mt-1 font-mono text-[13px] text-[var(--foreground-muted)]">
              {opts.emailMasked}
            </p>
          </div>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            {opts.message}
          </p>
          <div className="grid w-full grid-cols-2 gap-3 text-left">
            <div className="glass-subtle rounded-xl border border-[var(--border)] p-3.5">
              <p className="font-body text-[12px] text-[var(--foreground-muted)]">Verification</p>
              <p className="mt-0.5 font-body text-[14px] font-medium text-[var(--accent-amber)]">
                {opts.verificationLabel}
              </p>
            </div>
            <div className="glass-subtle rounded-xl border border-[var(--border)] p-3.5">
              <p className="font-body text-[12px] text-[var(--foreground-muted)]">Joined</p>
              <p className="mt-0.5 font-mono text-[13.5px] text-[var(--foreground)]">
                {opts.joinedDate ?? '—'}
              </p>
            </div>
          </div>
        </div>
      );
    }

    const isPositive = opts.state === 'invited' || opts.state === 'approved';
    const headline =
      opts.state === 'approved'
        ? opts.name
          ? `Welcome, ${opts.name}`
          : 'Access granted!'
        : opts.state === 'invited'
          ? opts.name
            ? `You’re invited, ${opts.name}`
            : 'Invitation received!'
          : opts.name
            ? `Welcome back, ${opts.name}`
            : "You're on the waitlist!";

    return (
      <div className="flex flex-col gap-5" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-2 text-center">
          {opts.isDemo && (
            <span className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent)]">
              <FlaskConical className="h-3 w-3" aria-hidden="true" />
              Demo Mode · Illustrative
            </span>
          )}
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-full border',
              isPositive
                ? 'border-[var(--success)]/45 bg-[var(--success)]/12 text-[var(--success)]'
                : 'border-[var(--accent)]/45 bg-[var(--accent-soft)] text-[var(--accent)]'
            )}
          >
            {isPositive ? (
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
          <h2 className="font-display text-[25px] font-normal tracking-[-0.025em] text-[var(--foreground)]">
            {headline}
          </h2>
          <p className="font-mono text-[13px] text-[var(--foreground-muted)]">{opts.emailMasked}</p>
        </div>

        {typeof opts.position === 'number' && Number.isFinite(opts.position) && (
          <div className="glass-subtle rounded-2xl border border-[var(--glass-border)] px-6 py-6 text-center">
            <p className="font-body text-[13px] font-medium uppercase tracking-[0.08em] text-[var(--foreground-secondary)]">
              Your waitlist position
            </p>
            <p className="mt-1.5 font-display text-[clamp(2.75rem,5.5vw,3.75rem)] font-medium leading-none tracking-[-0.04em] text-[var(--accent)] tabular-nums">
              <QueuePositionCounter value={opts.position} prefix="#" />
            </p>
            {typeof opts.peopleAhead === 'number' && Number.isFinite(opts.peopleAhead) && (
              <p className="mt-2.5 font-body text-[14.5px] text-[var(--foreground-secondary)]">
                <QueuePositionCounter
                  value={opts.peopleAhead}
                  className="font-medium text-[var(--foreground)] tabular-nums"
                />{' '}
                {opts.peopleAhead === 1 ? 'person' : 'people'} ahead of you
              </p>
            )}
            <QueueDots position={opts.position} />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="glass-subtle rounded-xl border border-[var(--border)] p-3.5">
            <p className="font-body text-[12px] text-[var(--foreground-muted)]">Status</p>
            <p className="mt-0.5 font-body text-[14px] font-medium text-[var(--foreground)]">
              {opts.verificationLabel}
            </p>
          </div>
          <div className="glass-subtle rounded-xl border border-[var(--border)] p-3.5">
            <p className="font-body text-[12px] text-[var(--foreground-muted)]">Access</p>
            <p
              className={cn(
                'mt-0.5 font-body text-[14px] font-medium',
                isPositive ? 'text-[var(--success)]' : 'text-[var(--foreground)]'
              )}
            >
              {opts.accessLabel}
            </p>
          </div>
          <div className="glass-subtle rounded-xl border border-[var(--border)] p-3.5">
            <p className="font-body text-[12px] text-[var(--foreground-muted)]">Joined</p>
            <p className="mt-0.5 font-mono text-[13.5px] text-[var(--foreground)] tabular-nums">
              {opts.joinedDate ?? '—'}
            </p>
          </div>
          <div className="glass-subtle rounded-xl border border-[var(--border)] p-3.5">
            <p className="font-body text-[12px] text-[var(--foreground-muted)]">Last updated</p>
            <p className="mt-0.5 font-mono text-[13.5px] text-[var(--foreground)] tabular-nums">
              {opts.lastUpdated}
            </p>
          </div>
        </div>

        <p className="text-center font-body text-[13.5px] leading-[1.55] text-[var(--foreground-secondary)]">
          {opts.message}
        </p>

        {!opts.isDemo && (
          <div className="flex justify-center pt-1">
            <LoadingButton
              type="button"
              loading={isRefreshing}
              loadingLabel="Refreshing..."
              onClick={handleRefresh}
              className="glass-frosted border border-[var(--glass-border)] px-5 py-2.5 font-body text-[14px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Refresh position</span>
            </LoadingButton>
          </div>
        )}
      </div>
    );
  };

  const renderBody = () => {
    if (step === 'loading') {
      return (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center gap-5 py-6"
        >
          <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] shadow-[0_0_24px_var(--ambient-glow)]">
            <RefreshCw className="h-5 w-5 animate-spin text-[var(--accent)]" aria-hidden="true" />
          </div>
          <p className="font-body text-[14.5px] text-[var(--foreground-secondary)]">
            Checking waitlist status…
          </p>
          <div className="w-full space-y-3" aria-hidden="true">
            <div className="h-24 w-full animate-pulse rounded-2xl bg-[var(--foreground-muted)]/12" />
            <div className="grid grid-cols-2 gap-3">
              <div className="h-14 animate-pulse rounded-xl bg-[var(--foreground-muted)]/10" />
              <div className="h-14 animate-pulse rounded-xl bg-[var(--foreground-muted)]/10" />
            </div>
          </div>
        </div>
      );
    }

    if (step === 'demo_result' && demoRecord) {
      return renderMembershipCard({
        isDemo: true,
        name: demoRecord.name,
        emailMasked: demoRecord.maskedEmail,
        state: demoRecord.state,
        position: demoRecord.position,
        peopleAhead: demoRecord.peopleAhead,
        verificationLabel: demoRecord.verificationLabel,
        accessLabel: demoRecord.accessLabel,
        joinedDate: demoRecord.joinedDate,
        lastUpdated: demoRecord.lastUpdated,
        message: demoRecord.message,
      });
    }

    if (step === 'email') {
      return (
        <form onSubmit={handleCheckEmail} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={emailId}
              className="font-body text-[14px] font-medium text-[var(--foreground)]"
            >
              Email address
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(null);
              }}
              autoComplete="email"
              inputMode="email"
              placeholder="you@company.com"
              disabled={submitting}
              required
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? `${emailId}-err` : undefined}
              className="se-input px-4 py-3 font-body text-[15.5px]"
            />
            {emailError && (
              <span
                id={`${emailId}-err`}
                role="alert"
                className="font-body text-[13px] text-[var(--error)]"
              >
                {emailError}
              </span>
            )}
          </div>

          <div className="pt-1">
            <StarBorder
              type="submit"
              disabled={submitting}
              aria-busy={submitting || undefined}
              theme={isLight ? 'light' : 'dark'}
              color="#ffffff"
              trailColor={isLight ? '#2563eb' : '#38bdf8'}
              outerGlowColor={isLight ? '#1d4ed8' : '#3b82f6'}
              backgroundColor={
                isLight
                  ? 'linear-gradient(165deg, #2563eb 0%, #1d4ed8 52%, #1e3a8a 100%)'
                  : 'linear-gradient(165deg, #4b8dff 0%, #3b82f6 50%, #2563eb 100%)'
              }
              textColor="#ffffff"
              borderColor={
                isLight ? 'rgba(30, 58, 138, 0.36)' : 'rgba(147, 197, 253, 0.28)'
              }
              duration={5.5}
              trailLength={0.22}
              thickness={1.75}
              radius={14}
              glow={0.9}
              hover="brighten"
              clickPulse
              className="w-full py-3.5 text-[15.5px] font-medium"
            >
              <LoadingButtonContent
                loading={submitting}
                loadingLabel="Checking your position..."
              >
                <span>Check my position</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LoadingButtonContent>
            </StarBorder>
          </div>

          {demoEnabled && (
            <div className="mt-2 rounded-2xl border border-dashed border-[var(--accent)]/35 bg-[var(--accent-soft)]/50 p-3.5">
              <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent)]">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                Try demo preview (synthetic data)
              </p>
              <div className="flex flex-wrap gap-2">
                {DEMO_QUICK_EMAILS.map((d) => (
                  <button
                    key={d.email}
                    type="button"
                    onClick={() => previewDemoEmail(d.email)}
                    className="cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface-elevated)]/70 px-3 py-1 font-body text-[12.5px] text-[var(--foreground)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>
      );
    }

    if (step === 'otp') {
      return (
        <form onSubmit={handleVerifyOtp} noValidate className="flex flex-col gap-5">
          <div className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--glass-subtle)] px-4 py-3">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[13.5px] text-[var(--foreground)]">{masked}</p>
              <p className="mt-0.5 font-body text-[13px] leading-[1.5] text-[var(--foreground-secondary)]">
                {statusMessage ||
                  'Verify your email before private waitlist details are shown.'}
              </p>
            </div>
          </div>

          <fieldset disabled={verifying} aria-labelledby={otpLegendId}>
            <legend
              id={otpLegendId}
              className="mb-2 font-body text-[14px] font-medium text-[var(--foreground)]"
            >
              Enter {OTP_LENGTH}-digit verification code
            </legend>
            <div
              className="grid gap-2 sm:gap-2.5"
              style={{ gridTemplateColumns: `repeat(${OTP_LENGTH}, minmax(0, 1fr))` }}
            >
              {digits.map((val, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                  maxLength={OTP_LENGTH}
                  value={val}
                  aria-label={`Digit ${idx + 1} of ${OTP_LENGTH}`}
                  aria-invalid={otpErrorKind === 'invalid' || otpErrorKind === 'expired'}
                  onChange={(e) => applyOtpAt(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  className="se-input aspect-[4/5] max-h-[58px] text-center font-mono text-[20px] font-medium tabular-nums"
                />
              ))}
            </div>
          </fieldset>

          {otpError && (
            <div
              role="alert"
              className={cn(
                'rounded-xl border px-4 py-3 font-body text-[13.5px]',
                otpErrorKind === 'expired'
                  ? 'border-[var(--accent-amber)]/45 bg-[var(--accent-amber)]/10 text-[var(--accent-amber)]'
                  : 'border-[var(--error)]/40 bg-[var(--error)]/10 text-[var(--error)]'
              )}
            >
              {otpError}
            </div>
          )}

          <StarBorder
            type="submit"
            disabled={verifying || !otpComplete}
            aria-busy={verifying || undefined}
            theme={isLight ? 'light' : 'dark'}
            color="#ffffff"
            trailColor={isLight ? '#2563eb' : '#38bdf8'}
            outerGlowColor={isLight ? '#1d4ed8' : '#3b82f6'}
            backgroundColor={
              isLight
                ? 'linear-gradient(165deg, #2563eb 0%, #1d4ed8 52%, #1e3a8a 100%)'
                : 'linear-gradient(165deg, #4b8dff 0%, #3b82f6 50%, #2563eb 100%)'
            }
            textColor="#ffffff"
            borderColor={
              isLight ? 'rgba(30, 58, 138, 0.36)' : 'rgba(147, 197, 253, 0.28)'
            }
            duration={5.5}
            trailLength={0.22}
            thickness={1.75}
            radius={14}
            glow={0.9}
            hover="brighten"
            clickPulse
            className="w-full py-3.5 text-[15.5px] font-medium"
          >
            <LoadingButtonContent loading={verifying} loadingLabel="Verifying email...">
              <span>Verify email</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LoadingButtonContent>
          </StarBorder>

          <div className="flex items-center justify-between gap-3 text-[13.5px]">
            <button
              type="button"
              onClick={resetToEmail}
              className="editorial-link cursor-pointer text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
            >
              Check another email
            </button>

            <button
              type="button"
              onClick={handleResendCode}
              disabled={countdown > 0 || resending}
              className={cn(
                'inline-flex items-center gap-1.5 rounded font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                countdown > 0
                  ? 'cursor-not-allowed text-[var(--foreground-muted)]'
                  : 'cursor-pointer text-[var(--accent)] hover:underline'
              )}
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', resending && 'animate-spin')}
                aria-hidden="true"
              />
              <span>
                {resending
                  ? 'Sending…'
                  : countdown > 0
                    ? `Resend in ${countdown}s`
                    : 'Resend code'}
              </span>
            </button>
          </div>
        </form>
      );
    }

    if (step === 'backend_unavailable' || step === 'network_error' || step === 'error') {
      const Icon =
        step === 'network_error'
          ? WifiOff
          : step === 'backend_unavailable'
            ? ServerOff
            : XCircle;
      const title =
        step === 'network_error'
          ? 'Network connection issue'
          : step === 'backend_unavailable'
            ? 'Status service unavailable'
            : 'Unable to check status';

      return (
        <div role="alert" className="flex flex-col items-center gap-4 py-4 text-center">
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-full border',
              step === 'backend_unavailable'
                ? 'border-[var(--accent-amber)]/45 bg-[var(--accent-amber)]/12 text-[var(--accent-amber)]'
                : 'border-[var(--error)]/40 bg-[var(--error)]/12 text-[var(--error)]'
            )}
          >
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[21px] font-medium text-[var(--foreground)]">
            {title}
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            {statusMessage ||
              'The waitlist status API is not connected yet. Queue positions are never fabricated.'}
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
            <LoadingButton
              type="button"
              loading={submitting}
              loadingLabel="Retrying..."
              onClick={resetToEmail}
              className="glass-frosted border border-[var(--glass-border)] px-5 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Try again</span>
            </LoadingButton>
          </div>
        </div>
      );
    }

    // Real verified backend response
    if (!statusData?.registered || statusData.status === 'not_registered') {
      return renderMembershipCard({
        emailMasked: masked,
        state: 'not_registered',
        position: null,
        peopleAhead: null,
        verificationLabel: 'Not found',
        accessLabel: 'Not registered',
        joinedDate: null,
        lastUpdated: formatIsoDate(new Date().toISOString()),
        message:
          statusData?.message ||
          'No waitlist registration was found for this verified email address.',
      });
    }

    const mappedState =
      statusData.status === 'approved'
        ? 'approved'
        : statusData.status === 'invited'
          ? 'invited'
          : 'verified';

    return renderMembershipCard({
      emailMasked: masked,
      state: mappedState,
      position:
        typeof statusData.position === 'number' && Number.isFinite(statusData.position)
          ? statusData.position
          : null,
      peopleAhead:
        typeof statusData.peopleAhead === 'number' && Number.isFinite(statusData.peopleAhead)
          ? statusData.peopleAhead
          : null,
      verificationLabel: 'Verified',
      accessLabel: membershipStatusLabel(statusData.status),
      joinedDate: formatIsoDate(statusData.registeredAt),
      lastUpdated: formatIsoDate(new Date().toISOString()),
      message:
        statusData.message ||
        'Queue position is retrieved from your authenticated waitlist record.',
    });
  };

  return (
    <AuthShell
      title="Check your waitlist position"
      subtitle="Enter the email address you used to join the waitlist."
      maxWidthClass="max-w-[520px]"
      hideBackLink
      footer={renderFooter()}
    >
      {renderBody()}
    </AuthShell>
  );
}
