import { useState } from 'react';
import { Plus } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import SplitText from '../reactbits/SplitText';
import BlurText from '../reactbits/BlurText';

export function FaqSection() {
  const [openId, setOpenId] = useState<string>(siteConfig.faqs[0]?.id ?? '');

  return (
    <section id="faq" className="luxury-section bg-[#E3DBCB] text-[#1B1F1D]">
      <div className="luxury-container">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow-label text-[#6F5C30]">Common Questions</p>
            <div className="mt-4">
              <SplitText
                text="Clarity Before You Visit"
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
            <BlurText
              text="Straightforward answers on consultations, fee transparency, comfort options, and urgent visits."
              effect="blur"
              animateBy="words"
              direction="bottom"
              delay={30}
              trigger="view"
              className="mt-4 max-w-[38ch] text-base leading-[1.7] text-[#1B1F1D]/80"
            />
          </div>

          <div className="space-y-3 lg:col-span-8">
            {siteConfig.faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id} className="luxury-card overflow-hidden">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`panel-${faq.id}`}
                      onClick={() => setOpenId(isOpen ? '' : faq.id)}
                      className="flex min-h-[60px] w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-[#E3DBCB]/35"
                    >
                      <span className="font-serif-display text-lg font-medium text-[#11302A] sm:text-xl">
                        {faq.question}
                      </span>
                      <span
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#6F5C30]/35 text-[#11302A] transition-transform duration-300"
                        style={{ transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)' }}
                        aria-hidden="true"
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={`panel-${faq.id}`}
                    data-open={isOpen ? 'true' : 'false'}
                    className="accordion-panel"
                  >
                    <div className="accordion-inner">
                      <p className="border-t border-[#6F5C30]/16 px-6 pt-3 pb-5 text-[0.96875rem] leading-[1.7] text-[#1B1F1D]/82">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
