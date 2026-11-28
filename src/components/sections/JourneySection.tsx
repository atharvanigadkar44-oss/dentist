import { useEffect, useRef } from 'react';
import { siteConfig } from '../../config/siteConfig';
import { gsap } from '../../lib/gsap';
import SplitText from '../reactbits/SplitText';
import TiltedCard, { TiltedCardLayer } from '../reactbits/TiltedCard';

export function JourneySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopLineRef = useRef<SVGPathElement>(null);
  const mobileLineRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      if (desktopLineRef.current) desktopLineRef.current.style.strokeDashoffset = '0';
      if (mobileLineRef.current) mobileLineRef.current.style.strokeDashoffset = '0';
      return;
    }

    const ctx = gsap.context(() => {
      if (desktopLineRef.current) {
        const len = desktopLineRef.current.getTotalLength();
        gsap.set(desktopLineRef.current, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(desktopLineRef.current, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            end: 'center 58%',
            scrub: 0.5,
          },
        });
      }

      if (mobileLineRef.current) {
        const len = mobileLineRef.current.getTotalLength();
        gsap.set(mobileLineRef.current, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(mobileLineRef.current, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            end: 'center 55%',
            scrub: 0.5,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="luxury-section relative overflow-hidden bg-[#D4CAB7] text-[#1B1F1D]"
    >
      <div className="luxury-container">
        <div className="max-w-2xl">
          <p className="eyebrow-label text-[#6F5C30]">{siteConfig.journey.eyebrow}</p>
          <div className="mt-4">
            <SplitText
              text={siteConfig.journey.title}
              tag="h2"
              effect="rise"
              splitType="words"
              mask
              delay={70}
              duration={0.8}
              trigger="view"
              threshold={0.15}
              rootMargin="-60px"
              color="#11302A"
            />
          </div>
          <p className="mt-3 text-xs font-medium tracking-wide text-[#6F5C30]">
            Click or tap any step card to flip for full details
          </p>
        </div>

        <div className="relative mt-14">
          <svg
            className="pointer-events-none absolute top-[18px] left-[18px] hidden h-6 w-[calc(75%-3px)] lg:block"
            viewBox="0 0 900 24"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              ref={desktopLineRef}
              d="M 0 12 L 900 12"
              stroke="#8A7443"
              strokeWidth="1.4"
              fill="none"
            />
          </svg>

          <svg
            className="pointer-events-none absolute top-4 bottom-4 left-[18px] h-[calc(100%-2rem)] w-6 lg:hidden"
            viewBox="0 0 24 900"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              ref={mobileLineRef}
              d="M 12 10 L 12 890"
              stroke="#8A7443"
              strokeWidth="1.4"
              fill="none"
            />
          </svg>

          <div className="grid grid-cols-1 gap-6 pl-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 lg:pl-0">
            {siteConfig.journey.steps.map((step, i) => (
              <div key={step.number} className="relative flex flex-col">
                <div className="mb-5 hidden items-center lg:flex">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#6F5C30] bg-[#EEE8DB] text-xs font-semibold text-[#11302A]">
                    {step.number}
                  </span>
                </div>

                <TiltedCard
                  imageSrc={step.image}
                  altText={step.alt}
                  captionText={step.title}
                  containerHeight="320px"
                  imageHeight="320px"
                  imageWidth="100%"
                  rotateAmplitude={7}
                  scaleOnHover={1.03}
                  glare={0.25}
                  shadow={0.4}
                  parallax={0.45}
                  radius={20}
                  gyroscope={false}
                  intro
                  introDelay={i * 120}
                  showTooltip={false}
                  backContent={
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <span className="eyebrow-label text-[#CDB88A]">
                          Step {step.number}
                        </span>
                        <h3 className="mt-2 font-serif-display text-xl font-medium text-[#F1EBDD]">
                          {step.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-[#F1EBDD]/86">
                          {step.description}
                        </p>
                      </div>
                      <span className="text-xs font-medium tracking-wider text-[#CDB88A] uppercase">
                        Tap to return
                      </span>
                    </div>
                  }
                >
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(11,31,27,0.88) 0%, rgba(11,31,27,0.32) 45%, rgba(11,31,27,0.08) 100%)',
                    }}
                    aria-hidden="true"
                  />
                  <TiltedCardLayer
                    depth={30}
                    className="flex flex-col justify-end p-5"
                  >
                    <span className="eyebrow-label text-[#CDB88A]">
                      {step.number}
                    </span>
                    <h3 className="mt-1.5 font-serif-display text-xl font-medium leading-snug text-[#F1EBDD]">
                      {step.title}
                    </h3>
                  </TiltedCardLayer>
                </TiltedCard>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
