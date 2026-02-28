'use client';

import { useState, useTransition, FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { track } from '@/lib/track';
import { cn } from '@/lib/utils';

interface SignupFormProps {
  variant: string;
  experimentId: string;
}

export default function SignupForm({ variant, experimentId }: SignupFormProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await track({
          eventType: 'signup',
          eventData: { email_domain: email.split('@')[1] ?? '' },
          experimentId,
          variant,
          pageUrl: window.location.href,
        });
        setSubmitted(true);
      } catch {
        setSubmitted(true);
      }
    });
  }

  return (
    <section id="signup-form" className="bg-gray-50 px-6 py-16">
      <div className="mx-auto max-w-[480px] text-center">
        {submitted ? (
          <div className="rounded-xl border border-green-300 bg-green-100 p-8 text-green-800">
            <div className="mb-3 text-4xl">✓</div>
            <h3 className="m-0 text-balance text-lg font-bold">You&apos;re on the list!</h3>
            <p className="mb-0 mt-2 text-green-700">We&apos;ll be in touch soon.</p>
          </div>
        ) : (
          <>
            <h2 className="mb-2 text-balance text-3xl font-bold text-gray-900">Get early access</h2>
            <p className="mb-8 text-gray-500">
              Join the waitlist and be first to know when we launch.
            </p>
            <form onSubmit={handleSubmit} className="flex flex-wrap justify-center gap-3">
              <label htmlFor="signup-email" className="sr-only">
                Email address
              </label>
              <Input
                id="signup-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 flex-[1_1_220px] text-base"
              />
              <Button
                type="submit"
                disabled={isPending}
                className={cn(
                  'h-12 px-7',
                  'text-base font-semibold',
                  'bg-blue-600 hover:bg-blue-700 disabled:opacity-70',
                )}
              >
                {isPending ? 'Submitting…' : 'Request Access'}
              </Button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
