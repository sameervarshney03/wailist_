'use client';

import React, { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { SpecularButton } from '@/components/ui/SpecularButton';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuth } from '@/hooks/useAuth';
import { loginSchema, sanitizeRedirectPath } from '@/lib/validation';
import { cn } from '@/lib/utils';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const { login, sessionExpired, clearError } = useAuth();

  const emailId = useId();
  const emailErrorId = `${emailId}-error`;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nextPath = sanitizeRedirectPath(searchParams.get('next'), '/waitlist/status');

  useEffect(() => {
    clearError();
    return () => {
      // Clear sensitive password value when leaving screen
      setPassword('');
    };
  }, [clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setFieldErrors({});

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErr: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'email') nextErr.email = issue.message;
        if (issue.path[0] === 'password') nextErr.password = issue.message;
      }
      setFieldErrors(nextErr);
      return;
    }

    setSubmitting(true);
    try {
      await login(parsed.data);
      setPassword('');
      router.push(nextPath);
    } catch (err) {
      setPassword('');
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to sign in right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in with your email and password to view your waitlist status."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            href="/signup"
            className="editorial-link font-medium text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
          >
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {sessionExpired && !formError && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[var(--accent-amber)]/40 bg-[var(--accent-amber)]/10 px-4 py-3 font-body text-[13.5px] text-[var(--accent-amber)]"
          >
            Your session expired. Please sign in again to continue.
          </div>
        )}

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
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            inputMode="email"
            placeholder="you@company.com"
            disabled={submitting}
            required
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? emailErrorId : undefined}
            className="se-input px-4 py-3 font-body text-[15.5px]"
          />
          {fieldErrors.email && (
            <span
              id={emailErrorId}
              role="alert"
              className="font-body text-[13px] text-[var(--error)]"
            >
              {fieldErrors.email}
            </span>
          )}
        </div>

        <PasswordInput
          label="Password"
          name="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          placeholder="Enter your password"
          error={fieldErrors.password}
          disabled={submitting}
        />

        <div className="flex justify-end">
          <Link
            href="/forgot-password"
            className="editorial-link font-body text-[13.5px] text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
          >
            Forgot password?
          </Link>
        </div>

        {formError && (
          <div
            role="alert"
            aria-live="assertive"
            className="rounded-xl border border-[var(--error)]/40 bg-[var(--error)]/10 px-4 py-3 font-body text-[13.5px] text-[var(--error)]"
          >
            {formError}
          </div>
        )}

        <div className="pt-1">
          <SpecularButton
            type="submit"
            disabled={submitting}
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
              'btn-primary-gloss w-full bg-[var(--accent)] py-3.5 font-body text-[15.5px] font-medium text-white',
              isLight && 'specular-button--royal-border btn-continue-royal'
            )}
            contentClassName="gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Signing in…</span>
              </>
            ) : (
              <>
                <span>Login</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </SpecularButton>
        </div>
      </form>
    </AuthShell>
  );
}
