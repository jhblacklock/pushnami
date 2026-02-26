'use client';

import { useEffect, useRef } from 'react';

interface EventTrackerProps {
  visitorId: string;
  variant: string;
  experimentId: string;
  isNewVisitor: boolean;
}

export default function EventTracker({ visitorId, variant, experimentId, isNewVisitor }: EventTrackerProps) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;

    // Fire page_view event (cookie is set server-side by middleware)
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'page_view',
        eventData: { is_new_visitor: isNewVisitor },
        experimentId,
        variant,
        pageUrl: window.location.href,
      }),
    }).catch(console.error);
  }, [visitorId, variant, experimentId, isNewVisitor]);

  return null;
}
