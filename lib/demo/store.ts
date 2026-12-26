import { isDemoModeEnabled } from '@/lib/demo/config';

export const DEMO_STORE_KEY = 'se-isolated-demo-store-v1';
export const DEMO_STORE_EVENT = 'se-demo-store-change';

// Reference backend Waitlist statuses
export type DemoWaitlistStatus =
  | 'Pending'
  | 'Under Review'
  | 'Info Requested'
  | 'Verified'
  | 'Invited'
  | 'Approved'
  | 'Rejected';

export interface DemoStatusHistoryEvent {
  id: string;
  at: string;
  actor: string;
  fromStatus: string;
  toStatus: string;
  note: string;
}

export interface DemoWaitlistMember {
  id: string;
  referenceId: string;
  position: number;
  fullName: string;
  email: string;
  organization: string;
  role: 'AI Developer' | 'Agent Builder' | 'Startup Founder' | 'Researcher' | 'Product Engineer';
  useCase: 'AI Chatbots' | 'Agent Tools' | 'Team Assistants' | 'Research Apps' | 'API Integration';
  deploymentInterest: 'Cloud API' | 'Self-hosted' | 'Hybrid' | 'Exploring';
  message: string;
  emailVerified: boolean;
  status: DemoWaitlistStatus;
  adminNotes: string;
  rejectionReason: string;
  emailPreferences: {
    essential: true;
    roadmap: boolean;
    announcements: boolean;
  };
  joinedDate: string; // YYYY-MM-DD
  invitationSentAt: string | null;
  history: DemoStatusHistoryEvent[];
}

// Reference backend Announcement schema
export type DemoAnnouncementStatus = 'draft' | 'scheduled' | 'published';

export const ANNOUNCEMENT_CATEGORIES = [
  'Product Update',
  'Architecture',
  'Development Progress',
  'Waitlist Notice',
] as const;

export type DemoAnnouncementCategory = (typeof ANNOUNCEMENT_CATEGORIES)[number];

export interface DemoAnnouncement {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  content: string;
  category: DemoAnnouncementCategory;
  status: DemoAnnouncementStatus;
  publishedAt: string | null; // YYYY-MM-DD
  authorName: string;
  featured?: boolean;
}

// Reference backend Roadmap schema
export const ROADMAP_STATUSES = ['Completed', 'In Progress', 'Planned'] as const;
export type DemoRoadmapStatus = (typeof ROADMAP_STATUSES)[number];

export interface DemoRoadmapMilestone {
  id: string;
  phaseLabel: string;
  title: string;
  description: string;
  status: DemoRoadmapStatus;
  expectedDate: string;
  displayOrder: number;
  isPublished: boolean;
}

// Reference backend Broadcast schema
export type DemoBroadcastAudience = 'all' | 'verified' | 'pending' | 'invited' | 'role';

export interface DemoBroadcast {
  id: string;
  title: string;
  subject: string;
  category: DemoAnnouncementCategory;
  emailContent: string;
  targetAudience: DemoBroadcastAudience;
  targetRole: string;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  pendingCount: number;
  status: 'Draft' | 'Sent (Simulated)';
  publishToUpdates: boolean;
  includeUnsubscribe: boolean;
  completedAt: string | null;
  createdByName: string;
}

// Reference backend EmailLog schema
export type DemoEmailLogStatus = 'sent' | 'failed' | 'pending' | 'skipped_unsubscribed';

export interface DemoEmailLog {
  id: string;
  campaignId: string;
  campaignTitle: string;
  recipientEmail: string;
  status: DemoEmailLogStatus;
  attempts: number;
  lastError: string;
  sentAt: string;
}

// Reference backend ActivityLog schema
export interface DemoActivityLog {
  id: string;
  adminName: string;
  action: string;
  entityType: 'waitlist' | 'broadcast' | 'announcement' | 'roadmap' | 'settings' | 'system';
  entityId: string;
  details: string;
  timestamp: string;
}

