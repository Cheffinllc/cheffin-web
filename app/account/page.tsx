'use client';

import { FormEvent, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { getCustomerProfile, updateCustomerProfile } from '@/lib/profile';

export default function AccountPage() {
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState('');

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/signin');
    }
  }, [user, authLoading, router]);

  // Load profile
  useEffect(() => {
    if (!user) return;

    const loadProfile = async () => {
      try {
        const data = await getCustomerProfile();
        if (data) {
          setFirstName(data.first_name || '');
          setLastName(data.last_name || '');
          setPhone(data.phone || '');
          setCity(data.city || '');
          setState(data.state || '');
          setCountry(data.country || '');
        }
      } catch (err) {
        setError('Failed to load profile');
        console.error('Profile load error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [user]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await updateCustomerProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        state: state.trim(),
        country: country.trim(),
      });

      setSuccess('Profile updated successfully');
      setEditing(false);

      // Reload profile
      await getCustomerProfile();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update profile';
      setError(message);
      console.error('Profile update error:', err);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    setSubmitting(true);
    setError(null);

    try {
      await signOut();
      router.replace('/');
    } catch (err) {
      setError('Failed to sign out');
      console.error('Sign out error:', err);
    } finally {
      setSubmitting(false);
    }
  }

  if (authLoading || loading) {
    return (
      <div className="auth-page">
        <div className="auth-loading">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null; // Redirect will handle this
  }

  return (
    <div className="account-page">
      <div className="account-container">
        <div className="account-content">
          <div className="account-header">
            <h1 className="auth-title">My Account</h1>
            <p className="auth-subtitle">Manage your profile and account settings</p>
          </div>

          {error && (
            <div className="form-error-message" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="form-success-message" role="status">
              {success}
            </div>
          )}

          <div className="account-section">
            <div className="account-section-header">
              <h2>Profile Information</h2>
              {!editing && (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="form-link"
                >
                  Edit
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-group">
                  <label htmlFor="firstName" className="form-label">
                    First name
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    name="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    disabled={submitting}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="lastName" className="form-label">
                    Last name
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    name="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    disabled={submitting}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={user.email || ''}
                    disabled
                    className="form-input"
                  />
                  <p className="form-hint">Email cannot be changed</p>
                </div>

                <div className="form-group">
                  <label htmlFor="phone" className="form-label">
                    Phone number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={submitting}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="city" className="form-label">
                    City
                  </label>
                  <input
                    id="city"
                    type="text"
                    name="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    disabled={submitting}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="state" className="form-label">
                    State/Province
                  </label>
                  <input
                    id="state"
                    type="text"
                    name="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    disabled={submitting}
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="country" className="form-label">
                    Country
                  </label>
                  <input
                    id="country"
                    type="text"
                    name="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    disabled={submitting}
                    className="form-input"
                  />
                </div>

                <div className="account-actions">
                  <button type="submit" disabled={submitting} className="form-submit">
                    {submitting ? 'Saving...' : 'Save changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="form-submit form-submit-secondary"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="account-info">
                <div className="account-info-row">
                  <span className="account-info-label">Email:</span>
                  <span className="account-info-value">{user.email}</span>
                </div>
                {firstName && (
                  <div className="account-info-row">
                    <span className="account-info-label">First name:</span>
                    <span className="account-info-value">{firstName}</span>
                  </div>
                )}
                {lastName && (
                  <div className="account-info-row">
                    <span className="account-info-label">Last name:</span>
                    <span className="account-info-value">{lastName}</span>
                  </div>
                )}
                {phone && (
                  <div className="account-info-row">
                    <span className="account-info-label">Phone:</span>
                    <span className="account-info-value">{phone}</span>
                  </div>
                )}
                {city && (
                  <div className="account-info-row">
                    <span className="account-info-label">City:</span>
                    <span className="account-info-value">{city}</span>
                  </div>
                )}
                {state && (
                  <div className="account-info-row">
                    <span className="account-info-label">State:</span>
                    <span className="account-info-value">{state}</span>
                  </div>
                )}
                {country && (
                  <div className="account-info-row">
                    <span className="account-info-label">Country:</span>
                    <span className="account-info-value">{country}</span>
                  </div>
                )}
                {!firstName &&
                  !lastName &&
                  !phone &&
                  !city &&
                  !state &&
                  !country && <p className="form-hint">No additional profile information added yet</p>}
              </div>
            )}
          </div>

          <div className="account-section">
            <h2>Account Actions</h2>
            <div className="account-actions">
              <Link href="/my-experiences" className="form-link">
                My Experiences
              </Link>
              <Link href="/forgot-password" className="form-link">
                Change password
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={submitting}
                className="form-submit form-submit-danger"
              >
                {submitting ? 'Signing out...' : 'Sign out'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
