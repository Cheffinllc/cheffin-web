'use client';

import { FormEvent, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { signUp } from '@/lib/auth';
import { siteConfig } from '../site-config';

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationRequired, setConfirmationRequired] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (user && !authLoading) {
      router.replace('/account');
    }
  }, [user, authLoading, router]);

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isValidPassword = password.length >= 8;
  const passwordsMatch = password === confirmPassword;
  const canSubmit =
    isValidEmail && isValidPassword && passwordsMatch && !submitting && !authLoading;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);

    try {
      const result = await signUp({
        email: email.trim(),
        password,
      });

      if (!result.success) {
        const message = result.error?.toLowerCase() ?? '';
        if (message.includes('already')) {
          setError('An account with this email already exists');
        } else if (message.includes('password')) {
          setError('Password must be at least 8 characters');
        } else if (message.includes('email')) {
          setError('Please enter a valid email address');
        } else {
          setError(result.error || 'Registration failed');
        }
        return;
      }

      // Clear sensitive fields
      setPassword('');
      setConfirmPassword('');

      // Check if email confirmation is required
      setConfirmationRequired(true);
    } catch (err) {
      setError('Something went wrong. Please try again.');
      console.error('Registration error:', err);
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading) {
    return (
      <div className="auth-page">
        <div className="auth-loading">Loading...</div>
      </div>
    );
  }

  if (confirmationRequired) {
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
              <h1 className="auth-title">Confirm your email</h1>
            </div>

            <div className="auth-confirmation-message">
              <p>
                We&apos;ve sent a confirmation link to <strong>{email}</strong>
              </p>
              <p>
                Check your email and click the link to verify your account. You
                can then sign in with your password.
              </p>
              <p className="auth-confirmation-hint">
                Don&apos;t see the email? Check your spam folder or{' '}
                <button
                  type="button"
                  onClick={() => setConfirmationRequired(false)}
                  className="form-link"
                >
                  try again with a different email
                </button>
              </p>
            </div>

            <div className="auth-footer">
              <p>
                Already confirmed?{' '}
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
            <h1 className="auth-title">Make yourself at home.</h1>
            <p className="auth-subtitle">
              Create your account to get started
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
              {email && !isValidEmail && (
                <p className="form-hint">Please enter a valid email address</p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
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
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Already have an account?{' '}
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
