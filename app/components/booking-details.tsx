/**
 * Individual experience detail — editorial hero, lifecycle indicator and the
 * persisted request details grouped with the same labels as the review.
 */

'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import {
  fetchBookingAnswers,
  fetchBookingDetail,
  fetchBookingStatusHistory,
  fetchChefSummary,
  type Booking,
  type BookingStatusHistory,
} from '@/lib/booking-backend-integration';
import { getExperienceById } from '@/app/experience-config';
import {
  answersToMap,
  buildBookingDetailGroups,
  customerStatusLabel,
  experienceName,
  experienceTitle,
  formatBookingDate,
  lifecyclePresentation,
  occasionFromAnswers,
  occasionLabel,
  type AnswerMap,
} from '@/app/experience-portal-content';
import type { ReviewGroup } from '@/app/booking-review-content';
import { PortalNotice, SignInRequired } from './experience-portal-states';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type LoadState =
  | { kind: 'loading' }
  | { kind: 'unavailable'; recoverable: boolean }
  | { kind: 'ready'; booking: Booking; answers: AnswerMap; history: BookingStatusHistory[]; groups: ReviewGroup[]; chefName?: string };

export function BookingDetails({ bookingId }: { bookingId: string }) {
  const { user, loading: authLoading, client } = useAuth();
  const validId = UUID_PATTERN.test(bookingId) ? bookingId : '';
  const [state, setState] = useState<LoadState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (authLoading || !user || !client || !validId) return;
    let cancelled = false;
    (async () => {
      const detail = await fetchBookingDetail(client, validId);
      if (cancelled) return;
      if (!detail.booking) {
        setState({ kind: 'unavailable', recoverable: detail.error?.code === 'NETWORK_ERROR' || detail.error?.code === 'SERVER_ERROR' });
        return;
      }
      const booking = detail.booking;
      const [answersResult, historyResult, chef] = await Promise.all([
        fetchBookingAnswers(client, booking.id),
        fetchBookingStatusHistory(client, booking.id),
        booking.chef_id ? fetchChefSummary(client, booking.chef_id) : Promise.resolve(null),
      ]);
      if (cancelled) return;
      const answers = answersToMap(answersResult.answers ?? []);
      setState({
        kind: 'ready',
        booking,
        answers,
        history: historyResult.history ?? [],
        groups: buildBookingDetailGroups(booking, answers, { chefName: chef?.name }),
        chefName: chef?.name,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, client, validId, attempt]);

  if (!authLoading && !user) {
    return <SignInRequired returnTo={`/my-experiences/${bookingId}`} />;
  }
  if (authLoading || (validId && state.kind === 'loading')) {
    return <PortalNotice eyebrow="My Experiences" title="One moment." message="We're retrieving your experience." busy />;
  }
  if (!validId || state.kind === 'unavailable') {
    const recoverable = state.kind === 'unavailable' && state.recoverable;
    return (
      <PortalNotice
        eyebrow="My Experiences"
        title="We couldn't find that experience."
        message={recoverable ? "We weren't able to reach your experience just now. Please try again." : 'This experience is not available in your account.'}
        tone="error"
        actions={[
          ...(recoverable ? [{ label: 'Try again', onClick: () => { setState({ kind: 'loading' }); setAttempt((n) => n + 1); }, primary: true }] : []),
          { label: 'Back to My Experiences', href: '/my-experiences', primary: !recoverable },
        ]}
      />
    );
  }
  if (state.kind !== 'ready') {
    return null;
  }

  const { booking, answers, history, groups } = state;
  const experience = getExperienceById(booking.experience);
  const occasion = occasionFromAnswers(booking.experience, answers);
  const title = experienceTitle(booking.experience, occasion);
  const occ = occasionLabel(occasion);
  const lifecycle = lifecyclePresentation(booking.status);
  const submittedOn = formatBookingDate(booking.created_at);

  return (
    <article className="portal-detail" aria-labelledby="experience-detail-title">
      <div className="portal-detail-hero">
        {experience ? (
          <Image src={experience.imageSrc} alt="" fill priority sizes="100vw" style={{ objectPosition: experience.imagePosition }} />
        ) : null}
        <div className="portal-detail-hero-copy">
          <Link className="portal-back" href="/my-experiences"><span aria-hidden="true">←</span> My Experiences</Link>
          <p className="eyebrow eyebrow--light"><span className="eyebrow-line" aria-hidden="true" />{experienceName(booking.experience)}{occ ? ` · ${occ}` : ''}</p>
          <h1 id="experience-detail-title">{title}</h1>
          <div className="portal-detail-meta">
            <span className="portal-status portal-status--hero">{customerStatusLabel(booking.status)}</span>
            <span className="portal-detail-reference">Reference <strong className="portal-mono">{booking.reference}</strong></span>
          </div>
        </div>
      </div>

      <div className="portal-detail-body">
        <section className="portal-lifecycle" aria-label="Experience progress">
          {lifecycle.kind === 'progress' ? (
            <ol className="portal-stages">
              {lifecycle.stages.map((stage) => (
                <li key={stage.id} className={`portal-stage portal-stage--${stage.state}`} aria-current={stage.state === 'current' ? 'step' : undefined}>
                  <span className="portal-stage-marker" aria-hidden="true" />
                  <span className="portal-stage-label">{stage.label}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="portal-lifecycle-exception"><strong>{lifecycle.label}.</strong> {lifecycle.note}</p>
          )}
          {submittedOn ? <p className="portal-fine-print">Request submitted {submittedOn}.</p> : null}
        </section>

        <div className="portal-detail-groups">
          {groups.map((group) => (
            <section key={group.id} className="booking-review-group" aria-labelledby={`detail-${group.id}`}>
              <div className="booking-review-group-heading">
                <h2 id={`detail-${group.id}`}>{group.title}</h2>
              </div>
              <dl>
                {group.items.map((item) => (
                  <div key={item.label}><dt>{item.label}</dt><dd><span>{item.value}</span></dd></div>
                ))}
              </dl>
              {group.id === 'matching' && booking.channel === 'concierge' ? (
                <p className="portal-fine-print">Your concierge preferences are reviewed with your request and will be reflected in your proposal.</p>
              ) : null}
              {group.id === 'preferences' && booking.experience === 'private-dining' ? (
                <p className="portal-fine-print">Your culinary budget is a preference, not a confirmed price. Your personalized proposal will include labor, booking charges, chef travel, applicable taxes and any selected enhancements.</p>
              ) : null}
            </section>
          ))}
        </div>

        {history.length > 1 ? (
          <section className="portal-history" aria-labelledby="detail-history">
            <h2 id="detail-history">Status history</h2>
            <ol>
              {history.map((entry) => (
                <li key={entry.id}>
                  <span>{customerStatusLabel(entry.new_status)}</span>
                  <time dateTime={entry.created_at}>{formatBookingDate(entry.created_at)}</time>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
      </div>
    </article>
  );
}
