export interface DemoMemberProfile {
  id: string;
  name: string;
  email: string;
  maskedEmail: string;
  role: string;
  organization: string;
  useCase: string;
  position: number | null;
  peopleAhead: number | null;
  joinedDate: string;
  emailVerified: boolean;
  waitlistStatus: 'waiting' | 'pending_verification' | 'invited' | 'approved' | 'not_registered';
  accessLabel: string;
  lastUpdated: string;
  timelineCompletedStep: number; // 1..5
  updates: Array<{ id: string; date: string; title: string; summary: string }>;
}

export const DEMO_ADMIN_PROFILE = {
  id: 'demo-admin-01',
  name: 'Preview Operator',
  email: 'admin@example.com',
  title: 'Isolated Demo Reviewer',
} as const;

export const DEMO_USER_PROFILE: DemoMemberProfile = {
  id: 'demo-user-128',
  name: 'Sameer',
  email: 'demo@example.com',
  maskedEmail: 'd***@example.com',
  role: 'AI Developer',
  organization: 'LeedFinTech Preview Lab',
  useCase: 'Search-grounded assistant workflows and citation retrieval',
  position: 128,
  peopleAhead: 127,
  joinedDate: '2026-12-08',
  emailVerified: true,
  waitlistStatus: 'waiting',
  accessLabel: 'Waiting for invitation',
  lastUpdated: '2026-12-26',
  timelineCompletedStep: 3, // Account created -> Email verified -> Waitlist joined
  updates: [
    {
      id: 'upd-1',
      date: 'Dec 2026',
      title: 'Hybrid retrieval architecture milestone',
      summary:
        'Combined lexical matching and semantic ranking prototypes are under internal evaluation.',
    },
    {
      id: 'upd-2',
      date: 'Nov 2026',
      title: 'Structured webpage slicing pipeline',
      summary:
        'Early document extraction tests prioritize headings and core passages while dropping boilerplate.',
    },
  ],
};
