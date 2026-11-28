import { lazy, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Doctor01Icon,
  File01Icon,
  MicroscopeIcon,
  ShieldCheckIcon,
  SmileIcon,
} from '@hugeicons/core-free-icons';
import { siteConfig, type AdvantageItem } from '../../config/siteConfig';
import { useFxProfile } from '../../hooks/useFxProfile';
import { LazyFx } from '../LazyFx';
import SplitText from '../reactbits/SplitText';
import TextType from '../reactbits/TextType';
import AnimatedList from '../reactbits/AnimatedList';

const DitherVeil = lazy(() => import('../reactbits/DitherVeil'));

const ADVANTAGE_ICONS: Record<AdvantageItem['iconKey'], typeof Doctor01Icon> = {
  doctor: Doctor01Icon,
  microscope: MicroscopeIcon,
  plan: File01Icon,
  comfort: SmileIcon,
  transparent: ShieldCheckIcon,
};

export function WhyChooseUsSection() {
  const { coarsePointer } = useFxProfile();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const listItems = siteConfig.whyChooseUs.advantages.map((adv) => {
    const IconData = ADVANTAGE_ICONS[adv.iconKey];
    return {
      id: adv.id,
      title: adv.title,
      description: adv.description,
      icon: <HugeiconsIcon icon={IconData} size={20} strokeWidth={1.6} />,
    };
  });

  return (
    <section
      id="why-choose-us"
      className="luxury-section relative overflow-hidden bg-[#11302A] text-[#F1EBDD]"
    >
      <div className="luxury-container relative z-10">
        <div className="max-w-2xl">
          <p className="eyebrow-label text-[#CDB88A]">
            {siteConfig.whyChooseUs.eyebrow}
          </p>
          <div className="mt-4">
            <SplitText
              text={siteConfig.whyChooseUs.title}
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
          <div className="mt-4 min-h-[2.2rem]">
            <TextType
              prefix={siteConfig.whyChooseUs.typingPrefix}
              text={siteConfig.whyChooseUs.typingPhrases}
              as="p"
              loop
              deleteMode="select"
              typeEffect="blur"
              pauseDuration={2400}
              startOnVisible
              cursorStyle="bar"
              cursorGlide
              cursorBlinkDuration={0.6}
              typingSpeed={42}
              mistakes={0}
              className="text-base text-[#F1EBDD]/84 sm:text-lg"
            />
          </div>
        </div>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <AnimatedList
              items={listItems}
              theme="forest"
              animation="pop"
              stagger={0.08}
              animateOnce
              initialSelectedIndex={selectedIndex}
              selectOnHover={!coarsePointer}
              showGradients={false}
              displayScrollbar={false}
              radius={16}
              gap={10}
              width={560}
              maxHeight={560}
              accentColor="#CDB88A"
              onItemSelect={(_item, idx) => setSelectedIndex(idx)}
            />
          </div>

          <div className="lg:col-span-6">
            <div className="mx-auto aspect-[4/5] max-h-[640px] w-full max-w-[490px] overflow-hidden rounded-[24px] border border-[#CDB88A]/28 bg-[#0B1F1B] shadow-[0_24px_50px_-20px_rgba(0,0,0,0.65)]">
              <LazyFx
                className="h-full w-full"
                fallback={
                  <div className="clinical-photo-grade h-full w-full">
                    <img
                      src={siteConfig.whyChooseUs.techImage}
                      alt={siteConfig.whyChooseUs.techImageAlt}
                      loading="lazy"
                      decoding="async"
                      className="clinical-photo h-full w-full object-cover"
                    />
                  </div>
                }
              >
                <DitherVeil
                  src={siteConfig.whyChooseUs.techImage}
                  alt={siteConfig.whyChooseUs.techImageAlt}
                  fit="cover"
                  pattern="floyd"
                  palette="duotone"
                  pixelSize={coarsePointer ? 3 : 2}
                  inkColor="#0B1F1B"
                  paperColor="#E3DBCB"
                  contrast={1.1}
                  revealRadius={190}
                  softness={0.6}
                  linger={1.2}
                  rimColor="#CDB88A"
                  rim={0.3}
                  wander={!coarsePointer}
                  clickBurst={false}
                  reverse={coarsePointer}
                  className="h-full w-full"
                />
              </LazyFx>
            </div>
            <p className="mt-3 text-center text-xs text-[#F1EBDD]/64">
              {coarsePointer
                ? 'Tap image to inspect diagnostic print detail'
                : 'Move cursor over image to inspect clinical detail'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
