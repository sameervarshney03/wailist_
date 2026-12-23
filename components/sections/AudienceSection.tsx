'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AUDIENCE_CONTENT } from '@/data/capabilities';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

export function AudienceSection() {
  const { heading, subhead, groups } = AUDIENCE_CONTENT;
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;

    let mounted = true;
    let ctx: { revert: () => void } | null = null;

    const setup = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (!mounted) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const rows = gsap.utils.toArray<HTMLElement>('.audience-role-row');

        rows.forEach((row, idx) => {
          const title = row.querySelector<HTMLElement>('.audience-role-title');
          const desc = row.querySelector<HTMLElement>('.audience-role-desc');

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: row,
              start: 'top 86%',
              end: 'top 46%',
              scrub: 0.45,
              onEnter: () => setActiveIdx(idx),
              onEnterBack: () => setActiveIdx(idx),
            },
          });

          if (title) {
            tl.fromTo(
              title,
              { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.25, x: -12 },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                x: 0,
                duration: 0.55,
                ease: 'power2.out',
              },
              0
            );
          }

          if (desc) {
            tl.fromTo(
              desc,
              { opacity: 0, y: 10 },
              { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
              0.38
            );
          }
        });
      }, el);
    };

    setup();

    return () => {
      mounted = false;
      ctx?.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="audience"
      ref={sectionRef}
      aria-label="Who should join"
      className="relative scroll-mt-24 overflow-x-clip border-t border-[var(--border)] bg-[var(--background-secondary)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left Sticky Heading Column (Desktop) */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.05] tracking-[-0.03em] text-[var(--foreground)]">
              {heading}
            </h2>
            <p className="mt-5 max-w-[44ch] font-body text-[length:var(--fs-body)] leading-[1.65] text-[var(--foreground-secondary)]">
              {subhead}
            </p>
          </div>
        </div>

        {/* Right Vertical Scroll-Driven Role Showcase */}
        <div className="lg:col-span-7">
          <ul className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
            {groups.map((grp, idx) => {
              const isActive = reducedMotion || idx === activeIdx;
              const isRevealed = reducedMotion || idx <= activeIdx;

              return (
                <li
                  key={grp.id}
                  onMouseEnter={() => setActiveIdx(idx)}
                  className={cn(
                    'audience-role-row group relative py-7 pl-5 transition-colors duration-300 sm:py-9 sm:pl-7',
                    isActive ? 'text-[var(--foreground)]' : 'text-[var(--foreground-secondary)]'
                  )}
                >
                  {/* Subtle vertical blue accent indicator for active role */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute left-0 top-7 bottom-7 w-[2px] rounded-full transition-all duration-300 sm:top-9 sm:bottom-9',
                      isActive ? 'bg-[var(--accent)] opacity-100' : 'bg-transparent opacity-0'
                    )}
                  />

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-8">
                    <span
                      className={cn(
                        'shrink-0 font-mono text-[14px] font-medium transition-colors duration-300 sm:w-8',
                        isActive ? 'text-[var(--accent)]' : 'text-[var(--foreground-muted)]'
                      )}
                    >
                      0{idx + 1}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={cn(
                          'audience-role-title font-display text-[clamp(24px,2.8vw,38px)] font-normal leading-[1.15] tracking-[-0.025em] transition-colors duration-300',
                          isActive
                            ? 'text-[var(--foreground)]'
                            : isRevealed
                              ? 'text-[var(--foreground)]/80'
                              : 'text-[var(--foreground-secondary)]'
                        )}
                      >
                        {grp.label}
                      </h3>

                      <p
                        className={cn(
                          'audience-role-desc mt-2.5 max-w-[48ch] font-body text-[16px] leading-[1.6] transition-colors duration-300 sm:text-[17.5px]',
                          isActive
                            ? 'text-[var(--foreground-secondary)]'
                            : 'text-[var(--foreground-muted)]'
                        )}
                      >
                        {grp.description}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
