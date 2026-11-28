import {
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useFxProfile } from '../hooks/useFxProfile';
import { webglSlotManager } from '../utils/webglRegistry';

interface LazyFxProps {
  children: ReactNode;
  fallback: ReactNode;
  className?: string;
  forceStatic?: boolean;
  allowLowPower?: boolean;
  rootMargin?: string;
}

export function LazyFx({
  children,
  fallback,
  className = '',
  forceStatic = false,
  allowLowPower = false,
  rootMargin = '200px 0px',
}: LazyFxProps) {
  const { webgl2, lowPower, reducedMotion } = useFxProfile();
  const containerRef = useRef<HTMLDivElement>(null);
  const slotId = useId();
  const [nearViewport, setNearViewport] = useState(false);
  const [slotGranted, setSlotGranted] = useState(false);

  const canUseWebgl =
    webgl2 && !forceStatic && !reducedMotion && (allowLowPower || !lowPower);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !canUseWebgl) {
      setNearViewport(false);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setNearViewport(entry.isIntersecting);
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [canUseWebgl, rootMargin]);

  useEffect(() => {
    if (nearViewport && canUseWebgl) {
      const granted = webglSlotManager.requestSlot(slotId, () => {
        setSlotGranted(false);
      });
      setSlotGranted(granted);
      return () => {
        webglSlotManager.releaseSlot(slotId);
      };
    } else {
      setSlotGranted(false);
      webglSlotManager.releaseSlot(slotId);
    }
  }, [nearViewport, canUseWebgl, slotId]);

  const showWebgl = canUseWebgl && nearViewport && slotGranted;

  return (
    <div
      ref={containerRef}
      className={className}
      aria-hidden="true"
      data-webgl-active={showWebgl ? 'true' : 'false'}
    >
      {showWebgl ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </div>
  );
}
