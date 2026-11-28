import { useEffect, useRef, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

const NAV_LINKS = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#about' },
  { label: 'Treatments', href: '#treatments' },
  { label: 'Smile Gallery', href: '#smile-gallery' },
  { label: 'Contact', href: '#location' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#6F5C30]/20 bg-[rgba(227,219,203,0.82)] shadow-[0_6px_28px_-14px_rgba(11,31,27,0.16)] backdrop-blur-[14px]'
            : 'bg-transparent'
        }`}
      >
        <div className="luxury-container flex h-[68px] items-center justify-between gap-4">
          <a
            href="#hero"
            className="inline-flex min-h-[44px] min-w-0 items-center gap-2.5 font-serif-display text-lg font-medium tracking-tight text-[#11302A] transition-opacity duration-500 sm:text-xl"
          >
            <img
              src={siteConfig.images.clinicMonogram.src}
              alt=""
              width={26}
              height={26}
              className="h-6 w-6 shrink-0 rounded-full border border-[#6F5C30]/35"
            />
            <span className="truncate">{siteConfig.clinicName}</span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav-underline-link text-[0.875rem] font-medium text-[#1B1F1D]/85 transition-colors hover:text-[#11302A]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-3">
            <a
              href={siteConfig.contact.phoneHref}
              className="hidden items-center gap-2 text-xs font-medium tracking-wide text-[#11302A]/85 transition-colors hover:text-[#11302A] xl:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-[#6F5C30]" aria-hidden="true" />
              <span>{siteConfig.contact.phoneDisplay}</span>
            </a>

            <a
              href="#booking"
              className="btn-primary-forest hidden min-h-[44px] px-5 text-sm md:inline-flex"
            >
              Book Appointment
            </a>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#11302A]/25 bg-[#EEE8DB]/85 text-[#11302A] transition-colors hover:bg-[#11302A] hover:text-[#F1EBDD] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#E3DBCB] px-6 py-6 text-[#11302A]"
        >
          <div className="flex items-center justify-between">
            <span className="font-serif-display text-xl font-medium">
              {siteConfig.clinicName}
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#11302A]/25 text-[#11302A]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile" className="my-auto flex flex-col gap-2 py-8">
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-[54px] items-center border-b border-[#6F5C30]/20 font-serif-display text-3xl text-[#11302A] transition-transform duration-300 hover:translate-x-2"
                style={{ animationDelay: `${idx * 55}ms` }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="space-y-3 border-t border-[#6F5C30]/20 pt-5">
            <a
              href="#booking"
              onClick={() => setDrawerOpen(false)}
              className="btn-primary-forest w-full"
            >
              Book Appointment
            </a>
            <div className="flex items-center justify-between text-sm text-[#1B1F1D]/75">
              <a href={siteConfig.contact.phoneHref} className="py-2 underline underline-offset-4">
                {siteConfig.contact.phoneDisplay}
              </a>
              <span>{siteConfig.address.line2}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