// Reference backend PlatformSettings schema
export interface DemoPlatformSettings {
  operatorName: string;
  operatorEmail: string;
  senderAddress: string;
  dailyQuotaLimit: number;
  dailyEmailsSent: number;
  notifyOnSpike: boolean;
  smtpPreviewState: 'Sandbox Preview (No Real Emails)' | 'Disconnected';
}

export interface DemoUserPreferences {
  roadmap: boolean;
  announcements: boolean;
}

export interface DemoStoreState {
  members: DemoWaitlistMember[];
  announcements: DemoAnnouncement[];
  roadmap: DemoRoadmapMilestone[];
  broadcasts: DemoBroadcast[];
  emailLogs: DemoEmailLog[];
  activityLogs: DemoActivityLog[];
  settings: DemoPlatformSettings;
  userPrefs: DemoUserPreferences;
}

export const PUBLIC_SEED_ROADMAP: DemoRoadmapMilestone[] = [
  {
    id: 'rm-1',
    phaseLabel: 'Phase 01',
    title: 'Core Website & Interactive Search Walkthrough',
    description:
      'Designed the SearchEngine prelaunch experience with an interactive six-stage retrieval walkthrough, waitlist registration, and dual Midnight/Arctic Glass themes.',
    status: 'Completed',
    expectedDate: 'Illustrative · Active',
    displayOrder: 1,
    isPublished: true,
  },
  {
    id: 'rm-2',
    phaseLabel: 'Phase 02',
    title: 'Independent Web Discovery Index',
    description:
      'Building a growing web discovery index engineered specifically for AI applications, organizing pages by topic with canonical source URLs.',
    status: 'In Progress',
    expectedDate: 'In development',
    displayOrder: 2,
    isPublished: true,
  },
  {
    id: 'rm-3',
    phaseLabel: 'Phase 03',
    title: 'Hybrid Lexical & Semantic Retrieval',
    description:
      'Combining exact keyword matching with semantic intent scoring and structured webpage slicing to keep relevant passages crisp while dropping boilerplate.',
    status: 'In Progress',
    expectedDate: 'In development',
    displayOrder: 3,
    isPublished: true,
  },
  {
    id: 'rm-4',
    phaseLabel: 'Phase 04',
    title: 'Source-Grounded Answers & Evaluation',
    description:
      'Connecting retrieval context to grounded answer generation with inline source provenance and ongoing retrieval quality evaluation.',
    status: 'Planned',
    expectedDate: 'Planned',
    displayOrder: 4,
    isPublished: true,
  },
  {
    id: 'rm-5',
    phaseLabel: 'Phase 05',
    title: 'Developer Search API & MCP Tools',
    description:
      'Clean REST/JSON endpoints and MCP-compatible search tools so AI agents and applications can integrate retrieval directly into their workflows.',
    status: 'Planned',
    expectedDate: 'Planned',
    displayOrder: 5,
    isPublished: true,
  },
  {
    id: 'rm-6',
    phaseLabel: 'Phase 06',
    title: 'Flexible Deployment Options',
    description:
      'Exploring cloud-hosted, self-hosted, and local setups where hardware and governance requirements permit. Internal draft awaiting review.',
    status: 'Planned',
    expectedDate: 'Exploring',
    displayOrder: 6,
    isPublished: false,
  },
];

