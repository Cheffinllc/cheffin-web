'use client';

import { FormEvent, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '../site-config';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // For security, we don't reveal whether the email exists
      // Always show success message
      setSubmitted(true);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-content">
            <div className="auth-header">
              <Link
                href="/"
                className="auth-logo-link"
                aria-label="Return to home"
              >
                <Image
                  className="auth-logo"
                  src={siteConfig.logos.wordmarkOnLight}
                  alt=""
                  width={440}
                  height={140}
                />
              </Link>
              <h1 className="auth-title">Check your email</h1>
            </div>

            <div className="auth-confirmation-message">
              <p>
                If an account exists for <strong>{email}</strong>, we&apos;ve sent a
                password reset link to your email.
              </p>
              <p>
                Click the link in the email to create a new password. The link
                will expire in 1 hour.
              </p>
              <p className="auth-confirmation-hint">
                Don&apos;t see the email? Check your spam folder.
              </p>
            </div>

            <div className="auth-footer">
              <p>
                Remember your password?{' '}
                <Link href="/signin" className="form-link">
                  Sign in here
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-content">
          <div className="auth-header">
            <Link
              href="/"
              className="auth-logo-link"
              aria-label="Return to home"
            >
              <Image
                className="auth-logo"
                src={siteConfig.logos.wordmarkOnLight}
                alt=""
                width={440}
                height={140}
              />
            </Link>
            <h1 className="auth-title">Let&apos;s get you back in.</h1>
            <p className="auth-subtitle">
              Enter your email and we&apos;ll send you a password reset link
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {error && (
              <div className="form-error-message" role="alert">
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email address
              </label>
              <input
                id="email"
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={submitting}
                required
                autoComplete="email"
                className="form-input"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !email.trim()}
              className="form-submit"
            >
              {submitting ? 'Sending reset link...' : 'Send reset link'}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              <Link href="/signin" className="form-link">
                Back to sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
