'use client';

import React from 'react';
import Link from 'next/link';
import { setPendingSectionTarget } from '@/lib/navigation';

interface SectionLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  sectionId: string;
  children: React.ReactNode;
}

/**
 * Shared link to a landing-page section (e.g. "waitlist", "capabilities").
 * - On "/": dispatches coordinated smooth scroll immediately.
 * - On any other route: persists pending target before Next.js navigation so
 *   ScrollTrigger pin-spacer layout never hijacks the destination hash.
 */
export function SectionLink({ sectionId, onClick, children, ...rest }: SectionLinkProps) {
  const cleaned = sectionId.replace(/^#/, '').trim().toLowerCase();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || typeof window === 'undefined') return;

    if (window.location.pathname === '/') {
      const target = document.getElementById(cleaned);
      if (target) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('searchengine:scrollto', { detail: `#${cleaned}` }));
        return;
      }
    }
    setPendingSectionTarget(cleaned);
  };

  return (
    <Link href={`/#${cleaned}`} prefetch={false} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
