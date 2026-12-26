'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ChevronDown, FlaskConical, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useDemoStore } from '@/components/demo/useDemoStore';
import {
  ANNOUNCEMENT_CATEGORIES,
  PUBLIC_SEED_ANNOUNCEMENTS,
  type DemoAnnouncementCategory,
} from '@/lib/demo/store';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

export function PublicUpdatesView() {
  const { state, demoEnabled } = useDemoStore();
  const reducedMotion = useReducedMotion();
  const [category, setCategory] = useState<'ALL' | DemoAnnouncementCategory>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const published = useMemo(() => {
    const src = demoEnabled ? state.announcements : PUBLIC_SEED_ANNOUNCEMENTS;
    return src
      .filter((a) => a.status === 'published')
      .filter((a) => category === 'ALL' || a.category === category)
      .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));
  }, [category, demoEnabled, state.announcements]);

  const featured = published.find((a) => a.featured) ?? published[0] ?? null;
  const rest = featured ? published.filter((a) => a.id !== featured.id) : [];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      <Navbar />

      <main className="flex-1 pt-28 pb-24 sm:pt-32">
        <div className="mx-auto max-w-4xl px-[var(--page-gutter)]">
          <Link
            href="/"
            className="editorial-link inline-flex items-center gap-1.5 font-body text-[14px] text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to homepage</span>
          </Link>

          <header className="mt-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--accent)]">
                Changelog &amp; Announcements
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--accent)]">
                <FlaskConical className="h-3 w-3" aria-hidden="true" />
                Illustrative Prelaunch Feed
              </span>
            </div>
            <h1 className="mt-3 font-display text-[clamp(2.1rem,4.4vw,3.2rem)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
              Product Updates.
            </h1>
            <p className="mt-3 max-w-2xl font-body text-[16px] leading-[1.65] text-[var(--foreground-secondary)]">
              Progress notes, architecture write-ups, and waitlist announcements from the
              SearchEngine team.
            </p>
          </header>

          {/* Category Filters */}
          <div
            role="tablist"
            aria-label="Filter updates by category"
            className="mt-8 flex flex-wrap gap-2"
          >
            {(['ALL', ...ANNOUNCEMENT_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={cn(
                  'cursor-pointer rounded-full border px-3.5 py-1.5 font-body text-[13.5px] transition-colors',
                  category === cat
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
                )}
              >
                {cat === 'ALL' ? 'All updates' : cat}
              </button>
            ))}
          </div>

          {!featured ? (
            <div className="mt-10 glass-frosted rounded-3xl border border-[var(--border)] p-12 text-center">
              <p className="font-display text-[19px] font-medium text-[var(--foreground)]">
                No updates in this category yet
              </p>
              <p className="mt-2 font-body text-[14.5px] text-[var(--foreground-secondary)]">
                Try switching filters to view all published announcements.
              </p>
            </div>
          ) : (
            <div className="mt-8 flex flex-col gap-6">
              {/* Featured Update */}
              <article className="glass-optical rounded-3xl border border-[var(--accent)]/35 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent)]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Featured · {featured.category}
                  </span>
                  <time className="font-mono text-[12px] text-[var(--foreground-muted)]">
                    {featured.publishedAt ?? 'Prelaunch'}
                  </time>
                </div>
                <h2 className="mt-4 font-display text-[clamp(1.45rem,2.8vw,2rem)] font-medium leading-[1.2] tracking-[-0.025em] text-[var(--foreground)]">
                  {featured.title}
                </h2>
                <p className="mt-2.5 font-body text-[15.5px] leading-[1.65] text-[var(--foreground-secondary)]">
                  {featured.shortDescription}
                </p>
                <p className="mt-3 border-t border-[var(--border)] pt-4 font-body text-[15px] leading-[1.7] text-[var(--foreground-secondary)]">
                  {featured.content}
                </p>
              </article>

              {/* Chronological Expandable List */}
              {rest.length > 0 && (
                <div className="flex flex-col divide-y divide-[var(--border)] rounded-3xl border border-[var(--glass-border)] bg-[var(--glass-background)] backdrop-blur-xl">
                  {rest.map((item) => {
                    const isOpen = expandedId === item.id;
                    return (
                      <article key={item.id}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setExpandedId((p) => (p === item.id ? null : item.id))}
                          className="flex w-full cursor-pointer flex-col gap-2 px-6 py-5 text-left transition-colors hover:bg-[var(--glass-subtle)] sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--accent)]">
                                {item.category}
                              </span>
                              <span className="font-mono text-[11.5px] text-[var(--foreground-muted)]">
                                {item.publishedAt ?? 'Prelaunch'}
                              </span>
                            </div>
                            <h3 className="mt-1 font-display text-[19px] font-medium tracking-[-0.015em] text-[var(--foreground)]">
                              {item.title}
                            </h3>
                            <p className="mt-1 font-body text-[14.5px] text-[var(--foreground-secondary)]">
                              {item.shortDescription}
                            </p>
                          </div>
                          <ChevronDown
                            className={cn(
                              'h-4 w-4 shrink-0 text-[var(--accent)] transition-transform duration-300',
                              isOpen && 'rotate-180'
                            )}
                            aria-hidden="true"
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="px-6 pb-6 pt-1 font-body text-[15px] leading-[1.7] text-[var(--foreground-secondary)]">
                                {item.content}
                                <p className="mt-3 font-mono text-[11.5px] text-[var(--foreground-muted)]">
                                  Posted by {item.authorName}
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
