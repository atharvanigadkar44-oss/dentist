import { lazy, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { LazyFx } from '../LazyFx';
import SplitText from '../reactbits/SplitText';
import BlurText from '../reactbits/BlurText';

const FlexCarousel = lazy(() => import('../reactbits/FlexCarousel'));

function NativeScrollFallback() {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <div className="relative flex h-full flex-col justify-center">
      <div
        ref={trackRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 py-4"
      >
        {siteConfig.smileGallery.items.map((item) => (
          <figure
            key={item.id}
            className="w-[78vw] max-w-[300px] shrink-0 snap-center overflow-hidden rounded-[14px] border border-[#6F5C30]/22 bg-[#EEE8DB] shadow-[0_12px_28px_-14px_rgba(11,31,27,0.2)]"
          >
            <div className="clinical-photo-grade aspect-[4/3] overflow-hidden">
              <img
                src={item.image}
                alt={item.alt}
                loading="lazy"
                decoding="async"
                className="clinical-photo h-full w-full object-cover"
              />
            </div>
            <figcaption className="p-4">
              <p className="font-serif-display text-base font-medium text-[#11302A]">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs text-[#1B1F1D]/74">{item.subtitle}</p>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#11302A]/25 bg-[#EEE8DB] text-[#11302A]"
          aria-label="Previous gallery item"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#11302A]/25 bg-[#EEE8DB] text-[#11302A]"
          aria-label="Next gallery item"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function SmileGallerySection() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const items = siteConfig.smileGallery.items.map((it) => ({
    image: it.image,
    alt: it.alt,
    title: it.title,
    subtitle: it.subtitle,
  }));

  return (
    <section
      id="smile-gallery"
      className="luxury-section bg-[#D4CAB7] text-[#1B1F1D]"
    >
      <div className="luxury-container">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow-label text-[#6F5C30]">
              {siteConfig.smileGallery.eyebrow}
            </p>
            <div className="mt-4">
              <SplitText
                text={siteConfig.smileGallery.title}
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
          </div>

          <BlurText
            text={siteConfig.smileGallery.intro}
            effect="blur"
            animateBy="words"
            direction="bottom"
            delay={30}
            trigger="view"
            className="max-w-[44ch] text-base leading-[1.65] text-[#1B1F1D]/80"
          />
        </div>

        <div className="mt-10 h-[440px] w-full overflow-hidden rounded-[22px] border border-[#6F5C30]/20 bg-[#EEE8DB]/35 lg:h-[560px]">
          <LazyFx
            className="h-full w-full"
            forceStatic={isMobile}
            fallback={<NativeScrollFallback />}
          >
            <FlexCarousel
              items={items}
              preset="arch"
              intro="bloom"
              fit="natural"
              cardHeight={0.62}
              gap={14}
              radius={14}
              bend={0.22}
              dispersion={0.15}
              squeeze={0.15}
              focusOnClick
              captions
              captureWheel={false}
              followCursor={false}
              autoplay={false}
              className="h-full w-full"
            />
          </LazyFx>
        </div>

        <p className="mt-4 text-center text-xs text-[#1B1F1D]/72">
          {siteConfig.smileGallery.disclaimer}
        </p>
      </div>
    </section>
  );
}
