import { useEffect, useState } from 'react';
import { siteConfig } from '../config/siteConfig';

const SESSION_KEY = 'clinic_v2_intro_seen';

export function PageLoader() {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') return false;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      return true;
    } catch {
      return false;
    }
  });
  const [phase, setPhase] = useState<'enter' | 'line' | 'exit'>('enter');

  useEffect(() => {
    if (!visible) return;
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage access errors
    }

    const t1 = window.setTimeout(() => setPhase('line'), 110);
    const t2 = window.setTimeout(() => setPhase('exit'), 760);
    const t3 = window.setTimeout(() => setVisible(false), 1180);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#E3DBCB] transition-opacity duration-400"
      style={{
        opacity: phase === 'exit' ? 0 : 1,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <div className="flex flex-col items-center gap-4 px-6 text-center">
        <p
          className="font-serif-display text-2xl tracking-tight text-[#11302A] transition-opacity duration-300 sm:text-3xl"
          style={{ opacity: phase === 'enter' ? 0 : 1 }}
        >
          {siteConfig.clinicName}
        </p>
        <div className="h-[1px] w-40 overflow-hidden bg-[#11302A]/12">
          <div
            className="h-full origin-left bg-[#CDB88A] transition-transform duration-600"
            style={{
              transform: phase === 'enter' ? 'scaleX(0)' : 'scaleX(1)',
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
