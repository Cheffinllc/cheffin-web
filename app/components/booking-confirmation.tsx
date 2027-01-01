/**
 * Phase 012E-2: Booking Confirmation Page
 * Displays success confirmation with booking reference and booking details
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { fetchBookingDetail } from '@/lib/booking-backend-integration';
import { normalizeBookingPresentation } from '@/lib/booking-presentation';
import type { Booking } from '@/lib/booking-backend-integration';

export function BookingConfirmation() {
  const searchParams = useSearchParams();
  const { user, client } = useAuth();

  const bookingId = searchParams.get('booking') || '';
  const bookingReference = searchParams.get('reference') || '';

  const [booking, setBooking] = useState<Booking | null>(null);
  const [presentation, setPresentation] = useState<ReturnType<typeof normalizeBookingPresentation> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!client || !user || !bookingId) return;

    async function loadBookingData() {
      try {
        setLoading(true);

        // Fetch booking details
        const bookingResult = await fetchBookingDetail(client!, bookingId);

        if (bookingResult.booking) {
          setBooking(bookingResult.booking);
          setPresentation(normalizeBookingPresentation(bookingResult.booking));
        } else {
          setError(bookingResult.userMessage || 'Failed to load booking');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load booking';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    loadBookingData();
  }, [client, user, bookingId]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-ivory p-6">
        <div className="text-center">
          <h2 className="text-xl font-serif text-charcoal mb-4">Authentication Required</h2>
          <p className="text-stone mb-6">Please sign in to view your booking.</p>
          <Link href="/signin" className="inline-block px-6 py-3 bg-charcoal text-ivory hover:bg-opacity-90">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory">
      {/* Header */}
      <div className="border-b border-stone bg-white">
        <div className="max-w-2xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-serif text-charcoal mb-2">Request Received</h1>
          <p className="text-stone">Thank you for your booking request.</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-6 py-12">
        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {loading ? (
          <p className="text-center text-stone">Loading booking details...</p>
        ) : (
          <>
            {/* Success Message */}
            <section className="mb-10 text-center">
              <div className="inline-block mb-4">
                <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
              <h2 className="text-2xl font-serif text-charcoal mb-2">Your request has been received</h2>
              <p className="text-stone">
                Your booking request has been submitted. Our team will review your details and connect you with the perfect chef or concierge.
              </p>
            </section>

            {/* Booking Reference */}
            <section className="mb-10 bg-white p-6 rounded border border-stone">
              <h3 className="text-sm font-medium text-stone mb-2">Booking Reference</h3>
              <div className="text-2xl font-mono text-charcoal mb-4">{booking?.reference || bookingReference}</div>
              <p className="text-sm text-stone">
                Save this reference number. You&rsquo;ll need it to track your booking or contact our
                team.
              </p>
            </section>

            {/* Booking Summary */}
            {booking && presentation && (
              <section className="mb-10 bg-white p-6 rounded border border-stone">
                <h3 className="text-lg font-serif text-charcoal mb-4">Your Request</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-stone">Experience</span>
                    <span className="font-medium text-charcoal">
                      {presentation.experienceDisplayName}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-stone pt-3">
                    <span className="text-stone">Requested Date</span>
                    <span className="font-medium text-charcoal">
                      {presentation.requestedDateFormatted}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-stone pt-3">
                    <span className="text-stone">Guest Count</span>
                    <span className="font-medium text-charcoal">
                      {presentation.guestCountDisplay}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-stone pt-3">
                    <span className="text-stone">Matching Channel</span>
                    <span className="font-medium text-charcoal">{presentation.channelDisplayName}</span>
                  </div>
                </div>
              </section>
            )}

            {/* Next Steps */}
            <section className="mb-10">
              <h3 className="text-lg font-serif text-charcoal mb-4">What Happens Next</h3>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-champagne text-charcoal flex items-center justify-center font-medium">
                    1
                  </div>
                  <div>
                    <p className="font-medium text-charcoal">Review Your Request</p>
                    <p className="text-sm text-stone mt-1">
                      Our team will review your details and preferences.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-champagne text-charcoal flex items-center justify-center font-medium">
                    2
                  </div>
                  <div>
                    <p className="font-medium text-charcoal">Chef Selection</p>
                    <p className="text-sm text-stone mt-1">
                      We&rsquo;ll present available chefs who match your preferences.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-champagne text-charcoal flex items-center justify-center font-medium">
                    3
                  </div>
                  <div>
                    <p className="font-medium text-charcoal">Proposal</p>
                    <p className="text-sm text-stone mt-1">
                      Receive a customized proposal with pricing and menu details.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-champagne text-charcoal flex items-center justify-center font-medium">
                    4
                  </div>
                  <div>
                    <p className="font-medium text-charcoal">Confirmation</p>
                    <p className="text-sm text-stone mt-1">
                      Review and accept the proposal to confirm your booking.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Actions */}
            <div className="flex gap-4 mt-12">
              <Link
                href="/"
                className="flex-1 px-6 py-3 border border-charcoal text-charcoal text-center hover:bg-stone/10 rounded"
              >
                Back to Home
              </Link>
              <Link
                href="/my-experiences"
                className="flex-1 px-6 py-3 bg-charcoal text-ivory text-center hover:bg-opacity-90 rounded"
              >
                View My Bookings
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
