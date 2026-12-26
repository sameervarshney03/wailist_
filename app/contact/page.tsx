import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, MapPin } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ContactForm } from '@/components/pages/ContactForm';

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      <Navbar />
      <main className="flex-1 pt-28 pb-20 sm:pt-32 sm:pb-24">
        <div className="mx-auto max-w-6xl px-[var(--page-gutter)]">
          <Link
            href="/"
            className="editorial-link inline-flex items-center gap-1.5 font-body text-[14px] text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to homepage</span>
          </Link>

          <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div className="flex flex-col gap-6">
              <div>
                <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--accent)]">
                  Contact · LeedFinTech
                </p>
                <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3.1rem)] font-normal leading-[1.08] tracking-[-0.03em] text-[var(--foreground)]">
                  Get in touch.
                </h1>
                <p className="mt-3 max-w-md font-body text-[16px] leading-[1.65] text-[var(--foreground-secondary)]">
                  Questions about SearchEngine early access, partnerships, or your waitlist
                  registration? Reach our team at Leedfin Tech Private Limited.
                </p>
              </div>

              <div className="glass-frosted flex flex-col gap-5 rounded-2xl border border-[var(--glass-border)] p-6">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                      Official Email
                    </p>
                    <a
                      href="mailto:contact@leedfintech.in"
                      className="editorial-link mt-0.5 inline-block font-body text-[15.5px] font-medium text-[var(--foreground)]"
                    >
                      contact@leedfintech.in
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-[var(--border)] pt-5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <div>
                    <p className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                      Registered Office
                    </p>
                    <p className="mt-0.5 font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
                      Leedfin Tech Private Limited
                      <br />
                      Azitnagar, Vijayawada, Krishna
                      <br />
                      520015, Andhra Pradesh, India
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-optical rounded-3xl border border-[var(--glass-border)] p-6 sm:p-8">
              <h2 className="mb-5 font-display text-[21px] font-medium tracking-[-0.02em] text-[var(--foreground)]">
                Send a message
              </h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
