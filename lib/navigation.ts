export const PENDING_SECTION_KEY = 'se-pending-section';

/**
 * Persist an intended landing-page section (e.g. "waitlist") before a cross-route
 * navigation to "/", ensuring intermediate ScrollTrigger pin-spacer refreshes never
 * lose or overwrite the user's intended destination.
 */
export function setPendingSectionTarget(sectionId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(PENDING_SECTION_KEY, sectionId.replace(/^#/, '').trim().toLowerCase());
  } catch {
    // Ignore storage restriction errors (hash remains the fallback)
  }
}

export function peekPendingSectionTarget(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(PENDING_SECTION_KEY);
  } catch {
    return null;
  }
}

export function consumePendingSectionTarget(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.sessionStorage.getItem(PENDING_SECTION_KEY);
    if (val) window.sessionStorage.removeItem(PENDING_SECTION_KEY);
    return val;
  } catch {
    return null;
  }
}

/**
 * Single authoritative navigation helper for reaching landing-page sections (especially #waitlist)
 * reliably from BOTH the homepage and any secondary route (/login, /signup, /waitlist/status, etc.).
 */
export function navigateToSectionGlobal(
  sectionId: string,
  router?: { push: (href: string) => void }
): void {
  if (typeof window === 'undefined') return;
  const cleaned = sectionId.replace(/^#/, '').trim().toLowerCase() || 'waitlist';

  if (window.location.pathname === '/') {
    window.dispatchEvent(new CustomEvent('searchengine:scrollto', { detail: `#${cleaned}` }));
    return;
  }

  setPendingSectionTarget(cleaned);
  const href = `/#${cleaned}`;
  if (router) {
    router.push(href);
  } else {
    window.location.assign(href);
  }
}

export function navigateToWaitlist(router?: { push: (href: string) => void }): void {
  navigateToSectionGlobal('waitlist', router);
}
