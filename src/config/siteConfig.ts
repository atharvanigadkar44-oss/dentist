export interface ClinicStat {
  id: string;
  value: number | null;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  label: string;
}

export interface AdvantageItem {
  id: string;
  title: string;
  description: string;
  iconKey: 'doctor' | 'microscope' | 'plan' | 'comfort' | 'transparent';
}

export interface TreatmentItem {
  id: string;
  title: string;
  shortSubtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  objectPosition?: string;
  durationNote: string;
  chromaAccent: string;
  iconKey: 'cosmetic' | 'whitening' | 'implant' | 'makeover' | 'aligners' | 'rootcanal';
}

export interface TransformationCase {
  id: string;
  label: string;
  treatment: string;
  caption: string;
  beforeImage: string;
  beforeAlt: string;
  afterImage: string;
  afterAlt: string;
  beforeFilter?: string;
  afterFilter?: string;
}

export interface SmileGalleryItem {
  id: string;
  image: string;
  alt: string;
  title: string;
  subtitle: string;
}

export interface ClinicSpaceItem {
  src: string;
  alt: string;
  caption: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  treatment: string;
  sourceLabel: string;
  sourceUrl: string;
  rating: number | null;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface DayHours {
  dayIndex: number; // 0 = Sunday ... 6 = Saturday
  dayLabel: string;
  open: string | null; // "09:00"
  close: string | null; // "18:00"
}

export const siteConfig = {
  clinicName: '[Clinic Name]',
  tagline: 'Private cosmetic & restorative dentistry',
  footerTagline: 'Private dentistry built on clarity, precision, and calm.',

  // REPLACE WITH REAL CLINIC PHOTO — keep same-origin under /public/images/ for WebGL shaders
  images: {
    heroEntrance: {
      src: '/images/clinic-entrance-arch.jpg',
      shotBrief:
        'Exterior or quiet patient arrival archway in natural daylight, warm neutral stone walls, calm reception framing.',
      alt: 'Quiet limestone arrival arch and consultation lounge inside the clinic',
    },
    receptionLounge: {
      src: '/images/clinic-reception-area.jpg',
      shotBrief:
        'Clean reception desk and waiting seating in natural window light with warm wood and neutral stone.',
      alt: 'Private reception desk and calm waiting lounge in neutral tones',
    },
    operatorySuite: {
      src: '/images/operatory-suite.jpg',
      shotBrief:
        'Modern dental operatory and treatment chair, clutter-free countertops, natural daylight and soft neutral lighting.',
      alt: 'Modern sunlit dental treatment suite with ergonomic chair and scanner unit',
    },
    technologyDiagnostics: {
      src: '/images/operatory-suite.jpg',
      shotBrief:
        '3D intraoral optical scanner, digital X-ray arm, or neatly arranged sterile diagnostic instrument tray.',
      alt: 'Clinical treatment suite and digital diagnostic instrumentation',
    },
    dentistPortrait: {
      src: '/images/dentist-portrait.jpg',
      shotBrief:
        'Natural portrait of the principal dentist in tailored clinic attire or crisp white coat under soft daylight.',
      alt: 'Portrait of [Dr. Full Name] in clinic attire inside the consultation room',
    },
    patientBefore: {
      src: '/images/patient-smile-before.jpg',
      shotBrief:
        'Consented patient smile before care in neutral daylight, natural unretouched skin and enamel texture.',
      alt: 'Consented patient photograph prior to restorative smile care',
    },
    patientAfter: {
      src: '/images/patient-smile-after.jpg',
      shotBrief:
        'Consented patient smile after care in matching natural lighting, subtle realistic enamel translucency.',
      alt: 'Consented patient photograph following conservative restorative care',
    },
    dentistPatternMask: {
      src: '/images/pattern-tooth.svg',
      shotBrief: 'Subtle tileable champagne SVG line pattern used exclusively inside the dentist ProfileCard foil.',
      alt: 'Subtle monogram line pattern',
    },
    clinicMonogram: {
      src: '/images/clinic-mark.svg',
      shotBrief: 'Clinic monogram emblem for navbar and ProfileCard avatar badge.',
      alt: 'Clinic monogram emblem',
    },
  },

  address: {
    line1: '[Street Address, Suite 200]',
    line2: '[City, State / Postal Code]',
    fullText: '[Street Address, Suite 200], [City, State / Postal Code]',
    directionsUrl: 'https://maps.google.com/?q=[Street+Address+City]',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=New%20York&t=&z=14&ie=UTF8&iwloc=&output=embed',
  },

  contact: {
    phoneDisplay: '+1 (555) 019-2834',
    phoneHref: 'tel:+15550192834',
    whatsappDigits: '15550192834',
    whatsappDefaultText: 'Hello, I would like to enquire about a dental consultation.',
    email: 'concierge@example-clinic.com',
  },

  timezone: 'America/New_York',
  hours: [
    { dayIndex: 1, dayLabel: 'Monday', open: '09:00', close: '18:00' },
    { dayIndex: 2, dayLabel: 'Tuesday', open: '09:00', close: '18:00' },
    { dayIndex: 3, dayLabel: 'Wednesday', open: '09:00', close: '18:00' },
    { dayIndex: 4, dayLabel: 'Thursday', open: '09:00', close: '18:00' },
    { dayIndex: 5, dayLabel: 'Friday', open: '09:00', close: '17:00' },
    { dayIndex: 6, dayLabel: 'Saturday', open: '09:30', close: '14:00' },
    { dayIndex: 0, dayLabel: 'Sunday', open: null, close: null },
  ] as DayHours[],

  hero: {
    badge: 'Advanced Cosmetic Dentistry',
    headlinePrefix: 'Where',
    headlineAccent: 'Exceptional',
    headlineSuffix: 'Smiles Begin.',
    rotatingPrefix: 'Dentistry for',
    rotatingPhrases: ['Natural Smiles', 'Lasting Confidence', 'Exceptional Care'],
    description:
      'Calm, precise restorative and cosmetic care tailored around long-term oral health, transparent clinical guidance, and private appointment-only suites.',
    primaryCta: 'Book Appointment',
    secondaryCta: 'Explore Treatments',
    trustLine: 'Private consultations. Clear plans. Unhurried care.',
    floatingCardTitle: 'Private Suites',
    floatingCardSubtitle: '[Single-patient appointments]',
    image: '/images/clinic-entrance-arch.jpg',
    imageAlt: 'Quiet curved architectural entrance inside the private dental practice',
  },

  stats: [
    {
      id: 'years',
      // REPLACE WITH VERIFIED NUMBER
      value: 15,
      suffix: '+',
      label: 'Years of Clinical Practice',
    },
    {
      id: 'patients',
      // REPLACE WITH VERIFIED NUMBER
      value: 4200,
      suffix: '+',
      label: 'Patients Cared For',
    },
    {
      id: 'treatments',
      // REPLACE WITH VERIFIED NUMBER
      value: 6,
      suffix: '',
      label: 'Core Clinical Disciplines',
    },
    {
      id: 'rating',
      // REPLACE WITH VERIFIED NUMBER
      value: 4.9,
      decimals: 1,
      suffix: ' / 5',
      label: 'Verified Patient Feedback',
    },
  ] as ClinicStat[],

  credentials: [
    '[Dental Council registration no.]',
    '[Association membership]',
    '[Accreditation placeholder]',
  ],

  about: {
    eyebrow: 'Our Philosophy',
    statement:
      'Private dentistry should feel calm, clear, and unhurried—guided by conservative preservation and quiet clinical precision.',
    paragraphs: [
      'From acoustic insulation and neutral daylight to unhurried 60-minute assessments, every aspect of our clinic is arranged to put you at ease before treatment is even discussed.',
      'We combine digital diagnostics, careful visual walkthroughs, and straightforward written plans so you understand every clinical option and fee before deciding how to proceed.',
    ],
    mainImage: '/images/clinic-reception-area.jpg',
    mainImageAlt: 'Calm clinic reception desk and neutral timber waiting seating',
    secondaryImage: '/images/operatory-suite.jpg',
    secondaryImageAlt: 'Clean modern treatment room with natural daylight and ergonomic chair',
    pillars: [
      {
        id: 'conservative',
        title: 'Enamel Preservation',
        detail: 'Thoughtful preparation protocols designed to safeguard natural tooth structure.',
      },
      {
        id: 'diagnostic',
        title: 'Digital Diagnostics',
        detail: 'Optical 3D scanning and visual reviews so findings are easy to see and understand.',
      },
      {
        id: 'unhurried',
        title: 'Unhurried Pacing',
        detail: 'Single-patient scheduling with comfortable transitions and zero crowded waiting areas.',
      },
    ],
    galleryStripTitle: 'Step inside',
    galleryItems: [
      { src: '/images/clinic-entrance-arch.jpg', alt: 'Quiet architectural arrival hallway' },
      { src: '/images/clinic-reception-area.jpg', alt: 'Neutral stone reception and seating' },
      { src: '/images/operatory-suite.jpg', alt: 'Clean modern dental operatory suite' },
      { src: '/images/dentist-portrait.jpg', alt: 'Lead clinician in private studio coat' },
      { src: '/images/patient-smile-after.jpg', alt: 'Consented natural smile contour study' },
      { src: '/images/clinic-reception-area.jpg', alt: 'Private consultation lounge corner' },
      { src: '/images/operatory-suite.jpg', alt: 'Digital scanner and treatment suite' },
      { src: '/images/clinic-entrance-arch.jpg', alt: 'Softly lit reception archway' },
    ],
  },

  whyChooseUs: {
    eyebrow: 'Why Choose Us',
    title: 'Precision Care Without the Rush',
    typingPrefix: 'A clinic built around ',
    typingPhrases: ['your comfort.', 'clear explanations.', 'lasting care.'],
    techImage: '/images/operatory-suite.jpg',
    techImageAlt: 'Modern dental operatory and digital diagnostic unit in natural light',
    advantages: [
      {
        id: 'professionals',
        title: 'Experienced dental professionals',
        description: 'Qualified clinicians. Details on request.',
        iconKey: 'doctor',
      },
      {
        id: 'technology',
        title: 'Advanced dental technology',
        description: 'Modern diagnostics and equipment. [List verified equipment]',
        iconKey: 'microscope',
      },
      {
        id: 'personalized',
        title: 'Personalized treatment plans',
        description: 'A plan built around your goals and health.',
        iconKey: 'plan',
      },
      {
        id: 'comfort',
        title: 'Comfortable patient experience',
        description: 'Unhurried appointments in a calm setting.',
        iconKey: 'comfort',
      },
      {
        id: 'transparent',
        title: 'Transparent treatment information',
        description: 'Options and costs explained before you decide.',
        iconKey: 'transparent',
      },
    ] as AdvantageItem[],
  },

  treatmentsSection: {
    eyebrow: 'Treatments',
    title: 'Focused Clinical & Cosmetic Care',
    intro:
      'Every procedure starts with clear diagnostics, honest discussion of alternatives, and biocompatible materials chosen for long-term stability.',
    listHint: 'Select a treatment to see details',
    galleryTitle: 'Treatment Gallery',
    items: [
      {
        id: 'cosmetic-dentistry',
        title: 'Cosmetic Dentistry',
        shortSubtitle: 'Veneers, edge bonding & contour refinement',
        description:
          'Conservative porcelain veneers and additive composite artistry crafted to balance tooth proportions, shade, and natural surface texture.',
        image: '/images/patient-smile-after.jpg',
        imageAlt: 'Consented natural porcelain and edge bonding outcome in neutral light',
        objectPosition: 'center center',
        durationNote: 'Digital preview before any tooth preparation',
        chromaAccent: '#C9B07C',
        iconKey: 'cosmetic',
      },
      {
        id: 'teeth-whitening',
        title: 'Teeth Whitening',
        shortSubtitle: 'Controlled brightening & desensitising care',
        description:
          'Clinician-supervised brightening and custom tray protocols calibrated to lift intrinsic and surface discolouration gently.',
        image: '/images/patient-smile-before.jpg',
        imageAlt: 'Natural enamel shade assessment prior to clinical brightening',
        objectPosition: 'center center',
        durationNote: '60 min in-clinic or guided home trays',
        chromaAccent: '#8FA89A',
        iconKey: 'whitening',
      },
      {
        id: 'dental-implants',
        title: 'Dental Implants',
        shortSubtitle: 'Guided root replacement & ceramic crowns',
        description:
          '3D-planned titanium or ceramic implant restorations designed to restore comfortable chewing function and natural gum contours.',
        image: '/images/operatory-suite.jpg',
        imageAlt: 'Modern dental operatory equipped for guided implant planning',
        objectPosition: 'center center',
        durationNote: 'Staged surgical & prosthetic timeline',
        chromaAccent: '#B58F6B',
        iconKey: 'implant',
      },
      {
        id: 'smile-makeovers',
        title: 'Smile Makeovers',
        shortSubtitle: 'Coordinated restorative & aesthetic planning',
        description:
          'Multi-disciplinary care harmonising bite alignment, gum symmetry, enamel shade, and durable ceramic restorations.',
        image: '/images/dentist-portrait.jpg',
        imageAlt: 'Principal clinician planning a bespoke smile rehabilitation',
        objectPosition: 'center 22%',
        durationNote: 'Comprehensive diagnostic mock-up phase',
        chromaAccent: '#9DB4B0',
        iconKey: 'makeover',
      },
      {
        id: 'clear-aligners',
        title: 'Clear Aligners',
        shortSubtitle: 'Discreet digital orthodontic movement',
        description:
          'Removable clear trays planned from 3D optical scans to refine crowding, spacing, and bite balance with predictable reviews.',
        image: '/images/clinic-reception-area.jpg',
        imageAlt: 'Calm private lounge for aligner check-ups and scan reviews',
        objectPosition: 'center center',
        durationNote: 'In-clinic and periodic digital progress checks',
        chromaAccent: '#A3A27A',
        iconKey: 'aligners',
      },
      {
        id: 'root-canal-treatment',
        title: 'Root Canal Treatment',
        shortSubtitle: 'Gentle endodontic tooth preservation',
        description:
          'Precision endodontic therapy under effective local anaesthesia focused on relieving discomfort and preserving your natural tooth.',
        image: '/images/clinic-entrance-arch.jpg',
        imageAlt: 'Quiet clinical entrance engineered for calm comfort care',
        objectPosition: 'center 35%',
        durationNote: 'Calm single or dual-visit endodontic care',
        chromaAccent: '#C8B79A',
        iconKey: 'rootcanal',
      },
    ] as TreatmentItem[],
  },

  transformationSection: {
    eyebrow: 'Smile Transformation',
    title: 'Measured Restorative Detail',
    intro:
      'Explore documented treatment comparisons. Drag the divider or use left and right arrow keys to inspect before and after balance.',
    disclaimer: 'Results vary by patient. Photos published with patient consent.',
    cases: [
      {
        id: 'case-cosmetic',
        label: 'Case 01 · Cosmetic Dentistry',
        treatment: 'Cosmetic Dentistry & Edge Refinement',
        caption: 'Case 01: Minimal-prep enamel contour balancing and natural shade integration.',
        beforeImage: '/images/patient-smile-before.jpg',
        beforeAlt: 'Before cosmetic dentistry photograph showing natural wear and uneven edges',
        afterImage: '/images/patient-smile-after.jpg',
        afterAlt: 'After cosmetic dentistry photograph showing balanced enamel proportions',
      },
      {
        id: 'case-whitening',
        label: 'Case 02 · Teeth Whitening',
        treatment: 'Enamel Conditioning & Whitening',
        caption: 'Case 02: Staged mineral desensitising and controlled shade calibration.',
        beforeImage: '/images/patient-smile-before.jpg',
        beforeAlt: 'Before whitening photograph in neutral clinical light',
        afterImage: '/images/patient-smile-after.jpg',
        afterAlt: 'After whitening photograph showing calm natural enamel brightness',
        beforeFilter: 'saturate(0.92) brightness(0.95)',
        afterFilter: 'brightness(1.03) contrast(1.02)',
      },
      {
        id: 'case-aligners',
        label: 'Case 03 · Clear Aligners',
        treatment: 'Clear Aligners + Micro-Bonding',
        caption: 'Case 03: Arch alignment followed by conservative additive edge polishing.',
        beforeImage: '/images/patient-smile-before.jpg',
        beforeAlt: 'Before orthodontic alignment and subtle composite smoothing',
        afterImage: '/images/patient-smile-after.jpg',
        afterAlt: 'After orthodontic alignment and balanced incisal line',
        beforeFilter: 'contrast(0.98) sepia(0.08)',
        afterFilter: 'contrast(1.03)',
      },
    ] as TransformationCase[],
  },

  smileGallery: {
    eyebrow: 'Smile Gallery',
    title: 'Real Moments & Patient Studies',
    intro:
      'A calm visual record of consultation days, clinical craft, and consented patient smiles.',
    disclaimer: 'Photos published with patient consent. Results vary by patient.',
    items: [
      {
        id: 'sg-1',
        image: '/images/patient-smile-after.jpg',
        alt: 'Consented patient smile study after conservative cosmetic care',
        title: 'Consultation day',
        subtitle: '[Placeholder: replace with consented patient photo]',
      },
      {
        id: 'sg-2',
        image: '/images/operatory-suite.jpg',
        alt: 'Clean modern operatory prepared for a smile design scan',
        title: 'Digital planning suite',
        subtitle: '[Placeholder: replace with clinic scan session photo]',
      },
      {
        id: 'sg-3',
        image: '/images/patient-smile-before.jpg',
        alt: 'Pre-treatment smile assessment in natural daylight',
        title: 'Enamel assessment',
        subtitle: '[Placeholder: replace with consented patient photo]',
      },
      {
        id: 'sg-4',
        image: '/images/dentist-portrait.jpg',
        alt: 'Dentist preparing digital consultation notes',
        title: 'Clinician review',
        subtitle: '[Placeholder: replace with dentist consultation photo]',
      },
      {
        id: 'sg-5',
        image: '/images/clinic-reception-area.jpg',
        alt: 'Warm neutral reception and private seating',
        title: 'Arrival lounge',
        subtitle: '[Placeholder: replace with real clinic photo]',
      },
      {
        id: 'sg-6',
        image: '/images/clinic-entrance-arch.jpg',
        alt: 'Quiet architectural corridor leading to private treatment rooms',
        title: 'Quiet corridor',
        subtitle: '[Placeholder: replace with real clinic photo]',
      },
      {
        id: 'sg-7',
        image: '/images/patient-smile-after.jpg',
        alt: 'Consented patient follow-up review in daylight',
        title: 'Follow-up review',
        subtitle: '[Placeholder: replace with consented patient photo]',
      },
      {
        id: 'sg-8',
        image: '/images/operatory-suite.jpg',
        alt: 'Ergonomic dental chair and clean instrument tray setup',
        title: 'Afternoon preparation',
        subtitle: '[Placeholder: replace with sterilisation/tray photo]',
      },
    ] as SmileGalleryItem[],
  },

  dentist: {
    eyebrow: 'Meet the Dentist',
    name: '[Dr. Full Name]',
    specialisationTitle: '[Specialisation]',
    handle: '[clinicname]',
    status: '[Accepting new patients]',
    role: 'Principal Cosmetic & Restorative Clinician',
    qualifications: [
      '[DDS / BDS / DMD — University Placeholder]',
      '[Postgraduate Training in Restorative & Aesthetic Dentistry]',
      '[Dental Council Registration No. Placeholder]',
    ],
    specialisations: [
      'Conservative Porcelain Veneers',
      'Guided Dental Implants',
      'Digital Smile Planning',
    ],
    bio: [
      'With a focus on biomimetic tooth preservation and restorative prosthodontics, [Dr. Full Name] leads [Clinic Name] around calm, single-patient consultations and clear diagnostic communication.',
      'Each visit allows ample time to review digital scans together, answer questions honestly, and design a phased plan tailored to long-term function as well as natural aesthetics.',
    ],
    portrait: '/images/dentist-portrait.jpg',
    portraitAlt: 'Portrait of [Dr. Full Name] in clinic attire inside the consultation suite',
    iconPatternUrl: '/images/pattern-tooth.svg',
    miniAvatarUrl: '/images/clinic-mark.svg',
  },

  insideClinic: {
    eyebrow: 'A look inside',
    title: 'Calm Clinical Architecture',
    ctaLabel: 'Book a visit',
    spaces: [
      {
        src: '/images/clinic-entrance-arch.jpg',
        alt: 'Private clinic entrance archway with natural limestone walls',
        caption: 'Arrival Archway — Quiet private entry away from street noise.',
      },
      {
        src: '/images/clinic-reception-area.jpg',
        alt: 'Neutral reception desk and fluted timber consultation seating',
        caption: 'Reception & Concierge — Discreet check-in without crowded waiting rooms.',
      },
      {
        src: '/images/operatory-suite.jpg',
        alt: 'Sunlit treatment suite with modern ergonomic dental chair',
        caption: 'Operatory Suite — Daylight-calibrated lighting for accurate shade matching.',
      },
      {
        src: '/images/dentist-portrait.jpg',
        alt: 'Private dentist consultation room for reviewing scans',
        caption: 'Consultation Room — Unhurried visual walkthroughs of 3D scans and plans.',
      },
      {
        src: '/images/patient-smile-after.jpg',
        alt: 'Natural daylight studio for clinical shade documentation',
        caption: 'Photography Studio — Standardised daylight calibration for case planning.',
      },
      {
        src: '/images/operatory-suite.jpg',
        alt: 'Clean sterilisation and instrument preparation zone',
        caption: 'Clinical Precision — Neatly prepared single-patient instrument trays.',
      },
      {
        src: '/images/clinic-reception-area.jpg',
        alt: 'Quiet patient lounge corner before consultation',
        caption: 'Patient Lounge — Acoustic calm designed to settle nerves before your visit.',
      },
    ] as ClinicSpaceItem[],
  },

  testimonialsSection: {
    eyebrow: 'Patient Perspectives',
    title: 'Words From Our Suites',
    featuredQuote:
      '“[Replace with verified patient review — unhurried explanations, a quiet treatment room, and natural results with zero pressure.]”',
    featuredAttribution: '[Verified Patient Initials] · Cosmetic Dentistry',
    items: [
      {
        id: 'rev-1',
        quote:
          '[Replace with verified patient review covering consultation clarity, suite comfort, and thoughtful aftercare follow-up.]',
        author: '[Patient Name / Initials]',
        treatment: 'Cosmetic Dentistry',
        sourceLabel: 'Google Review',
        sourceUrl: '#testimonials',
        rating: null,
      },
      {
        id: 'rev-2',
        quote:
          '[Replace with verified patient review describing calm pacing, gentle anaesthesia, and clear written fees.]',
        author: '[Patient Name / Initials]',
        treatment: 'Clear Aligners',
        sourceLabel: 'Google Review',
        sourceUrl: '#testimonials',
        rating: null,
      },
      {
        id: 'rev-3',
        quote:
          '[Replace with verified patient review noting attentive clinician communication and stable restorative comfort.]',
        author: '[Patient Name / Initials]',
        treatment: 'Dental Implants',
        sourceLabel: 'Google Review',
        sourceUrl: '#testimonials',
        rating: null,
      },
    ] as TestimonialItem[],
  },

  journey: {
    eyebrow: 'Patient Journey',
    title: 'Your visit, made simple',
    steps: [
      {
        number: '01',
        title: 'Book your consultation',
        description:
          'Request a date and window online or message our concierge directly on WhatsApp.',
        image: '/images/clinic-entrance-arch.jpg',
        alt: 'Quiet private entrance leading to reception',
      },
      {
        number: '02',
        title: 'Meet your dentist',
        description:
          'Sit down for an unhurried conversation, gentle clinical exam, and 3D digital scan.',
        image: '/images/dentist-portrait.jpg',
        alt: 'Consultation conversation with the principal dentist',
      },
      {
        number: '03',
        title: 'Receive a personalised treatment plan',
        description:
          'Review written options, timelines, and confirmed treatment fees in clear language.',
        image: '/images/clinic-reception-area.jpg',
        alt: 'Calm consultation table for reviewing your treatment plan',
      },
      {
        number: '04',
        title: 'Begin your treatment',
        description:
          'Proceed at your comfort pace in our sunlit operatory with dedicated clinician follow-up.',
        image: '/images/operatory-suite.jpg',
        alt: 'Clean modern treatment suite prepared for patient care',
      },
    ],
  },

  faqs: [
    {
      id: 'faq-consultation',
      question: 'What happens during my initial consultation?',
      answer:
        'Your first visit runs 45 to 60 minutes. We discuss your priorities, perform a thorough oral and gum assessment, capture digital photographs and a 3D optical scan, and explain suitable paths without sales pressure.',
    },
    {
      id: 'faq-costs',
      question: 'How are treatment costs shared and confirmed?',
      answer:
        'Because every clinical baseline differs, exact fees are confirmed after consultation in a clear written plan itemising each stage and material option before you decide.',
    },
    {
      id: 'faq-comfort',
      question: 'How do you manage comfort and dental anxiety?',
      answer:
        'Appointments are paced for one patient at a time in quiet suites. We use topical numbing gel before buffered local anaesthesia and discuss clinician-guided relaxation options during assessment.',
    },
    {
      id: 'faq-recovery',
      question: 'What does recovery look like after treatment?',
      answer:
        'Downtime varies by procedure—whitening and aligner scans involve zero downtime, while implant or endodontic visits carry straightforward soft-diet and written aftercare instructions.',
    },
    {
      id: 'faq-procedures',
      question: 'Will cosmetic restorations look natural rather than overly bright?',
      answer:
        'Yes. We calibrate shade and surface micro-texture in natural daylight so porcelain veneers, crowns, and bonding blend seamlessly with neighbouring teeth.',
    },
    {
      id: 'faq-payments',
      question: 'Do you support dental insurance or staged payment options?',
      answer:
        'Our concierge provides itemised documentation for out-of-network reimbursement claims. Flexible payment options: [confirm with clinic] once your treatment plan is confirmed.',
    },
    {
      id: 'faq-emergency',
      question: 'Can I request an urgent visit for sudden discomfort or a chipped tooth?',
      answer:
        'We hold dedicated daily windows for urgent concerns. Please telephone reception or message WhatsApp so our team can advise the earliest available appointment.',
    },
  ] as FaqItem[],

  bookingSection: {
    eyebrow: 'Private Appointments',
    headlinePrefix: 'Your best smile starts with',
    headlineAccent: 'one',
    headlineSuffix: 'appointment.',
    typingPrefix: 'Book a consultation for ',
    typingPhrases: [
      'a smile makeover.',
      'dental implants.',
      'clear aligners.',
      'a routine check-up.',
    ],
    reassurance:
      'No obligation · Concierge confirms your preferred window within one business day.',
    paymentNote: 'Flexible payment options: [confirm with clinic]',
    urgencyOptions: [
      'As soon as possible',
      'Within the next 2 weeks',
      'Within 1–2 months',
      'Just planning ahead',
    ],
  },

  socialLinks: [
    { label: 'Instagram', href: 'https://instagram.com/' },
    { label: 'LinkedIn', href: 'https://linkedin.com/' },
  ],

  legalNote:
    'Medical disclaimer: Content on this website provides general educational information and does not replace an in-person clinical examination. Treatment suitability and outcomes vary by individual.',
};
