/**
 * Individual Booking Details Page
 * Shows complete details for a specific booking
 */

import { Suspense } from 'react';
import { BookingDetails } from '@/app/components/booking-details';

export const metadata = {
  title: 'Booking Details | Cheffin',
  description: 'View your booking details and status',
};

// Allow blocking route to handle runtime data access
export const instant = false;

interface BookingDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function BookingDetailPage({ params }: BookingDetailPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading booking details...</div>}>
      <BookingDetails bookingId={id} />
    </Suspense>
  );
}
