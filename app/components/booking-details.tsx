/**
 * Phase 012E-2: Booking Details Page
 * Displays full booking details, status history, and answers
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import {
  fetchBookingDetail,
  fetchBookingStatusHistory,
  fetchBookingAnswers,
} from '@/lib/booking-backend-integration';
import { formatDate } from '@/lib/booking-presentation';
import type { Booking, BookingStatusHistory, BookingAnswer } from '@/lib/booking-backend-integration';

type BookingDetailsProps = {
  bookingId: string;
};

export function BookingDetails({ bookingId }: BookingDetailsProps) {
  const { user, loading: authLoading, client } = useAuth();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [statusHistory, setStatusHistory] = useState<BookingStatusHistory[]>([]);
  const [answers, setAnswers] = useState<BookingAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !client || authLoading) return;

    async function loadBookingDetails() {
      try {
        setLoading(true);

        // Fetch booking, history, and answers in parallel
        const [bookingResult, historyResult, answersResult] = await Promise.all([
          fetchBookingDetail(client!, bookingId),
          fetchBookingStatusHistory(client!, bookingId),
          fetchBookingAnswers(client!, bookingId),
        ]);

        if (bookingResult.booking) {
          setBooking(bookingResult.booking);
        } else {
          setError(bookingResult.userMessage || 'Failed to load booking');
        }

        if (historyResult.history) {
          setStatusHistory(historyResult.history);
        }

        if (answersResult.answers) {
          setAnswers(answersResult.answers);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load booking details';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    loadBookingDetails();
  }, [user, client, authLoading, bookingId]);

  if (!user && !authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-ivory p-6">
        <div className="text-center">
          <h2 className="text-xl font-serif text-charcoal mb-4">Authentication Required</h2>
          <p className="text-stone mb-6">Please sign in to view booking details.</p>
          <Link href="/signin?returnTo=/my-experiences" className="inline-block px-6 py-3 bg-charcoal text-ivory hover:bg-opacity-90">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-ivory p-6">
        <p className="text-stone">Loading booking details...</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-ivory p-6">
        <div className="text-center">
          <h2 className="text-xl font-serif text-charcoal mb-4">Booking Not Found</h2>
          <p className="text-stone mb-6">We couldn&rsquo;t find this booking.</p>
          <Link href="/my-experiences" className="inline-block px-6 py-3 bg-charcoal text-ivory hover:bg-opacity-90">
            Back to Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory">
      {/* Header */}
      <div className="border-b border-stone bg-white">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-3xl font-serif text-charcoal mb-2">{booking.experience}</h1>
              <p className="text-stone">Reference: {booking.reference}</p>
            </div>
            <span className={`px-4 py-2 rounded text-sm font-medium ${getStatusBadgeClass(booking.status)}`}>
              {formatStatus(booking.status)}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Booking Summary */}
        <section className="mb-10">
          <h2 className="text-lg font-serif text-charcoal mb-4">Booking Summary</h2>
          <div className="bg-white p-6 rounded border border-stone grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-stone font-medium">Requested</p>
              <p className="text-charcoal mt-2">{formatDate(booking.created_at)}</p>
            </div>
            <div>
              <p className="text-sm text-stone font-medium">Service Date</p>
              <p className="text-charcoal mt-2">
                {booking.requested_date ? formatDate(booking.requested_date) : 'To be confirmed'}
              </p>
            </div>
            <div>
              <p className="text-sm text-stone font-medium">Guest Count</p>
              <p className="text-charcoal mt-2">{booking.guest_count || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-stone font-medium">Channel</p>
              <p className="text-charcoal mt-2">{booking.channel || '-'}</p>
            </div>
          </div>
        </section>

        {/* Questionnaire Answers */}
        {answers.length > 0 && (
          <section className="mb-10">
            <h2 className="text-lg font-serif text-charcoal mb-4">Your Responses</h2>
            <div className="bg-white p-6 rounded border border-stone space-y-4">
              {answers.map((answer) => (
                <div key={answer.id} className="border-b border-stone pb-3 last:border-b-0 last:pb-0">
                  <p className="text-sm text-stone font-medium">{answer.question_id}</p>
                  <p className="text-charcoal mt-1">{answer.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Status Timeline */}
        {statusHistory.length > 0 && (
          <section className="mb-10">
            <h2 className="text-lg font-serif text-charcoal mb-4">Status History</h2>
            <div className="bg-white p-6 rounded border border-stone">
              <div className="relative">
                {statusHistory.map((status, index) => (
                  <div key={status.id} className="pb-6 last:pb-0">
                    <div className="flex gap-4">
                      <div className="relative flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-champagne border-2 border-charcoal" />
                        {index < statusHistory.length - 1 && (
                          <div className="absolute top-3 w-0.5 h-12 bg-stone" />
                        )}
                      </div>
                      <div className="pt-1 pb-6">
                        <p className="font-medium text-charcoal">{formatStatus(status.new_status)}</p>
                        <p className="text-sm text-stone mt-1">{formatDate(status.created_at)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Actions */}
        <div className="flex gap-4 mt-12">
          <Link
            href="/my-experiences"
            className="flex-1 px-6 py-3 border border-charcoal text-charcoal text-center hover:bg-stone/10 rounded"
          >
            Back to Bookings
          </Link>
          {booking.status === 'draft' && (
            <Link
              href={`/book/${booking.experience}?draft=${booking.id}`}
              className="flex-1 px-6 py-3 bg-charcoal text-ivory text-center hover:bg-opacity-90 rounded"
            >
              Resume Booking
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function formatStatus(status: string): string {
  const statusMap: Record<string, string> = {
    draft: 'Draft',
    requested: 'Under Review',
    'under-review': 'Under Review',
    'proposal-sent': 'Proposal Sent',
    'proposal-accepted': 'Accepted',
    'awaiting-deposit': 'Awaiting Deposit',
    confirmed: 'Confirmed',
    'in-preparation': 'In Preparation',
    'in-progress': 'In Progress',
    'awaiting-final-payment': 'Awaiting Payment',
    completed: 'Completed',
    declined: 'Declined',
    cancelled: 'Cancelled',
  };
  return statusMap[status] || status;
}

function getStatusBadgeClass(status: string): string {
  const baseClass = 'px-4 py-2 rounded text-sm font-medium';

  if (['completed'].includes(status)) {
    return `${baseClass} bg-green-50 text-green-700`;
  }
  if (['cancelled', 'declined'].includes(status)) {
    return `${baseClass} bg-red-50 text-red-700`;
  }
  if (['confirmed', 'in-progress'].includes(status)) {
    return `${baseClass} bg-blue-50 text-blue-700`;
  }
  return `${baseClass} bg-stone/10 text-charcoal`;
}
