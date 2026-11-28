import { useEffect, useState } from 'react';
import { ScrollTrigger } from './lib/gsap';
import { PageLoader } from './components/PageLoader';
import { Navbar } from './components/Navbar';
import { MobileActionBar } from './components/MobileActionBar';
import { HeroSection } from './components/sections/HeroSection';
import { TrustStripSection } from './components/sections/TrustStripSection';
import { AboutSection } from './components/sections/AboutSection';
import { WhyChooseUsSection } from './components/sections/WhyChooseUsSection';
import { TreatmentsSection } from './components/sections/TreatmentsSection';
import { TransformationSection } from './components/sections/TransformationSection';
import { SmileGallerySection } from './components/sections/SmileGallerySection';
import { DentistSection } from './components/sections/DentistSection';
import { InsideClinicSection } from './components/sections/InsideClinicSection';
import { TestimonialsSection } from './components/sections/TestimonialsSection';
import { JourneySection } from './components/sections/JourneySection';
import { FaqSection } from './components/sections/FaqSection';
import { BookingSection } from './components/sections/BookingSection';
import { LocationSection } from './components/sections/LocationSection';
import { Footer } from './components/Footer';

export default function App() {
  const [selectedTreatment, setSelectedTreatment] = useState('Not sure yet');

  useEffect(() => {
    let cancelled = false;

    const refresh = () => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    };

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(refresh);
    }
    window.addEventListener('load', refresh);

    return () => {
      cancelled = true;
      window.removeEventListener('load', refresh);
    };
  }, []);

  const handleEnquireTreatment = (treatmentTitle: string) => {
    setSelectedTreatment(treatmentTitle);
    const bookingEl = document.getElementById('booking');
    if (bookingEl) {
      bookingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#E3DBCB] text-[#1B1F1D] selection:bg-[#CDB88A]/45 selection:text-[#11302A]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#11302A] focus:px-5 focus:py-3 focus:text-sm focus:text-[#F1EBDD]"
      >
        Skip to main content
      </a>

      <PageLoader />
      <Navbar />

      <main id="main-content">
        <HeroSection />
        <TrustStripSection />
        <AboutSection />
        <WhyChooseUsSection />
        <TreatmentsSection onEnquireTreatment={handleEnquireTreatment} />
        <TransformationSection />
        <SmileGallerySection />
        <DentistSection onBookDentist={handleEnquireTreatment} />
        <InsideClinicSection />
        <TestimonialsSection />
        <JourneySection />
        <FaqSection />
        <BookingSection
          selectedTreatment={selectedTreatment}
          onSelectTreatment={setSelectedTreatment}
        />
        <LocationSection />
      </main>

      <Footer />
      <MobileActionBar />
    </div>
  );
}
