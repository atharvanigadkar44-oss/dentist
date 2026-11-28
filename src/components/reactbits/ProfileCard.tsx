import { useRef, useState, type CSSProperties } from 'react';
import './ProfileCard.css';

type ThemeTokens = Record<string, string>;

const THEMES: Record<'dark' | 'light' | 'forest', ThemeTokens> = {
  dark: {
    '--pc-frame': 'rgba(20, 22, 24, 0.88)',
    '--pc-frame-edge': 'rgba(255, 255, 255, 0.12)',
    '--pc-frame-highlight': 'rgba(255, 255, 255, 0.08)',
    '--pc-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.65)',
    '--pc-tile': 'linear-gradient(180deg, rgba(32, 35, 40, 0.9) 0%, rgba(19, 21, 25, 0.94) 100%)',
    '--pc-tile-edge': 'rgba(255, 255, 255, 0.12)',
    '--pc-tile-highlight': 'rgba(255, 255, 255, 0.12)',
    '--pc-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.45)',
    '--pc-well': 'rgba(255, 255, 255, 0.08)',
    '--pc-ink': '#F5F5F7',
    '--pc-muted': 'rgba(245, 245, 247, 0.66)',
    '--pc-shade': 'rgba(0, 0, 0, 0.42)',
    '--pc-hover': 'brightness(1.08)',
    '--pc-press': 'brightness(0.88)',
  },
  light: {
    '--pc-frame': 'rgba(238, 232, 219, 0.96)',
    '--pc-frame-edge': 'rgba(111, 92, 48, 0.22)',
    '--pc-frame-highlight': 'rgba(111, 92, 48, 0.12)',
    '--pc-frame-shadow': '0 22px 44px -20px rgba(17, 48, 42, 0.16)',
    '--pc-tile': 'linear-gradient(180deg, rgba(243, 238, 227, 0.92) 0%, rgba(234, 226, 209, 0.95) 100%)',
    '--pc-tile-edge': 'rgba(111, 92, 48, 0.18)',
    '--pc-tile-highlight': 'rgba(111, 92, 48, 0.16)',
    '--pc-tile-shadow': '0 4px 10px -4px rgba(17, 48, 42, 0.08)',
    '--pc-well': 'rgba(17, 48, 42, 0.08)',
    '--pc-ink': '#1B1F1D',
    '--pc-muted': 'rgba(27, 31, 29, 0.68)',
    '--pc-shade': 'rgba(11, 31, 27, 0.32)',
    '--pc-hover': 'brightness(0.98)',
    '--pc-press': 'brightness(0.92)',
  },
  forest: {
    '--pc-frame': 'rgba(17, 48, 42, 0.72)',
    '--pc-frame-edge': 'rgba(205, 184, 138, 0.16)',
    '--pc-frame-highlight': 'rgba(205, 184, 138, 0.10)',
    '--pc-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.65), 0 6px 16px -8px rgba(0, 0, 0, 0.4)',
    '--pc-tile': 'linear-gradient(180deg, #1F4A42 0%, #143832 100%)',
    '--pc-tile-edge': 'rgba(205, 184, 138, 0.18)',
    '--pc-tile-highlight': 'rgba(205, 184, 138, 0.20)',
    '--pc-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.55)',
    '--pc-well': 'rgba(205, 184, 138, 0.10)',
    '--pc-ink': '#F1EBDD',
    '--pc-muted': 'rgba(241, 235, 221, 0.64)',
    '--pc-shade': 'rgba(0, 0, 0, 0.4)',
    '--pc-hover': 'brightness(1.1)',
    '--pc-press': 'brightness(0.85)',
  },
};

const FOILS: Record<'dark' | 'light' | 'forest', string> = {
  dark: 'linear-gradient(125deg, rgba(205,184,138,0.18) 0%, rgba(143,181,154,0.22) 38%, rgba(241,235,221,0.26) 55%, rgba(205,184,138,0.18) 100%)',
  light: 'linear-gradient(125deg, rgba(111,92,48,0.14) 0%, rgba(17,48,42,0.14) 50%, rgba(205,184,138,0.22) 100%)',
  forest: '',
};
FOILS.forest = FOILS.dark;

