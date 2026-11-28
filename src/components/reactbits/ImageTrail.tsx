import { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap';
import './ImageTrail.css';

export interface ImageTrailItem {
  src: string;
  alt?: string;
}

export interface ImageTrailProps {
  items: Array<string | ImageTrailItem>;
  size?: number;
  aspectRatio?: number;
  radius?: number;
  threshold?: number;
  lifetime?: number;
  appearScale?: number;
  zoom?: number;
  flash?: number;
  exitScale?: number;
  drift?: number;
  rotation?: number;
  sizeVariance?: number;
  className?: string;
}

export function ImageTrail({
  items,
  size = 200,
  aspectRatio = 1.25,
  radius = 18,
  threshold = 90,
  lifetime = 0.55,
  appearScale = 0.6,
  zoom = 1.5,
  flash = 0.15,
  exitScale = 0.7,
  drift = 0.2,
  rotation = 3,
  sizeVariance = 0.15,
  className = '',
}: ImageTrailProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const poolRef = useRef<HTMLDivElement[]>([]);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const indexRef = useRef(0);
  const zRef = useRef(10);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || items.length === 0) return;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (!lastPosRef.current) {
        lastPosRef.current = { x, y };
        return;
      }

      const dx = x - lastPosRef.current.x;
      const dy = y - lastPosRef.current.y;
      const dist = Math.hypot(dx, dy);

      if (dist < threshold) return;

      lastPosRef.current = { x, y };
      const poolIndex = indexRef.current % poolRef.current.length;
      indexRef.current += 1;
      const card = poolRef.current[poolIndex];
      if (!card) return;

      const variance = 1 + (Math.random() * 2 - 1) * sizeVariance;
      const w = Math.round(size * variance);
      const h = Math.round(w / aspectRatio);
      const rot = (Math.random() * 2 - 1) * rotation;
      zRef.current += 1;

      gsap.killTweensOf(card);
      const img = card.querySelector('img');
      if (img) gsap.killTweensOf(img);

      gsap.set(card, {
        width: w,
        height: h,
        x: x - w / 2,
        y: y - h / 2,
        scale: appearScale,
        rotation: rot,
        opacity: 1,
        zIndex: zRef.current,
        filter: flash > 0 ? `brightness(${1 + flash})` : 'none',
      });

      if (img) {
        gsap.set(img, { scale: zoom });
        gsap.to(img, {
          scale: 1,
          duration: lifetime * 0.9,
          ease: 'power3.out',
        });
      }

      gsap
        .timeline()
        .to(card, {
          scale: 1,
          x: x - w / 2 + dx * drift,
          y: y - h / 2 + dy * drift,
          filter: 'brightness(1)',
          duration: lifetime * 0.45,
          ease: 'power3.out',
        })
        .to(
          card,
          {
            scale: exitScale,
            opacity: 0,
            duration: lifetime * 0.65,
            ease: 'power2.in',
          },
          `+=${lifetime * 0.15}`
        );
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      container.removeEventListener('pointermove', handlePointerMove);
    };
  }, [
    items.length,
    size,
    aspectRatio,
    threshold,
    lifetime,
    appearScale,
    zoom,
    flash,
    exitScale,
    drift,
    rotation,
    sizeVariance,
  ]);

  return (
    <div ref={containerRef} className={`rb-image-trail ${className}`.trim()}>
      {items.map((item, idx) => {
        const src = typeof item === 'string' ? item : item.src;
        const alt = typeof item === 'string' ? `Clinic gallery ${idx + 1}` : item.alt ?? `Clinic gallery ${idx + 1}`;
        return (
          <div
            key={`${src}-${idx}`}
            ref={(el) => {
              if (el) poolRef.current[idx] = el;
            }}
            className="rb-image-trail__item"
            style={{ borderRadius: `${radius}px`, opacity: 0 }}
            aria-hidden="true"
          >
            <img
              src={src}
              alt={alt}
              className="rb-image-trail__img"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </div>
        );
      })}
    </div>
  );
}

export default ImageTrail;
