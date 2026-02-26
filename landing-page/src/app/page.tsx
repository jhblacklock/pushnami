import { cookies, headers } from 'next/headers';
import { getVariantAssignment, getFeatureToggles } from '@/lib/ab-client';
import HeroSection from '@/components/HeroSection';
import SocialProof from '@/components/SocialProof';
import SignupForm from '@/components/SignupForm';
import ExitIntentModal from '@/components/ExitIntentModal';
import EventTracker from '@/components/EventTracker';

export const dynamic = 'force-dynamic';

export default async function Home() {
  // Middleware always sets x-visitor-id header (even for new visitors whose
  // cookie hasn't been written to the request yet).
  const headersList = await headers();
  const visitorId = headersList.get('x-visitor-id') ?? crypto.randomUUID();

  const cookieStore = await cookies();
  const isNewVisitor = !cookieStore.get('visitor_id');

  const [variant, toggles] = await Promise.all([
    getVariantAssignment(visitorId, 'hero_test'),
    getFeatureToggles(),
  ]);

  const showSocialProof = toggles['show_social_proof'] === true;
  const ctaButtonVariant = typeof toggles['cta_button_variant'] === 'string'
    ? toggles['cta_button_variant']
    : 'primary';
  const enableExitIntent = toggles['enable_exit_intent_modal'] === true;

  return (
    <>
      <EventTracker
        visitorId={visitorId}
        variant={variant}
        experimentId="hero_test"
        isNewVisitor={isNewVisitor}
      />
      {enableExitIntent && (
        <ExitIntentModal variant={variant} experimentId="hero_test" />
      )}
      <main style={{ fontFamily: 'system-ui, sans-serif', margin: 0, padding: 0 }}>
        <HeroSection variant={variant} ctaVariant={ctaButtonVariant} experimentId="hero_test" />
        {showSocialProof && <SocialProof />}
        <SignupForm variant={variant} experimentId="hero_test" />
      </main>
    </>
  );
}
