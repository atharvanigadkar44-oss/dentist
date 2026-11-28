import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  DentalBracesIcon,
  DentalCareIcon,
  DentalToothIcon,
  SmileIcon,
  SmilePlusIcon,
  SparklesIcon,
} from '@hugeicons/core-free-icons';
import { siteConfig, type TreatmentItem } from '../../config/siteConfig';
import { useFxProfile } from '../../hooks/useFxProfile';
import SplitText from '../reactbits/SplitText';
import ScrollReveal from '../reactbits/ScrollReveal';
import AnimatedList from '../reactbits/AnimatedList';
import TiltedCard from '../reactbits/TiltedCard';
import TextType from '../reactbits/TextType';
import ChromaGrid from '../reactbits/ChromaGrid';

interface TreatmentsSectionProps {
  onEnquireTreatment: (treatmentTitle: string) => void;
}

const TREATMENT_ICONS: Record<TreatmentItem['iconKey'], typeof SparklesIcon> = {
  cosmetic: SparklesIcon,
  whitening: SmilePlusIcon,
  implant: DentalToothIcon,
  makeover: SmileIcon,
  aligners: DentalBracesIcon,
  rootcanal: DentalCareIcon,
};

export function TreatmentsSection({ onEnquireTreatment }: TreatmentsSectionProps) {
  const { coarsePointer } = useFxProfile();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const items = siteConfig.treatmentsSection.items;
  const activeTreatment = items[selectedIndex] ?? items[0];

  const animatedItems = items.map((t) => {
    const IconData = TREATMENT_ICONS[t.iconKey];
    return {
      id: t.id,
      title: t.title,
      description: t.shortSubtitle,
      icon: <HugeiconsIcon icon={IconData} size={20} strokeWidth={1.6} />,
    };
  });

  const chromaItems = items.map((t) => ({
    image: t.image,
    imageAlt: t.imageAlt,
    title: t.title,
    subtitle: t.durationNote,
    accent: t.chromaAccent,
    objectPosition: t.objectPosition,
  }));

  return (
    <section
      id="treatments"
      className="luxury-section bg-[#E3DBCB] text-[#1B1F1D]"
    >
      <div className="luxury-container">
        <div className="max-w-3xl">
          <p className="eyebrow-label text-[#6F5C30]">
            {siteConfig.treatmentsSection.eyebrow}
          </p>
          <div className="mt-4">
            <SplitText
              text={siteConfig.treatmentsSection.title}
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

          <ScrollReveal
            as="p"
            mode="enter"
            splitBy="lines"
            effect="rise"
            duration={0.8}
            stagger={0.1}
            baseRotation={0}
            containerClassName="mt-5"
            textClassName="font-serif-display text-lg leading-[1.65] text-[#1B1F1D]/84 sm:text-xl"
          >
            {siteConfig.treatmentsSection.intro}
          </ScrollReveal>
        </div>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-[#6F5C30]">
              {siteConfig.treatmentsSection.listHint}
            </p>
            <AnimatedList
              items={animatedItems}
              theme="forest"
              animation="slide"
              stagger={0.07}
              animateOnce
              initialSelectedIndex={selectedIndex}
              selectOnHover={false}
              showGradients={false}
              displayScrollbar={false}
              radius={16}
              gap={10}
              width={520}
              maxHeight={620}
              accentColor="#CDB88A"
              onItemSelect={(_item, idx) => setSelectedIndex(idx)}
            />
          </div>

          <div className="lg:col-span-6">
            <div className="mx-auto max-w-[380px]">
              <div className="mb-4 min-h-[2.25rem]">
                <TextType
                  key={activeTreatment.id}
                  text={activeTreatment.title}
                  as="h3"
                  loop={false}
                  typingSpeed={30}
                  cursorStyle="underscore"
                  cursorGlide
                  cursorBlinkDuration={0.6}
                  startOnVisible
                  typeEffect="fade"
                  mistakes={0}
                  className="font-serif-display text-2xl font-medium text-[#11302A] sm:text-[1.75rem]"
                />
              </div>

              <TiltedCard
                key={activeTreatment.id}
                imageSrc={activeTreatment.image}
                altText={activeTreatment.imageAlt}
                captionText={activeTreatment.title}
                objectPosition={activeTreatment.objectPosition}
                containerHeight="440px"
                imageHeight="440px"
                imageWidth="380px"
                rotateAmplitude={8}
                scaleOnHover={1.03}
                glare={0.3}
                shadow={0.45}
                parallax={0.6}
                smoothness={0.65}
                radius={20}
                gyroscope={false}
                intro
                showTooltip={!coarsePointer}
                backContent={
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <p className="eyebrow-label text-[#CDB88A]">
                        Clinical Overview
                      </p>
                      <h4 className="mt-2 font-serif-display text-2xl font-medium text-[#F1EBDD]">
                        {activeTreatment.title}
                      </h4>
                      <p className="mt-4 text-sm leading-relaxed text-[#F1EBDD]/84">
                        {activeTreatment.description}
                      </p>
                    </div>

                    <div className="border-t border-[#CDB88A]/22 pt-4">
                      <p className="text-xs text-[#CDB88A]">
                        {activeTreatment.durationNote}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEnquireTreatment(activeTreatment.title);
                        }}
                        className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-[#CDB88A]/45 bg-[#CDB88A] px-5 text-sm font-semibold text-[#11302A] transition-colors hover:bg-[#F1EBDD]"
                      >
                        <span>Enquire about this</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                }
              />

              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-xs text-[#1B1F1D]/72">
                  {activeTreatment.durationNote} ·{' '}
                  {coarsePointer ? 'Tap card to flip' : 'Click card to flip'}
                </p>
                <button
                  type="button"
                  onClick={() => onEnquireTreatment(activeTreatment.title)}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1 text-sm font-medium text-[#11302A] underline decoration-[#6F5C30] underline-offset-4 hover:text-[#6F5C30]"
                >
                  <span>Enquire</span>
                  <ArrowUpRight className="h-4 w-4 text-[#6F5C30]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <div className="mb-5 flex items-baseline justify-between">
            <h3 className="font-serif-display text-2xl font-medium text-[#11302A]">
              {siteConfig.treatmentsSection.galleryTitle}
            </h3>
            <span className="eyebrow-label text-[#6F5C30]">
              6 Core Disciplines
            </span>
          </div>

          <ChromaGrid
            items={chromaItems}
            theme="forest"
            reveal="spotlight"
            columns={3}
            minCardWidth={150}
            gap={14}
            radius={240}
            softness={0.7}
            damping={0.4}
            fadeOut={0.7}
            grayscale={0.85}
            dim={0.1}
            glow={0.35}
            borderGlow={0.8}
            aspectRatio="4 / 3"
            cardRadius={18}
            showInfo
          />
        </div>
      </div>
    </section>
  );
}