export interface ProfileCardProps {
  theme?: 'dark' | 'light' | 'forest';
  backdropColor?: string;
  avatarUrl: string;
  avatarAlt?: string;
  iconUrl?: string;
  miniAvatarUrl?: string;
  name: string;
  title: string;
  handle: string;
  status?: string;
  statusColor?: string;
  contactText?: string;
  onContactClick?: () => void;
  radius?: number;
  holo?: number;
  glare?: number;
  tiltStrength?: number;
  parallax?: number;
  enableTilt?: boolean;
  enableMobileTilt?: boolean;
  intro?: boolean;
  className?: string;
}

export function ProfileCard({
  theme = 'forest',
  backdropColor = '#11302A',
  avatarUrl,
  avatarAlt,
  iconUrl,
  miniAvatarUrl,
  name,
  title,
  handle,
  status = 'Accepting new patients',
  statusColor = '#8FB59A',
  contactText = 'Book',
  onContactClick,
  radius = 18,
  holo = 0.4,
  glare = 0.35,
  tiltStrength = 9,
  parallax = 6,
  enableTilt = true,
  enableMobileTilt = false,
  intro = true,
  className = '',
}: ProfileCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const palette = THEMES[theme] ? theme : 'dark';
  const themeVars = THEMES[palette];
  const foilGradient = FOILS[palette];

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || reducedMotion) return;
    if (e.pointerType === 'touch' && !enableMobileTilt) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * tiltStrength * 2,
      ry: (px - 0.5) * tiltStrength * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  const cardStyle: CSSProperties = {
    ...(themeVars as CSSProperties),
    ['--pc-radius' as string]: `${radius}px`,
    ['--pc-foil' as string]: foilGradient,
    backgroundColor: backdropColor,
    transform: tilt.active
      ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
      : 'rotateX(0deg) rotateY(0deg)',
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`rb-profile-card-wrap ${intro ? 'rb-profile-card--intro' : ''} ${className}`.trim()}
    >
      <div className="rb-profile-card" style={cardStyle}>
        <div
          className="rb-profile-card__backdrop"
          style={{ backgroundColor: backdropColor }}
          aria-hidden="true"
        />

        <img
          src={avatarUrl}
          alt={avatarAlt ?? `${name}, ${title}`}
          loading="lazy"
          decoding="async"
          className="rb-profile-card__avatar clinical-photo"
          style={{
            transform: tilt.active
              ? `translate3d(${((tilt.gx - 50) / 50) * -parallax}px, ${
                  ((tilt.gy - 50) / 50) * -parallax
                }px, 0) scale(1.03)`
              : 'scale(1.01)',
          }}
        />

        <div className="rb-profile-card__shade" aria-hidden="true" />

        {iconUrl && (
          <div
            className="rb-profile-card__foil"
            style={{
              opacity: tilt.active ? holo : holo * 0.45,
              maskImage: `url(${iconUrl})`,
              WebkitMaskImage: `url(${iconUrl})`,
              backgroundPosition: `${tilt.gx}% ${tilt.gy}%`,
            }}
            aria-hidden="true"
          />
        )}

        <div
          className="rb-profile-card__glare"
          style={{
            opacity: tilt.active ? glare : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(241, 235, 221, 0.55), transparent 55%)`,
          }}
          aria-hidden="true"
        />

        <div className="rb-profile-card__header">
          <div className="rb-profile-card__status">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: statusColor }}
              aria-hidden="true"
            />
            <span>{status}</span>
          </div>
        </div>

        <div className="rb-profile-card__footer">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {miniAvatarUrl && (
                <img
                  src={miniAvatarUrl}
                  alt=""
                  width={38}
                  height={38}
                  className="h-9 w-9 shrink-0 rounded-full border border-[#CDB88A]/35 bg-[#0B1F1B] object-contain p-1"
                />
              )}
              <div className="min-w-0">
                <p
                  className="truncate font-serif-display text-lg font-medium"
                  style={{ color: 'var(--pc-ink)' }}
                >
                  {name}
                </p>
                <p className="truncate text-xs" style={{ color: 'var(--pc-muted)' }}>
                  {title} · @{handle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onContactClick}
              className="rb-profile-card__contact shrink-0"
            >
              {contactText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileCard;
