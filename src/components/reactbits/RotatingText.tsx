import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import './RotatingText.css';

export interface RotatingTextProps {
  texts: string[];
  effect?: 'slide' | 'fade';
  direction?: 'up' | 'down';
  rotationInterval?: number;
  staggerFrom?: 'first' | 'last' | 'center';
  staggerDuration?: number;
  splitLevelClassName?: string;
  mainClassName?: string;
  elementLevelClassName?: string;
  pauseOnHover?: boolean;
  auto?: boolean;
}

export function RotatingText({
  texts,
  effect = 'slide',
  direction = 'up',
  rotationInterval = 3200,
  staggerFrom = 'first',
  staggerDuration = 0.02,
  splitLevelClassName = '',
  mainClassName = '',
  elementLevelClassName = '',
  pauseOnHover = true,
  auto = true,
}: RotatingTextProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % texts.length);
  }, [texts.length]);

  useEffect(() => {
    if (!auto || paused || texts.length <= 1) return;
    const interval = window.setInterval(next, rotationInterval);
    return () => window.clearInterval(interval);
  }, [auto, paused, rotationInterval, next, texts.length]);

  const currentText = texts[currentIndex] ?? '';
  const words = useMemo(() => {
    const parts = currentText.split(' ');
    return parts.map((word, idx) => ({
      chars: Array.from(word),
      needsSpace: idx !== parts.length - 1,
    }));
  }, [currentText]);

  const totalChars = useMemo(
    () => words.reduce((acc, w) => acc + w.chars.length, 0),
    [words]
  );

  const getDelay = (idx: number) => {
    if (staggerFrom === 'last') return (totalChars - 1 - idx) * staggerDuration;
    if (staggerFrom === 'center') {
      const center = Math.floor(totalChars / 2);
      return Math.abs(center - idx) * staggerDuration;
    }
    return idx * staggerDuration;
  };

  if (!auto) {
    return (
      <span className={`rb-rotating-text ${mainClassName}`.trim()}>
        <span>{texts[0]}</span>
      </span>
    );
  }

  const initialY = effect === 'fade' ? 0 : direction === 'up' ? '100%' : '-100%';
  const exitY = effect === 'fade' ? 0 : direction === 'up' ? '-100%' : '100%';

  return (
    <span
      className={`rb-rotating-text ${mainClassName}`.trim()}
      onMouseEnter={pauseOnHover ? () => setPaused(true) : undefined}
      onMouseLeave={pauseOnHover ? () => setPaused(false) : undefined}
    >
      <span className="rb-rotating-text__sr-only">{currentText}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={currentIndex}
          className="flex flex-wrap"
          aria-hidden="true"
        >
          {words.map((wordObj, wIdx) => {
            const prevCount = words
              .slice(0, wIdx)
              .reduce((sum, w) => sum + w.chars.length, 0);

            return (
              <span
                key={`${currentIndex}-${wIdx}`}
                className={`rb-rotating-text__word ${splitLevelClassName}`.trim()}
              >
                {wordObj.chars.map((char, cIdx) => (
                  <motion.span
                    key={`${currentIndex}-${wIdx}-${cIdx}`}
                    initial={{ y: initialY, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: exitY, opacity: 0 }}
                    transition={{
                      duration: 0.42,
                      ease: [0.22, 1, 0.36, 1],
                      delay: getDelay(prevCount + cIdx),
                    }}
                    className={`rb-rotating-text__element ${elementLevelClassName}`.trim()}
                  >
                    {char}
                  </motion.span>
                ))}
                {wordObj.needsSpace && <span>&nbsp;</span>}
              </span>
            );
          })}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default RotatingText;
