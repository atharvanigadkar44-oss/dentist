import { useEffect, useRef, useState, type ReactNode } from 'react';
import './OrbitImages.css';

export interface OrbitImageItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface OrbitImagesProps {
  images: OrbitImageItem[];
  shape?: 'ellipse' | 'circle';
  baseWidth?: number;
  radius?: number;
  radiusX?: number;
  radiusY?: number;
  rotation?: number;
  duration?: number;
  itemSize?: number;
  itemRadius?: number;
  depth?: number;
  shadow?: number;
  hoverScale?: number;
  hoverSpeed?: number;
  draggable?: boolean;
  clickToFront?: boolean;
  showPath?: boolean;
  pathColor?: string;
  pathDash?: number;
  intro?: boolean;
  centerContent?: ReactNode;
  onItemClick?: (item: OrbitImageItem, index: number) => void;
  className?: string;
}

export function OrbitImages({
  images,
  shape = 'ellipse',
  baseWidth = 1400,
  radius = 360,
  radiusX = 560,
  radiusY = 150,
  rotation = -6,
  duration = 48,
  itemSize = 170,
  itemRadius = 14,
  depth = 0.6,
  shadow = 0.3,
  hoverScale = 1.06,
  hoverSpeed = 0.2,
  draggable = true,
  clickToFront = true,
  showPath = true,
  pathColor = 'rgba(205, 184, 138, 0.38)',
  pathDash = 6,
  intro = true,
  centerContent,
  onItemClick,
  className = '',
}: OrbitImagesProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(baseWidth);
  const [angleOffset, setAngleOffset] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  const dragRef = useRef<{ active: boolean; startX: number; lastX: number; moved: boolean }>({
    active: false,
    startX: 0,
    lastX: 0,
    moved: false,
  });
  const targetOffsetRef = useRef<number | null>(null);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const updateSize = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setContainerWidth(w);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setIsVisible(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !isVisible || duration <= 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || dragRef.current.active) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (targetOffsetRef.current !== null) {
        setAngleOffset((prev) => {
          const diff = targetOffsetRef.current! - prev;
          if (Math.abs(diff) < 0.002) {
            const done = targetOffsetRef.current!;
            targetOffsetRef.current = null;
            return done;
          }
          return prev + diff * 0.14;
        });
        return;
      }

      const speedFactor = focusedIdx !== null ? 0 : hoveredIdx !== null ? hoverSpeed : 1;
      const angularSpeed = ((Math.PI * 2) / duration) * speedFactor;
      setAngleOffset((prev) => prev + angularSpeed * dt);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, isVisible, duration, hoveredIdx, focusedIdx, hoverSpeed]);

  const rxBase = shape === 'circle' ? radius : radiusX;
  const ryBase = shape === 'circle' ? radius : radiusY;

  const scale = Math.min(1, containerWidth / baseWidth);
  const effectiveRx = rxBase * scale;
  const effectiveRy = ryBase * scale;
  const effectiveItemSize = Math.max(76, Math.round(itemSize * Math.max(0.55, scale)));

  const stageHeight = Math.max(
    shape === 'circle' ? effectiveRy * 2 + effectiveItemSize + 40 : 420,
    effectiveRy * 2 + effectiveItemSize + 64
  );

  const rotRad = (rotation * Math.PI) / 180;
  const cosR = Math.cos(rotRad);
  const sinR = Math.sin(rotRad);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable) return;
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragRef.current = { active: true, startX: e.clientX, lastX: e.clientX, moved: false };
    targetOffsetRef.current = null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    dragRef.current.lastX = e.clientX;
    if (Math.abs(e.clientX - dragRef.current.startX) > 6) {
      dragRef.current.moved = true;
    }
    setAngleOffset((prev) => prev + dx * 0.005);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleItemActivate = (item: OrbitImageItem, idx: number, currentAngle: number) => {
    if (dragRef.current.moved) return;
    if (clickToFront) {
      // Bring clicked item toward bottom/front (sin = 1 => angle = PI / 2)
      const delta = Math.PI / 2 - (currentAngle % (Math.PI * 2));
      targetOffsetRef.current = angleOffset + delta;
    }
    onItemClick?.(item, idx);
  };

  return (
    <div
      ref={wrapRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`rb-orbit-images ${intro ? 'rb-orbit-images--intro' : ''} ${className}`.trim()}
      style={{ height: `${Math.round(stageHeight)}px` }}
    >
      <div className="rb-orbit-images__stage">
        {showPath && (
          <svg
            className="rb-orbit-images__svg"
            viewBox={`0 0 ${Math.max(200, Math.round(containerWidth))} ${Math.round(stageHeight)}`}
            aria-hidden="true"
          >
            <g transform={`translate(${containerWidth / 2}, ${stageHeight / 2}) rotate(${rotation})`}>
              <ellipse
                cx={0}
                cy={0}
                rx={effectiveRx}
                ry={effectiveRy}
                fill="none"
                stroke={pathColor}
                strokeWidth={1}
                strokeDasharray={pathDash > 0 ? `${pathDash} ${pathDash}` : undefined}
              />
            </g>
          </svg>
        )}

        {centerContent && (
          <div className="rb-orbit-images__center">{centerContent}</div>
        )}

        {images.map((item, idx) => {
          const theta = angleOffset + (idx / Math.max(1, images.length)) * Math.PI * 2;
          const ex = effectiveRx * Math.cos(theta);
          const ey = effectiveRy * Math.sin(theta);

          const x = ex * cosR - ey * sinR;
          const y = ex * sinR + ey * cosR;

          // Normalize depth [-1..1] where +1 is front/bottom
          const depthNorm = (Math.sin(theta) + 1) * 0.5;
          const scaleAtDepth = 1 - depth * 0.28 + depthNorm * depth * 0.34;
          const isHovered = hoveredIdx === idx;
          const itemScale = isHovered ? scaleAtDepth * hoverScale : scaleAtDepth;
          const zIndex = Math.round(10 + depthNorm * 20);
          const opacity = 0.65 + depthNorm * 0.35;

          const interactiveProps = onItemClick
            ? {
                onClick: () => handleItemActivate(item, idx, theta),
                type: 'button' as const,
                'aria-label': `Inspect ${item.alt}`,
              }
            : {
                type: 'button' as const,
                onClick: () => handleItemActivate(item, idx, theta),
                'aria-label': item.alt,
              };

          return (
            <button
              key={`${item.src}-${idx}`}
              {...interactiveProps}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setFocusedIdx(idx)}
              onBlur={() => setFocusedIdx((prev) => (prev === idx ? null : prev))}
              className="rb-orbit-images__item clinical-photo-grade"
              style={{
                width: `${effectiveItemSize}px`,
                height: `${Math.round(effectiveItemSize * 0.78)}px`,
                borderRadius: `${itemRadius}px`,
                zIndex,
                opacity,
                transform: `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(
                  1
                )}px, 0) scale(${itemScale.toFixed(3)})`,
                boxShadow: `0 18px 36px -14px rgba(0, 0, 0, ${shadow})`,
              }}
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                className="clinical-photo"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default OrbitImages;
