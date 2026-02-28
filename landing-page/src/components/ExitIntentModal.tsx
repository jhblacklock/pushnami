'use client';

import { useEffect, useState } from 'react';
import { track } from '@/lib/track';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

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
        track({
          eventType: 'exit_intent',
          eventData: {},
          experimentId,
          variant,
          pageUrl: window.location.href,
        }).catch(console.error);
      }
    }
    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, [fired, variant, experimentId]);

  function handleClaim() {
    setVisible(false);
    const form = document.getElementById('signup-form');
    if (form) form.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <Dialog open={visible} onOpenChange={setVisible}>
      <DialogContent className="max-w-[440px] text-center">
        <DialogHeader>
          <div className="mb-4 text-center text-5xl">⏳</div>
          <DialogTitle className="text-balance text-2xl font-bold text-gray-900">
            Wait — don&apos;t go yet!
          </DialogTitle>
          <DialogDescription className="mt-2 text-gray-500">
            Get exclusive early access before we open to the public.
          </DialogDescription>
        </DialogHeader>
        <Button
          onClick={handleClaim}
          className="mt-2 h-12 w-full bg-blue-600 text-base font-semibold hover:bg-blue-700"
        >
          Claim My Spot
        </Button>
      </DialogContent>
    </Dialog>
  );
}
