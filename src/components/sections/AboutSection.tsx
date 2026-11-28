import { Clock, ScanLine, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { useFxProfile } from '../../hooks/useFxProfile';
import ScrollReveal from '../reactbits/ScrollReveal';
import BlurText from '../reactbits/BlurText';
import Noise from '../reactbits/Noise';
import HalftoneReveal from '../reactbits/HalftoneReveal';
import ImageTrail from '../reactbits/ImageTrail';

const PILLAR_ICONS = {
  conservative: ShieldCheck,
  diagnostic: ScanLine,
  unhurried: Clock,
} as const;

export function AboutSection() {
  const { coarsePointer } = useFxProfile();

  return (
    <section
      id="about"
      className="luxury-section relative overflow-hidden bg-[#D4CAB7] text-[#1B1F1D]"
    >
      <Noise
        opacity={0.07}
        size={1}
        fps={0}
        blendMode="soft-light"
        contrast={0.4}
        colored={false}
      />

      <div className="luxury-container relative z-10">
        <div className="max-w-4xl">
          <p className="eyebrow-label text-[#6F5C30]">{siteConfig.about.eyebrow}</p>

          <ScrollReveal
            as="p"
            mode="scrub"
            splitBy="words"
            effect="fade"
            stagger={0.04}
            baseOpacity={0.14}
            baseRotation={0}
            enableBlur
            blurStrength={4}
            smoothing={0.4}
            containerClassName="mt-5"
            textClassName="font-serif-display text-[clamp(1.65rem,3.3vw,2.75rem)] font-normal leading-[1.24] tracking-tight text-[#11302A]"
          >
            {siteConfig.about.statement}
          </ScrollReveal>
        </div>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6">
            {siteConfig.about.paragraphs.map((paragraph, idx) => (
              <BlurText
                key={idx}
                text={paragraph}
                effect="blur"
                animateBy="words"
                direction="bottom"
                delay={30}
                stepDuration={0.32}
                trigger="view"
                className="max-w-[52ch] text-[1.0625rem] leading-[1.7] text-[#1B1F1D]/84"
              />
            ))}

            <div className="mt-8 grid gap-4 pt-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {siteConfig.about.pillars.map((pillar) => {
                const Icon =
                  PILLAR_ICONS[pillar.id as keyof typeof PILLAR_ICONS] ?? ShieldCheck;
                return (
                  <div
                    key={pillar.id}
                    className="group rounded-[20px] border border-[#6F5C30]/22 bg-[#EEE8DB] p-5 transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#6F5C30]/30 bg-[#11302A]/8 text-[#11302A] transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-4 w-4 text-[#6F5C30]" aria-hidden="true" />
                    </div>
                    <h3 className="mt-3 font-serif-display text-lg font-medium text-[#11302A]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#1B1F1D]/76">
                      {pillar.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-12 lg:col-span-6">
            <div className="sm:col-span-7">
              <div className="clinical-photo-grade aspect-[4/5] overflow-hidden rounded-[22px] border border-[#6F5C30]/24 bg-[#EEE8DB]">
                <img
                  src={siteConfig.about.mainImage}
                  srcSet={`${siteConfig.about.mainImage} 800w`}
                  sizes="(min-width: 1024px) 360px, 90vw"
                  alt={siteConfig.about.mainImageAlt}
                  width={800}
                  height={1000}
                  loading="lazy"
                  decoding="async"
                  className="clinical-photo h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col justify-end sm:col-span-5">
              <div className="aspect-[4/5] overflow-hidden rounded-[22px] border border-[#6F5C30]/24 bg-[#D4CAB7] shadow-[0_14px_34px_-14px_rgba(11,31,27,0.16)]">
                <HalftoneReveal
                  src={siteConfig.about.secondaryImage}
                  alt={siteConfig.about.secondaryImageAlt}
                  width={600}
                  height={750}
                  fit="cover"
                  mode="duotone"
                  shape="dot"
                  cellSize={6}
                  inkColor="#11302A"
                  accentColor="#8A7443"
                  paperColor="#D4CAB7"
                  contrast={1.05}
                  revealRadius={130}
                  softness={0.7}
                  linger={1.3}
                  misregistration={0.08}
                  wander={!coarsePointer}
                  clickBurst={false}
                  reverse={coarsePointer}
                  className="h-full w-full"
                />
              </div>
              <p className="mt-2.5 text-xs tracking-wide text-[#1B1F1D]/70">
                Quiet clinical lighting &amp; private operatory detail
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <div className="relative hidden h-[420px] overflow-hidden rounded-[22px] border border-[#6F5C30]/22 bg-[#D4CAB7]/75 lg:block">
            <ImageTrail
              items={siteConfig.about.galleryItems}
              size={200}
              aspectRatio={1.25}
              radius={16}
              threshold={90}
              lifetime={0.55}
              appearScale={0.6}
              zoom={1.4}
              flash={0.1}
              exitScale={0.7}
              drift={0.2}
              rotation={3}
              sizeVariance={0.15}
              className="h-full w-full"
            />
            <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center text-center">
              <p className="eyebrow-label text-[#6F5C30]">Interactive Walkthrough</p>
              <p className="mt-2 font-serif-display text-3xl text-[#11302A]">
                {siteConfig.about.galleryStripTitle}
              </p>
              <p className="mt-1 text-xs text-[#1B1F1D]/65">
                Move cursor across to preview the spaces
              </p>
            </div>
          </div>

          <div className="lg:hidden">
            <div className="mb-3 flex items-baseline justify-between">
              <p className="font-serif-display text-2xl text-[#11302A]">
                {siteConfig.about.galleryStripTitle}
              </p>
              <span className="text-xs text-[#6F5C30]">Swipe</span>
            </div>
            <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
              {siteConfig.about.galleryItems.slice(0, 5).map((item, idx) => (
                <div
                  key={idx}
                  className="clinical-photo-grade w-[74vw] max-w-[280px] shrink-0 snap-start overflow-hidden rounded-2xl border border-[#6F5C30]/22 bg-[#EEE8DB]"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="clinical-photo aspect-[5/4] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
