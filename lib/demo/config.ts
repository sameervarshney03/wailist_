/**
 * Isolated Demo Preview Mode Configuration
 *
 * SECURITY:
 * - Strictly DISABLED by default in production builds unless NEXT_PUBLIC_DEMO_MODE === 'true'
 *   is explicitly set for a non-production preview deployment.
 * - Demo sessions are kept completely separate from real authentication tokens/cookies.
 * - Never grants real backend/admin authorization or accesses production records.
 */

export const DEMO_SESSION_KEY = 'se-isolated-demo-session';

export type DemoSessionRole = 'user' | 'admin';

export interface DemoSession {
  mode: 'demo';
  role: DemoSessionRole;
  email: string;
  startedAt: string;
}

export function isDemoModeEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') return true;
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'false') return false;
  return process.env.NODE_ENV !== 'production';
}

export function getDemoSession(): DemoSession | null {
  if (!isDemoModeEnabled() || typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoSession>;
    if (
      parsed.mode !== 'demo' ||
      (parsed.role !== 'user' && parsed.role !== 'admin') ||
      typeof parsed.email !== 'string'
    ) {
      return null;
    }
    return parsed as DemoSession;
  } catch {
    return null;
  }
}

export function startDemoSession(role: DemoSessionRole, email: string): DemoSession | null {
  if (!isDemoModeEnabled() || typeof window === 'undefined') return null;
  const session: DemoSession = {
    mode: 'demo',
    role,
    email: email.trim().toLowerCase(),
    startedAt: new Date().toISOString(),
  };
  try {
    window.sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore restricted sessionStorage errors
  }
  return session;
}

export function clearDemoSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(DEMO_SESSION_KEY);
  } catch {
    // Ignore
  }
}
