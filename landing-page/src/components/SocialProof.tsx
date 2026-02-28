import { cn } from '@/lib/utils';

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
    <section className="bg-white px-6 py-16">
      <div className="mx-auto max-w-[960px]">
        <h2 className="mb-2 text-balance text-center text-3xl font-bold text-gray-900">
          Trusted by builders worldwide
        </h2>
        <p className="mb-12 text-center text-base text-gray-500">
          Join thousands of teams who ship faster with Pushnami
        </p>
        <div
          className="grid gap-6"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}
        >
          {testimonials.map((t) => (
            <div key={t.name} className="rounded-xl border border-gray-200 bg-gray-50 p-7">
              <p className="mb-5 italic leading-relaxed text-gray-700">&ldquo;{t.text}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center',
                  'rounded-full bg-blue-600',
                  'text-sm font-bold text-white',
                )}>
                  {t.avatar}
                </div>
                <div>
                  <div className="text-sm font-semibold text-gray-900">{t.name}</div>
                  <div className="text-xs text-gray-500">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
