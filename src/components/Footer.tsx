import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { formatWhatsAppUrl } from '../utils/clinicHours';
import Noise from './reactbits/Noise';
import TextType from './reactbits/TextType';

const FOOTER_LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#about' },
  { label: 'Why Choose Us', href: '#why-choose-us' },
  { label: 'Treatments', href: '#treatments' },
  { label: 'Smile Gallery', href: '#smile-gallery' },
  { label: 'Meet the Dentist', href: '#dentist' },
  { label: 'Patient Journey', href: '#journey' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Location & Contact', href: '#location' },
];

export function Footer() {
  const year = new Date().getFullYear();
  const whatsappUrl = formatWhatsAppUrl(
    siteConfig.contact.whatsappDigits,
    siteConfig.contact.whatsappDefaultText
  );

  return (
    <footer className="relative overflow-hidden bg-[#0B1F1B] pt-16 pb-28 text-[#F1EBDD] lg:pb-14">
      <Noise
        opacity={0.09}
        size={1}
        fps={0}
        blendMode="soft-light"
        contrast={0.4}
        colored={false}
      />

      <div className="luxury-container relative z-10">
        <div className="grid gap-12 border-b border-[#CDB88A]/18 pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif-display text-2xl font-medium text-[#F1EBDD]">
              {siteConfig.clinicName}
            </p>
            <div className="mt-2 min-h-[1.75rem]">
              <TextType
                text={siteConfig.footerTagline}
                as="p"
                loop={false}
                typingSpeed={36}
                startOnVisible
                typeEffect="fade"
                cursorStyle="bar"
                cursorGlide
                cursorBlinkDuration={0.6}
                mistakes={0}
                className="text-sm text-[#CDB88A]"
              />
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#F1EBDD]/72">
              {siteConfig.address.line1}
              <br />
              {siteConfig.address.line2}
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="eyebrow-label text-[#CDB88A]">Navigate</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="nav-underline-link text-[#F1EBDD]/82 transition-colors hover:text-[#F1EBDD]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="eyebrow-label text-[#CDB88A]">Direct Concierge</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F1EBDD]/84">
              <li>
                <a href={siteConfig.contact.phoneHref} className="hover:text-[#CDB88A]">
                  {siteConfig.contact.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-[#CDB88A]"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#CDB88A]"
                >
                  WhatsApp Concierge
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              {siteConfig.socialLinks.map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#CDB88A]/28 px-4 text-xs text-[#F1EBDD]/85 transition-colors hover:border-[#CDB88A] hover:text-[#CDB88A]"
                >
                  {soc.label}
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 text-xs leading-relaxed text-[#F1EBDD]/62 md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl">{siteConfig.legalNote}</p>
          <p className="shrink-0">
            © {year} {siteConfig.clinicName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
