import { Calendar, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { formatWhatsAppUrl } from '../utils/clinicHours';

export function MobileActionBar() {
  const whatsappUrl = formatWhatsAppUrl(
    siteConfig.contact.whatsappDigits,
    siteConfig.contact.whatsappDefaultText
  );

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#6F5C30]/22 bg-[rgba(227,219,203,0.95)] px-3 pt-2 backdrop-blur-md lg:hidden"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      aria-label="Quick clinic actions"
    >
      <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
        <a
          href={siteConfig.contact.phoneHref}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#11302A]/25 bg-[#EEE8DB] px-3 text-xs font-medium text-[#11302A]"
        >
          <Phone className="h-3.5 w-3.5 text-[#6F5C30]" aria-hidden="true" />
          <span>Call</span>
        </a>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#11302A]/25 bg-[#EEE8DB] px-3 text-xs font-medium text-[#11302A]"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#6F5C30]" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <a
          href="#booking"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#CDB88A]/40 bg-[#11302A] px-3 text-xs font-medium text-[#F1EBDD]"
        >
          <Calendar className="h-3.5 w-3.5 text-[#CDB88A]" aria-hidden="true" />
          <span>Book</span>
        </a>
      </div>
    </div>
  );
}
