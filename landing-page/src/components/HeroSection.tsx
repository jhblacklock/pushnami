'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { track } from '@/lib/track';

interface HeroSectionProps {
  variant: string;
  ctaVariant: string;
  experimentId: string;
}

export default function HeroSection({ variant, ctaVariant, experimentId }: HeroSectionProps) {
  const isControl = variant === 'control';

  const headline = isControl ? 'Build something great' : 'Limited spots available — act now';

  const subheadline = isControl
    ? 'The all-in-one platform to ship your ideas faster and smarter.'
    : 'Join 10,000+ builders who ship 3x faster. Spots are filling up.';

  const ctaText = ctaVariant === 'urgency' || !isControl ? 'Claim Your Spot' : 'Get Started Free';

  function handleCTA() {
    const form = document.getElementById('signup-form');
    if (form) form.scrollIntoView({ behavior: 'smooth' });

    track({
      eventType: 'click',
      eventData: { location: 'hero' },
      experimentId,
      variant,
      pageUrl: window.location.href,
    }).catch(console.error);
  }

  return (
    <section
      className={cn(
        'px-6 py-20 text-center text-white',
        isControl
          ? '[background:linear-gradient(135deg,#1e3a5f_0%,#2563eb_100%)]'
          : '[background:linear-gradient(135deg,#7c2d12_0%,#ea580c_100%)]',
      )}
    >
      <div className="mx-auto max-w-[720px]">
        <h1 className="mb-4 text-balance text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-[1.1]">
          {headline}
        </h1>
        <p className="mb-10 text-[clamp(1rem,2.5vw,1.25rem)] opacity-90">{subheadline}</p>
        {!isControl && (
          <div className="mb-8 flex flex-wrap justify-center gap-6">
            {['10K+ users', 'SOC2 Certified', '99.9% uptime'].map((badge) => (
              <span
                key={badge}
                className="rounded-full border border-white/30 bg-white/15 px-4 py-1 text-sm font-semibold"
              >
                {badge}
              </span>
            ))}
          </div>
        )}
        <Button
          onClick={handleCTA}
          className={cn(
            'h-auto px-10 py-4',
            'text-lg font-bold',
            'shadow-[0_4px_14px_rgba(0,0,0,0.25)] transition-transform motion-safe:hover:scale-[1.03]',
            isControl
              ? 'border-0 bg-blue-600 text-white hover:bg-blue-700'
              : 'border-0 bg-orange-600 text-white hover:bg-orange-700',
          )}
        >
          {ctaText}
        </Button>
      </div>
    </section>
  );
}
