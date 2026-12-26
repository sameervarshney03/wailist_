'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, Mail, MapPin, Search } from 'lucide-react';
import { SectionLink } from '@/components/ui/SectionLink';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const SOCIAL_LINKS = [
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/leedfintech',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    name: 'X',
    href: 'https://x.com/leedfintech',
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/leedfintech',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/leedfintech',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
        <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
      </svg>
    ),
  },
] as const;

const DIVISIONS = [
  { label: 'EdTech', href: 'https://edtech.leedfintech.in/' },
  { label: 'IT Solutions', href: 'https://it.leedfintech.in/' },
  { label: 'Financial Services', href: 'https://finance.leedfintech.in/' },
] as const;

const COMPANY_LINKS = [
  { label: 'About LeedFinTech', href: 'https://www.leedfintech.in/about', external: true },
  { label: 'Our Businesses', href: 'https://www.leedfintech.in/ourbusiness', external: true },
  { label: 'Careers', href: 'https://www.leedfintech.in/careers', external: true },
  { label: 'Contact Us', href: '/contact', external: false },
] as const;

const ACCOUNT_LINKS = [
  { label: 'Sign In', href: '/login' },
  { label: 'Create Account', href: '/signup' },
  { label: 'Waitlist Status', href: '/waitlist/status' },
  { label: 'Help & FAQ', href: '/faq' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Admin Console', href: '/admin/login' },
] as const;

export function Footer() {
  const reducedMotion = useReducedMotion();
  const year = new Date().getFullYear();

  const colAnim = (delay: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 'some' as const },
          transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <footer className="relative z-10 overflow-hidden bg-[var(--background)]">
      {/* Subtle gradient separation & ambient blue illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-px w-full"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(59, 130, 246, 0.34) 30%, rgba(99, 102, 241, 0.28) 70%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[280px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[110px]"
        style={{
          background: 'radial-gradient(ellipse, rgba(59, 130, 246, 0.26) 0%, transparent 72%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-[var(--page-gutter)] pt-16 pb-10 sm:pt-20 sm:pb-12">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[1.45fr_1fr_1fr_1fr] lg:gap-10">
          {/* Column 1 — Product Brand & Social */}
          <motion.div {...colAnim(0)} className="flex flex-col gap-5">
            <Link
              href="/#home"
              className="inline-flex w-fit items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--accent-soft)]">
                <Search className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              </span>
              <span className="font-display text-[19px] font-medium tracking-[-0.02em] text-[var(--foreground)]">
                SearchEngine
              </span>
            </Link>

            <p className="max-w-xs font-body text-[14.5px] leading-[1.65] text-[var(--foreground-secondary)]">
              Independent web search and information retrieval infrastructure for AI applications.
            </p>

            <p className="font-body text-[13.5px] text-[var(--foreground-muted)]">
              A product of{' '}
              <a
                href="https://www.leedfintech.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-link text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
              >
                Leedfin Tech Private Limited
              </a>
              .
            </p>

            <div className="flex items-center gap-2 pt-1" aria-label="LeedFinTech social links">
              {SOCIAL_LINKS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`LeedFinTech on ${s.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </motion.div>

          {/* Column 2 — Product */}
          <motion.nav {...colAnim(0.06)} aria-label="Product links" className="flex flex-col gap-3">
            <h3 className="font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] text-[var(--foreground-muted)]">
              Product
            </h3>
            <ul className="flex flex-col gap-2.5 font-body text-[14.5px] text-[var(--foreground-secondary)]">
              <li>
                <SectionLink
                  sectionId="how-it-works"
                  className="editorial-link hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                >
                  How it works
                </SectionLink>
              </li>
              <li>
                <SectionLink
                  sectionId="capabilities"
                  className="editorial-link hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                >
                  What we&apos;re building
                </SectionLink>
              </li>
              <li>
                <SectionLink
                  sectionId="where-it-fits"
                  className="editorial-link hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                >
                  Where it fits
                </SectionLink>
              </li>
              <li>
                <SectionLink
                  sectionId="audience"
                  className="editorial-link hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                >
                  Who should join
                </SectionLink>
              </li>
              <li>
                <SectionLink
                  sectionId="waitlist"
                  className="editorial-link font-medium text-[var(--accent)] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                >
                  Join the Waitlist
                </SectionLink>
              </li>
              <li>
                <Link
                  href="/roadmap"
                  prefetch={false}
                  className="editorial-link hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                >
                  Roadmap
                </Link>
              </li>
              <li>
                <Link
                  href="/updates"
                  prefetch={false}
                  className="editorial-link hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                >
                  Product Updates
                </Link>
              </li>
              <li>
                <Link
                  href="/waitlist/status"
                  prefetch={false}
                  className="editorial-link hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                >
                  Check Waitlist Position
                </Link>
              </li>
            </ul>
          </motion.nav>

          {/* Column 3 — Company & Divisions */}
          <motion.nav {...colAnim(0.12)} aria-label="Company links" className="flex flex-col gap-3">
            <h3 className="font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] text-[var(--foreground-muted)]">
              Company
            </h3>
            <ul className="flex flex-col gap-2.5 font-body text-[14.5px] text-[var(--foreground-secondary)]">
              {COMPANY_LINKS.map((item) => (
                <li key={item.label}>
                  {item.external ? (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link inline-flex items-center gap-1 hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={item.href}
                      prefetch={false}
                      className="editorial-link hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--foreground-muted)]">
              Divisions
            </p>
            <ul className="flex flex-col gap-2 font-body text-[13.5px] text-[var(--foreground-secondary)]">
              {DIVISIONS.map((div) => (
                <li key={div.label}>
                  <a
                    href={div.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link inline-flex items-center gap-1 hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                  >
                    <span>{div.label}</span>
                    <ArrowUpRight className="h-3 w-3 opacity-55" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>

          {/* Column 4 — Account & Resources */}
          <motion.nav
            {...colAnim(0.18)}
            aria-label="Account and resource links"
            className="flex flex-col gap-3"
          >
            <h3 className="font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] text-[var(--foreground-muted)]">
              Account &amp; Resources
            </h3>
            <ul className="flex flex-col gap-2.5 font-body text-[14.5px] text-[var(--foreground-secondary)]">
              {ACCOUNT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="editorial-link hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        </div>

        {/* Contact strip */}
        <div className="mt-12 flex flex-col gap-4 border-t border-[var(--border)] pt-7 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-2.5 font-body text-[13.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>
              <strong className="font-medium text-[var(--foreground)]">
                Leedfin Tech Private Limited
              </strong>{' '}
              · Azitnagar, Vijayawada, Krishna, 520015, Andhra Pradesh, India
            </span>
          </div>

          <a
            href="mailto:contact@leedfintech.in"
            className="editorial-link inline-flex w-fit shrink-0 items-center gap-2 font-body text-[13.5px] text-[var(--foreground-secondary)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
          >
            <Mail className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>contact@leedfintech.in</span>
          </a>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-6 flex flex-col gap-2 border-t border-[var(--border)]/70 pt-6 font-body text-[13px] text-[var(--foreground-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} Leedfin Tech Private Limited. All rights reserved.</p>
          <p>SearchEngine · Early access waitlist open</p>
        </div>
      </div>
    </footer>
  );
}
