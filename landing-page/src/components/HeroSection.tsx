'use client';

interface HeroSectionProps {
  variant: string;
  ctaVariant: string;
  experimentId: string;
}

export default function HeroSection({ variant, ctaVariant, experimentId }: HeroSectionProps) {
  const isControl = variant === 'control';

  const headline = isControl
    ? 'Build something great'
    : 'Limited spots available — act now';

  const subheadline = isControl
    ? 'The all-in-one platform to ship your ideas faster and smarter.'
    : 'Join 10,000+ builders who ship 3x faster. Spots are filling up.';

  const ctaText = (ctaVariant === 'urgency' || !isControl)
    ? 'Claim Your Spot'
    : 'Get Started Free';

  const ctaColor = !isControl ? '#ea580c' : '#2563eb';

  function handleCTA() {
    const form = document.getElementById('signup-form');
    if (form) form.scrollIntoView({ behavior: 'smooth' });

    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'cta_click',
        eventData: { location: 'hero' },
        experimentId,
        variant,
        pageUrl: window.location.href,
      }),
    }).catch(console.error);
  }

  return (
    <section style={{
      background: isControl
        ? 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)'
        : 'linear-gradient(135deg, #7c2d12 0%, #ea580c 100%)',
      color: '#fff',
      padding: '80px 24px',
      textAlign: 'center',
    }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, marginBottom: 16, lineHeight: 1.1 }}>
          {headline}
        </h1>
        <p style={{ fontSize: 'clamp(1rem, 2.5vw, 1.25rem)', marginBottom: 40, opacity: 0.9 }}>
          {subheadline}
        </p>
        {!isControl && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginBottom: 32, flexWrap: 'wrap' }}>
            {['10K+ users', 'SOC2 Certified', '99.9% uptime'].map((badge) => (
              <span key={badge} style={{
                background: 'rgba(255,255,255,0.15)',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: 999,
                padding: '4px 16px',
                fontSize: 14,
                fontWeight: 600,
              }}>{badge}</span>
            ))}
          </div>
        )}
        <button
          onClick={handleCTA}
          style={{
            backgroundColor: ctaColor,
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '16px 40px',
            fontSize: 18,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
            transition: 'transform 0.1s',
          }}
          onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.03)')}
          onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        >
          {ctaText}
        </button>
      </div>
    </section>
  );
}
