import { lazy, useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { useFxProfile } from '../../hooks/useFxProfile';
import { LazyFx } from '../LazyFx';
import SplitText from '../reactbits/SplitText';
import BlurText from '../reactbits/BlurText';
import Noise from '../reactbits/Noise';
import TextType from '../reactbits/TextType';

const LightRays = lazy(() => import('../reactbits/LightRays'));

export function TransformationSection() {
  const { coarsePointer, reducedMotion } = useFxProfile();
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [sliderPos, setSliderPos] = useState(52);
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const hintedRef = useRef(false);

  const activeCase =
    siteConfig.transformationSection.cases[activeCaseIdx] ??
    siteConfig.transformationSection.cases[0];

  useEffect(() => {
    if (reducedMotion || hintedRef.current) return;
    const el = trackRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hintedRef.current) return;
        hintedRef.current = true;
        io.disconnect();

        const t1 = window.setTimeout(() => setSliderPos(64), 260);
        const t2 = window.setTimeout(() => setSliderPos(46), 720);
        const t3 = window.setTimeout(() => setSliderPos(52), 1160);
        return () => {
          window.clearTimeout(t1);
          window.clearTimeout(t2);
          window.clearTimeout(t3);
        };
      },
      { threshold: 0.35 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  const updatePosFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.round(Math.max(5, Math.min(95, pct))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePosFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updatePosFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSliderPos((prev) => Math.max(5, prev - 4));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSliderPos((prev) => Math.min(95, prev + 4));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSliderPos(5);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSliderPos(95);
    }
  };

  return (
    <section
      id="transformations"
      className="luxury-section relative overflow-hidden bg-[#11302A] text-[#F1EBDD]"
    >
      <LazyFx
        className="pointer-events-none absolute inset-0 z-0"
        fallback={
          <div
            className="h-full w-full opacity-50"
            style={{
              background:
                'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(205,184,138,0.20), transparent 70%)',
            }}
          />
        }
      >
        <LightRays
          raysOrigin="top-center"
          raysColor="#CDB88A"
          raysSpeed={0.6}
          lightSpread={0.7}
          rayLength={2.2}
          rayDensity={0.8}
          raySharpness={0.2}
          glow={0.3}
          haze={0.45}
          atmosphere={0}
          saturation={0.7}
          intensity={0.5}
          fadeDistance={0.9}
          followMouse={!coarsePointer}
          mouseInfluence={0.06}
          cursorShadow={false}
          clickPulse={false}
          opacity={0.65}
        />
      </LazyFx>

      <Noise
        opacity={0.09}
        size={1}
        fps={0}
        blendMode="soft-light"
        contrast={0.4}
        colored={false}
      />

      <div className="luxury-container relative z-10">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow-label text-[#CDB88A]">
              {siteConfig.transformationSection.eyebrow}
            </p>
            <div className="mt-4">
              <SplitText
                text={siteConfig.transformationSection.title}
                tag="h2"
                effect="rise"
                splitType="words"
                mask
                delay={70}
                duration={0.8}
                trigger="view"
                threshold={0.15}
                rootMargin="-60px"
                color="#F1EBDD"
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <BlurText
              text={siteConfig.transformationSection.intro}
              effect="blur"
              animateBy="words"
              direction="bottom"
              delay={30}
              trigger="view"
              className="max-w-[52ch] text-base leading-[1.7] text-[#F1EBDD]/84"
            />
          </div>
        </div>

        <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div
              ref={trackRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: 'pan-y' }}
              className="relative aspect-[4/3] w-full select-none overflow-hidden rounded-[22px] border border-[#CDB88A]/28 bg-[#0B1F1B] shadow-[0_28px_60px_-20px_rgba(0,0,0,0.6)]"
            >
              <img
                src={activeCase.afterImage}
                alt={activeCase.afterAlt}
                loading="lazy"
                decoding="async"
                className="clinical-photo pointer-events-none h-full w-full object-cover"
                style={{ filter: activeCase.afterFilter }}
              />

              <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{
                  clipPath: `inset(0 ${100 - sliderPos}% 0 0)`,
                }}
              >
                <img
                  src={activeCase.beforeImage}
                  alt={activeCase.beforeAlt}
                  loading="lazy"
                  decoding="async"
                  className="clinical-photo h-full w-full object-cover"
                  style={{ filter: activeCase.beforeFilter }}
                />
              </div>

              <span className="pointer-events-none absolute top-4 left-4 rounded-full border border-[#CDB88A]/35 bg-[#0B1F1B]/82 px-3.5 py-1 text-xs font-medium tracking-wider text-[#F1EBDD] uppercase backdrop-blur-sm">
                Before
              </span>
              <span className="pointer-events-none absolute top-4 right-4 rounded-full border border-[#CDB88A]/35 bg-[#0B1F1B]/82 px-3.5 py-1 text-xs font-medium tracking-wider text-[#F1EBDD] uppercase backdrop-blur-sm">
                After
              </span>

              <div
                role="slider"
                tabIndex={0}
                aria-label="Before and after comparison slider"
                aria-valuemin={5}
                aria-valuemax={95}
                aria-valuenow={sliderPos}
                onKeyDown={handleKeyDown}
                style={{ left: `${sliderPos}%` }}
                className="absolute inset-y-0 z-20 -translate-x-1/2 cursor-ew-resize focus:outline-none"
              >
                <div className="mx-auto h-full w-[1.5px] bg-[#CDB88A] shadow-[0_0_12px_rgba(205,184,138,0.65)]" />
                <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#CDB88A] bg-[#11302A] text-[#F1EBDD] shadow-lg transition-transform hover:scale-105">
                  <MoveHorizontal className="h-4 w-4 text-[#CDB88A]" aria-hidden="true" />
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-h-[1.75rem]">
                <TextType
                  key={activeCase.id}
                  text={activeCase.caption}
                  as="p"
                  loop={false}
                  typingSpeed={28}
                  startOnVisible
                  typeEffect="fade"
                  cursorStyle="bar"
                  cursorGlide
                  cursorBlinkDuration={0.6}
                  mistakes={0}
                  className="text-sm text-[#F1EBDD]/90"
                />
              </div>
              <p className="shrink-0 text-xs text-[#F1EBDD]/64">
                {siteConfig.transformationSection.disclaimer}
              </p>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-4">
            <p className="eyebrow-label text-[#CDB88A]">Select Case</p>
            <div className="space-y-2.5" role="radiogroup" aria-label="Transformation cases">
              {siteConfig.transformationSection.cases.map((item, idx) => {
                const isActive = idx === activeCaseIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => {
                      setActiveCaseIdx(idx);
                      setSliderPos(52);
                    }}
                    className={`w-full rounded-2xl border p-4 text-left transition-all duration-200 ${
                      isActive
                        ? 'border-[#CDB88A] bg-[#F1EBDD]/10 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)]'
                        : 'border-[#CDB88A]/22 bg-[#0B1F1B]/45 hover:border-[#CDB88A]/50 hover:bg-[#F1EBDD]/6'
                    }`}
                  >
                    <p className="text-xs font-medium tracking-wider text-[#CDB88A] uppercase">
                      {item.label}
                    </p>
                    <p className="mt-1 font-serif-display text-lg text-[#F1EBDD]">
                      {item.treatment}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#F1EBDD]/74">
                      {item.caption}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
