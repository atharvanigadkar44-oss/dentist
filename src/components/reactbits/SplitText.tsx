import { useEffect, useRef, type ElementType } from 'react';
import { gsap, SplitText as GsapSplitText } from '../../lib/gsap';
import './SplitText.css';

export interface SplitTextProps {
  text: string;
  tag?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div';
  className?: string;
  effect?: 'rise' | 'fade' | 'scale';
  splitType?: 'words' | 'chars' | 'lines';
  mask?: boolean;
  delay?: number;
  duration?: number;
  trigger?: 'load' | 'view';
  threshold?: number;
  rootMargin?: string;
  textAlign?: 'left' | 'center' | 'right';
  hoverEffect?: 'none' | 'lift';
  color?: string;
}

export function SplitText({
  text,
  tag = 'p',
  className = '',
  effect = 'rise',
  splitType = 'words',
  mask = false,
  delay = 70,
  duration = 0.8,
  trigger = 'view',
  threshold = 0.15,
  rootMargin = '-40px',
  textAlign = 'left',
  hoverEffect = 'none',
  color,
}: SplitTextProps) {
  const elRef = useRef<HTMLElement>(null);
  const Tag = tag as ElementType;

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      el.style.opacity = '1';
      return;
    }

    let cancelled = false;
    let splitInstance: GsapSplitText | null = null;
    let tween: gsap.core.Tween | null = null;
    let observer: IntersectionObserver | null = null;

    const runAnimation = () => {
      if (cancelled || !el) return;
      splitInstance = new GsapSplitText(el, {
        type: splitType,
        mask: mask ? splitType : undefined,
      });

      if (mask && splitInstance.masks && splitInstance.masks.length > 0) {
        splitInstance.masks.forEach((m) => {
          const maskEl = m as HTMLElement;
          maskEl.style.paddingBottom = '0.18em';
          maskEl.style.marginBottom = '-0.18em';
          maskEl.style.paddingTop = '0.04em';
          maskEl.style.marginTop = '-0.04em';
        });
      }

      const targets =
        splitType === 'chars'
          ? splitInstance.chars
          : splitType === 'lines'
            ? splitInstance.lines
            : splitInstance.words;

      if (!targets || targets.length === 0) return;

      const fromVars: gsap.TweenVars =
        effect === 'scale'
          ? { opacity: 0, scale: 0.94, y: 12 }
          : effect === 'fade'
            ? { opacity: 0 }
            : { opacity: 0, yPercent: mask ? 105 : 30 };

      const toVars: gsap.TweenVars = {
        opacity: 1,
        scale: 1,
        y: 0,
        yPercent: 0,
        duration,
        stagger: delay / 1000,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      };

      gsap.set(targets, fromVars);
      tween = gsap.to(targets, toVars);
    };

    const start = async () => {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      if (cancelled) return;

      if (trigger === 'load') {
        runAnimation();
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry && entry.isIntersecting) {
            observer?.disconnect();
            runAnimation();
          }
        },
        { threshold, rootMargin }
      );
      observer.observe(el);
    };

    void start();

    return () => {
      cancelled = true;
      observer?.disconnect();
      tween?.kill();
      splitInstance?.revert();
    };
  }, [text, effect, splitType, mask, delay, duration, trigger, threshold, rootMargin]);

  const inlineClass = tag === 'span' ? 'rb-split-text--inline' : '';
  const hoverClass = hoverEffect === 'lift' ? 'rb-split-text--hover-lift' : '';

  return (
    <Tag
      ref={elRef}
      className={`rb-split-text ${inlineClass} ${hoverClass} ${className}`.trim()}
      style={{ textAlign, color }}
    >
      {text}
    </Tag>
  );
}

export default SplitText;
