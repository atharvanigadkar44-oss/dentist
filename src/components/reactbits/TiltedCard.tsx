import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import './TiltedCard.css';

export interface TiltedCardLayerProps {
  depth?: number;
  className?: string;
  children: ReactNode;
}

export function TiltedCardLayer({
  depth = 24,
  className = '',
  children,
}: TiltedCardLayerProps) {
  return (
    <div
      className={`rb-tilted-card__layer ${className}`.trim()}
      style={{ transform: `translateZ(${depth}px)` }}
    >
      {children}
    </div>
  );
}

export interface TiltedCardProps {
  imageSrc: string;
  altText: string;
  captionText?: string;
  containerHeight?: string;
  containerWidth?: string;
  imageHeight?: string;
  imageWidth?: string;
  scaleOnHover?: number;
  rotateAmplitude?: number;
  glare?: number;
  shadow?: number;
  parallax?: number;
  smoothness?: number;
  radius?: number;
  gyroscope?: boolean;
  intro?: boolean;
  introDelay?: number;
  showTooltip?: boolean;
  backContent?: ReactNode;
  children?: ReactNode;
  className?: string;
  objectPosition?: string;
}

export function TiltedCard({
  imageSrc,
  altText,
  captionText = '',
  containerHeight = '400px',
  containerWidth = '100%',
  imageHeight = '100%',
  imageWidth = '100%',
  scaleOnHover = 1.03,
  rotateAmplitude = 8,
  glare = 0.25,
  shadow = 0.4,
  parallax = 0.5,
  smoothness: _smoothness = 0.65,
  radius = 20,
  gyroscope: _gyroscope = false,
  intro = true,
  introDelay = 0,
  showTooltip = true,
  backContent,
  children,
  className = '',
  objectPosition = 'center center',
}: TiltedCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
  const [flipped, setFlipped] = useState(false);

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * rotateAmplitude * 2;
    const ry = (px - 0.5) * rotateAmplitude * 2;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, hovered: true });
  };

  const handlePointerLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, hovered: false }));
  };

  const handleFlipToggle = () => {
    if (!backContent) return;
    setFlipped((prev) => !prev);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!backContent) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleFlipToggle();
    }
  };

  const innerTransform = flipped
    ? 'rotateY(180deg)'
    : `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${
        tilt.hovered ? scaleOnHover : 1
      })`;

  const cardStyle: CSSProperties = {
    height: containerHeight,
    width: containerWidth,
    maxWidth: imageWidth,
    ['--tc-radius' as string]: `${radius}px`,
    animationDelay: intro ? `${introDelay}ms` : undefined,
  };

  return (
    <div
      ref={cardRef}
      role={backContent ? 'button' : undefined}
      tabIndex={backContent ? 0 : undefined}
      aria-pressed={backContent ? flipped : undefined}
      aria-label={backContent ? `${captionText || altText} — activate to flip details` : undefined}
      onClick={handleFlipToggle}
      onKeyDown={handleKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`rb-tilted-card ${intro ? 'rb-tilted-card--intro' : ''} ${
        backContent ? 'cursor-pointer' : ''
      } ${className}`.trim()}
      style={cardStyle}
    >
      <div
        className="rb-tilted-card__inner"
        style={{
          transform: innerTransform,
          boxShadow: `0 22px 44px -18px rgba(11, 31, 27, ${shadow})`,
        }}
      >
        <div
          className="rb-tilted-card__face clinical-photo-grade"
          style={{ height: imageHeight, width: '100%' }}
        >
          <img
            src={imageSrc}
            alt={altText}
            loading="lazy"
            decoding="async"
            className="clinical-photo h-full w-full object-cover"
            style={{
              objectPosition,
              transform: tilt.hovered && !reducedMotion ? `scale(${1 + parallax * 0.04})` : 'scale(1)',
              transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
          {children}
          {showTooltip && captionText && !flipped && (
            <span
              className="rb-tilted-card__tooltip"
              style={{
                opacity: tilt.hovered ? 1 : 0,
                transform: tilt.hovered ? 'translateY(0)' : 'translateY(4px)',
              }}
            >
              {captionText}
            </span>
          )}
          {glare > 0 && (
            <div
              className="rb-tilted-card__glare"
              style={{
                opacity: tilt.hovered && !flipped ? glare : 0,
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(241, 235, 221, 0.55), transparent 55%)`,
              }}
              aria-hidden="true"
            />
          )}
        </div>

        {backContent && (
          <div className="rb-tilted-card__face rb-tilted-card__face--back">
            {backContent}
          </div>
        )}
      </div>
    </div>
  );
}

export default TiltedCard;
