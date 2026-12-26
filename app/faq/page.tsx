import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { FaqAccordion } from '@/components/pages/FaqAccordion';
import { SectionLink } from '@/components/ui/SectionLink';

export default function FaqPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      <Navbar />
      <main className="flex-1 pt-28 pb-20 sm:pt-32 sm:pb-24">
        <div className="mx-auto max-w-3xl px-[var(--page-gutter)]">
          <Link
            href="/"
            className="editorial-link inline-flex items-center gap-1.5 font-body text-[14px] text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to homepage</span>
          </Link>

          <header className="mt-6 mb-8">
            <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--accent)]">
              Help &amp; FAQ
            </p>
            <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3rem)] font-normal leading-[1.08] tracking-[-0.03em] text-[var(--foreground)]">
              Frequently asked questions.
            </h1>
            <p className="mt-3 font-body text-[16px] leading-[1.65] text-[var(--foreground-secondary)]">
              Clear answers about SearchEngine, early access invitations, and LeedFinTech.
            </p>
          </header>

          <FaqAccordion />

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--glass-subtle)] px-6 py-5">
            <p className="font-body text-[14.5px] text-[var(--foreground-secondary)]">
              Still have a question?
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/contact"
                className="editorial-link font-body text-[14.5px] font-medium text-[var(--accent)]"
              >
                Contact our team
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
