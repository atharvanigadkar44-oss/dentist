import { useRef, useState, type CSSProperties } from 'react';
import './ChromaGrid.css';

export interface ChromaGridItem {
  image: string;
  imageAlt?: string;
  title: string;
  subtitle: string;
  accent?: string;
  objectPosition?: string;
}

type ThemeTokens = Record<string, string>;

const THEMES: Record<'dark' | 'light' | 'forest', ThemeTokens> = {
  dark: {
    '--chroma-frame': 'rgba(20, 22, 24, 0.85)',
    '--chroma-frame-edge': 'rgba(255, 255, 255, 0.1)',
    '--chroma-frame-highlight': 'rgba(255, 255, 255, 0.08)',
    '--chroma-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.6)',
    '--chroma-tile': 'linear-gradient(180deg, #1E2024 0%, #15171A 100%)',
    '--chroma-tile-edge': 'rgba(255, 255, 255, 0.08)',
    '--chroma-tile-highlight': 'rgba(255, 255, 255, 0.1)',
    '--chroma-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.45)',
    '--chroma-well': 'rgba(255, 255, 255, 0.08)',
    '--chroma-ink': '#F5F5F7',
    '--chroma-muted': 'rgba(245, 245, 247, 0.65)',
    '--chroma-media-edge': 'rgba(255, 255, 255, 0.08)',
    '--chroma-hover': 'brightness(1.08)',
    '--chroma-press': 'brightness(0.88)',
  },
  light: {
    '--chroma-frame': 'rgba(238, 232, 219, 0.92)',
    '--chroma-frame-edge': 'rgba(111, 92, 48, 0.22)',
    '--chroma-frame-highlight': 'rgba(111, 92, 48, 0.12)',
    '--chroma-frame-shadow': '0 20px 40px -20px rgba(17, 48, 42, 0.16)',
    '--chroma-tile': 'linear-gradient(180deg, #F3EEE3 0%, #EAE2D1 100%)',
    '--chroma-tile-edge': 'rgba(111, 92, 48, 0.18)',
    '--chroma-tile-highlight': 'rgba(111, 92, 48, 0.16)',
    '--chroma-tile-shadow': '0 4px 10px -4px rgba(17, 48, 42, 0.08)',
    '--chroma-well': 'rgba(17, 48, 42, 0.08)',
    '--chroma-ink': '#1B1F1D',
    '--chroma-muted': 'rgba(27, 31, 29, 0.68)',
    '--chroma-media-edge': 'rgba(111, 92, 48, 0.14)',
    '--chroma-hover': 'brightness(0.99)',
    '--chroma-press': 'brightness(0.94)',
  },
  forest: {
    '--chroma-frame': 'rgba(17, 48, 42, 0.72)',
    '--chroma-frame-edge': 'rgba(205, 184, 138, 0.16)',
    '--chroma-frame-highlight': 'rgba(205, 184, 138, 0.10)',
    '--chroma-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.65), 0 6px 16px -8px rgba(0, 0, 0, 0.4)',
    '--chroma-tile': 'linear-gradient(180deg, #1F4A42 0%, #143832 100%)',
    '--chroma-tile-edge': 'rgba(205, 184, 138, 0.18)',
    '--chroma-tile-highlight': 'rgba(205, 184, 138, 0.20)',
    '--chroma-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.55)',
    '--chroma-well': 'rgba(205, 184, 138, 0.10)',
    '--chroma-ink': '#F1EBDD',
    '--chroma-muted': 'rgba(241, 235, 221, 0.64)',
    '--chroma-media-edge': 'rgba(205, 184, 138, 0.14)',
    '--chroma-hover': 'brightness(1.1)',
    '--chroma-press': 'brightness(0.85)',
  },
};

