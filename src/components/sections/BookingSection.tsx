import { lazy, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { useFxProfile } from '../../hooks/useFxProfile';
import {
  buildBookingWhatsAppMessage,
  formatWhatsAppUrl,
  getTodayIsoDate,
  validateBookingField,
  validateBookingForm,
  type BookingFormErrors,
  type BookingFormValues,
} from '../../utils/clinicHours';
import { LazyFx } from '../LazyFx';
import ShinyText from '../reactbits/ShinyText';
import SplitText from '../reactbits/SplitText';
import GradientText from '../reactbits/GradientText';
import TextType from '../reactbits/TextType';

const Silk = lazy(() => import('../reactbits/Silk'));

interface BookingSectionProps {
  selectedTreatment: string;
  onSelectTreatment: (treatment: string) => void;
}

const TIME_WINDOWS = [
  'Morning (9:00 AM – 12:00 PM)',
  'Midday (12:00 PM – 3:00 PM)',
  'Afternoon (3:00 PM – 6:00 PM)',
];

export function BookingSection({
  selectedTreatment,
  onSelectTreatment,
}: BookingSectionProps) {
  const { coarsePointer } = useFxProfile();
  const todayIso = getTodayIsoDate();

  const [values, setValues] = useState<BookingFormValues>({
    fullName: '',
    phone: '',
    email: '',
    treatment: selectedTreatment || 'Not sure yet',
    preferredDate: '',
    preferredTime: TIME_WINDOWS[0],
    urgency: siteConfig.bookingSection.urgencyOptions[1] ?? 'Within the next 2 weeks',
    message: '',
    consent: false,
    honeypot: '',
  });

  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof BookingFormValues, boolean>>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [whatsappFallbackUrl, setWhatsappFallbackUrl] = useState('');

  useEffect(() => {
    setValues((prev) => ({
      ...prev,
      treatment: selectedTreatment || 'Not sure yet',
    }));
  }, [selectedTreatment]);

  const updateField = <K extends keyof BookingFormValues>(
    field: K,
    value: BookingFormValues[K]
  ) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    if (field === 'treatment' && typeof value === 'string') {
      onSelectTreatment(value);
    }
    if (touched[field]) {
      const err = validateBookingField(field, nextValues, todayIso);
      setErrors((prev) => {
        const updated = { ...prev };
        if (err) updated[field] = err;
        else delete updated[field];
        return updated;
      });
    }
  };

  const handleBlur = (field: keyof BookingFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateBookingField(field, values, todayIso);
    setErrors((prev) => {
      const updated = { ...prev };
      if (err) updated[field] = err;
      else delete updated[field];
      return updated;
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (values.honeypot) return;

    const validation = validateBookingForm(values, todayIso);
    setTouched({
      fullName: true,
      phone: true,
      email: true,
      treatment: true,
      preferredDate: true,
      preferredTime: true,
      urgency: true,
      consent: true,
    });
    setErrors(validation.errors);

    if (!validation.valid) {
      setStatus('error');
      setStatusMessage('Please review the highlighted fields before sending your request.');
      return;
    }

    const endpoint = import.meta.env.VITE_FORM_ENDPOINT as string | undefined;
    const waText = buildBookingWhatsAppMessage(values, siteConfig.clinicName);
    const waUrl = formatWhatsAppUrl(siteConfig.contact.whatsappDigits, waText);
    setWhatsappFallbackUrl(waUrl);

    setStatus('submitting');
    setStatusMessage('Sending your consultation request...');

    if (endpoint && endpoint.trim().length > 0) {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            fullName: values.fullName.trim(),
            phone: values.phone.trim(),
            email: values.email.trim(),
            treatment: values.treatment,
            urgency: values.urgency,
            preferredDate: values.preferredDate,
            preferredTime: values.preferredTime,
            message: values.message.trim(),
          }),
        });

        if (!res.ok) {
          throw new Error('Submission could not be completed');
        }

        setStatus('success');
        setStatusMessage(
          'Your consultation request has been received. Our concierge will follow up within one business day.'
        );
      } catch {
        setStatus('error');
        setStatusMessage(
          'We could not reach the booking server right now. You can complete your request directly on WhatsApp below.'
        );
      }
      return;
    }

    setStatus('success');
    setStatusMessage(
      'Your details are validated and ready. Continue via WhatsApp concierge below to send your request directly.'
    );
  };

  const directWhatsAppHref = formatWhatsAppUrl(
    siteConfig.contact.whatsappDigits,
    siteConfig.contact.whatsappDefaultText
  );

  const treatmentOptions = [
    ...siteConfig.treatmentsSection.items.map((t) => t.title),
    'Not sure yet',
  ];

  return (
    <section
      id="booking"
      className="luxury-section relative overflow-hidden bg-[#11302A] text-[#F1EBDD]"
    >
      <LazyFx
        className="pointer-events-none absolute inset-0 z-0"
        fallback={
          <div
            className="h-full w-full"
            style={{
              background:
                'radial-gradient(ellipse 80% 70% at 25% 20%, rgba(205,184,138,0.14), #11302A 70%)',
            }}
          />
        }
      >
        <Silk
          color="#11302A"
          sheenColor="#CDB88A"
          speed={2.5}
          scale={1}
          rotation={0.4}
          depth={0.6}
          sheen={0.3}
          glow={0.2}
          noiseIntensity={0.8}
          ripple={0.6}
          wave={0.8}
          interactionStrength={0.6}
          mouseInteraction={!coarsePointer}
          clickRipple={false}
          intro
        />
      </LazyFx>

      {/* Dark scrim behind text for >= 4.5:1 contrast */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(105deg, rgba(11,31,27,0.82) 0%, rgba(17,48,42,0.58) 55%, rgba(11,31,27,0.72) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="luxury-container relative z-10">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ShinyText
              text={siteConfig.bookingSection.eyebrow}
              color="#CDB88A"
              shineColor="#F1EBDD"
              speed={3.5}
              delay={2}
              shineWidth={35}
              softness={0.9}
              trigger="loop"
              pauseOnHover
              className="eyebrow-label"
            />

            <h2 className="mt-4 text-[#F1EBDD]">
              <SplitText
                text={siteConfig.bookingSection.headlinePrefix}
                tag="span"
                effect="rise"
                splitType="words"
                mask
                delay={70}
                duration={0.8}
                trigger="view"
                threshold={0.15}
                rootMargin="-60px"
                color="#F1EBDD"
              />{' '}
              <GradientText
                colors={['#CDB88A', '#E6D9B8', '#CDB88A']}
                variant="linear"
                animationSpeed={10}
                yoyo
                glow={0}
                className="italic font-normal"
              >
                {siteConfig.bookingSection.headlineAccent}
              </GradientText>{' '}
              <SplitText
                text={siteConfig.bookingSection.headlineSuffix}
                tag="span"
                effect="rise"
                splitType="words"
                mask
                delay={70}
                duration={0.8}
                trigger="view"
                threshold={0.15}
                rootMargin="-60px"
                color="#F1EBDD"
              />
            </h2>

            <div className="mt-4 min-h-[2rem]">
              <TextType
                prefix={siteConfig.bookingSection.typingPrefix}
                text={siteConfig.bookingSection.typingPhrases}
                as="p"
                loop
                deleteMode="backspace"
                pauseDuration={2200}
                startOnVisible
                typeEffect="fade"
                cursorStyle="bar"
                cursorGlide
                cursorBlinkDuration={0.6}
                typingSpeed={42}
                mistakes={0}
                className="text-base text-[#CDB88A] sm:text-lg"
              />
            </div>

            <p className="mt-4 max-w-[44ch] text-base leading-[1.7] text-[#F1EBDD]/84">
              {siteConfig.bookingSection.reassurance}
            </p>

            <p className="mt-3 text-xs tracking-wide text-[#CDB88A]/90">
              {siteConfig.bookingSection.paymentNote}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <a
                href={siteConfig.contact.phoneHref}
                className="btn-secondary-cream"
              >
                <Phone className="h-4 w-4 text-[#CDB88A]" aria-hidden="true" />
                <span>{siteConfig.contact.phoneDisplay}</span>
              </a>

              <a
                href={directWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary-cream"
              >
                <MessageCircle className="h-4 w-4 text-[#CDB88A]" aria-hidden="true" />
                <span>WhatsApp Concierge</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="luxury-card p-6 text-[#1B1F1D] sm:p-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="booking-website">Leave blank</label>
                  <input
                    id="booking-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.honeypot}
                    onChange={(e) => updateField('honeypot', e.target.value)}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="block text-xs font-medium tracking-wider text-[#11302A] uppercase"
                    >
                      Full Name *
                    </label>
                    <input
                      id="booking-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      value={values.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      onBlur={() => handleBlur('fullName')}
                      placeholder="Your full name"
                      aria-invalid={Boolean(errors.fullName)}
                      className="mt-2 h-12 w-full rounded-xl border border-[#6F5C30]/35 bg-[#E3DBCB]/45 px-4 text-base text-[#1B1F1D] placeholder:text-[#1B1F1D]/48 focus:border-[#11302A] focus:outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs text-[#9B2C2C]">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-xs font-medium tracking-wider text-[#11302A] uppercase"
                    >
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="booking-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      value={values.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      onBlur={() => handleBlur('phone')}
                      placeholder="+1 (555) 000-0000"
                      aria-invalid={Boolean(errors.phone)}
                      className="mt-2 h-12 w-full rounded-xl border border-[#6F5C30]/35 bg-[#E3DBCB]/45 px-4 text-base text-[#1B1F1D] placeholder:text-[#1B1F1D]/48 focus:border-[#11302A] focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1.5 text-xs text-[#9B2C2C]">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="booking-email"
                      className="block text-xs font-medium tracking-wider text-[#11302A] uppercase"
                    >
                      Email Address *
                    </label>
                    <input
                      id="booking-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      required
                      value={values.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      onBlur={() => handleBlur('email')}
                      placeholder="name@domain.com"
                      aria-invalid={Boolean(errors.email)}
                      className="mt-2 h-12 w-full rounded-xl border border-[#6F5C30]/35 bg-[#E3DBCB]/45 px-4 text-base text-[#1B1F1D] placeholder:text-[#1B1F1D]/48 focus:border-[#11302A] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-[#9B2C2C]">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-treatment"
                      className="block text-xs font-medium tracking-wider text-[#11302A] uppercase"
                    >
                      Treatment Interest *
                    </label>
                    <select
                      id="booking-treatment"
                      name="treatment"
                      value={values.treatment}
                      onChange={(e) => updateField('treatment', e.target.value)}
                      onBlur={() => handleBlur('treatment')}
                      aria-invalid={Boolean(errors.treatment)}
                      className="mt-2 h-12 w-full rounded-xl border border-[#6F5C30]/35 bg-[#E3DBCB]/45 px-4 text-base text-[#1B1F1D] focus:border-[#11302A] focus:outline-none"
                    >
                      {treatmentOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {errors.treatment && (
                      <p className="mt-1.5 text-xs text-[#9B2C2C]">{errors.treatment}</p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="booking-date"
                      className="block text-xs font-medium tracking-wider text-[#11302A] uppercase"
                    >
                      Preferred Date *
                    </label>
                    <input
                      id="booking-date"
                      name="preferredDate"
                      type="date"
                      min={todayIso}
                      required
                      value={values.preferredDate}
                      onChange={(e) => updateField('preferredDate', e.target.value)}
                      onBlur={() => handleBlur('preferredDate')}
                      aria-invalid={Boolean(errors.preferredDate)}
                      className="mt-2 h-12 w-full rounded-xl border border-[#6F5C30]/35 bg-[#E3DBCB]/45 px-4 text-base text-[#1B1F1D] focus:border-[#11302A] focus:outline-none"
                    />
                    {errors.preferredDate && (
                      <p className="mt-1.5 text-xs text-[#9B2C2C]">{errors.preferredDate}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-time"
                      className="block text-xs font-medium tracking-wider text-[#11302A] uppercase"
                    >
                      Time Window *
                    </label>
                    <select
                      id="booking-time"
                      name="preferredTime"
                      value={values.preferredTime}
                      onChange={(e) => updateField('preferredTime', e.target.value)}
                      onBlur={() => handleBlur('preferredTime')}
                      aria-invalid={Boolean(errors.preferredTime)}
                      className="mt-2 h-12 w-full rounded-xl border border-[#6F5C30]/35 bg-[#E3DBCB]/45 px-4 text-base text-[#1B1F1D] focus:border-[#11302A] focus:outline-none"
                    >
                      {TIME_WINDOWS.map((win) => (
                        <option key={win} value={win}>
                          {win}
                        </option>
                      ))}
                    </select>
                    {errors.preferredTime && (
                      <p className="mt-1.5 text-xs text-[#9B2C2C]">{errors.preferredTime}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-urgency"
                      className="block text-xs font-medium tracking-wider text-[#11302A] uppercase"
                    >
                      How soon? *
                    </label>
                    <select
                      id="booking-urgency"
                      name="urgency"
                      value={values.urgency}
                      onChange={(e) => updateField('urgency', e.target.value)}
                      onBlur={() => handleBlur('urgency')}
                      aria-invalid={Boolean(errors.urgency)}
                      className="mt-2 h-12 w-full rounded-xl border border-[#6F5C30]/35 bg-[#E3DBCB]/45 px-4 text-base text-[#1B1F1D] focus:border-[#11302A] focus:outline-none"
                    >
                      {siteConfig.bookingSection.urgencyOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {errors.urgency && (
                      <p className="mt-1.5 text-xs text-[#9B2C2C]">{errors.urgency}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="block text-xs font-medium tracking-wider text-[#11302A] uppercase"
                  >
                    Notes or Questions (Optional)
                  </label>
                  <textarea
                    id="booking-notes"
                    name="message"
                    rows={3}
                    value={values.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    placeholder="Share any goals, sensitivities, or preferred contact method..."
                    className="mt-2 w-full rounded-xl border border-[#6F5C30]/35 bg-[#E3DBCB]/45 p-4 text-base text-[#1B1F1D] placeholder:text-[#1B1F1D]/48 focus:border-[#11302A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      id="booking-consent"
                      type="checkbox"
                      checked={values.consent}
                      onChange={(e) => updateField('consent', e.target.checked)}
                      onBlur={() => handleBlur('consent')}
                      className="mt-1 h-5 w-5 shrink-0 rounded border-[#6F5C30] accent-[#11302A]"
                    />
                    <span className="text-xs leading-relaxed text-[#1B1F1D]/82">
                      I consent to {siteConfig.clinicName} contacting me regarding this appointment enquiry.
                    </span>
                  </label>
                  {errors.consent && (
                    <p className="mt-1.5 text-xs text-[#9B2C2C]">{errors.consent}</p>
                  )}
                </div>

                <div aria-live="polite" className="min-h-[1.5rem]">
                  {status !== 'idle' && (
                    <div
                      className={`rounded-xl border p-4 text-sm ${
                        status === 'success'
                          ? 'border-[#11302A]/30 bg-[#11302A]/8 text-[#11302A]'
                          : status === 'error'
                            ? 'border-[#9B2C2C]/35 bg-[#9B2C2C]/8 text-[#9B2C2C]'
                            : 'border-[#6F5C30]/35 bg-[#E3DBCB]/60 text-[#11302A]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {status === 'success' && (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        )}
                        <p>{statusMessage}</p>
                      </div>

                      {whatsappFallbackUrl && status !== 'submitting' && (
                        <a
                          href={whatsappFallbackUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary-forest mt-3 inline-flex min-h-[44px] px-5 text-xs"
                        >
                          <MessageCircle className="h-4 w-4 text-[#CDB88A]" aria-hidden="true" />
                          <span>Send Request via WhatsApp</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="btn-primary-forest w-full disabled:opacity-65"
                >
                  {status === 'submitting'
                    ? 'Sending Request...'
                    : 'Request Private Consultation'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
