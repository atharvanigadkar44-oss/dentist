import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import './AnimatedList.css';

export interface AnimatedListItem {
  id?: string;
  title: string;
  description?: string;
  icon?: ReactNode;
}

type ThemeTokens = Record<string, string>;

const THEMES: Record<'dark' | 'light' | 'forest', ThemeTokens> = {
  dark: {
    '--al-frame': 'rgba(20, 22, 24, 0.85)',
    '--al-frame-edge': 'rgba(255, 255, 255, 0.1)',
    '--al-frame-highlight': 'rgba(255, 255, 255, 0.08)',
    '--al-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.6)',
    '--al-tile': 'linear-gradient(180deg, #1E2024 0%, #15171A 100%)',
    '--al-tile-edge': 'rgba(255, 255, 255, 0.08)',
    '--al-tile-highlight': 'rgba(255, 255, 255, 0.1)',
    '--al-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.45)',
    '--al-well': 'rgba(255, 255, 255, 0.08)',
    '--al-ink': '#F5F5F7',
    '--al-muted': 'rgba(245, 245, 247, 0.65)',
    '--al-thumb': 'rgba(255, 255, 255, 0.25)',
    '--al-ring': 'rgba(255, 255, 255, 0.45)',
    '--al-ring-fill': 'rgba(255, 255, 255, 0.07)',
    '--al-active': 'brightness(1.1)',
    '--al-hover': 'brightness(1.08)',
    '--al-press': 'brightness(0.88)',
  },
  light: {
    '--al-frame': 'rgba(238, 232, 219, 0.92)',
    '--al-frame-edge': 'rgba(111, 92, 48, 0.22)',
    '--al-frame-highlight': 'rgba(111, 92, 48, 0.12)',
    '--al-frame-shadow': '0 20px 40px -20px rgba(17, 48, 42, 0.16)',
    '--al-tile': 'linear-gradient(180deg, #F3EEE3 0%, #EAE2D1 100%)',
    '--al-tile-edge': 'rgba(111, 92, 48, 0.18)',
    '--al-tile-highlight': 'rgba(111, 92, 48, 0.16)',
    '--al-tile-shadow': '0 4px 10px -4px rgba(17, 48, 42, 0.08)',
    '--al-well': 'rgba(17, 48, 42, 0.08)',
    '--al-ink': '#1B1F1D',
    '--al-muted': 'rgba(27, 31, 29, 0.68)',
    '--al-thumb': 'rgba(17, 48, 42, 0.25)',
    '--al-ring': '#6F5C30',
    '--al-ring-fill': 'rgba(111, 92, 48, 0.08)',
    '--al-active': 'brightness(0.98)',
    '--al-hover': 'brightness(0.99)',
    '--al-press': 'brightness(0.94)',
  },
  forest: {
    '--al-frame': 'rgba(17, 48, 42, 0.72)',
    '--al-frame-edge': 'rgba(205, 184, 138, 0.16)',
    '--al-frame-highlight': 'rgba(205, 184, 138, 0.10)',
    '--al-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.65), 0 6px 16px -8px rgba(0, 0, 0, 0.4)',
    '--al-tile': 'linear-gradient(180deg, #1F4A42 0%, #143832 100%)',
    '--al-tile-edge': 'rgba(205, 184, 138, 0.18)',
    '--al-tile-highlight': 'rgba(205, 184, 138, 0.20)',
    '--al-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.55)',
    '--al-well': 'rgba(205, 184, 138, 0.10)',
    '--al-ink': '#F1EBDD',
    '--al-muted': 'rgba(241, 235, 221, 0.64)',
    '--al-thumb': 'rgba(205, 184, 138, 0.28)',
    '--al-ring': 'rgba(205, 184, 138, 0.55)',
    '--al-ring-fill': 'rgba(205, 184, 138, 0.07)',
    '--al-active': 'brightness(1.12)',
    '--al-hover': 'brightness(1.1)',
    '--al-press': 'brightness(0.85)',
  },
};

export interface AnimatedListProps {
  items: AnimatedListItem[];
  theme?: 'dark' | 'light' | 'forest';
  animation?: 'pop' | 'slide';
  stagger?: number;
  animateOnce?: boolean;
  initialSelectedIndex?: number;
  selectOnHover?: boolean;
  showGradients?: boolean;
  displayScrollbar?: boolean;
  radius?: number;
  gap?: number;
  width?: number | string;
  maxHeight?: number | string;
  accentColor?: string;
  onItemSelect?: (item: AnimatedListItem, index: number) => void;
  className?: string;
}

export function AnimatedList({
  items,
  theme = 'forest',
  animation = 'pop',
  stagger = 0.08,
  animateOnce = true,
  initialSelectedIndex = 0,
  selectOnHover = false,
  showGradients = false,
  displayScrollbar = false,
  radius = 16,
  gap = 10,
  width = 560,
  maxHeight = 560,
  accentColor = '#CDB88A',
  onItemSelect,
  className = '',
}: AnimatedListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(initialSelectedIndex);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    setSelectedIndex(initialSelectedIndex);
  }, [initialSelectedIndex]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          if (animateOnce) io.disconnect();
        } else if (!animateOnce) {
          setInView(false);
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [animateOnce]);

  const palette = THEMES[theme] ? THEMES[theme] : THEMES.forest;
  const maxWidthStyle = typeof width === 'number' ? `${width}px` : width;
  const maxHeightStyle = typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight;

  const containerStyle: CSSProperties = {
    ...(palette as CSSProperties),
    maxWidth: `min(100%, ${maxWidthStyle})`,
    ['--al-radius' as string]: `${radius}px`,
    ['--al-gap' as string]: `${gap}px`,
    ['--al-max-height' as string]: maxHeightStyle,
    ['--al-accent' as string]: accentColor,
  };

  const handleSelect = (item: AnimatedListItem, idx: number) => {
    setSelectedIndex(idx);
    onItemSelect?.(item, idx);
  };

  return (
    <div
      ref={containerRef}
      className={`rb-animated-list ${className}`.trim()}
      style={containerStyle}
      role="listbox"
      aria-label="Clinic options"
    >
      <div
        className={`rb-animated-list__scroll ${
          displayScrollbar ? '' : 'rb-animated-list__scroll--no-bar'
        }`}
      >
        {items.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          const animClass =
            inView && animation === 'slide'
              ? 'rb-animated-list__item--slide'
              : inView
                ? 'rb-animated-list__item--pop'
                : '';

          return (
            <button
              key={item.id ?? item.title}
              type="button"
              role="option"
              aria-selected={isSelected}
              data-selected={isSelected ? 'true' : 'false'}
              onClick={() => handleSelect(item, idx)}
              onMouseEnter={() => {
                if (selectOnHover) handleSelect(item, idx);
              }}
              className={`rb-animated-list__item min-h-[56px] ${animClass}`}
              style={
                inView
                  ? { animationDelay: `${Math.round(idx * stagger * 1000)}ms` }
                  : { opacity: 0 }
              }
            >
              {item.icon && <span className="rb-animated-list__icon">{item.icon}</span>}
              <span className="min-w-0 flex-1">
                <span className="rb-animated-list__title block">{item.title}</span>
                {item.description && (
                  <span className="rb-animated-list__desc block">{item.description}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {showGradients && (
        <>
          <div className="rb-animated-list__grad-top" aria-hidden="true" />
          <div className="rb-animated-list__grad-bottom" aria-hidden="true" />
        </>
      )}
    </div>
  );
}

export default AnimatedList;