export const PUBLIC_SEED_ANNOUNCEMENTS: DemoAnnouncement[] = [
  {
    id: 'ann-1',
    title: 'Refined Hybrid Search & Structured Retrieval Walkthrough',
    slug: 'refined-hybrid-search-walkthrough',
    shortDescription:
      'Our prelaunch site now illustrates all six stages from query intent to source-grounded response.',
    content:
      'We updated the interactive walkthrough to show how keyword precision and semantic understanding complement each other during discovery, slice extraction, and ranking. Note that the walkthrough uses illustrative sample data while production retrieval infrastructure remains in active development.',
    category: 'Product Update',
    status: 'published',
    publishedAt: '2026-12-20',
    authorName: 'SearchEngine Team',
    featured: true,
  },
  {
    id: 'ann-2',
    title: 'Structured Webpage Slicing Architecture Notes',
    slug: 'structured-webpage-slicing-notes',
    shortDescription:
      'How we prioritize titles, headings, and relevant passages over raw HTML dumps.',
    content:
      'AI agents work better with concise, inspectable context than full webpage markup. Our retrieval pipeline focuses on isolating relevant page sections and carrying verifiable source URLs through ranking into final answers.',
    category: 'Architecture',
    status: 'published',
    publishedAt: '2026-12-09',
    authorName: 'SearchEngine Team',
  },
  {
    id: 'ann-3',
    title: 'Early Access Waitlist Portal & Account Experience',
    slug: 'early-access-waitlist-portal',
    shortDescription:
      'Dedicated status checking, legal documentation, FAQ, and member dashboard previews.',
    content:
      'We introduced structured routes for waitlist status verification, member onboarding dashboards, privacy and terms documentation, and help resources. Real account data will connect once backend authentication services are finalized.',
    category: 'Waitlist Notice',
    status: 'published',
    publishedAt: '2026-11-28',
    authorName: 'SearchEngine Team',
  },
  {
    id: 'ann-4',
    title: 'Internal Benchmark Framework Draft',
    slug: 'internal-benchmark-framework-draft',
    shortDescription:
      'Draft evaluation criteria for comparing lexical, semantic, and hybrid ranking precision.',
    content:
      'Draft internal note outlining how we plan to measure retrieval relevance, latency, and citation accuracy before sharing public benchmarks.',
    category: 'Development Progress',
    status: 'draft',
    publishedAt: null,
    authorName: 'Preview Operator',
  },
];

