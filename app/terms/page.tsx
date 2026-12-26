import React from 'react';
import { EditorialLegalShell } from '@/components/pages/EditorialLegalShell';

export default function TermsPage() {
  return (
    <EditorialLegalShell
      eyebrow="Leedfin Tech Private Limited · Legal"
      title="Terms of Service"
      effectiveDate="Effective December 2026"
      intro="Terms governing early access waitlist participation and interactive previews on SearchEngine."
      sections={[
        {
          id: 'waitlist-early-access',
          title: '1. Waitlist & Early Access',
          paragraphs: [
            'Submitting a waitlist registration expresses interest in early developer access to SearchEngine. Cohort invitations are granted incrementally based on infrastructure capacity and use-case alignment.',
          ],
        },
        {
          id: 'interactive-preview',
          title: '2. Interactive Preview Disclaimer',
          paragraphs: [
            'The interactive search demonstration and API preview schemas on the website display illustrative sample responses while core infrastructure is in active development. Production endpoints, rate limits, and service commitments will be published alongside developer onboarding.',
          ],
        },
        {
          id: 'acceptable-use',
          title: '3. Acceptable Use',
          paragraphs: [
            'Automated spam submissions, duplicate registrations, or unauthorized attempts to access administrative endpoints are prohibited and may result in application rejection.',
          ],
        },
      ]}
    />
  );
}
