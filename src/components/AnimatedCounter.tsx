import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

interface AnimatedCounterProps {
  value: string;
}

/**
 * Smoothly counts numeric metric strings (e.g., "04", "05", "8,045+") up when scrolled into view.
 */
export function AnimatedCounter({ value }: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView) return;
    const match = value.match(/^(\d[\d,]*)(.*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }
    const rawNum = match[1];
    const suffix = match[2] || '';
    const target = Number(rawNum.replace(/,/g, ''));
    const padLength = rawNum.startsWith('0') && rawNum.length > 1 ? rawNum.length : 0;
    if (!Number.isFinite(target) || target <= 0) {
      setDisplay(value);
      return;
    }

    const duration = 950;
    const startTime = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      const formatted = padLength
        ? String(current).padStart(padLength, '0')
        : current.toLocaleString('en-US');
      setDisplay(`${formatted}${suffix}`);
      if (progress < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value]);

  return <span ref={ref}>{display}</span>;
}
