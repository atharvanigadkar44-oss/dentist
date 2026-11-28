import { lazy, useEffect, useState } from 'react';
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { useFxProfile } from '../../hooks/useFxProfile';
import { formatWhatsAppUrl, isClinicOpenNow } from '../../utils/clinicHours';
import { LazyFx } from '../LazyFx';
import SplitText from '../reactbits/SplitText';

const DitherVeil = lazy(() => import('../reactbits/DitherVeil'));

export function LocationSection() {
  const { coarsePointer } = useFxProfile();
  const [openStatus, setOpenStatus] = useState(() =>
    isClinicOpenNow(siteConfig.hours, siteConfig.timezone)
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setOpenStatus(isClinicOpenNow(siteConfig.hours, siteConfig.timezone));
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const whatsappHref = formatWhatsAppUrl(
    siteConfig.contact.whatsappDigits,
    siteConfig.contact.whatsappDefaultText
  );

  return (
    <section
      id="location"
      className="luxury-section bg-[#E3DBCB] text-[#1B1F1D]"
    >
      <div className="luxury-container">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow-label text-[#6F5C30]">Location &amp; Contact</p>
            <div className="mt-4">
              <SplitText
                text="Visit Our Suites"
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

            <div className="luxury-card mt-8 space-y-6 p-6 sm:p-7">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#6F5C30]" aria-hidden="true" />
                <div>
                  <p className="eyebrow-label text-[#6F5C30]">Address</p>
                  <p className="mt-1 text-base font-medium text-[#11302A]">
                    {siteConfig.address.line1}
                  </p>
                  <p className="text-sm text-[#1B1F1D]/76">{siteConfig.address.line2}</p>
                  <a
                    href={siteConfig.address.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary-outline mt-3 min-h-[44px] px-4 text-xs"
                  >
                    <span>Get directions</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="grid gap-4 border-t border-[#6F5C30]/20 pt-5 sm:grid-cols-2">
                <div>
                  <p className="eyebrow-label flex items-center gap-1.5 text-[#6F5C30]">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Telephone</span>
                  </p>
                  <a
                    href={siteConfig.contact.phoneHref}
                    className="mt-1 inline-block py-1 text-sm font-medium text-[#11302A] hover:underline"
                  >
                    {siteConfig.contact.phoneDisplay}
                  </a>
                </div>

                <div>
                  <p className="eyebrow-label flex items-center gap-1.5 text-[#6F5C30]">
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Email</span>
                  </p>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="mt-1 inline-block break-all py-1 text-sm font-medium text-[#11302A] hover:underline"
                  >
                    {siteConfig.contact.email}
                  </a>
                </div>
              </div>

              <div className="border-t border-[#6F5C30]/20 pt-5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#11302A] underline decoration-[#6F5C30] underline-offset-4 hover:text-[#6F5C30]"
                >
                  <MessageCircle className="h-4 w-4 text-[#6F5C30]" aria-hidden="true" />
                  <span>Message concierge on WhatsApp</span>
                </a>
              </div>

              <div className="border-t border-[#6F5C30]/20 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="eyebrow-label flex items-center gap-1.5 text-[#6F5C30]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clinic Hours</span>
                  </p>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                      openStatus.isOpen
                        ? 'bg-[#11302A]/12 text-[#11302A]'
                        : 'bg-[#6F5C30]/14 text-[#11302A]'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        openStatus.isOpen ? 'bg-[#11302A]' : 'bg-[#6F5C30]'
                      }`}
                      aria-hidden="true"
                    />
                    {openStatus.statusLabel} · {openStatus.detailLabel}
                  </span>
                </div>

                <dl className="mt-4 space-y-2 text-sm">
                  {siteConfig.hours.map((row) => (
                    <div
                      key={row.dayIndex}
                      className="flex items-center justify-between border-b border-[#6F5C30]/12 pb-1.5 last:border-b-0"
                    >
                      <dt className="text-[#1B1F1D]/80">{row.dayLabel}</dt>
                      <dd className="font-medium text-[#11302A]">
                        {row.open && row.close ? `${row.open} – ${row.close}` : 'Closed'}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden rounded-[22px] border border-[#6F5C30]/24 bg-[#D4CAB7] shadow-[0_20px_44px_-18px_rgba(11,31,27,0.18)]">
              <div className="aspect-[16/10] max-h-[380px] w-full">
                <LazyFx
                  className="h-full w-full"
                  fallback={
                    <div className="clinical-photo-grade h-full w-full">
                      <img
                        src={siteConfig.images.heroEntrance.src}
                        alt={siteConfig.images.heroEntrance.alt}
                        loading="lazy"
                        decoding="async"
                        className="clinical-photo h-full w-full object-cover"
                      />
                    </div>
                  }
                >
                  <DitherVeil
                    src={siteConfig.images.heroEntrance.src}
                    alt={siteConfig.images.heroEntrance.alt}
                    fit="cover"
                    pattern="bayer"
                    palette="duotone"
                    pixelSize={3}
                    inkColor="#0B1F1B"
                    paperColor="#E3DBCB"
                    contrast={1.1}
                    revealRadius={170}
                    softness={0.6}
                    linger={1.2}
                    rim={0}
                    wander={!coarsePointer}
                    clickBurst={false}
                    reverse={coarsePointer}
                    className="h-full w-full"
                  />
                </LazyFx>
              </div>
              <div className="flex items-center justify-between bg-[#EEE8DB] px-5 py-3 text-xs text-[#11302A]">
                <span className="eyebrow-label text-[#6F5C30]">Visit Us</span>
                <span>Private entrance · Appointment-only arrival</span>
              </div>
            </div>

            <div className="overflow-hidden rounded-[22px] border border-[#6F5C30]/24 bg-[#EEE8DB] shadow-[0_18px_40px_-18px_rgba(11,31,27,0.16)]">
              <iframe
                title={`${siteConfig.clinicName} Location Map`}
                src={siteConfig.address.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[340px] w-full border-0 lg:h-[360px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