export function createSeedDemoStore(): DemoStoreState {
  const members: DemoWaitlistMember[] = [
    {
      id: 'wl-01',
      referenceId: 'SE-2026-100012',
      position: 12,
      fullName: 'Rohan Kulkarni',
      email: 'rohan@synthlabs.example',
      organization: 'SynthLabs',
      role: 'AI Developer',
      useCase: 'AI Chatbots',
      deploymentInterest: 'Cloud API',
      message: 'Looking for reliable citation-backed web retrieval for our support copilot.',
      emailVerified: true,
      status: 'Approved',
      adminNotes: 'Strong citation evaluation use case.',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: true, announcements: true },
      joinedDate: '2026-10-08',
      invitationSentAt: '2026-11-12',
      history: [
        { id: 'h-1', at: '2026-10-08 09:12', actor: 'Waitlist Intake', fromStatus: 'New', toStatus: 'Pending', note: 'Submitted landing form' },
        { id: 'h-2', at: '2026-10-09 14:20', actor: 'Verification', fromStatus: 'Pending', toStatus: 'Verified', note: 'Email confirmed' },
        { id: 'h-3', at: '2026-11-12 11:05', actor: 'Preview Operator', fromStatus: 'Verified', toStatus: 'Approved', note: 'Approved for early sandbox cohort' },
      ],
    },
    {
      id: 'wl-02',
      referenceId: 'SE-2026-100027',
      position: 27,
      fullName: 'Meera Nair',
      email: 'meera@northstar.example',
      organization: 'Northstar AI',
      role: 'Agent Builder',
      useCase: 'Agent Tools',
      deploymentInterest: 'Hybrid',
      message: 'Interested in MCP-compatible search tool calling for autonomous research.',
      emailVerified: true,
      status: 'Approved',
      adminNotes: 'Requested MCP preview schema notes.',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: true, announcements: true },
      joinedDate: '2026-10-19',
      invitationSentAt: '2026-12-01',
      history: [
        { id: 'h-4', at: '2026-10-19 16:40', actor: 'Waitlist Intake', fromStatus: 'New', toStatus: 'Pending', note: 'Submitted landing form' },
        { id: 'h-5', at: '2026-10-20 10:15', actor: 'Verification', fromStatus: 'Pending', toStatus: 'Verified', note: 'Email confirmed' },
        { id: 'h-6', at: '2026-12-01 09:50', actor: 'Preview Operator', fromStatus: 'Verified', toStatus: 'Approved', note: 'Selected for agent-tool testing' },
      ],
    },
    {
      id: 'wl-03',
      referenceId: 'SE-2026-100042',
      position: 42,
      fullName: 'Aarav Mehta',
      email: 'invited@example.com',
      organization: 'Vectorly',
      role: 'Startup Founder',
      useCase: 'Team Assistants',
      deploymentInterest: 'Cloud API',
      message: 'Evaluating retrieval layers for internal knowledge assistants.',
      emailVerified: true,
      status: 'Invited',
      adminNotes: 'Invitation dispatched in Wave 2.',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: true, announcements: true },
      joinedDate: '2026-11-19',
      invitationSentAt: '2026-12-18',
      history: [
        { id: 'h-7', at: '2026-11-19 12:11', actor: 'Waitlist Intake', fromStatus: 'New', toStatus: 'Pending', note: 'Submitted landing form' },
        { id: 'h-8', at: '2026-11-20 08:30', actor: 'Verification', fromStatus: 'Pending', toStatus: 'Verified', note: 'Email confirmed' },
        { id: 'h-9', at: '2026-12-18 15:42', actor: 'Preview Operator', fromStatus: 'Verified', toStatus: 'Invited', note: 'Invitation email queued (demo)' },
      ],
    },
    {
      id: 'wl-04',
      referenceId: 'SE-2026-100058',
      position: 58,
      fullName: 'Ananya Verma',
      email: 'ananya@edugrid.example',
      organization: 'EduGrid Institute',
      role: 'Researcher',
      useCase: 'Research Apps',
      deploymentInterest: 'Self-hosted',
      message: 'Needs transparent citations for student research synthesis.',
      emailVerified: true,
      status: 'Invited',
      adminNotes: 'Prefers self-hosted deployment exploration.',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: true, announcements: false },
      joinedDate: '2026-11-24',
      invitationSentAt: '2026-12-20',
      history: [
        { id: 'h-10', at: '2026-11-24 10:02', actor: 'Waitlist Intake', fromStatus: 'New', toStatus: 'Pending', note: 'Submitted landing form' },
        { id: 'h-11', at: '2026-11-25 09:44', actor: 'Verification', fromStatus: 'Pending', toStatus: 'Verified', note: 'Email confirmed' },
      ],
    },
    {
      id: 'wl-05',
      referenceId: 'SE-2026-100071',
      position: 71,
      fullName: 'Karthik Reddy',
      email: 'karthik@apextech.example',
      organization: 'ApexTech',
      role: 'Product Engineer',
      useCase: 'API Integration',
      deploymentInterest: 'Cloud API',
      message: 'Embedding web search into our developer documentation workspace.',
      emailVerified: true,
      status: 'Under Review',
      adminNotes: 'Reviewing API throughput expectations.',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: true, announcements: true },
      joinedDate: '2026-11-28',
      invitationSentAt: null,
      history: [
        { id: 'h-12', at: '2026-11-28 13:18', actor: 'Waitlist Intake', fromStatus: 'New', toStatus: 'Pending', note: 'Submitted landing form' },
        { id: 'h-13', at: '2026-12-03 11:00', actor: 'Preview Operator', fromStatus: 'Pending', toStatus: 'Under Review', note: 'Moved into technical review' },
      ],
    },
    {
      id: 'wl-06',
      referenceId: 'SE-2026-100084',
      position: 84,
      fullName: 'Sneha Joshi',
      email: 'sneha@querycraft.example',
      organization: 'QueryCraft',
      role: 'AI Developer',
      useCase: 'Agent Tools',
      deploymentInterest: 'Hybrid',
      message: 'Benchmarking hybrid ranking for multi-hop question answering.',
      emailVerified: true,
      status: 'Verified',
      adminNotes: '',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: true, announcements: true },
      joinedDate: '2026-12-02',
      invitationSentAt: null,
      history: [
        { id: 'h-14', at: '2026-12-02 18:05', actor: 'Waitlist Intake', fromStatus: 'New', toStatus: 'Pending', note: 'Submitted landing form' },
        { id: 'h-15', at: '2026-12-03 07:19', actor: 'Verification', fromStatus: 'Pending', toStatus: 'Verified', note: 'Email confirmed' },
      ],
    },
    {
      id: 'wl-07',
      referenceId: 'SE-2026-100096',
      position: 96,
      fullName: 'Vikram Deshmukh',
      email: 'vikram@finpulse.example',
      organization: 'FinPulse',
      role: 'Startup Founder',
      useCase: 'Team Assistants',
      deploymentInterest: 'Cloud API',
      message: 'Interested in current-web summaries for analyst workflows.',
      emailVerified: true,
      status: 'Verified',
      adminNotes: '',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: false, announcements: true },
      joinedDate: '2026-12-05',
      invitationSentAt: null,
      history: [
        { id: 'h-16', at: '2026-12-05 11:32', actor: 'Waitlist Intake', fromStatus: 'New', toStatus: 'Pending', note: 'Submitted landing form' },
      ],
    },
    {
      id: 'wl-08',
      referenceId: 'SE-2026-100112',
      position: 112,
      fullName: 'Priya Sharma',
      email: 'priya@opennotes.example',
      organization: 'OpenNotes',
      role: 'Researcher',
      useCase: 'Research Apps',
      deploymentInterest: 'Exploring',
      message: 'Collecting citations for independent technical writing.',
      emailVerified: false,
      status: 'Info Requested',
      adminNotes: 'Asked for clarification on expected query volume.',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: true, announcements: true },
      joinedDate: '2026-12-07',
      invitationSentAt: null,
      history: [
        { id: 'h-17', at: '2026-12-07 14:21', actor: 'Waitlist Intake', fromStatus: 'New', toStatus: 'Pending', note: 'Submitted landing form' },
        { id: 'h-18', at: '2026-12-09 10:12', actor: 'Preview Operator', fromStatus: 'Pending', toStatus: 'Info Requested', note: 'Requested more details' },
      ],
    },
    {
      id: 'wl-09',
      referenceId: 'SE-2026-100128',
      position: 128,
      fullName: 'Sameer',
      email: 'demo@example.com',
      organization: 'LeedFinTech Preview Lab',
      role: 'AI Developer',
      useCase: 'AI Chatbots',
      deploymentInterest: 'Cloud API',
      message: 'Search-grounded assistant workflows and citation retrieval.',
      emailVerified: true,
      status: 'Verified',
      adminNotes: 'Primary demo preview member.',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: true, announcements: true },
      joinedDate: '2026-12-08',
      invitationSentAt: null,
      history: [
        { id: 'h-19', at: '2026-12-08 10:00', actor: 'Waitlist Intake', fromStatus: 'New', toStatus: 'Pending', note: 'Submitted landing form' },
        { id: 'h-20', at: '2026-12-08 10:14', actor: 'Verification', fromStatus: 'Pending', toStatus: 'Verified', note: 'Email verified via OTP' },
      ],
    },
    {
      id: 'wl-10',
      referenceId: 'SE-2026-100141',
      position: 141,
      fullName: 'Neha Iyer',
      email: 'neha@botstack.example',
      organization: 'BotStack',
      role: 'Agent Builder',
      useCase: 'Agent Tools',
      deploymentInterest: 'Hybrid',
      message: 'Building multi-agent planning tools requiring fresh search results.',
      emailVerified: true,
      status: 'Verified',
      adminNotes: '',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: true, announcements: true },
      joinedDate: '2026-12-12',
      invitationSentAt: null,
      history: [],
    },
    {
      id: 'wl-11',
      referenceId: 'SE-2026-100155',
      position: 155,
      fullName: 'Arjun Kapoor',
      email: 'arjun@devfoundry.example',
      organization: 'DevFoundry',
      role: 'Product Engineer',
      useCase: 'API Integration',
      deploymentInterest: 'Cloud API',
      message: 'Prototype integration for SaaS product docs search.',
      emailVerified: false,
      status: 'Pending',
      adminNotes: '',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: true, announcements: true },
      joinedDate: '2026-12-15',
      invitationSentAt: null,
      history: [],
    },
    {
      id: 'wl-12',
      referenceId: 'SE-2026-100169',
      position: 169,
      fullName: 'Diya Rao',
      email: 'pending@example.com',
      organization: 'Independent',
      role: 'Researcher',
      useCase: 'Research Apps',
      deploymentInterest: 'Exploring',
      message: 'Literature synthesis with verifiable web references.',
      emailVerified: false,
      status: 'Pending',
      adminNotes: 'Waiting on email confirmation.',
      rejectionReason: '',
      emailPreferences: { essential: true, roadmap: true, announcements: true },
      joinedDate: '2026-12-22',
      invitationSentAt: null,
      history: [],
    },
    {
      id: 'wl-13',
      referenceId: 'SE-2026-100174',
      position: 174,
      fullName: 'Test Duplicate',
      email: 'dup@example.com',
      organization: '—',
      role: 'AI Developer',
      useCase: 'API Integration',
      deploymentInterest: 'Exploring',
      message: 'Incomplete test submission.',
      emailVerified: false,
      status: 'Rejected',
      adminNotes: 'Duplicate synthetic test entry.',
      rejectionReason: 'Duplicate submission flagged during review.',
      emailPreferences: { essential: true, roadmap: false, announcements: false },
      joinedDate: '2026-12-23',
      invitationSentAt: null,
      history: [
        { id: 'h-21', at: '2026-12-23 19:04', actor: 'Preview Operator', fromStatus: 'Pending', toStatus: 'Rejected', note: 'Duplicate submission flagged during review.' },
      ],
    },
  ];

  const broadcasts: DemoBroadcast[] = [
    {
      id: 'bc-1',
      title: 'December Prelaunch Progress Update',
      subject: 'SearchEngine Update: Hybrid Retrieval & Portal Preview',
      category: 'Development Progress',
      emailContent:
        'Thank you for joining the SearchEngine early access waitlist. We have refined our hybrid search walkthrough and launched dedicated status and FAQ pages.',
      targetAudience: 'verified',
      targetRole: '',
      recipientCount: 8,
      sentCount: 7,
      failedCount: 0,
      pendingCount: 1,
      status: 'Sent (Simulated)',
      publishToUpdates: true,
      includeUnsubscribe: true,
      completedAt: '2026-12-20 14:15',
      createdByName: 'Preview Operator',
    },
    {
      id: 'bc-2',
      title: 'Structured Slicing Architecture Note',
      subject: 'Inside SearchEngine: Extracting Clean Webpage Slices',
      category: 'Architecture',
      emailContent:
        'Here is a brief overview of how structured webpage slicing reduces noise and improves citation clarity for AI agents.',
      targetAudience: 'all',
      targetRole: '',
      recipientCount: 12,
      sentCount: 10,
      failedCount: 1,
      pendingCount: 1,
      status: 'Sent (Simulated)',
      publishToUpdates: false,
      includeUnsubscribe: true,
      completedAt: '2026-12-09 10:30',
      createdByName: 'Preview Operator',
    },
  ];

  const emailLogs: DemoEmailLog[] = [
    { id: 'el-1', campaignId: 'bc-1', campaignTitle: 'December Prelaunch Progress Update', recipientEmail: 'demo@example.com', status: 'sent', attempts: 1, lastError: '', sentAt: '2026-12-20 14:15' },
    { id: 'el-2', campaignId: 'bc-1', campaignTitle: 'December Prelaunch Progress Update', recipientEmail: 'invited@example.com', status: 'sent', attempts: 1, lastError: '', sentAt: '2026-12-20 14:15' },
    { id: 'el-3', campaignId: 'bc-1', campaignTitle: 'December Prelaunch Progress Update', recipientEmail: 'ananya@edugrid.example', status: 'skipped_unsubscribed', attempts: 0, lastError: '', sentAt: '2026-12-20 14:15' },
    { id: 'el-4', campaignId: 'bc-1', campaignTitle: 'December Prelaunch Progress Update', recipientEmail: 'karthik@apextech.example', status: 'pending', attempts: 1, lastError: '', sentAt: '2026-12-20 14:16' },
    { id: 'el-5', campaignId: 'bc-2', campaignTitle: 'Structured Slicing Architecture Note', recipientEmail: 'rohan@synthlabs.example', status: 'sent', attempts: 1, lastError: '', sentAt: '2026-12-09 10:30' },
    { id: 'el-6', campaignId: 'bc-2', campaignTitle: 'Structured Slicing Architecture Note', recipientEmail: 'dup@example.com', status: 'failed', attempts: 3, lastError: 'Simulated mailbox bounce', sentAt: '2026-12-09 10:32' },
  ];

  const activityLogs: DemoActivityLog[] = [
    { id: 'act-1', adminName: 'Preview Operator', action: 'Sent simulated broadcast campaign', entityType: 'broadcast', entityId: 'bc-1', details: 'December Prelaunch Progress Update (8 recipients)', timestamp: '2026-12-20 14:15' },
    { id: 'act-2', adminName: 'Preview Operator', action: 'Published announcement', entityType: 'announcement', entityId: 'ann-1', details: 'Refined Hybrid Search & Structured Retrieval Walkthrough', timestamp: '2026-12-20 13:55' },
    { id: 'act-3', adminName: 'Preview Operator', action: 'Updated waitlist status', entityType: 'waitlist', entityId: 'wl-03', details: 'invited@example.com → Invited', timestamp: '2026-12-18 15:42' },
    { id: 'act-4', adminName: 'Preview Operator', action: 'Updated roadmap milestone', entityType: 'roadmap', entityId: 'rm-3', details: 'Phase 03 marked In Progress', timestamp: '2026-12-12 10:20' },
    { id: 'act-5', adminName: 'System', action: 'Loaded isolated synthetic demo dataset', entityType: 'system', entityId: 'seed-v1', details: 'Production database and SMTP untouched', timestamp: '2026-12-01 09:00' },
  ];

  return {
    members,
    announcements: structuredClone(PUBLIC_SEED_ANNOUNCEMENTS),
    roadmap: structuredClone(PUBLIC_SEED_ROADMAP),
    broadcasts,
    emailLogs,
    activityLogs,
    settings: {
      operatorName: 'Preview Operator',
      operatorEmail: 'admin@example.com',
      senderAddress: 'contact@leedfintech.in',
      dailyQuotaLimit: 50000,
      dailyEmailsSent: 18,
      notifyOnSpike: true,
      smtpPreviewState: 'Sandbox Preview (No Real Emails)',
    },
    userPrefs: {
      roadmap: true,
      announcements: true,
    },
  };
}

export function loadDemoStore(): DemoStoreState {
  if (!isDemoModeEnabled() || typeof window === 'undefined') {
    return createSeedDemoStore();
  }
  try {
    const raw = window.sessionStorage.getItem(DEMO_STORE_KEY);
    if (!raw) return createSeedDemoStore();
    const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
    if (!Array.isArray(parsed.members) || !Array.isArray(parsed.roadmap) || !Array.isArray(parsed.announcements)) {
      return createSeedDemoStore();
    }
    return {
      ...createSeedDemoStore(),
      ...parsed,
    };
  } catch {
    return createSeedDemoStore();
  }
}

export function saveDemoStore(next: DemoStoreState): void {
  if (!isDemoModeEnabled() || typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(DEMO_STORE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(DEMO_STORE_EVENT));
  } catch {
    // Ignore storage quota issues
  }
}

export function resetDemoStore(): DemoStoreState {
  const seed = createSeedDemoStore();
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(DEMO_STORE_KEY);
      window.dispatchEvent(new Event(DEMO_STORE_EVENT));
    } catch {
      // Ignore
    }
  }
  return seed;
}

export function formatNowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
