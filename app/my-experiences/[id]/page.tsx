/**
 * Individual Booking Details Page
 * Shows complete details for a specific booking
 */

import { Suspense } from 'react';
import { BookingDetails } from '@/app/components/booking-details';
import SiteFooter from '@/app/site-footer';
import SiteHeader from '@/app/site-header';

export const metadata = {
  title: 'Your Experience | Cheffin',
  description: 'The details and progress of your Cheffin experience',
};

// Allow blocking route to handle runtime data access
export const instant = false;

interface BookingDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function BookingDetailPage({ params }: BookingDetailPageProps) {
  const { id } = await params;

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" className="portal-page portal-page--detail">
        <Suspense fallback={<p className="portal-fallback" role="status">Loading your experience…</p>}>
          <BookingDetails bookingId={id} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
