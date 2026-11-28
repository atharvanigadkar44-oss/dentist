import { useEffect, useMemo, useRef, type ElementType, type ReactNode } from 'react';
import { gsap, ScrollTrigger, SplitText } from '../../lib/gsap';
import './ScrollReveal.css';

export interface ScrollRevealProps {
  children: ReactNode;
  as?: 'h2' | 'p' | 'blockquote' | 'div' | 'span';
  mode?: 'scrub' | 'enter';
  splitBy?: 'words' | 'lines';
  effect?: 'fade' | 'rise';
  stagger?: number;
  baseOpacity?: number;
  baseRotation?: number;
  enableBlur?: boolean;
  blurStrength?: number;
  smoothing?: number;
  duration?: number;
  containerClassName?: string;
  textClassName?: string;
}

export function ScrollReveal({
  children,
  as = 'h2',
  mode = 'scrub',
  splitBy = 'words',
  effect = 'fade',
  stagger = 0.04,
  baseOpacity = 0.12,
  baseRotation = 0,
  enableBlur = true,
  blurStrength = 4,
  smoothing = 0.4,
  duration = 0.75,
  containerClassName = '',
  textClassName = '',
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLElement>(null);
  const Tag = as as ElementType;

  const textString = useMemo(() => {
    return typeof children === 'string' ? children : '';
  }, [children]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      el.style.opacity = '1';
      return;
    }

    let cancelled = false;
    let split: SplitText | null = null;
    let anim: gsap.core.Tween | null = null;
    let triggerInstance: ScrollTrigger | null = null;

    const init = async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      if (cancelled || !el) return;

      split = new SplitText(el, {
        type: splitBy === 'lines' ? 'lines' : 'words',
      });

      const targets = splitBy === 'lines' ? split.lines : split.words;
      if (!targets || targets.length === 0) return;

      const fromVars: gsap.TweenVars = {
        opacity: mode === 'scrub' ? baseOpacity : 0,
        y: effect === 'rise' ? 22 : 0,
        rotate: baseRotation,
        filter: enableBlur ? `blur(${blurStrength}px)` : 'blur(0px)',
      };

      gsap.set(targets, fromVars);

      if (mode === 'scrub') {
        anim = gsap.to(targets, {
          opacity: 1,
          y: 0,
          rotate: 0,
          filter: 'blur(0px)',
          stagger,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            end: 'bottom 45%',
            scrub: smoothing,
          },
        });
        triggerInstance = anim.scrollTrigger ?? null;
      } else {
        anim = gsap.to(targets, {
          opacity: 1,
          y: 0,
          rotate: 0,
          filter: 'blur(0px)',
          duration,
          stagger,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
        triggerInstance = anim.scrollTrigger ?? null;
      }
    };

    void init();

    return () => {
      cancelled = true;
      triggerInstance?.kill();
      anim?.kill();
      split?.revert();
    };
  }, [
    textString,
    mode,
    splitBy,
    effect,
    stagger,
    baseOpacity,
    baseRotation,
    enableBlur,
    blurStrength,
    smoothing,
    duration,
  ]);

  return (
    <Tag
      ref={containerRef}
      className={`rb-scroll-reveal rb-scroll-reveal__text ${containerClassName} ${textClassName}`.trim()}
    >
      {children}
    </Tag>
  );
}

export default ScrollReveal;
