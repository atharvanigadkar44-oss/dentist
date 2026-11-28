# Private Dental Clinic Website

A calm, editorial single-page website for a private cosmetic and restorative dental practice built with React, TypeScript, Tailwind CSS, GSAP, OGL, and React Bits components.

## Setup

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Run booking & hours unit tests:

```bash
npx --yes tsx --test src/utils/clinicHours.test.ts
```

## Editing Clinic Content

All editable clinic copy, contact details, hours, credentials, statistics, advantages, treatments, testimonials, FAQs, and image mappings live in one file:

- `src/config/siteConfig.ts`

Replace every bracketed placeholder (`[Clinic Name]`, `[Dr. Full Name]`, `[Dental Council registration no.]`, verified numbers, and reviews) with real practice details before launch.

## Placing Real Clinic Photography

Keep all clinic photographs **same-origin** inside `public/images/` (required for WebGL shaders in `HalftoneReveal`, `DitherVeil`, and `FlexCarousel`). Replace the placeholder assets in `public/images/` and update paths/alt text in `siteConfig.images`:

| Filename | Recommended Subject / Shot Brief |
| --- | --- |
| `public/images/clinic-entrance-arch.jpg` | Quiet patient arrival hallway or reception exterior in natural daylight, warm neutral stone walls. |
| `public/images/clinic-reception-area.jpg` | Clean reception desk and waiting seating in soft window light with natural timber and stone. |
| `public/images/operatory-suite.jpg` | Modern dental operatory, treatment chair, or 3D intraoral optical scanner in neutral lighting. |
| `public/images/dentist-portrait.jpg` | Natural portrait of the principal dentist in tailored clinic attire or crisp white coat. |
| `public/images/patient-smile-before.jpg` | Consented pre-treatment patient smile photograph in neutral daylight without heavy retouching. |
| `public/images/patient-smile-after.jpg` | Consented post-treatment patient smile photograph in matching natural daylight. |

For optimal performance, provide matching natural aspect ratios and keep consistent warm-neutral daylight grading.

## Booking Form Endpoint

Set `VITE_FORM_ENDPOINT` in your `.env` (for example, a Formspree endpoint):

```env
VITE_FORM_ENDPOINT="https://formspree.io/f/your-form-id"
```

When `VITE_FORM_ENDPOINT` is not configured, the booking form validates inputs client-side and generates a prefilled WhatsApp concierge link as a fallback.
