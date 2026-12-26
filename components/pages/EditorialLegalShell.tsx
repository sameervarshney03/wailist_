'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUp } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { cn } from '@/lib/utils';

export interface LegalSectionItem {
  id: string;
  title: string;
  paragraphs: string[];
  link?: { label: string; href: string };
}

interface EditorialLegalShellProps {
  title: string;
  eyebrow: string;
  effectiveDate: string;
  intro: string;
  sections: LegalSectionItem[];
}

export function EditorialLegalShell({
  title,
  eyebrow,
  effectiveDate,
  intro,
  sections,
}: EditorialLegalShellProps) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + 180;
      let current = sections[0]?.id ?? '';
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.offsetTop <= y) current = s.id;
      }
      setActiveId(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [sections]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      <Navbar />

      <main className="relative flex-1 pt-28 pb-20 sm:pt-32 sm:pb-24">
        <div className="mx-auto max-w-6xl px-[var(--page-gutter)]">
          <Link
            href="/"
            className="editorial-link inline-flex items-center gap-1.5 font-body text-[14px] text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to homepage</span>
          </Link>

          <header className="mt-6 max-w-3xl border-b border-[var(--border)] pb-8">
            <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--accent)]">
              {eyebrow}
            </p>
            <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3.1rem)] font-normal leading-[1.08] tracking-[-0.03em] text-[var(--foreground)]">
              {title}
            </h1>
            <p className="mt-3 font-body text-[16px] leading-[1.65] text-[var(--foreground-secondary)]">
              {intro}
            </p>
            <p className="mt-4 font-mono text-[12px] text-[var(--foreground-muted)]">
              {effectiveDate}
            </p>
          </header>

          {/* Mobile section jump nav */}
          <nav
            aria-label="Section navigation"
            className="mt-6 flex gap-2 overflow-x-auto pb-2 lg:hidden hide-scrollbar"
          >
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={cn(
                  'shrink-0 rounded-full border px-3.5 py-1.5 font-body text-[13px] transition-colors',
                  activeId === s.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)]'
                    : 'border-[var(--border)] text-[var(--foreground-secondary)]'
                )}
              >
                {s.title}
              </a>
            ))}
          </nav>

          <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-12 lg:grid-cols-[240px_1fr] lg:gap-14">
            {/* Sticky Desktop Table of Contents */}
            <aside className="hidden lg:block">
              <nav
                aria-label="Table of contents"
                className="sticky top-28 flex flex-col gap-1 border-l border-[var(--border)] pl-4"
              >
                <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--foreground-muted)]">
                  On this page
                </p>
                {sections.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className={cn(
                      'rounded py-1.5 font-body text-[13.5px] leading-[1.4] transition-colors',
                      activeId === s.id
                        ? 'font-medium text-[var(--accent)]'
                        : 'text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
                    )}
                  >
                    {s.title}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="mt-4 inline-flex w-fit cursor-pointer items-center gap-1.5 font-mono text-[11.5px] text-[var(--foreground-muted)] transition-colors hover:text-[var(--foreground)]"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to top</span>
                </button>
              </nav>
            </aside>

            {/* Editorial Content */}
            <article className="flex flex-col gap-10">
              {sections.map((s) => (
                <section key={s.id} id={s.id} className="scroll-mt-28 flex flex-col gap-3">
                  <h2 className="font-display text-[22px] font-medium tracking-[-0.02em] text-[var(--foreground)]">
                    {s.title}
                  </h2>
                  {s.paragraphs.map((p, idx) => (
                    <p
                      key={idx}
                      className="max-w-[68ch] font-body text-[15.5px] leading-[1.75] text-[var(--foreground-secondary)]"
                    >
                      {p}
                    </p>
                  ))}
                  {s.link && (
                    <a
                      href={s.link.href}
                      className="editorial-link w-fit font-body text-[14.5px] font-medium text-[var(--accent)]"
                    >
                      {s.link.label}
                    </a>
                  )}
                </section>
              ))}

              <div className="border-t border-[var(--border)] pt-6 lg:hidden">
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[12px] text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to top</span>
                </button>
              </div>
            </article>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
