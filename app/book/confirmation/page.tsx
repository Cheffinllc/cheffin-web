/**
 * Booking confirmation page route
 * Displays confirmation for a successfully submitted booking
 */

import { Suspense } from 'react';
import { BookingConfirmation } from '@/app/components/booking-confirmation';

export const metadata = {
  title: 'Request Received | Cheffin',
  description: 'Your booking request has been received',
};

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
      <BookingConfirmation />
    </Suspense>
  );
}
