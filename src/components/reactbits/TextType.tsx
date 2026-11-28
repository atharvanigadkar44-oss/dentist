import { useEffect, useMemo, useRef, useState, type ElementType } from 'react';
import './TextType.css';

export interface TextTypeProps {
  text: string | string[];
  prefix?: string;
  as?: ElementType;
  className?: string;
  typingSpeed?: number;
  deletingSpeed?: number;
  initialDelay?: number;
  pauseDuration?: number;
  loop?: boolean;
  startOnVisible?: boolean;
  typeEffect?: 'none' | 'fade' | 'blur';
  deleteMode?: 'backspace' | 'select';
  cursorStyle?: 'bar' | 'underscore' | 'none';
  cursorGlide?: boolean;
  cursorBlinkDuration?: number;
  mistakes?: number;
  showCursor?: boolean;
}

export function TextType({
  text,
  prefix = '',
  as: Tag = 'p',
  className = '',
  typingSpeed = 42,
  deletingSpeed = 24,
  initialDelay = 0,
  pauseDuration = 2200,
  loop = false,
  startOnVisible = true,
  typeEffect = 'fade',
  deleteMode = 'backspace',
  cursorStyle = 'bar',
  cursorGlide = true,
  cursorBlinkDuration = 0.6,
  mistakes: _mistakes = 0,
  showCursor = true,
}: TextTypeProps) {
  const phrases = useMemo(() => (Array.isArray(text) ? text : [text]), [text]);
  const containerRef = useRef<HTMLElement>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [hasStarted, setHasStarted] = useState(!startOnVisible);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'typing' | 'pausing' | 'selecting' | 'deleting' | 'done'>('idle');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    setPhraseIndex(0);
    setCharCount(0);
    setPhase(startOnVisible ? 'idle' : 'typing');
  }, [phrases, startOnVisible]);

  useEffect(() => {
    if (!startOnVisible || hasStarted) return;
    const el = containerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [startOnVisible, hasStarted]);

  useEffect(() => {
    if (reducedMotion || !hasStarted) return;

    let timer: number | undefined;

    if (phase === 'idle') {
      timer = window.setTimeout(() => {
        setPhase('typing');
      }, Math.max(0, initialDelay));
      return () => window.clearTimeout(timer);
    }

    const currentPhrase = phrases[phraseIndex] ?? '';

    if (phase === 'typing') {
      if (charCount < currentPhrase.length) {
        timer = window.setTimeout(() => {
          setCharCount((c) => c + 1);
        }, typingSpeed);
      } else {
        if (!loop && phraseIndex >= phrases.length - 1) {
          setPhase('done');
        } else {
          setPhase('pausing');
        }
      }
      return () => window.clearTimeout(timer);
    }

    if (phase === 'pausing') {
      timer = window.setTimeout(() => {
        if (deleteMode === 'select') {
          setPhase('selecting');
        } else {
          setPhase('deleting');
        }
      }, pauseDuration);
      return () => window.clearTimeout(timer);
    }

    if (phase === 'selecting') {
      timer = window.setTimeout(() => {
        setCharCount(0);
        setPhraseIndex((idx) => (idx + 1) % phrases.length);
        setPhase('typing');
      }, 320);
      return () => window.clearTimeout(timer);
    }

    if (phase === 'deleting') {
      if (charCount > 0) {
        timer = window.setTimeout(() => {
          setCharCount((c) => c - 1);
        }, deletingSpeed);
      } else {
        setPhraseIndex((idx) => (idx + 1) % phrases.length);
        setPhase('typing');
      }
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [
    reducedMotion,
    hasStarted,
    phase,
    charCount,
    phraseIndex,
    phrases,
    typingSpeed,
    deletingSpeed,
    initialDelay,
    pauseDuration,
    loop,
    deleteMode,
  ]);

  const currentPhrase = phrases[phraseIndex] ?? '';
  const visibleText = reducedMotion
    ? currentPhrase
    : currentPhrase.slice(0, charCount);

  const srFullText = `${prefix}${phrases[0] ?? ''}`;
  const charEffectClass =
    typeEffect === 'blur'
      ? 'rb-text-type__char--blur'
      : typeEffect === 'fade'
        ? 'rb-text-type__char--fade'
        : '';

  const showCaret = showCursor && !reducedMotion && cursorStyle !== 'none' && phase !== 'done';

  return (
    <Tag ref={containerRef} className={`rb-text-type relative ${className}`.trim()}>
      <span className="rb-text-type__sr">{srFullText}</span>
      <span aria-hidden="true">
        {prefix && <span>{prefix}</span>}
        <span
          className={
            phase === 'selecting'
              ? 'rounded-[3px] bg-current/18 px-0.5 transition-colors duration-200'
              : undefined
          }
        >
          {typeEffect === 'none' || reducedMotion
            ? visibleText
            : visibleText.split('').map((ch, idx) => (
                <span key={`${phraseIndex}-${idx}`} className={charEffectClass}>
                  {ch}
                </span>
              ))}
        </span>
        {showCaret && (
          <span
            className={`rb-text-type__cursor rb-text-type__cursor--${cursorStyle} ${
              cursorGlide ? 'rb-text-type__cursor--glide' : ''
            } rb-text-type__cursor--blink`}
            style={{ ['--rb-cursor-blink' as string]: `${cursorBlinkDuration}s` }}
          />
        )}
      </span>
    </Tag>
  );
}

export default TextType;
