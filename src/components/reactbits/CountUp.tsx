import { useEffect, useRef, useState } from 'react';
import { useFxProfile } from '../../hooks/useFxProfile';
import './CountUp.css';

export interface CountUpProps {
  to: number;
  from?: number;
  mode?: 'roll' | 'linear';
  easing?: 'expo' | 'linear';
  duration?: number;
  trigger?: 'view' | 'load';
  separator?: string;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  delay?: number;
  className?: string;
}

function formatNumber(
  value: number,
  decimals: number,
  separator: string,
  prefix: string,
  suffix: string
): string {
  const fixed = value.toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = separator
    ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
    : intPart;
  const numStr = decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
  return `${prefix}${numStr}${suffix}`;
}

export function CountUp({
  to,
  from = 0,
  mode = 'roll',
  easing = 'expo',
  duration = 2.2,
  trigger = 'view',
  separator = ',',
  suffix = '',
  prefix = '',
  decimals = 0,
  delay = 0,
  className = '',
}: CountUpProps) {
  const { reducedMotion } = useFxProfile();
  const elRef = useRef<HTMLSpanElement>(null);
  const [started, setStarted] = useState(trigger === 'load' || reducedMotion);
  const [displayValue, setDisplayValue] = useState(reducedMotion ? to : from);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(to);
      return;
    }

    if (trigger === 'load') {
      setStarted(true);
      return;
    }

    const el = elRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [trigger, reducedMotion, to]);

  useEffect(() => {
    if (!started || reducedMotion) {
      if (reducedMotion) setDisplayValue(to);
      return;
    }

    let rafId = 0;
    let delayTimer = 0;

    const begin = () => {
      const startTime = performance.now();
      const totalMs = Math.max(200, duration * 1000);

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / totalMs);
        const eased =
          easing === 'expo'
            ? t === 1
              ? 1
              : 1 - Math.pow(2, -10 * t)
            : t;

        const current = from + (to - from) * eased;
        setDisplayValue(current);

        if (t < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          setDisplayValue(to);
        }
      };

      rafId = window.requestAnimationFrame(tick);
    };

    if (delay > 0) {
      delayTimer = window.setTimeout(begin, delay * 1000);
    } else {
      begin();
    }

    return () => {
      window.clearTimeout(delayTimer);
      window.cancelAnimationFrame(rafId);
    };
  }, [started, reducedMotion, from, to, duration, easing, delay, mode]);

  return (
    <span ref={elRef} className={`rb-count-up ${className}`.trim()}>
      {formatNumber(displayValue, decimals, separator, prefix, suffix)}
    </span>
  );
}

export default CountUp;
