/**
 * My Experiences - Customer Bookings List
 * Shows all bookings for the authenticated customer
 */

import { Suspense } from 'react';
import { MyExperiences } from '@/app/components/my-experiences';
import { Container } from '@/app/site-components';
import SiteFooter from '@/app/site-footer';
import SiteHeader from '@/app/site-header';

export const metadata = {
  title: 'My Experiences | Cheffin',
  description: 'Your Cheffin experiences — in planning, upcoming and past.',
};

export default function MyExperiencesPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" className="portal-page">
        <Container>
          <Suspense fallback={<p className="portal-fallback" role="status">Loading your experiences…</p>}>
            <MyExperiences />
          </Suspense>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
