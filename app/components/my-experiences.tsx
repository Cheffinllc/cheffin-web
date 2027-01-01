/**
 * Phase 012E-2: My Experiences - Customer Bookings List
 * Displays all customer bookings with status, filters, and links to details
 */

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { fetchCustomerBookings } from '@/lib/booking-backend-integration';
import { formatDate } from '@/lib/booking-presentation';
import type { Booking } from '@/lib/booking-backend-integration';

export function MyExperiences() {
  const { user, loading: authLoading, client } = useAuth();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    if (!user || !client || authLoading) return;

    async function loadBookings() {
      try {
        setLoading(true);
        const result = await fetchCustomerBookings(client!);

        if (result.bookings) {
          setBookings(result.bookings);
        }
        if (result.error || result.userMessage) {
          setError(result.userMessage || 'Failed to load bookings');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load bookings';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    loadBookings();
  }, [user, client, authLoading]);

  if (!user && !authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-ivory p-6">
        <div className="text-center">
          <h2 className="text-xl font-serif text-charcoal mb-4">Authentication Required</h2>
          <p className="text-stone mb-6">Please sign in to view your bookings.</p>
          <Link href="/signin?returnTo=/my-experiences" className="inline-block px-6 py-3 bg-charcoal text-ivory hover:bg-opacity-90">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const filteredBookings =
    statusFilter === 'all' ? bookings : bookings.filter((b) => b.status === statusFilter);

  return (
    <div className="min-h-screen bg-ivory">
      {/* Header */}
      <div className="border-b border-stone bg-white">
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h1 className="text-3xl font-serif text-charcoal mb-2">My Bookings</h1>
          <p className="text-stone">View and manage your experience bookings</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-12">
        {error && (
          <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Filters */}
        <div className="mb-8 flex gap-2">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
              statusFilter === 'all'
                ? 'bg-charcoal text-ivory'
                : 'bg-white text-charcoal border border-stone hover:bg-stone/10'
            }`}
          >
            All Bookings
          </button>
          <button
            onClick={() => setStatusFilter('draft')}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
              statusFilter === 'draft'
                ? 'bg-charcoal text-ivory'
                : 'bg-white text-charcoal border border-stone hover:bg-stone/10'
            }`}
          >
            In Progress
          </button>
          <button
            onClick={() => setStatusFilter('confirmed')}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
              statusFilter === 'confirmed'
                ? 'bg-charcoal text-ivory'
                : 'bg-white text-charcoal border border-stone hover:bg-stone/10'
            }`}
          >
            Confirmed
          </button>
          <button
            onClick={() => setStatusFilter('completed')}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
              statusFilter === 'completed'
                ? 'bg-charcoal text-ivory'
                : 'bg-white text-charcoal border border-stone hover:bg-stone/10'
            }`}
          >
            Completed
          </button>
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-stone">Loading your bookings...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="text-center py-12 bg-white p-8 rounded border border-stone">
            <p className="text-stone mb-4">No bookings found</p>
            <Link href="/book" className="inline-block px-6 py-2 bg-charcoal text-ivory hover:bg-opacity-90">
              Book an Experience
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <Link
                key={booking.id}
                href={`/my-experiences/${booking.id}`}
                className="block bg-white p-6 rounded border border-stone hover:shadow-lg transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-serif text-charcoal">{getExperienceName(booking.experience)}</h3>
                    <p className="text-sm text-stone mt-1">Reference: {booking.reference}</p>
                  </div>
                  <span className={`px-3 py-1 rounded text-sm font-medium ${getStatusBadgeClass(booking.status)}`}>
                    {formatStatus(booking.status)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-stone font-medium">Requested</p>
                    <p className="text-charcoal">{formatDate(booking.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-stone font-medium">Service Date</p>
                    <p className="text-charcoal">
                      {formatDate(booking.requested_date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone font-medium">Guest Count</p>
                    <p className="text-charcoal">{booking.guest_count || '-'}</p>
                  </div>
                </div>

                <p className="text-stone text-sm">View details →</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function getExperienceName(experience: string): string {
  const names: Record<string, string> = {
    'private-dining': 'Private Dining',
    'meal-prep': 'Personal Meal Prep',
    'events-celebrations': 'Events & Celebrations',
    'culinary-experiences': 'Culinary Experiences',
  };
  return names[experience] || experience;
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
  const baseClass = 'px-3 py-1 rounded text-sm font-medium';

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
