'use client';

import React, { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, FlaskConical, ShieldAlert, ShieldCheck } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { LoadingButtonContent } from '@/components/ui/LoadingButton';
import { useAuth } from '@/components/AuthContext';
import { isDemoModeEnabled, startDemoSession } from '@/lib/demo/config';
import { emailSchema } from '@/lib/validation';

export default function AdminLoginPage() {
  const { user, isAdmin, loading, authError, signInWithGoogle } = useAuth();
  const router = useRouter();
  const demoEnabled = isDemoModeEnabled();

  const emailId = useId();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      router.replace('/admin/dashboard');
    }
  }, [loading, user, isAdmin, router]);

  const handleOperatorFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldError(null);
    setFormError(null);

    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Enter a valid operator email.');
      return;
    }
    if (password.trim().length < 6) {
      setFormError('Enter your operator password to continue.');
      return;
    }

    // Never grant real admin access based on email address alone.
    setPassword('');
    setFormError(
      'Direct email/password operator authentication requires the production backend. Authorized operators can sign in with Google below.'
    );
  };

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setFormError(null);
    const ok = await signInWithGoogle();
    if (ok) {
      router.replace('/admin/dashboard');
    }
    setSigningIn(false);
  };

  const handleDemoAdminPreview = () => {
    if (!demoEnabled) return;
    startDemoSession('admin', 'admin@example.com');
    router.push('/admin/dashboard');
  };

  return (
    <AuthShell
      title="Admin Console"
      subtitle="Restricted operator sign-in for SearchEngine by LeedFinTech."
      maxWidthClass="max-w-[460px]"
      footer={
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px]">
          <span>Invite-only operator access</span>
          <span className="h-3 w-px bg-[var(--border)]" aria-hidden="true" />
          <Link href="/" className="editorial-link text-[var(--accent)]">
            Return to public site
          </Link>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--glass-subtle)] px-4 py-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <p className="font-body text-[13px] leading-[1.55] text-[var(--foreground-secondary)]">
            Public admin registration is disabled. Only verified operator accounts may access
            administrative controls and waitlist records.
          </p>
        </div>

        <form onSubmit={handleOperatorFormSubmit} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={emailId}
              className="font-body text-[14px] font-medium text-[var(--foreground)]"
            >
              Operator email
            </label>
            <input
              id={emailId}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldError) setFieldError(null);
              }}
              autoComplete="username"
              placeholder="operator@leedfintech.in"
              disabled={signingIn || loading}
              className="se-input px-4 py-3 font-body text-[15px]"
            />
            {fieldError && (
              <span role="alert" className="font-body text-[12.5px] text-[var(--error)]">
                {fieldError}
              </span>
            )}
          </div>

          <PasswordInput
            label="Password"
            name="password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
            placeholder="Enter operator password"
            disabled={signingIn || loading}
          />

          {(formError || authError) && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[var(--error)]/40 bg-[var(--error)]/10 px-4 py-3 font-body text-[13px] text-[var(--error)]"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formError || authError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={signingIn || loading}
            className="btn-primary-gloss inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-body text-[15px] font-medium text-white disabled:opacity-60"
          >
            <LoadingButtonContent loading={signingIn} loadingLabel="Verifying...">
              <span>Sign in</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LoadingButtonContent>
          </button>
        </form>

        <div className="relative flex items-center justify-center">
          <span className="h-px w-full bg-[var(--border)]" aria-hidden="true" />
          <span className="absolute bg-[var(--glass-optical)] px-3 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
            or verified SSO
          </span>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={signingIn || loading}
          className="glass-frosted inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--glass-border)] px-4 py-2.5 font-body text-[14px] font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)] disabled:opacity-60"
        >
          <span>Sign in with authorized Google operator account</span>
        </button>

        {demoEnabled && (
          <div className="rounded-2xl border border-dashed border-[var(--accent)]/35 bg-[var(--accent-soft)]/50 p-3.5">
            <p className="mb-2 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent)]">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              Isolated Demo Preview
            </p>
            <button
              type="button"
              onClick={handleDemoAdminPreview}
              className="w-full cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/80 px-3 py-2 font-body text-[13.5px] font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Try demo admin dashboard (synthetic data only)
            </button>
          </div>
        )}
      </div>
    </AuthShell>
  );
}
