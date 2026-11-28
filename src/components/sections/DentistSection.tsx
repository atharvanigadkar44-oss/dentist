import { Award, CheckCircle2 } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import SplitText from '../reactbits/SplitText';
import BlurText from '../reactbits/BlurText';
import ProfileCard from '../reactbits/ProfileCard';

interface DentistSectionProps {
  onBookDentist: (treatmentTitle: string) => void;
}

export function DentistSection({ onBookDentist }: DentistSectionProps) {
  return (
    <section
      id="dentist"
      className="luxury-section bg-[#E3DBCB] text-[#1B1F1D]"
    >
      <div className="luxury-container">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <ProfileCard
              theme="forest"
              backdropColor="#11302A"
              avatarUrl={siteConfig.dentist.portrait}
              avatarAlt={siteConfig.dentist.portraitAlt}
              iconUrl={siteConfig.dentist.iconPatternUrl}
              miniAvatarUrl={siteConfig.dentist.miniAvatarUrl}
              name={siteConfig.dentist.name}
              title={siteConfig.dentist.specialisationTitle}
              handle={siteConfig.dentist.handle}
              status={siteConfig.dentist.status}
              statusColor="#8FB59A"
              contactText="Book"
              onContactClick={() => onBookDentist('Smile Makeovers')}
              radius={18}
              holo={0.4}
              glare={0.35}
              tiltStrength={9}
              parallax={6}
              enableTilt
              enableMobileTilt={false}
              intro
            />
          </div>

          <div className="lg:col-span-7">
            <p className="eyebrow-label text-[#6F5C30]">
              {siteConfig.dentist.eyebrow}
            </p>
            <div className="mt-4">
              <SplitText
                text={siteConfig.dentist.name}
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
            <p className="mt-2 font-serif-display text-xl italic text-[#11302A]/85">
              {siteConfig.dentist.role}
            </p>

            <div className="mt-6 space-y-4">
              {siteConfig.dentist.bio.map((para, idx) => (
                <BlurText
                  key={idx}
                  text={para}
                  effect="blur"
                  animateBy="words"
                  direction="bottom"
                  delay={25}
                  trigger="view"
                  className="max-w-[54ch] text-base leading-[1.7] text-[#1B1F1D]/84"
                />
              ))}
            </div>

            <div className="mt-8 grid gap-6 border-t border-[#6F5C30]/22 pt-7 sm:grid-cols-2">
              <div>
                <p className="eyebrow-label flex items-center gap-2 text-[#6F5C30]">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Qualifications</span>
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#1B1F1D]/82">
                  {siteConfig.dentist.qualifications.map((q) => (
                    <li key={q} className="leading-relaxed">
                      {q}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="eyebrow-label flex items-center gap-2 text-[#6F5C30]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clinical Focus</span>
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#1B1F1D]/82">
                  {siteConfig.dentist.specialisations.map((s) => (
                    <li key={s} className="flex items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#6F5C30]"
                        aria-hidden="true"
                      />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => onBookDentist('Not sure yet')}
                className="btn-primary-forest w-full sm:w-auto"
              >
                Book a consultation
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
