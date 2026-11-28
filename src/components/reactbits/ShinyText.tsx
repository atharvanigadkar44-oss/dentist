import type { CSSProperties } from 'react';
import './ShinyText.css';

export interface ShinyTextProps {
  text: string;
  color?: string;
  shineColor?: string;
  speed?: number;
  delay?: number;
  shineWidth?: number;
  softness?: number;
  angle?: number;
  trigger?: 'loop' | 'hover';
  pauseOnHover?: boolean;
  className?: string;
}

export function ShinyText({
  text,
  color = '#6F5E36',
  shineColor = '#C9AE72',
  speed = 3.5,
  delay = 2.5,
  shineWidth = 35,
  softness = 0.9,
  angle = 110,
  trigger = 'loop',
  pauseOnHover = true,
  className = '',
}: ShinyTextProps) {
  const half = Math.max(4, shineWidth / 2);
  const edge = Math.max(2, half * softness);
  const start = 50 - half;
  const end = 50 + half;

  const gradient = `linear-gradient(${angle}deg, ${color} 0%, ${color} ${Math.max(0, start - edge)}%, ${shineColor} 50%, ${color} ${Math.min(100, end + edge)}%, ${color} 100%)`;

  const totalCycle = speed + delay;
  const style: CSSProperties & Record<string, string> = {
    '--rb-shiny-base': color,
    backgroundImage: gradient,
    backgroundSize: '250% 100%',
    animationDuration: `${totalCycle}s`,
  };

  const triggerClass = trigger === 'hover' ? 'rb-shiny-text--hover' : '';
  const pauseClass = pauseOnHover ? 'rb-shiny-text--pause' : '';

  return (
    <span
      className={`rb-shiny-text ${triggerClass} ${pauseClass} ${className}`.trim()}
      style={style}
    >
      {text}
    </span>
  );
}

export default ShinyText;
