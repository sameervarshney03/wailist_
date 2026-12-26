'use client';

import React, { useId, useState } from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import { emailSchema } from '@/lib/validation';
import { LoadingButtonContent } from '@/components/ui/LoadingButton';

export function ContactForm() {
  const nameId = useId();
  const emailId = useId();
  const subjectId = useId();
  const msgId = useId();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [readyMailto, setReadyMailto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: Record<string, string> = {};
    if (name.trim().length < 2) nextErr.name = 'Please enter your name.';
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) nextErr.email = parsedEmail.error.issues[0]?.message ?? 'Enter a valid email.';
    if (subject.trim().length < 3) nextErr.subject = 'Please add a short subject.';
    if (message.trim().length < 10) nextErr.message = 'Please enter at least 10 characters.';

    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0) return;

    setLoading(true);
    const body = `Name: ${name.trim()}\nEmail: ${parsedEmail.data}\n\n${message.trim()}`;
    const href = `mailto:contact@leedfintech.in?subject=${encodeURIComponent(
      `[SearchEngine] ${subject.trim()}`
    )}&body=${encodeURIComponent(body)}`;
    setReadyMailto(href);
    window.setTimeout(() => {
      setLoading(false);
    }, 250);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={nameId} className="font-body text-[14px] font-medium text-[var(--foreground)]">
            Full name
          </label>
          <input
            id={nameId}
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setReadyMailto(null);
            }}
            placeholder="Your name"
            className="se-input px-4 py-3 font-body text-[15px]"
          />
          {errors.name && <span role="alert" className="text-[12.5px] text-[var(--error)]">{errors.name}</span>}
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={emailId} className="font-body text-[14px] font-medium text-[var(--foreground)]">
            Email address
          </label>
          <input
            id={emailId}
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setReadyMailto(null);
            }}
            placeholder="you@company.com"
            className="se-input px-4 py-3 font-body text-[15px]"
          />
          {errors.email && <span role="alert" className="text-[12.5px] text-[var(--error)]">{errors.email}</span>}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={subjectId} className="font-body text-[14px] font-medium text-[var(--foreground)]">
          Subject
        </label>
        <input
          id={subjectId}
          type="text"
          value={subject}
          onChange={(e) => {
            setSubject(e.target.value);
            setReadyMailto(null);
          }}
          placeholder="Early access question, partnership, or feedback"
          className="se-input px-4 py-3 font-body text-[15px]"
        />
        {errors.subject && <span role="alert" className="text-[12.5px] text-[var(--error)]">{errors.subject}</span>}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={msgId} className="font-body text-[14px] font-medium text-[var(--foreground)]">
          Message
        </label>
        <textarea
          id={msgId}
          rows={5}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            setReadyMailto(null);
          }}
          placeholder="Tell us how we can help..."
          className="se-input resize-y px-4 py-3 font-body text-[15px]"
        />
        {errors.message && <span role="alert" className="text-[12.5px] text-[var(--error)]">{errors.message}</span>}
      </div>

      <p className="font-body text-[13px] leading-[1.55] text-[var(--foreground-muted)]">
        Direct web form delivery is not connected to a backend yet. Preparing your message generates
        a pre-filled email draft addressed to{' '}
        <a href="mailto:contact@leedfintech.in" className="text-[var(--accent)] hover:underline">
          contact@leedfintech.in
        </a>
        .
      </p>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary-gloss inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 font-body text-[15px] font-medium text-white disabled:opacity-60"
        >
          <LoadingButtonContent loading={loading} loadingLabel="Preparing email...">
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Prepare Email Draft</span>
          </LoadingButtonContent>
        </button>

        {readyMailto && (
          <a
            href={readyMailto}
            className="glass-frosted inline-flex items-center gap-2 rounded-xl border border-[var(--accent)]/50 px-5 py-3 font-body text-[14.5px] font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)]"
          >
            <span>Open in Mail App</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </form>
  );
}
