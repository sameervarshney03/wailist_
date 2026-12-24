'use client';

import React, { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { PasswordStrengthMeter } from '@/components/auth/PasswordStrengthMeter';
import { SpecularButton } from '@/components/ui/SpecularButton';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuth } from '@/hooks/useAuth';
import { signupSchema } from '@/lib/validation';
import { cn } from '@/lib/utils';

type FieldErrors = Partial<Record<'fullName' | 'email' | 'password' | 'confirmPassword', string>>;

export function SignupForm() {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const { signup, pendingVerification, clearError } = useAuth();

  const nameId = useId();
  const emailId = useId();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(pendingVerification?.email ?? '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    clearError();
    return () => {
      setPassword('');
      setConfirmPassword('');
    };
  }, [clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setFieldErrors({});

    const parsed = signupSchema.safeParse({
      fullName,
      email,
      password,
      confirmPassword,
    });

    if (!parsed.success) {
      const nextErr: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors | undefined;
        if (key && !nextErr[key]) nextErr[key] = issue.message;
      }
      setFieldErrors(nextErr);
      return;
    }

    setSubmitting(true);
    try {
      const res = await signup(parsed.data);
      // Immediately clear sensitive password fields from React state
      setPassword('');
      setConfirmPassword('');
      if (res.verificationRequired) {
        router.push('/verify-otp');
      } else {
        router.push('/waitlist/status');
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to create your account right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Verify your email to securely access your waitlist position and updates."
      footer={
        <>
          Already have an account?{' '}
          <Link
            href="/login"
            className="editorial-link font-medium text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
          >
            Login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={nameId}
            className="font-body text-[14px] font-medium text-[var(--foreground)]"
          >
            Full name
          </label>
          <input
            id={nameId}
            name="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoComplete="name"
            placeholder="Elena Vance"
            disabled={submitting}
            required
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={fieldErrors.fullName ? `${nameId}-err` : undefined}
            className="se-input px-4 py-3 font-body text-[15.5px]"
          />
          {fieldErrors.fullName && (
            <span
              id={`${nameId}-err`}
              role="alert"
              className="font-body text-[13px] text-[var(--error)]"
            >
              {fieldErrors.fullName}
            </span>
          )}
        </div>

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
            aria-describedby={fieldErrors.email ? `${emailId}-err` : undefined}
            className="se-input px-4 py-3 font-body text-[15.5px]"
          />
          {fieldErrors.email && (
            <span
              id={`${emailId}-err`}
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
          autoComplete="new-password"
          placeholder="Create a strong password"
          error={fieldErrors.password}
          disabled={submitting}
        />

        <PasswordStrengthMeter password={password} />

        <PasswordInput
          label="Confirm password"
          name="confirmPassword"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={fieldErrors.confirmPassword}
          disabled={submitting}
        />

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
                <span>Creating account…</span>
              </>
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </SpecularButton>
        </div>
      </form>
    </AuthShell>
  );
}
