import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { useFxProfile } from '../../hooks/useFxProfile';
import './BlurText.css';

export interface BlurTextProps {
  text: string;
  className?: string;
  effect?: 'blur' | 'fade';
  animateBy?: 'words' | 'letters';
  direction?: 'top' | 'bottom';
  delay?: number;
  stepDuration?: number;
  blur?: number;
  distance?: number;
  trigger?: 'load' | 'view';
  rootMargin?: string;
}

export function BlurText({
  text,
  className = '',
  effect = 'blur',
  animateBy = 'words',
  direction = 'bottom',
  delay = 45,
  stepDuration = 0.35,
  blur = 8,
  distance = 14,
  trigger = 'view',
  rootMargin = '-40px',
}: BlurTextProps) {
  const { reducedMotion } = useFxProfile();
  const containerRef = useRef<HTMLParagraphElement>(null);
  const [inView, setInView] = useState(trigger === 'load' || reducedMotion);

  useEffect(() => {
    if (reducedMotion || trigger === 'load') {
      setInView(true);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [trigger, rootMargin, reducedMotion]);

  const units = animateBy === 'words' ? text.split(' ') : text.split('');
  const yOffset = direction === 'top' ? -distance : distance;
  const blurFilter = effect === 'blur' ? `blur(${blur}px)` : 'blur(0px)';

  if (reducedMotion) {
    return (
      <p ref={containerRef} className={className}>
        {text}
      </p>
    );
  }

  return (
    <p ref={containerRef} className={`rb-blur-text ${className}`.trim()}>
      {units.map((unit, index) => (
        <motion.span
          key={`${unit}-${index}`}
          className="rb-blur-text__unit"
          initial={{
            opacity: 0,
            y: yOffset,
            filter: blurFilter,
          }}
          animate={
            inView
              ? {
                  opacity: 1,
                  y: 0,
                  filter: 'blur(0px)',
                }
              : {
                  opacity: 0,
                  y: yOffset,
                  filter: blurFilter,
                }
          }
          transition={{
            duration: stepDuration,
            delay: (index * delay) / 1000,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {unit === ' ' ? '\u00A0' : unit}
          {animateBy === 'words' && index < units.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </p>
  );
}

export default BlurText;
