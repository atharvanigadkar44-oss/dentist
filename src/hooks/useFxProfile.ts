import { useEffect, useState } from 'react';

export interface FxProfile {
  reducedMotion: boolean;
  coarsePointer: boolean;
  lowPower: boolean;
  webgl2: boolean;
}

function testWebGL2(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) loseExt.loseContext();
    return true;
  } catch {
    return false;
  }
}

function computeLowPower(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return (typeof cores === 'number' && cores <= 4) || (typeof memory === 'number' && memory <= 4);
}

export function useFxProfile(): FxProfile {
  const [profile, setProfile] = useState<FxProfile>(() => {
    if (typeof window === 'undefined') {
      return { reducedMotion: false, coarsePointer: false, lowPower: false, webgl2: false };
    }
    return {
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      coarsePointer: window.matchMedia('(pointer: coarse)').matches,
      lowPower: computeLowPower(),
      webgl2: testWebGL2(),
    };
  });

  useEffect(() => {
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarseQuery = window.matchMedia('(pointer: coarse)');

    const update = () => {
      setProfile((prev) => ({
        ...prev,
        reducedMotion: reducedQuery.matches,
        coarsePointer: coarseQuery.matches,
      }));
    };

    reducedQuery.addEventListener('change', update);
    coarseQuery.addEventListener('change', update);
    return () => {
      reducedQuery.removeEventListener('change', update);
      coarseQuery.removeEventListener('change', update);
    };
  }, []);

  return profile;
}
