'use client';

import React, { useId, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { SpecularButton } from '@/components/ui/SpecularButton';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuth } from '@/hooks/useAuth';
import { forgotPasswordSchema } from '@/lib/validation';
import { cn } from '@/lib/utils';

const GENERIC_CONFIRMATION =
  'If an account exists for that email address, we have sent password reset instructions. Check your inbox and spam folder.';

export function ForgotPasswordForm() {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const { forgotPassword } = useAuth();
  const emailId = useId();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setEmailError(null);
    setFormError(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? 'Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await forgotPassword(parsed.data);
      setSent(true);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to send reset instructions right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email address and we will send password reset instructions if an account exists."
      backHref="/login"
      backLabel="Return to login"
      footer={
        <Link
          href="/login"
          className="editorial-link font-medium text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
        >
          Return to login
        </Link>
      }
    >
      {sent ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center gap-4 py-4 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--success)]/40 bg-[var(--success)]/12 text-[var(--success)]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[22px] font-medium text-[var(--foreground)]">
            Check your inbox
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            {GENERIC_CONFIRMATION}
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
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
                  <span>Sending…</span>
                </>
              ) : (
                <>
                  <span>Send reset instructions</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </SpecularButton>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
