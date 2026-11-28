import { lazy, useEffect, useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { useFxProfile } from '../../hooks/useFxProfile';
import { Delayed } from '../Delayed';
import { LazyFx } from '../LazyFx';
import SplitText from '../reactbits/SplitText';
import GradientText from '../reactbits/GradientText';
import BlurText from '../reactbits/BlurText';
import RotatingText from '../reactbits/RotatingText';
import ShinyText from '../reactbits/ShinyText';
import Noise from '../reactbits/Noise';
import Magnet from '../reactbits/Magnet';
import TextType from '../reactbits/TextType';

const Aurora = lazy(() => import('../reactbits/Aurora'));
const GradientBlinds = lazy(() => import('../reactbits/GradientBlinds'));

export function HeroSection() {
  const { reducedMotion, coarsePointer, lowPower } = useFxProfile();
  const [parallaxY, setParallaxY] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (reducedMotion || coarsePointer || isMobile) {
      setParallaxY(0);
      return;
    }

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const offset = Math.min(20, window.scrollY * 0.04);
        setParallaxY(offset);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [reducedMotion, coarsePointer, isMobile]);

  const disableHeavyBlinds = isMobile || lowPower || reducedMotion;

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#E3DBCB] pt-[88px] pb-16 lg:pt-[96px] lg:pb-24"
    >
      <LazyFx
        className="pointer-events-none absolute inset-0 z-0"
        allowLowPower={false}
        fallback={
          <div
            className="h-full w-full opacity-60"
            style={{
              background:
                'radial-gradient(ellipse 75% 55% at 22% 18%, rgba(184,165,124,0.28), transparent 65%), radial-gradient(ellipse 60% 45% at 82% 24%, rgba(143,165,150,0.22), transparent 65%)',
            }}
          />
        }
      >
        <Aurora
          lightMode
          colorStops={['#B8A57C', '#8FA596', '#C9BDA2']}
          opacity={0.5}
          amplitude={0.8}
          blend={0.7}
          height={0.6}
          speed={0.5}
          glow={0.35}
          layers={2}
          mouseInteraction={!coarsePointer}
          dpr={isMobile ? 1 : 1.5}
        />
      </LazyFx>

      <Noise
        opacity={0.07}
        size={1}
        fps={0}
        blendMode="soft-light"
        contrast={0.4}
        colored={false}
      />

      <div className="luxury-container relative z-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Delayed ms={0}>
            <div className="inline-flex items-center gap-2.5 border-b border-[#6F5C30]/35 pb-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6F5C30]" aria-hidden="true" />
              <ShinyText
                text={siteConfig.hero.badge}
                color="#6F5C30"
                shineColor="#B79F65"
                speed={3.5}
                delay={2.5}
                shineWidth={35}
                softness={0.9}
                trigger="loop"
                pauseOnHover
                className="eyebrow-label"
              />
            </div>
          </Delayed>

          <div className="mt-6">
            <Delayed ms={300}>
              <h1 className="text-[#11302A]">
                <SplitText
                  text={siteConfig.hero.headlinePrefix}
                  tag="span"
                  effect="rise"
                  splitType="words"
                  mask
                  delay={90}
                  duration={0.9}
                  trigger="load"
                  textAlign="left"
                  hoverEffect="none"
                />{' '}
                <span className="inline-block animate-[riseFadeIn_0.85s_cubic-bezier(0.22,1,0.36,1)_0.22s_both]">
                  <GradientText
                    colors={['#8A7443', '#B39A62', '#9C8450']}
                    variant="linear"
                    animationSpeed={10}
                    yoyo
                    glow={0}
                    className="italic font-normal"
                  >
                    {siteConfig.hero.headlineAccent}
                  </GradientText>
                </span>{' '}
                <SplitText
                  text={siteConfig.hero.headlineSuffix}
                  tag="span"
                  effect="rise"
                  splitType="words"
                  mask
                  delay={90}
                  duration={0.9}
                  trigger="load"
                  textAlign="left"
                  hoverEffect="none"
                />
              </h1>
            </Delayed>
          </div>

          <div className="mt-5 flex min-h-[2.4rem] flex-wrap items-baseline gap-x-2.5 text-lg text-[#1B1F1D] sm:text-xl">
            <span className="text-[#1B1F1D]/82">{siteConfig.hero.rotatingPrefix}</span>
            <span className="inline-flex min-w-[12.5rem] items-baseline font-serif-display text-xl italic text-[#11302A] sm:text-2xl">
              <RotatingText
                texts={siteConfig.hero.rotatingPhrases}
                effect="slide"
                direction="up"
                rotationInterval={3400}
                staggerDuration={0.02}
                splitLevelClassName="overflow-hidden pb-1"
                pauseOnHover
                auto={!reducedMotion}
              />
            </span>
          </div>

          <div className="mt-5 max-w-[52ch]">
            <Delayed ms={800}>
              <BlurText
                text={siteConfig.hero.description}
                effect="blur"
                animateBy="words"
                direction="bottom"
                delay={45}
                stepDuration={0.35}
                blur={8}
                distance={14}
                trigger="load"
                className="text-[1.0625rem] leading-[1.7] text-[#1B1F1D]/80"
              />
            </Delayed>
          </div>

          <Delayed ms={1100}>
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Magnet
                padding={90}
                magnetStrength={3}
                maxOffset={14}
                disabled={coarsePointer || reducedMotion}
                className="w-full sm:w-auto"
              >
                <a href="#booking" className="btn-primary-forest w-full sm:w-auto">
                  {siteConfig.hero.primaryCta}
                </a>
              </Magnet>

              <a href="#treatments" className="btn-secondary-outline w-full sm:w-auto">
                <span>{siteConfig.hero.secondaryCta}</span>
                <ArrowDownRight className="h-4 w-4 text-[#11302A]/80" aria-hidden="true" />
              </a>
            </div>
          </Delayed>

          <div className="mt-5 min-h-[1.6rem]">
            <TextType
              text={siteConfig.hero.trustLine}
              as="p"
              loop={false}
              initialDelay={1800}
              startOnVisible
              typeEffect="fade"
              cursorStyle="bar"
              cursorGlide
              cursorBlinkDuration={0.6}
              typingSpeed={42}
              mistakes={0}
              className="text-xs tracking-[0.04em] text-[#1B1F1D]/70 sm:text-[0.8125rem]"
            />
          </div>
        </div>

        <div className="lg:col-span-5">
          <div
            className="relative mx-auto w-full max-w-[440px]"
            style={{
              transform: parallaxY ? `translate3d(0, ${parallaxY}px, 0)` : undefined,
            }}
          >
            <div
              className="pointer-events-none absolute -inset-4 z-0 overflow-hidden border border-[#CDB88A]/35"
              style={{ borderRadius: '9999px 9999px 0 0' }}
              aria-hidden="true"
            >
              <LazyFx
                forceStatic={disableHeavyBlinds}
                className="h-full w-full"
                fallback={
                  <div
                    className="h-full w-full"
                    style={{
                      background:
                        'linear-gradient(150deg, rgba(205,184,138,0.42) 0%, rgba(185,174,149,0.28) 50%, rgba(143,165,150,0.26) 100%)',
                    }}
                  />
                }
              >
                <GradientBlinds
                  lightMode
                  gradientColors={['#CDB88A', '#B9AE95', '#8FA596']}
                  blindCount={12}
                  blindMinWidth={50}
                  angle={12}
                  spotlightRadius={0.45}
                  shine={0.22}
                  relief={0.3}
                  glow={0.15}
                  sway={0.2}
                  hoverTilt={0.3}
                  clickEffect="none"
                  noise={0.1}
                  gradientSpeed={0.2}
                  idle="drift"
                />
              </LazyFx>
            </div>

            <div className="hero-arch-reveal clinical-photo-grade relative z-10 aspect-[4/5] w-full overflow-hidden bg-[#D4CAB7] shadow-[0_26px_54px_-18px_rgba(11,31,27,0.24)] lg:aspect-[3/4]">
              <img
                src={siteConfig.hero.image}
                srcSet={`${siteConfig.hero.image} 900w`}
                sizes="(min-width: 1024px) 440px, 92vw"
                alt={siteConfig.hero.imageAlt}
                width={900}
                height={1200}
                fetchPriority="high"
                decoding="async"
                className="hero-arch-image clinical-photo h-full w-full object-cover object-center"
              />
            </div>

            {/* Mobile arch stroke (4:5 aspect) */}
            <svg
              className="pointer-events-none absolute -inset-1 z-20 h-[calc(100%+8px)] w-[calc(100%+8px)] lg:hidden"
              viewBox="0 0 300 375"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4,371 L4,150 A146,146 0 0,1 296,150 L296,371"
                stroke="#CDB88A"
                strokeWidth="1.2"
                className="hero-gold-stroke"
              />
            </svg>

            {/* Desktop arch stroke (3:4 aspect) */}
            <svg
              className="pointer-events-none absolute -inset-1 z-20 hidden h-[calc(100%+8px)] w-[calc(100%+8px)] lg:block"
              viewBox="0 0 300 400"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4,396 L4,150 A146,146 0 0,1 296,150 L296,396"
                stroke="#CDB88A"
                strokeWidth="1.2"
                className="hero-gold-stroke"
              />
            </svg>

            <div className="absolute -bottom-5 left-4 right-4 z-30 flex items-center justify-between rounded-2xl border border-[#6F5C30]/24 bg-[#EEE8DB]/94 px-5 py-3.5 shadow-[0_14px_30px_-14px_rgba(11,31,27,0.18)] backdrop-blur-md sm:left-6 sm:right-6">
              <div>
                <p className="eyebrow-label text-[#6F5C30]">
                  {siteConfig.hero.floatingCardTitle}
                </p>
                <p className="mt-0.5 text-sm font-medium text-[#11302A]">
                  {siteConfig.hero.floatingCardSubtitle}
                </p>
              </div>
              <span
                className="h-7 w-[1px] bg-[#6F5C30]/28"
                aria-hidden="true"
              />
              <a
                href="#location"
                className="text-xs font-medium text-[#11302A] underline decoration-[#6F5C30] underline-offset-4 hover:text-[#6F5C30]"
              >
                Hours &amp; Visit
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
