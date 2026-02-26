const testimonials = [
  {
    name: 'Sarah K.',
    role: 'CTO at Streamline',
    text: 'Pushnami cut our deployment time by 60%. I wish we had found it sooner.',
    avatar: 'SK',
  },
  {
    name: 'Marcus T.',
    role: 'Founder at Orbital',
    text: 'The best developer experience I have ever had. Period.',
    avatar: 'MT',
  },
  {
    name: 'Priya R.',
    role: 'Lead Engineer at Vanta',
    text: 'Onboarded our team in a day. Production-ready from day one.',
    avatar: 'PR',
  },
];

export default function SocialProof() {
  return (
    <section style={{ padding: '64px 24px', background: '#fff' }}>
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '1.75rem', fontWeight: 700, marginBottom: 8, color: '#111827' }}>
          Trusted by builders worldwide
        </h2>
        <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: 48, fontSize: '1rem' }}>
          Join thousands of teams who ship faster with Pushnami
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
          {testimonials.map((t) => (
            <div key={t.name} style={{
              background: '#f9fafb',
              borderRadius: 12,
              padding: 28,
              border: '1px solid #e5e7eb',
            }}>
              <p style={{ color: '#374151', lineHeight: 1.6, marginBottom: 20, fontStyle: 'italic' }}>
                &ldquo;{t.text}&rdquo;
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: '#2563eb', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: 14,
                }}>{t.avatar}</div>
                <div>
                  <div style={{ fontWeight: 600, color: '#111827', fontSize: 14 }}>{t.name}</div>
                  <div style={{ color: '#6b7280', fontSize: 13 }}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
