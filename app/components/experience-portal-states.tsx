'use client';

import Link from 'next/link';

type PortalNoticeProps = {
  eyebrow: string;
  title: string;
  message: string;
  tone?: 'neutral' | 'error';
  busy?: boolean;
  actions?: readonly { label: string; href?: string; onClick?: () => void; primary?: boolean }[];
};

/** Branded full-width notice for loading, auth, empty and failure states. */
export function PortalNotice({ eyebrow, title, message, tone = 'neutral', busy = false, actions = [] }: PortalNoticeProps) {
  return (
    <div
      className={`portal-notice${tone === 'error' ? ' portal-notice--error' : ''}`}
      role={tone === 'error' ? 'alert' : 'status'}
      aria-busy={busy}
      aria-live="polite"
    >
      <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" />{eyebrow}</p>
      <h2>{title}</h2>
      <p className="portal-notice-message">{message}</p>
      {actions.length ? (
        <div className="portal-notice-actions">
          {actions.map((action) =>
            action.href ? (
              <Link key={action.label} className={action.primary ? 'button button-dark' : 'text-link'} href={action.href}>
                {action.label}
              </Link>
            ) : (
              <button key={action.label} type="button" className={action.primary ? 'button button-dark' : 'text-link portal-text-button'} onClick={action.onClick}>
                {action.label}
              </button>
            ),
          )}
        </div>
      ) : null}
    </div>
  );
}

export function SignInRequired({ returnTo }: { returnTo: string }) {
  return (
    <PortalNotice
      eyebrow="My Experiences"
      title="Sign in to continue."
      message="Your experiences are private to your account. Please sign in to view them."
      actions={[{ label: 'Sign In', href: `/signin?returnTo=${encodeURIComponent(returnTo)}`, primary: true }]}
    />
  );
}
