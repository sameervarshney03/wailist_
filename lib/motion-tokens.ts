export const MOTION_TOKENS = {
  easeHeadline: 'power2.out',
  easeCamera: 'power2.inOut',
  easeSnap: 'power3.out',
  blurMaxPx: 12,
  tiltDeg: 7,
  scrubDesktop: 0.85,
  staggerWord: 0.075,
} as const;

/**
 * Shared Framer Motion & CSS timing tokens across landing, auth, and waitlist flows.
 * Micro-interactions: 150–250ms
 * Button interactions: 200–300ms
 * Content transitions: 400–650ms
 * Page transitions: 500–750ms
 * Stagger delays: 50–100ms
 */
export const MOTION_DURATIONS = {
  micro: 0.2,
  button: 0.24,
  content: 0.52,
  page: 0.6,
  stagger: 0.07,
} as const;

export const MOTION_EASING = {
  standard: [0.22, 1, 0.36, 1] as const,
  smooth: [0.16, 0.84, 0.24, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
} as const;

export const PAGE_TRANSITION_VARIANTS = {
  initial: { opacity: 0, y: 14 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATIONS.page, ease: MOTION_EASING.standard },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: 0.26, ease: MOTION_EASING.exit },
  },
} as const;
