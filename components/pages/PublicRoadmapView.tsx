'use client';

import React, { useMemo, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, FlaskConical, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SectionLink } from '@/components/ui/SectionLink';
import { useDemoStore } from '@/components/demo/useDemoStore';
import { PUBLIC_SEED_ROADMAP, type DemoRoadmapStatus } from '@/lib/demo/store';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

function statusStyle(status: DemoRoadmapStatus) {
  switch (status) {
    case 'Completed':
      return {
        badge: 'border-[var(--success)]/40 bg-[var(--success)]/12 text-[var(--success)]',
        dot: 'bg-[var(--success)] shadow-[0_0_12px_var(--success)]',
        icon: CheckCircle2,
      };
    case 'In Progress':
      return {
        badge: 'border-[var(--accent)]/45 bg-[var(--accent-soft)] text-[var(--accent)]',
        dot: 'bg-[var(--accent)] shadow-[0_0_14px_var(--accent)]',
        icon: Sparkles,
      };
    case 'Planned':
    default:
      return {
        badge: 'border-[var(--border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)]',
        dot: 'bg-[var(--foreground-muted)]/50',
        icon: Clock,
      };
  }
}

export function PublicRoadmapView() {
  const { state, demoEnabled } = useDemoStore();
  const reducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 72%', 'end 65%'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0.06, 1]);
  const starTop = useTransform(scrollYProgress, [0, 1], ['4%', '98%']);

  const milestones = useMemo(() => {
    const source = demoEnabled ? state.roadmap : PUBLIC_SEED_ROADMAP;
    return source
      .filter((m) => m.isPublished)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [demoEnabled, state.roadmap]);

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

          <header className="mt-6 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--accent)]">
                Product Roadmap
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--accent)]">
                <FlaskConical className="h-3 w-3" aria-hidden="true" />
                Illustrative Prelaunch View
              </span>
            </div>
            <h1 className="mt-3 font-display text-[clamp(2.1rem,4.4vw,3.3rem)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
              Building SearchEngine, step by step.
            </h1>
            <p className="mt-3 font-body text-[16px] leading-[1.65] text-[var(--foreground-secondary)]">
              An honest view of what is complete, actively in development, and planned. No
              unverified release dates — statuses reflect current product progress.
            </p>
          </header>

          {/* Vertical Continuous Timeline */}
          <div ref={trackRef} className="relative mt-14 pl-8 sm:pl-12">
            {/* Base Track */}
            <div
              aria-hidden="true"
              className="absolute left-[11px] top-2 bottom-2 w-[2px] rounded-full bg-[var(--border)] sm:left-[15px]"
            />

            {/* Illuminated Scroll-Driven Progress Line */}
            <motion.div
              aria-hidden="true"
              style={{ scaleY: reducedMotion ? 1 : lineScale, transformOrigin: 'top center' }}
              className="absolute left-[11px] top-2 bottom-2 w-[2px] rounded-full bg-gradient-to-b from-[#3b82f6] via-[#60a5fa] to-[#818cf8] sm:left-[15px]"
            />

            {/* Subtle Travelling Star-Like Glow */}
            {!reducedMotion && (
              <motion.div
                aria-hidden="true"
                style={{ top: starTop }}
                className="pointer-events-none absolute left-[12px] -translate-x-1/2 -translate-y-1/2 sm:left-[16px]"
              >
                <span className="block h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_16px_4px_rgba(96,165,250,0.85)]" />
              </motion.div>
            )}

            {milestones.length === 0 ? (
              <div className="glass-frosted rounded-2xl border border-[var(--border)] p-8 text-center">
                <p className="font-body text-[15px] text-[var(--foreground-secondary)]">
                  No published roadmap milestones are currently visible.
                </p>
              </div>
            ) : (
              <ol className="flex flex-col gap-7 sm:gap-9">
                {milestones.map((m, idx) => {
                  const style = statusStyle(m.status);
                  const Icon = style.icon;
                  return (
                    <motion.li
                      key={m.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.55, delay: Math.min(idx * 0.04, 0.2), ease: [0.22, 1, 0.36, 1] }}
                      className="relative"
                    >
                      {/* Milestone Node */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute -left-[27px] top-6 h-3 w-3 rounded-full ring-4 ring-[var(--background)] sm:-left-[39px] sm:h-3.5 sm:w-3.5',
                          style.dot
                        )}
                      />

                      <article className="glass-frosted rounded-2xl border border-[var(--glass-border)] p-6 transition-colors hover:border-[var(--accent)]/40 sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <span className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-[var(--accent)]">
                            {m.phaseLabel}
                          </span>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-[11px]',
                              style.badge
                            )}
                          >
                            <Icon className="h-3 w-3" aria-hidden="true" />
                            <span>{m.status}</span>
                          </span>
                        </div>
                        <h2 className="mt-2.5 font-display text-[21px] font-medium tracking-[-0.02em] text-[var(--foreground)]">
                          {m.title}
                        </h2>
                        <p className="mt-2 font-body text-[15px] leading-[1.65] text-[var(--foreground-secondary)]">
                          {m.description}
                        </p>
                      </article>
                    </motion.li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--glass-subtle)] px-6 py-5">
            <div>
              <p className="font-display text-[17px] font-medium text-[var(--foreground)]">
                Follow our build milestones
              </p>
              <p className="font-body text-[14px] text-[var(--foreground-secondary)]">
                Read recent announcements or join the early access waitlist.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/updates"
                className="editorial-link font-body text-[14.5px] font-medium text-[var(--accent)]"
              >
                Product Updates
              </Link>
              <SectionLink
                sectionId="waitlist"
                className="btn-primary-gloss inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 font-body text-[14px] font-medium text-white"
              >
                <span>Join the Waitlist</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </SectionLink>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
