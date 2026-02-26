'use client';

import { useEffect, useState } from 'react';

interface ExitIntentModalProps {
  variant: string;
  experimentId: string;
}

export default function ExitIntentModal({ variant, experimentId }: ExitIntentModalProps) {
  const [visible, setVisible] = useState(false);
  const [fired, setFired] = useState(false);

  useEffect(() => {
    function handleMouseLeave(e: MouseEvent) {
      if (e.clientY <= 0 && !fired) {
        setVisible(true);
        setFired(true);
        fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventType: 'exit_intent',
            eventData: {},
            experimentId,
            variant,
            pageUrl: window.location.href,
          }),
        }).catch(console.error);
      }
    }
    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, [fired, variant, experimentId]);

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{
        background: '#fff', borderRadius: 16,
        padding: 40, maxWidth: 440, width: '100%',
        textAlign: 'center', position: 'relative',
        boxShadow: '0 25px 50px rgba(0,0,0,0.3)',
      }}>
        <button
          onClick={() => setVisible(false)}
          style={{
            position: 'absolute', top: 12, right: 16,
            background: 'none', border: 'none',
            fontSize: 24, cursor: 'pointer', color: '#9ca3af',
          }}
        >×</button>
        <div style={{ fontSize: 48, marginBottom: 16 }}>⏳</div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#111827', marginBottom: 8 }}>
          Wait — don&apos;t go yet!
        </h2>
        <p style={{ color: '#6b7280', marginBottom: 28 }}>
          Get exclusive early access before we open to the public.
        </p>
        <button
          onClick={() => {
            setVisible(false);
            const form = document.getElementById('signup-form');
            if (form) form.scrollIntoView({ behavior: 'smooth' });
          }}
          style={{
            backgroundColor: '#2563eb', color: '#fff',
            border: 'none', borderRadius: 8,
            padding: '14px 32px', fontSize: 16,
            fontWeight: 600, cursor: 'pointer', width: '100%',
          }}
        >
          Claim My Spot
        </button>
      </div>
    </div>
  );
}
