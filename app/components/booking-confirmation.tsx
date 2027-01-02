/**
 * Request confirmation (canonical route /book/confirmation).
 * The booking is retrieved with the authenticated customer's identity; the
 * URL query is treated as an untrusted pointer only. The displayed reference
 * always comes from the verified booking record.
 */

'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  fetchBookingAnswers,
  fetchBookingDetail,
  fetchChefSummary,
  type Booking,
} from '@/lib/booking-backend-integration';
import { getExperienceById } from '@/app/experience-config';
import {
  answersToMap,
  customerStatusLabel,
  dateLabel,
  experienceName,
  formatBookingDate,
  formatBookingLocation,
  formatBookingTime,
  formatPartySize,
  occasionFromAnswers,
  occasionLabel,
  partySizeLabel,
  statusGroup,
} from '@/app/experience-portal-content';
import { PortalNotice, SignInRequired } from './experience-portal-states';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type LoadState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'unavailable'; recoverable: boolean }
  | { kind: 'ready'; booking: Booking; occasion?: string; chefName?: string };

export function BookingConfirmation() {
  const searchParams = useSearchParams();
  const { user, loading: authLoading, client } = useAuth();
  const rawBookingId = searchParams.get('booking') || '';
  const bookingId = UUID_PATTERN.test(rawBookingId) ? rawBookingId : '';
  const [state, setState] = useState<LoadState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !client || !bookingId) return;
    let cancelled = false;
    (async () => {
      const result = await fetchBookingDetail(client, bookingId);
      if (cancelled) return;
      if (!result.booking) {
        setState({ kind: 'unavailable', recoverable: result.error?.code === 'NETWORK_ERROR' || result.error?.code === 'SERVER_ERROR' });
        return;
      }
      const booking = result.booking;
      const [answersResult, chef] = await Promise.all([
        fetchBookingAnswers(client, booking.id),
        booking.chef_id ? fetchChefSummary(client, booking.chef_id) : Promise.resolve(null),
      ]);
      if (cancelled) return;
      const occasion = occasionFromAnswers(booking.experience, answersToMap(answersResult.answers ?? []));
      setState({ kind: 'ready', booking, occasion, chefName: chef?.name });
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, client, bookingId, attempt]);

  if (authLoading) {
    return <PortalNotice eyebrow="Request Received" title="One moment." message="We're retrieving your request." busy />;
  }

  if (!user) {
    return <SignInRequired returnTo={bookingId ? `/book/confirmation?booking=${bookingId}` : '/my-experiences'} />;
  }

  if (state.kind === 'idle' || state.kind === 'loading') {
    return <PortalNotice eyebrow="Request Received" title="One moment." message="We're retrieving your request." busy />;
  }

  if (state.kind === 'unavailable') {
    return (
      <PortalNotice
        eyebrow="Request"
        title="We couldn't find that request."
        message={
          state.recoverable
            ? "We weren't able to reach your request just now. Please try again."
            : 'This request is not available in your account. Your experiences are listed under My Experiences.'
        }
        tone="error"
        actions={[
          ...(state.recoverable ? [{ label: 'Try again', onClick: () => setAttempt((n) => n + 1), primary: true }] : []),
          { label: 'Go to My Experiences', href: '/my-experiences', primary: !state.recoverable },
        ]}
      />
    );
  }

  const { booking, occasion, chefName } = state;
  const experience = getExperienceById(booking.experience);
  const group = statusGroup(booking.status);
  const isNewRequest = booking.status === 'requested' || booking.status === 'under-review';
  const heading = isNewRequest
    ? 'Something exceptional awaits.'
    : group === 'closed'
      ? customerStatusLabel(booking.status) + '.'
      : group === 'past'
        ? 'Thank you for gathering with Cheffin.'
        : 'Your experience is taking shape.';
  const supporting = isNewRequest
    ? 'Your request is with Cheffin. We look forward to helping you bring your experience to life.'
    : group === 'closed'
      ? 'This request is no longer active. Your experiences remain available under My Experiences.'
      : group === 'past'
        ? 'This experience has been completed. We hope it was everything you imagined.'
        : `Current status: ${customerStatusLabel(booking.status)}. The latest details are available in My Experiences.`;
  const eyebrow = isNewRequest ? 'Request Received' : customerStatusLabel(booking.status);

  const facts: { label: string; value: string }[] = [];
  facts.push({ label: 'Experience', value: experienceName(booking.experience) });
  const occ = occasionLabel(occasion);
  if (occ) facts.push({ label: 'Occasion', value: occ });
  const date = formatBookingDate(booking.requested_date);
  if (date) facts.push({ label: dateLabel(booking.status), value: date });
  const time = formatBookingTime(booking.requested_time);
  if (time) facts.push({ label: 'Time', value: time });
  const party = formatPartySize(booking.experience, booking.guest_count);
  if (party) facts.push({ label: partySizeLabel(booking.experience), value: party });
  const location = formatBookingLocation(booking);
  if (location) facts.push({ label: 'Service location', value: location });
  facts.push({
    label: booking.channel === 'concierge' ? 'Matching' : 'Chef',
    value: booking.channel === 'concierge' ? 'Cheffin Concierge' : chefName ?? 'To be selected',
  });

  const nextSteps =
    booking.channel === 'concierge'
      ? [
          ['Review', 'Our concierge team reviews your request and preferences.'],
          ['Curation', 'We shape the experience around what matters most to you and identify suitable chefs.'],
          ['Proposal', 'You will be able to review a personalized proposal before anything is confirmed.'],
        ]
      : [
          ['Review', 'Cheffin reviews your request and shares it with your selected chef.'],
          ['Conversation', 'Menu, service and timing details are shaped around your answers.'],
          ['Proposal', 'You will be able to review a personalized proposal before anything is confirmed.'],
        ];

  return (
    <section className="portal-confirmation" aria-labelledby="confirmation-title">
      <div className="portal-confirmation-copy">
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" />{eyebrow}</p>
        <h1 id="confirmation-title">{heading}</h1>
        <p className="portal-lede">{supporting}</p>

        <div className="portal-reference">
          <span className="portal-reference-label">Request reference</span>
          <span className="portal-reference-value">{booking.reference}</span>
        </div>

        <dl className="portal-facts">
          {facts.map((fact) => (
            <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>
          ))}
        </dl>

        {group !== 'closed' && group !== 'past' ? (
          <section className="portal-next" aria-labelledby="confirmation-next">
            <h2 id="confirmation-next">What happens next</h2>
            <ol>
              {nextSteps.map(([title, copy], index) => (
                <li key={title}>
                  <span className="portal-next-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{title}</strong>
                    <p>{copy}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="portal-fine-print">No payment has been requested. Your request does not confirm a reservation until a proposal is accepted.</p>
          </section>
        ) : null}

        <div className="portal-actions">
          <Link className="button button-dark" href={`/my-experiences/${encodeURIComponent(booking.id)}`}>
            View My Experience <span aria-hidden="true">→</span>
          </Link>
          <Link className="text-link" href="/">Return to Cheffin</Link>
        </div>
      </div>

      <div className="portal-confirmation-media" aria-hidden="true">
        {experience ? (
          <Image
            src={experience.imageSrc}
            alt=""
            fill
            sizes="(max-width: 900px) 100vw, 50vw"
            style={{ objectPosition: experience.imagePosition }}
            loading="eager"
          />
        ) : null}
        <div className="portal-media-caption">
          <p className="booking-sidebar-kicker">Your experience</p>
          <p className="portal-media-title">{experience?.title ?? experienceName(booking.experience)}</p>
        </div>
      </div>
    </section>
  );
}
