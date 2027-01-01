/**
 * My Experiences - Customer Bookings List
 * Shows all bookings for the authenticated customer
 */

import { Suspense } from 'react';
import { MyExperiences } from '@/app/components/my-experiences';

export const metadata = {
  title: 'My Experiences | Cheffin',
  description: 'View your Cheffin bookings and experiences',
};

export default function MyExperiencesPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading your experiences...</div>}>
      <MyExperiences />
    </Suspense>
  );
}
