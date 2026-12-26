'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const FAQ_ITEMS = [
  {
    q: 'What is SearchEngine?',
    a: 'SearchEngine is an independent web search and AI-powered information retrieval product in development by Leedfin Tech Private Limited. It is designed to discover webpages, extract structured relevant slices, blend keyword and semantic relevance, and return results grounded in verifiable sources.',
  },
  {
    q: 'How does the waitlist work?',
    a: 'Submit your email address, role, and intended use case through the waitlist form on the homepage. Early access invitations will be rolled out incrementally based on infrastructure readiness and use-case alignment.',
  },
  {
    q: 'How can I check my position?',
    a: 'Visit the Waitlist Status page and enter the email address used during registration. Private queue details are only disclosed after appropriate email verification or sign-in.',
  },
  {
    q: 'How does early access work?',
    a: 'Selected members receive an invitation email with onboarding instructions once their cohort opens. The product is currently in prelaunch development — interactive demos on the site display illustrative examples rather than live API output.',
  },
  {
    q: 'Can I update my details?',
    a: 'Once authenticated, you will be able to review your profile and use-case preferences from your account dashboard. Before full backend onboarding is live, you can contact our team to request updates or removal of your registration.',
  },
  {
    q: 'What is the relationship with LeedFinTech?',
    a: 'SearchEngine is a product of Leedfin Tech Private Limited, alongside its EdTech, IT Solutions, and Financial Services business divisions.',
  },
  {
    q: 'How can I contact support?',
    a: 'Email contact@leedfintech.in or use the Contact page to prepare a message directly for our team in Vijayawada, Andhra Pradesh, India.',
  },
] as const;

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const reducedMotion = useReducedMotion();

  return (
    <div className="flex flex-col divide-y divide-[var(--border)] rounded-3xl border border-[var(--glass-border)] bg-[var(--glass-background)] backdrop-blur-xl">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIdx === idx;
        const panelId = `faq-panel-${idx}`;
        const triggerId = `faq-trigger-${idx}`;
        return (
          <div key={item.q}>
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIdx((prev) => (prev === idx ? null : idx))}
              className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[var(--glass-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)]"
            >
              <span className="font-display text-[17.5px] font-medium tracking-[-0.015em] text-[var(--foreground)]">
                {item.q}
              </span>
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
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-6 pb-5 font-body text-[15px] leading-[1.7] text-[var(--foreground-secondary)]">
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
