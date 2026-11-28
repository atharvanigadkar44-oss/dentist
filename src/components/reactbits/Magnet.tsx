import { useEffect, useRef, useState, type ReactNode } from 'react';
import './Magnet.css';

export interface MagnetProps {
  children: ReactNode;
  padding?: number;
  magnetStrength?: number;
  maxOffset?: number;
  disabled?: boolean;
  className?: string;
}

export function Magnet({
  children,
  padding = 90,
  magnetStrength = 3,
  maxOffset = 14,
  disabled = false,
  className = '',
}: MagnetProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (disabled) {
      setOffset({ x: 0, y: 0 });
      setActive(false);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const el = outerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const distX = Math.abs(cx - e.clientX);
      const distY = Math.abs(cy - e.clientY);

      if (distX < rect.width / 2 + padding && distY < rect.height / 2 + padding) {
        setActive(true);
        const rawX = (e.clientX - cx) / Math.max(1, magnetStrength);
        const rawY = (e.clientY - cy) / Math.max(1, magnetStrength);
        setOffset({
          x: Math.max(-maxOffset, Math.min(maxOffset, rawX)),
          y: Math.max(-maxOffset, Math.min(maxOffset, rawY)),
        });
      } else if (active) {
        setActive(false);
        setOffset({ x: 0, y: 0 });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [padding, magnetStrength, maxOffset, disabled, active]);

  return (
    <div ref={outerRef} className={`rb-magnet ${className}`.trim()}>
      <div
        className="rb-magnet__inner"
        style={{
          transform: disabled ? 'none' : `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          transition: active
            ? 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default Magnet;
