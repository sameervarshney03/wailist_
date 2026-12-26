import React from 'react';
import { EditorialLegalShell } from '@/components/pages/EditorialLegalShell';

export default function PrivacyPage() {
  return (
    <EditorialLegalShell
      eyebrow="Leedfin Tech Private Limited · Legal"
      title="Privacy Policy"
      effectiveDate="Effective December 2026"
      intro="How SearchEngine by LeedFinTech handles information submitted through the early access waitlist."
      sections={[
        {
          id: 'information-we-collect',
          title: '1. Information We Collect',
          paragraphs: [
            'When you join the early access waitlist, we collect your name, email address, optional organization, role, intended use case, and any project notes you provide.',
          ],
        },
        {
          id: 'how-we-use-data',
          title: '2. How We Use Your Data',
          paragraphs: [
            'Your registration details are used exclusively to review waitlist eligibility, issue early access invitations, and send engineering updates or beta announcements you have opted into. We never sell or rent applicant information.',
          ],
        },
        {
          id: 'data-protection',
          title: '3. Data Protection & Preferences',
          paragraphs: [
            'Personal information is isolated behind strict role-based security rules accessible only to authorized operators. You may update your preferences or request deletion of your entry at any time via the Waitlist Status page or by contacting our team directly.',
          ],
          link: { label: 'contact@leedfintech.in', href: 'mailto:contact@leedfintech.in' },
        },
      ]}
    />
  );
}
