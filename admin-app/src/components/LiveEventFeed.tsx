'use client';
import { useEffect, useRef, useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

type LiveEvent = {
  id: string;
  experimentId: string;
  variant: string;
  eventType: string;
  visitorId: string;
  createdAt: string;
};

const EVENT_ACCENT: Record<string, string> = {
  page_view: 'border-l-cyan-500',
  click: 'border-l-amber-500',
  signup: 'border-l-green-600',
};

export default function LiveEventFeed({ maxHeight = '560px' }: { maxHeight?: string }) {
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [status, setStatus] = useState<'connecting' | 'open' | 'closed'>('connecting');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    const es = new EventSource('/api/events/stream');
    esRef.current = es;
    es.onopen = () => setStatus('open');
    es.onerror = () => setStatus('closed');
    es.onmessage = (e) => {
      const ev: LiveEvent = JSON.parse(e.data);
      setEvents((prev) => [ev, ...prev].slice(0, 50));
    };
    return () => {
      es.close();
      setStatus('closed');
    };
  }, []);

  function toggle(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const statusDot =
    status === 'open' ? 'bg-green-500' : status === 'connecting' ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div>
      {/* Status indicator */}
      <div className="flex items-center gap-1.5 pb-2.5">
        <span className={cn('inline-block h-2 w-2 shrink-0 rounded-full', statusDot)} />
        <span className="text-xs capitalize text-muted-foreground">{status}</span>
      </div>

      {/* Scrollable event list */}
      <ScrollArea
        className="rounded border border-border"
        style={{ height: maxHeight }}
        aria-live="polite"
        aria-label="Live event stream"
      >
        {events.length === 0 && (
          <p className="m-0 p-3 text-sm text-muted-foreground">Waiting for events…</p>
        )}

        {events.map((ev, i) => {
          const isOpen = expanded.has(ev.id);
          const accent = EVENT_ACCENT[ev.eventType] ?? 'border-l-gray-400';
          return (
            <div
              key={ev.id}
              className={cn(
                'border-l-[3px]',
                accent,
                i > 0 && 'border-t border-border',
                isOpen ? 'bg-slate-50' : 'bg-background',
              )}
            >
              {/* Row header */}
              <button
                type="button"
                onClick={() => toggle(ev.id)}
                onKeyDown={(e) => e.key === 'Enter' && toggle(ev.id)}
                aria-expanded={isOpen}
                className={cn(
                  'grid w-full items-center gap-1.5',
                  'cursor-pointer select-none text-left',
                  'border-0 bg-transparent p-[7px_10px]',
                )}
                style={{ gridTemplateColumns: '14px 1fr auto' }}
              >
                <span className="text-center text-[9px] text-muted-foreground">
                  {isOpen ? '▼' : '▶'}
                </span>
                <span className={cn(
                  'overflow-hidden text-ellipsis whitespace-nowrap',
                  'text-[13px] font-semibold text-gray-900',
                )}>
                  {ev.experimentId}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {ev.visitorId.slice(0, 8)}
                </span>
              </button>

              {/* Expanded JSON */}
              {isOpen && (
                <pre className="m-0 overflow-x-auto border-t border-border bg-muted p-2 font-mono text-xs leading-relaxed text-gray-700">
                  {JSON.stringify(ev, null, 2)}
                </pre>
              )}
            </div>
          );
        })}
      </ScrollArea>
    </div>
  );
}
