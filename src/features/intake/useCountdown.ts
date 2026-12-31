import { useEffect, useState } from 'react';

/**
 * Whole seconds that are left of "seconds", counted from "start" (a time in milliseconds).
 * The clock only runs while there is something to count, so it can be behind when a countdown
 * starts. The limit keeps that from adding time.
 */
export function useCountdown(start: number | null, seconds: number): number {
  const [now, setNow] = useState(() => Date.now());
  const left = start === null ? 0 : Math.min(seconds, Math.max(0, Math.ceil((start - now) / 1000 + seconds)));
  const running = left > 0;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  return left;
}
