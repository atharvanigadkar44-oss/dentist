import type { CSSProperties, ReactNode } from 'react';
import './GradientText.css';

export interface GradientTextProps {
  children: ReactNode;
  className?: string;
  colors?: string[];
  variant?: 'linear' | 'radial';
  animationSpeed?: number;
  yoyo?: boolean;
  glow?: number;
  scale?: number;
}

export function GradientText({
  children,
  className = '',
  colors = ['#B9A06B', '#D8C5A0', '#C9B48A'],
  variant = 'linear',
  animationSpeed = 10,
  yoyo = true,
  glow = 0,
  scale = 3,
}: GradientTextProps) {
  const stops = colors.join(', ');
  const backgroundImage =
    variant === 'radial'
      ? `radial-gradient(circle at 50% 50%, ${stops})`
      : `linear-gradient(110deg, ${stops}, ${colors[0]})`;

  const bgSize = `${Math.max(1, scale) * 100}% 100%`;

  const style: CSSProperties = {
    backgroundImage,
    backgroundSize: bgSize,
    animationName: yoyo ? 'rbGradientYoyo' : 'rbGradientShift',
    animationDuration: `${animationSpeed}s`,
    filter: glow > 0 ? `drop-shadow(0 0 ${glow}px rgba(216, 197, 160, 0.35))` : undefined,
  };

  return (
    <span
      className={`rb-gradient-text rb-gradient-text--animated ${className}`.trim()}
      style={style}
    >
      {children}
    </span>
  );
}

export default GradientText;
