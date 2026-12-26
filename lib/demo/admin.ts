export interface DemoActivityEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  category: 'invitation' | 'verification' | 'registration' | 'system';
}

export const DEMO_ACTIVITY_LOG: DemoActivityEntry[] = [
  {
    id: 'act-1',
    timestamp: '2026-12-26 10:14',
    actor: 'Demo Operator',
    action: 'Sent simulated early-access invitation',
    target: 'invited@example.com',
    category: 'invitation',
  },
  {
    id: 'act-2',
    timestamp: '2026-12-25 18:42',
    actor: 'Verification Service',
    action: 'Confirmed email address (demo)',
    target: 'demo@example.com',
    category: 'verification',
  },
  {
    id: 'act-3',
    timestamp: '2026-12-22 11:08',
    actor: 'Waitlist Intake',
    action: 'Recorded new waitlist registration (pending)',
    target: 'pending@example.com',
    category: 'registration',
  },
  {
    id: 'act-4',
    timestamp: '2026-12-19 09:30',
    actor: 'Demo Operator',
    action: 'Granted sandbox cohort access (simulated)',
    target: 'meera@northstar.example',
    category: 'invitation',
  },
  {
    id: 'act-5',
    timestamp: '2026-12-15 15:11',
    actor: 'System',
    action: 'Loaded deterministic synthetic preview dataset',
    target: 'Admin Demo Mode',
    category: 'system',
  },
];

export const DEMO_OVERVIEW_TOTALS = {
  totalRegistrations: 268,
  verifiedMembers: 225,
  pendingVerification: 43,
  invitationsSent: 34,
  accessGranted: 18,
} as const;
