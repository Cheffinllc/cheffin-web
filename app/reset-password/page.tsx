'use client';

import { FormEvent, useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '../site-config';
import { getBrowserClient } from '@/lib/supabase';

function ResetPasswordContent() {
  useSearchParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokenValid, setTokenValid] = useState<boolean | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Verify token from URL
  useEffect(() => {
    const verifyToken = async () => {
      try {
        const client = getBrowserClient();
        // Check if we have a valid session from the recovery link
        const { data: { session } } = await client.auth.getSession();
        if (session) {
          setTokenValid(true);
        } else {
          setTokenValid(false);
          setError('Invalid or expired reset link. Please request a new one.');
        }
      } catch {
        setTokenValid(false);
        setError('Could not verify reset link. Please try again.');
      }
    };

    verifyToken();
  }, []);

  const isValidPassword = password.length >= 8;
  const passwordsMatch = password === confirmPassword;
  const canSubmit = isValidPassword && passwordsMatch && !submitting;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);

    try {
      const client = getBrowserClient();
      const { error: updateError } = await client.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(updateError.message || 'Failed to update password');
        return;
      }

      setPassword('');
      setConfirmPassword('');
      setSubmitted(true);
    } catch (err) {
      setError('Something went wrong. Please try again.');
      console.error('Password reset error:', err);
    } finally {
      setSubmitting(false);
    }
  }

  if (tokenValid === false) {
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
              <h1 className="auth-title">Reset link expired</h1>
            </div>

            <div className="auth-confirmation-message">
              <p>Your password reset link is no longer valid.</p>
              <p>
                Password reset links expire after 1 hour for security reasons.
              </p>
            </div>

            <div className="auth-footer">
              <p>
                <Link href="/forgot-password" className="form-link">
                  Request a new reset link
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    );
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
              <h1 className="auth-title">Password updated</h1>
            </div>

            <div className="auth-confirmation-message">
              <p>Your password has been successfully reset.</p>
              <p>You can now sign in with your new password.</p>
            </div>

            <div className="auth-footer">
              <p>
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

  if (tokenValid === null) {
    return (
      <div className="auth-page">
        <div className="auth-loading">Loading...</div>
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
            <h1 className="auth-title">Set a new password</h1>
            <p className="auth-subtitle">
              Make sure it&apos;s something secure you&apos;ll remember
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {error && (
              <div className="form-error-message" role="alert">
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                New password
              </label>
              <div className="form-password-wrap">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={submitting}
                  required
                  autoComplete="new-password"
                  className="form-input"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  disabled={submitting}
                >
                  {showPassword ? '✓' : '○'}
                </button>
              </div>
              {password && !isValidPassword && (
                <p className="form-hint">Password must be at least 8 characters</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm password
              </label>
              <div className="form-password-wrap">
                <input
                  id="confirmPassword"
                  type={showConfirmation ? 'text' : 'password'}
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={submitting}
                  required
                  autoComplete="new-password"
                  className="form-input"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmation(!showConfirmation)}
                  aria-label={
                    showConfirmation ? 'Hide password' : 'Show password'
                  }
                  disabled={submitting}
                >
                  {showConfirmation ? '✓' : '○'}
                </button>
              </div>
              {confirmPassword && !passwordsMatch && (
                <p className="form-hint">Passwords do not match</p>
              )}
            </div>

            <button
              type="submit"
              disabled={!canSubmit}
              className="form-submit"
            >
              {submitting ? 'Updating password...' : 'Update password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="auth-page"><div className="auth-loading">Loading...</div></div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