export interface ChromaGridProps {
  items: ChromaGridItem[];
  theme?: 'dark' | 'light' | 'forest';
  reveal?: 'spotlight' | 'none';
  columns?: number;
  minCardWidth?: number;
  gap?: number;
  radius?: number;
  softness?: number;
  damping?: number;
  fadeOut?: number;
  grayscale?: number;
  dim?: number;
  glow?: number;
  borderGlow?: number;
  aspectRatio?: string;
  cardRadius?: number;
  showInfo?: boolean;
  className?: string;
}

export function ChromaGrid({
  items,
  theme = 'forest',
  reveal = 'spotlight',
  columns = 3,
  minCardWidth = 150,
  gap = 14,
  radius = 240,
  softness = 0.7,
  damping: _damping = 0.4,
  fadeOut = 0.7,
  grayscale = 0.85,
  dim = 0.1,
  glow = 0.35,
  borderGlow = 0.8,
  aspectRatio = '4 / 3',
  cardRadius = 18,
  showInfo = true,
  className = '',
}: ChromaGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState({ x: 50, y: 50, active: false });
  const [activeCard, setActiveCard] = useState<number | null>(null);

  const palette = THEMES[theme] ? THEMES[theme] : THEMES.forest;

  const updatePointer = (clientX: number, clientY: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    setPointer({
      x: clientX - rect.left,
      y: clientY - rect.top,
      active: true,
    });
  };

  const rootStyle: CSSProperties = {
    ...(palette as CSSProperties),
    ['--chroma-cols' as string]: String(columns),
    ['--chroma-min-w' as string]: `${minCardWidth}px`,
    ['--chroma-gap' as string]: `${gap}px`,
    ['--chroma-gray' as string]: String(grayscale),
    ['--chroma-dim' as string]: String(dim),
    ['--chroma-aspect' as string]: aspectRatio,
    ['--chroma-card-radius' as string]: `${cardRadius}px`,
  };

  const activeAccent =
    activeCard !== null && items[activeCard]?.accent
      ? items[activeCard].accent
      : '#CDB88A';

  return (
    <div
      ref={rootRef}
      onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerDown={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerLeave={() => {
        setPointer((p) => ({ ...p, active: false }));
        setActiveCard(null);
      }}
      className={`rb-chroma-grid ${className}`.trim()}
      style={rootStyle}
    >
      {reveal === 'spotlight' && (
        <div
          className="rb-chroma-grid__spotlight"
          style={{
            opacity: pointer.active ? fadeOut : 0,
            background: `radial-gradient(${radius}px circle at ${pointer.x}px ${pointer.y}px, ${activeAccent}${Math.round(
              glow * 255
            )
              .toString(16)
              .padStart(2, '0')}, transparent ${Math.round(softness * 100)}%)`,
          }}
          aria-hidden="true"
        />
      )}

      <div className="rb-chroma-grid__items">
        {items.map((item, idx) => {
          const isActive = activeCard === idx;
          return (
            <div
              key={`${item.title}-${idx}`}
              data-active={isActive ? 'true' : 'false'}
              onPointerEnter={() => setActiveCard(idx)}
              onPointerDown={() => setActiveCard(idx)}
              className="rb-chroma-grid__card"
              style={
                {
                  ['--chroma-accent' as string]: item.accent ?? '#CDB88A',
                  boxShadow: isActive
                    ? `0 0 0 1px ${item.accent ?? '#CDB88A'}${Math.round(borderGlow * 160)
                        .toString(16)
                        .padStart(2, '0')}, var(--chroma-tile-shadow)`
                    : undefined,
                } as CSSProperties
              }
            >
              <div className="rb-chroma-grid__media clinical-photo-grade">
                <img
                  src={item.image}
                  alt={item.imageAlt ?? item.title}
                  loading="lazy"
                  decoding="async"
                  className="rb-chroma-grid__img"
                  style={{ objectPosition: item.objectPosition ?? 'center center' }}
                />
              </div>
              {showInfo && (
                <div className="rb-chroma-grid__info">
                  <div className="rb-chroma-grid__title">{item.title}</div>
                  <div className="rb-chroma-grid__subtitle">{item.subtitle}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ChromaGrid;
