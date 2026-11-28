import { useEffect, useState, type ReactNode } from 'react';
import { useFxProfile } from '../hooks/useFxProfile';

interface DelayedProps {
  ms: number;
  children: ReactNode;
  className?: string;
}

export function Delayed({ ms, children, className = '' }: DelayedProps) {
  const { reducedMotion } = useFxProfile();
  const [mounted, setMounted] = useState(() => reducedMotion || ms <= 0);

  useEffect(() => {
    if (reducedMotion || ms <= 0) {
      setMounted(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setMounted(true);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [ms, reducedMotion]);

  if (!mounted) {
    return (
      <div className={className} style={{ visibility: 'hidden' }} aria-hidden="true">
        {children}
      </div>
    );
  }

  return <div className={className}>{children}</div>;
}
