import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { siteConfig, type ClinicSpaceItem } from '../../config/siteConfig';
import OrbitImages from '../reactbits/OrbitImages';
import Noise from '../reactbits/Noise';

export function InsideClinicSection() {
  const [isMobile, setIsMobile] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const visibleSpaces = isMobile
    ? siteConfig.insideClinic.spaces.slice(0, 5)
    : siteConfig.insideClinic.spaces;

  useEffect(() => {
    if (lightboxIndex === null) return;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % visibleSpaces.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? 0
            : (prev - 1 + visibleSpaces.length) % visibleSpaces.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, visibleSpaces.length]);

  const activePhoto: ClinicSpaceItem | null =
    lightboxIndex !== null ? visibleSpaces[lightboxIndex] ?? null : null;

  return (
    <section
      id="inside-clinic"
      className="luxury-section relative overflow-hidden bg-[#0B1F1B] text-[#F1EBDD]"
    >
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 50%, rgba(17, 48, 42, 0.9) 0%, rgba(11, 31, 27, 0.96) 70%)',
        }}
        aria-hidden="true"
      />

      <Noise
        opacity={0.09}
        size={1}
        fps={0}
        blendMode="soft-light"
        contrast={0.4}
        colored={false}
      />

      <div className="luxury-container relative z-10">
        <OrbitImages
          images={visibleSpaces}
          shape={isMobile ? 'circle' : 'ellipse'}
          baseWidth={isMobile ? 960 : 1400}
          radius={420}
          radiusX={560}
          radiusY={150}
          rotation={isMobile ? 0 : -6}
          duration={48}
          itemSize={isMobile ? 210 : 170}
          itemRadius={14}
          depth={isMobile ? 0.5 : 0.6}
          shadow={0.3}
          hoverScale={1.06}
          hoverSpeed={0.2}
          draggable
          clickToFront
          showPath
          pathColor="rgba(205, 184, 138, 0.38)"
          pathDash={isMobile ? 0 : 6}
          intro
          onItemClick={(_item, idx) => setLightboxIndex(idx)}
          centerContent={
            <div className="rounded-3xl bg-[#0B1F1B]/78 px-5 py-4 backdrop-blur-sm">
              <p className="eyebrow-label text-[#CDB88A]">
                {siteConfig.insideClinic.eyebrow}
              </p>
              <h2 className="mt-2 font-serif-display text-2xl font-medium text-[#F1EBDD] sm:text-3xl">
                {siteConfig.insideClinic.title}
              </h2>
              <a
                href="#booking"
                className="btn-secondary-cream mt-4 min-h-[44px] px-5 text-xs uppercase tracking-[0.12em]"
              >
                {siteConfig.insideClinic.ctaLabel}
              </a>
            </div>
          }
        />

        <p className="mt-4 text-center text-xs text-[#F1EBDD]/62">
          Click or tap any space to enlarge · Drag to rotate
        </p>
      </div>

      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.alt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F1B]/92 p-4 backdrop-blur-md"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-[22px] border border-[#CDB88A]/30 bg-[#11302A] p-4 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3">
              <p className="eyebrow-label text-[#CDB88A]">
                Space {lightboxIndex + 1} of {visibleSpaces.length}
              </p>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close space preview"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#CDB88A]/35 text-[#F1EBDD] hover:bg-[#0B1F1B]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="clinical-photo-grade aspect-[16/10] overflow-hidden rounded-2xl bg-[#0B1F1B]">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="clinical-photo h-full w-full object-cover"
              />
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#F1EBDD]/88">{activePhoto.caption}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + visibleSpaces.length) % visibleSpaces.length
                    )
                  }
                  aria-label="Previous clinic photo"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#CDB88A]/30 text-[#F1EBDD] hover:bg-[#0B1F1B]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % visibleSpaces.length)
                  }
                  aria-label="Next clinic photo"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#CDB88A]/30 text-[#F1EBDD] hover:bg-[#0B1F1B]"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
