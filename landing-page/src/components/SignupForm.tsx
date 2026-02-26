'use client';

import { useState, FormEvent } from 'react';

interface SignupFormProps {
  variant: string;
  experimentId: string;
}

export default function SignupForm({ variant, experimentId }: SignupFormProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventType: 'form_submit',
          eventData: { email_domain: email.split('@')[1] ?? '' },
          experimentId,
          variant,
          pageUrl: window.location.href,
        }),
      });
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="signup-form" style={{ padding: '64px 24px', background: '#f9fafb' }}>
      <div style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center' }}>
        {submitted ? (
          <div style={{
            background: '#d1fae5', border: '1px solid #6ee7b7',
            borderRadius: 12, padding: 32, color: '#065f46',
          }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>✓</div>
            <h3 style={{ margin: 0, fontWeight: 700 }}>You&apos;re on the list!</h3>
            <p style={{ margin: '8px 0 0', color: '#047857' }}>We&apos;ll be in touch soon.</p>
          </div>
        ) : (
          <>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: 8, color: '#111827' }}>
              Get early access
            </h2>
            <p style={{ color: '#6b7280', marginBottom: 32 }}>
              Join the waitlist and be first to know when we launch.
            </p>
            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  flex: '1 1 220px', padding: '14px 16px',
                  border: '1px solid #d1d5db', borderRadius: 8,
                  fontSize: 16, outline: 'none',
                  fontFamily: 'inherit',
                }}
              />
              <button
                type="submit"
                disabled={loading}
                style={{
                  backgroundColor: '#2563eb', color: '#fff',
                  border: 'none', borderRadius: 8,
                  padding: '14px 28px', fontSize: 16,
                  fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.7 : 1,
                  fontFamily: 'inherit',
                }}
              >
                {loading ? 'Submitting…' : 'Request Access'}
              </button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
