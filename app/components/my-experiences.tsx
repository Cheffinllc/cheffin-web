/**
 * My Experiences — the customer's persisted bookings as editorial cards with
 * lifecycle filters. Data comes from the customer-scoped bookings query plus a
 * single batched answers lookup for occasion titles.
 */

'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { fetchAnswersForBookings, fetchCustomerBookings, type Booking } from '@/lib/booking-backend-integration';
import { getExperienceById } from '@/app/experience-config';
import {
  answersToMap,
  customerStatusLabel,
  dateLabel,
  experienceFilters,
  experienceName,
  experienceTitle,
  formatBookingDate,
  formatBookingLocation,
  formatBookingTime,
  formatPartySize,
  matchesFilter,
  occasionFromAnswers,
  statusGroup,
  type ExperienceFilter,
} from '@/app/experience-portal-content';
import { PortalNotice, SignInRequired } from './experience-portal-states';

type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; bookings: Booking[]; occasions: Record<string, string | undefined> };

const emptyCopy: Record<ExperienceFilter, { title: string; message: string }> = {
  all: { title: 'Your first experience awaits.', message: 'When you submit a request, it will appear here with every detail in one place.' },
  planning: { title: 'Nothing in planning right now.', message: 'Requests and proposals in progress will gather here.' },
  upcoming: { title: 'No confirmed experiences yet.', message: 'Once a proposal is accepted and confirmed, your upcoming experience will appear here.' },
  past: { title: 'No past experiences yet.', message: 'Completed experiences will live here as memories to return to.' },
};

export function MyExperiences() {
  const { user, loading: authLoading, client } = useAuth();
  const [state, setState] = useState<LoadState>({ kind: 'loading' });
  const [filter, setFilter] = useState<ExperienceFilter>('all');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (authLoading || !user || !client) return;
    let cancelled = false;
    (async () => {
      const result = await fetchCustomerBookings(client);
      if (cancelled) return;
      if (!result.bookings) {
        setState({ kind: 'error', message: result.userMessage || 'We could not load your experiences.' });
        return;
      }
      const answers = await fetchAnswersForBookings(client, result.bookings.map((b) => b.id));
      if (cancelled) return;
      const occasions: Record<string, string | undefined> = {};
      for (const booking of result.bookings) {
        const own = answers.answers.filter((a) => a.booking_id === booking.id);
        occasions[booking.id] = occasionFromAnswers(booking.experience, answersToMap(own));
      }
      setState({ kind: 'ready', bookings: result.bookings, occasions });
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, client, attempt]);

  const counts = useMemo(() => {
    const base: Record<ExperienceFilter, number> = { all: 0, planning: 0, upcoming: 0, past: 0 };
    if (state.kind !== 'ready') return base;
    for (const booking of state.bookings) {
      for (const f of experienceFilters) if (matchesFilter(booking.status, f.id)) base[f.id] += 1;
    }
    return base;
  }, [state]);

  if (!authLoading && !user) {
    return <SignInRequired returnTo="/my-experiences" />;
  }

  const visible = state.kind === 'ready' ? state.bookings.filter((b) => matchesFilter(b.status, filter)) : [];

  return (
    <section className="portal-list" aria-labelledby="my-experiences-title">
      <header className="portal-page-heading">
        <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" />My Experiences</p>
        <h1 id="my-experiences-title">My Experiences</h1>
        <p className="portal-lede">Moments to look forward to. Memories to return to.</p>
      </header>

      <div className="portal-filters" role="tablist" aria-label="Filter experiences">
        {experienceFilters.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={filter === f.id}
            className={`portal-filter${filter === f.id ? ' is-active' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
            {state.kind === 'ready' ? <span className="portal-filter-count">{counts[f.id]}</span> : null}
          </button>
        ))}
      </div>

      {authLoading || state.kind === 'loading' ? (
        <PortalNotice eyebrow="My Experiences" title="One moment." message="We're gathering your experiences." busy />
      ) : state.kind === 'error' ? (
        <PortalNotice
          eyebrow="My Experiences"
          title="We couldn't load your experiences."
          message={state.message}
          tone="error"
          actions={[{ label: 'Try again', onClick: () => { setState({ kind: 'loading' }); setAttempt((n) => n + 1); }, primary: true }]}
        />
      ) : visible.length === 0 ? (
        <PortalNotice
          eyebrow="My Experiences"
          title={emptyCopy[filter].title}
          message={emptyCopy[filter].message}
          actions={[
            { label: 'Explore Experiences', href: '/experiences', primary: true },
            ...(filter !== 'all' && state.bookings.length > 0 ? [{ label: 'View all experiences', onClick: () => setFilter('all') }] : []),
          ]}
        />
      ) : (
        <ul className="portal-card-grid" role="tabpanel">
          {visible.map((booking) => {
            const experience = getExperienceById(booking.experience);
            const occasion = state.occasions[booking.id];
            const title = experienceTitle(booking.experience, occasion);
            const date = formatBookingDate(booking.requested_date);
            const time = formatBookingTime(booking.requested_time);
            const party = formatPartySize(booking.experience, booking.guest_count);
            const location = formatBookingLocation(booking);
            const group = statusGroup(booking.status);
            return (
              <li key={booking.id} className={`portal-card portal-card--${group}`}>
                <Link href={`/my-experiences/${encodeURIComponent(booking.id)}`} className="portal-card-link" aria-label={`View experience: ${title}`}>
                  <div className="portal-card-media">
                    {experience ? (
                      <Image src={experience.imageSrc} alt="" fill sizes="(max-width: 600px) 100vw, (max-width: 1100px) 50vw, 400px" style={{ objectPosition: experience.imagePosition }} />
                    ) : null}
                    <span className="portal-status">{customerStatusLabel(booking.status)}</span>
                  </div>
                  <div className="portal-card-body">
                    <p className="portal-card-kicker">{experienceName(booking.experience)}</p>
                    <h2 className="portal-card-title">{title}</h2>
                    <dl className="portal-card-facts">
                      {date ? <div><dt>{dateLabel(booking.status)}</dt><dd>{date}{time ? ` · ${time}` : ''}</dd></div> : null}
                      {party ? <div><dt>Party</dt><dd>{party}</dd></div> : null}
                      {location ? <div><dt>Location</dt><dd>{location}</dd></div> : null}
                      <div><dt>Reference</dt><dd className="portal-mono">{booking.reference}</dd></div>
                    </dl>
                    <span className="portal-card-action">View Experience <span aria-hidden="true">→</span></span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
