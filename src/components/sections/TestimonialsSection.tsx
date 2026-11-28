import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Star } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import ScrollReveal from '../reactbits/ScrollReveal';
import Noise from '../reactbits/Noise';

export function TestimonialsSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const dragState = useRef<{ active: boolean; startX: number; startScroll: number }>({
    active: false,
    startX: 0,
    startScroll: 0,
  });

  const items = siteConfig.testimonialsSection.items;

  const scrollToSlide = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(items.length - 1, idx));
    const child = el.children[clamped] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({ left: child.offsetLeft - el.offsetLeft, behavior: 'smooth' });
      setActiveSlide(clamped);
    }
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.children.length === 0) return;
    const first = el.children[0] as HTMLElement;
    const cardW = first.offsetWidth + 20;
    const idx = Math.round(el.scrollLeft / Math.max(1, cardW));
    setActiveSlide(Math.max(0, Math.min(items.length - 1, idx)));
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    dragState.current = { active: true, startX: e.pageX, startScroll: el.scrollLeft };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const el = trackRef.current;
    if (!el) return;
    e.preventDefault();
    const walk = e.pageX - dragState.current.startX;
    el.scrollLeft = dragState.current.startScroll - walk;
  };

  const handleMouseUp = () => {
    dragState.current.active = false;
  };

  return (
    <section
      id="testimonials"
      className="luxury-section relative overflow-hidden bg-[#E3DBCB] text-[#1B1F1D]"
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
          <p className="eyebrow-label text-[#6F5C30]">
            {siteConfig.testimonialsSection.eyebrow}
          </p>

          <ScrollReveal
            as="p"
            mode="enter"
            splitBy="words"
            effect="rise"
            stagger={0.03}
            duration={0.7}
            baseRotation={0}
            containerClassName="mt-5"
            textClassName="font-serif-display text-[clamp(1.5rem,3vw,2.45rem)] font-normal leading-[1.3] text-[#11302A]"
          >
            {siteConfig.testimonialsSection.featuredQuote}
          </ScrollReveal>

          <p className="mt-4 text-sm font-medium tracking-wide text-[#6F5C30]">
            {siteConfig.testimonialsSection.featuredAttribution}
          </p>
        </div>

        <div className="mt-12 flex items-center justify-between gap-4">
          <h2 className="font-serif-display text-2xl font-medium text-[#11302A] sm:text-3xl">
            {siteConfig.testimonialsSection.title}
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSlide(activeSlide - 1)}
              aria-label="Previous testimonial"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#11302A]/25 bg-[#EEE8DB] text-[#11302A] transition-colors hover:bg-[#11302A] hover:text-[#F1EBDD]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeSlide + 1)}
              aria-label="Next testimonial"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#11302A]/25 bg-[#EEE8DB] text-[#11302A] transition-colors hover:bg-[#11302A] hover:text-[#F1EBDD]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-label="Patient review carousel"
          onScroll={handleScroll}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') scrollToSlide(activeSlide + 1);
            if (e.key === 'ArrowLeft') scrollToSlide(activeSlide - 1);
          }}
          className="no-scrollbar mt-6 flex cursor-grab snap-x snap-mandatory gap-5 overflow-x-auto pb-4 active:cursor-grabbing"
        >
          {items.map((rev) => (
            <article
              key={rev.id}
              className="luxury-card flex w-[85vw] max-w-[390px] shrink-0 snap-start flex-col justify-between p-7 sm:w-[370px]"
            >
              <div>
                {rev.rating !== null && (
                  <div
                    className="mb-3 flex items-center gap-1"
                    aria-label={`${rev.rating} out of 5 stars`}
                  >
                    {Array.from({ length: rev.rating }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className="h-3.5 w-3.5 fill-[#6F5C30] text-[#6F5C30]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                )}

                <p className="text-[1.03125rem] leading-[1.7] text-[#1B1F1D]">
                  “{rev.quote}”
                </p>
              </div>

              <div className="mt-6 flex items-end justify-between border-t border-[#6F5C30]/20 pt-4">
                <div>
                  <p className="font-serif-display text-base font-medium text-[#11302A]">
                    {rev.author}
                  </p>
                  <p className="text-xs text-[#1B1F1D]/68">{rev.treatment}</p>
                </div>
                <a
                  href={rev.sourceUrl}
                  className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-[#6F5C30] hover:underline"
                >
                  <span>{rev.sourceLabel}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-4 flex justify-center gap-2">
          {items.map((rev, idx) => (
            <button
              key={rev.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`View review ${idx + 1}`}
              aria-current={idx === activeSlide ? 'true' : undefined}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                idx === activeSlide ? 'w-7 bg-[#11302A]' : 'w-2.5 bg-[#11302A]/25'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
