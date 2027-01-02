/**
 * Booking confirmation page route
 * Displays confirmation for a successfully submitted booking
 */

import { Suspense } from 'react';
import { BookingConfirmation } from '@/app/components/booking-confirmation';
import SiteFooter from '@/app/site-footer';
import SiteHeader from '@/app/site-header';

export const metadata = {
  title: 'Request Received | Cheffin',
  description: 'Your experience request has been received',
};

export default function ConfirmationPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" className="portal-page portal-page--confirmation">
        <Suspense fallback={<p className="portal-fallback" role="status">Retrieving your request…</p>}>
          <BookingConfirmation />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
