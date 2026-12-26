export type DemoWaitlistLookupState =
  | 'verified'
  | 'invited'
  | 'approved'
  | 'pending_verification'
  | 'not_registered';

export interface DemoWaitlistLookupRecord {
  email: string;
  maskedEmail: string;
  name: string;
  state: DemoWaitlistLookupState;
  position: number | null;
  peopleAhead: number | null;
  verificationLabel: string;
  accessLabel: string;
  joinedDate: string | null;
  lastUpdated: string;
  message: string;
}

export const DEMO_WAITLIST_LOOKUPS: Record<string, DemoWaitlistLookupRecord> = {
  'demo@example.com': {
    email: 'demo@example.com',
    maskedEmail: 'd***@example.com',
    name: 'Sameer',
    state: 'verified',
    position: 128,
    peopleAhead: 127,
    verificationLabel: 'Verified',
    accessLabel: 'Waiting for invitation',
    joinedDate: 'Dec 08, 2026',
    lastUpdated: 'Dec 26, 2026',
    message: 'Your email is verified and your place in the early access queue is confirmed.',
  },
  'invited@example.com': {
    email: 'invited@example.com',
    maskedEmail: 'i***@example.com',
    name: 'Aarav Mehta',
    state: 'invited',
    position: 42,
    peopleAhead: 41,
    verificationLabel: 'Verified',
    accessLabel: 'Invitation received',
    joinedDate: 'Nov 19, 2026',
    lastUpdated: 'Dec 26, 2026',
    message:
      'Your early access invitation has been issued. Sign in with your verified account to review onboarding steps.',
  },
  'pending@example.com': {
    email: 'pending@example.com',
    maskedEmail: 'p***@example.com',
    name: 'Diya Rao',
    state: 'pending_verification',
    position: null,
    peopleAhead: null,
    verificationLabel: 'Pending verification',
    accessLabel: 'Awaiting email confirmation',
    joinedDate: 'Dec 22, 2026',
    lastUpdated: 'Dec 26, 2026',
    message:
      'Your waitlist entry was recorded, but your email has not been verified yet. Confirm your email to lock in your queue position.',
  },
  'newuser@example.com': {
    email: 'newuser@example.com',
    maskedEmail: 'n***@example.com',
    name: '',
    state: 'not_registered',
    position: null,
    peopleAhead: null,
    verificationLabel: 'Not found',
    accessLabel: 'Not registered',
    joinedDate: null,
    lastUpdated: 'Dec 26, 2026',
    message: 'No waitlist registration was found for this email address.',
  },
};

export interface DemoWaitlistRow {
  id: string;
  position: number;
  name: string;
  email: string;
  role: 'AI Developer' | 'Agent Builder' | 'Startup Founder' | 'Researcher' | 'Product Engineer';
  organization: string;
  useCase: string;
  joinedDate: string; // YYYY-MM-DD
  verificationStatus: 'Verified' | 'Pending';
  invitationStatus: 'Waiting' | 'Invited' | 'Access Granted';
}

export const DEMO_WAITLIST_ROWS: DemoWaitlistRow[] = [
  { id: 'wl-01', position: 12, name: 'Rohan Kulkarni', email: 'rohan@synthlabs.example', role: 'AI Developer', organization: 'SynthLabs', useCase: 'Grounded chat citations', joinedDate: '2026-11-04', verificationStatus: 'Verified', invitationStatus: 'Access Granted' },
  { id: 'wl-02', position: 27, name: 'Meera Nair', email: 'meera@northstar.example', role: 'Agent Builder', organization: 'Northstar AI', useCase: 'Tool-calling web retrieval', joinedDate: '2026-11-11', verificationStatus: 'Verified', invitationStatus: 'Access Granted' },
  { id: 'wl-03', position: 42, name: 'Aarav Mehta', email: 'invited@example.com', role: 'Startup Founder', organization: 'Vectorly', useCase: 'Team knowledge assistant', joinedDate: '2026-11-19', verificationStatus: 'Verified', invitationStatus: 'Invited' },
  { id: 'wl-04', position: 58, name: 'Ananya Verma', email: 'ananya@edugrid.example', role: 'Researcher', organization: 'EduGrid Institute', useCase: 'Source discovery workflows', joinedDate: '2026-11-24', verificationStatus: 'Verified', invitationStatus: 'Invited' },
  { id: 'wl-05', position: 71, name: 'Karthik Reddy', email: 'karthik@apextech.example', role: 'Product Engineer', organization: 'ApexTech', useCase: 'API search integration', joinedDate: '2026-11-28', verificationStatus: 'Verified', invitationStatus: 'Invited' },
  { id: 'wl-06', position: 84, name: 'Sneha Joshi', email: 'sneha@querycraft.example', role: 'AI Developer', organization: 'QueryCraft', useCase: 'Hybrid ranking evaluation', joinedDate: '2026-12-02', verificationStatus: 'Verified', invitationStatus: 'Waiting' },
  { id: 'wl-07', position: 96, name: 'Vikram Deshmukh', email: 'vikram@finpulse.example', role: 'Startup Founder', organization: 'FinPulse', useCase: 'Market research assistant', joinedDate: '2026-12-05', verificationStatus: 'Verified', invitationStatus: 'Waiting' },
  { id: 'wl-08', position: 112, name: 'Priya Sharma', email: 'priya@opennotes.example', role: 'Researcher', organization: 'OpenNotes', useCase: 'Personal knowledge graphs', joinedDate: '2026-12-07', verificationStatus: 'Pending', invitationStatus: 'Waiting' },
  { id: 'wl-09', position: 128, name: 'Sameer', email: 'demo@example.com', role: 'AI Developer', organization: 'LeedFinTech Preview Lab', useCase: 'Search-grounded assistants', joinedDate: '2026-12-08', verificationStatus: 'Verified', invitationStatus: 'Waiting' },
  { id: 'wl-10', position: 141, name: 'Neha Iyer', email: 'neha@botstack.example', role: 'Agent Builder', organization: 'BotStack', useCase: 'Autonomous research agents', joinedDate: '2026-12-12', verificationStatus: 'Verified', invitationStatus: 'Waiting' },
  { id: 'wl-11', position: 155, name: 'Arjun Kapoor', email: 'arjun@devfoundry.example', role: 'Product Engineer', organization: 'DevFoundry', useCase: 'Developer docs search', joinedDate: '2026-12-15', verificationStatus: 'Pending', invitationStatus: 'Waiting' },
  { id: 'wl-12', position: 169, name: 'Diya Rao', email: 'pending@example.com', role: 'Researcher', organization: 'Independent', useCase: 'Literature synthesis', joinedDate: '2026-12-22', verificationStatus: 'Pending', invitationStatus: 'Waiting' },
];

export function lookupDemoWaitlistEmail(rawEmail: string): DemoWaitlistLookupRecord | null {
  const normalized = rawEmail.trim().toLowerCase();
  return DEMO_WAITLIST_LOOKUPS[normalized] ?? null;
}

export function isDemoAdminEmail(rawEmail: string): boolean {
  return rawEmail.trim().toLowerCase() === 'admin@example.com';
}
