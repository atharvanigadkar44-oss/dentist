import type { DayHours } from '../config/siteConfig';

export interface OpenStatusResult {
  isOpen: boolean;
  statusLabel: string;
  detailLabel: string;
}

export interface BookingFormValues {
  fullName: string;
  phone: string;
  email: string;
  treatment: string;
  preferredDate: string;
  preferredTime: string;
  urgency: string;
  message: string;
  consent: boolean;
  honeypot: string;
}

export type BookingFormErrors = Partial<Record<keyof BookingFormValues, string>>;

function parseTimeToMinutes(timeStr: string): number {
  const [hoursStr, minsStr] = timeStr.split(':');
  return Number(hoursStr) * 60 + Number(minsStr);
}

function format12Hour(timeStr: string): string {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${period}`;
}

export function getZonedClockParts(
  now: Date,
  timezone: string
): { dayIndex: number; minutesOfDay: number } {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hourRaw = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const hour = hourRaw === 24 ? 0 : hourRaw;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  return {
    dayIndex: weekdayMap[weekdayStr] ?? 1,
    minutesOfDay: hour * 60 + minute,
  };
}

export function isClinicOpenNow(
  hours: DayHours[],
  timezone: string,
  now: Date = new Date()
): OpenStatusResult {
  const { dayIndex, minutesOfDay } = getZonedClockParts(now, timezone);
  const todayHours = hours.find((h) => h.dayIndex === dayIndex);

  if (todayHours && todayHours.open && todayHours.close) {
    const openMin = parseTimeToMinutes(todayHours.open);
    const closeMin = parseTimeToMinutes(todayHours.close);
    if (minutesOfDay >= openMin && minutesOfDay < closeMin) {
      return {
        isOpen: true,
        statusLabel: 'Open now',
        detailLabel: `Closes at ${format12Hour(todayHours.close)}`,
      };
    }
    if (minutesOfDay < openMin) {
      return {
        isOpen: false,
        statusLabel: 'Closed now',
        detailLabel: `Opens today at ${format12Hour(todayHours.open)}`,
      };
    }
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const nextDayIdx = (dayIndex + offset) % 7;
    const candidate = hours.find((h) => h.dayIndex === nextDayIdx);
    if (candidate && candidate.open) {
      const when = offset === 1 ? 'tomorrow' : candidate.dayLabel;
      return {
        isOpen: false,
        statusLabel: 'Closed now',
        detailLabel: `Opens ${when} at ${format12Hour(candidate.open)}`,
      };
    }
  }

  return {
    isOpen: false,
    statusLabel: 'By appointment',
    detailLabel: 'Contact concierge for availability',
  };
}

export function formatWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanDigits = phoneDigits.replace(/\D/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateBookingField(
  field: keyof BookingFormValues,
  values: BookingFormValues,
  todayIso: string
): string | undefined {
  switch (field) {
    case 'fullName': {
      const trimmed = values.fullName.trim();
      if (!trimmed) return 'Please enter your full name.';
      if (trimmed.length < 2) return 'Please enter at least 2 characters for your name.';
      return undefined;
    }
    case 'phone': {
      const digits = values.phone.replace(/\D/g, '');
      if (!values.phone.trim()) return 'Please provide a phone or WhatsApp number.';
      if (digits.length < 7 || digits.length > 15) {
        return 'Please enter a valid phone number (7–15 digits).';
      }
      return undefined;
    }
    case 'email': {
      const trimmed = values.email.trim();
      if (!trimmed) return 'Please enter your email address.';
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailPattern.test(trimmed)) {
        return 'Please enter a valid email address (for example, name@domain.com).';
      }
      return undefined;
    }
    case 'treatment': {
      if (!values.treatment.trim()) return 'Please select a treatment or "Not sure yet".';
      return undefined;
    }
    case 'preferredDate': {
      if (!values.preferredDate) return 'Please choose a preferred appointment date.';
      if (values.preferredDate < todayIso) {
        return 'Please choose today or a future date.';
      }
      return undefined;
    }
    case 'preferredTime': {
      if (!values.preferredTime.trim()) return 'Please select a preferred time window.';
      return undefined;
    }
    case 'urgency': {
      if (!values.urgency.trim()) return 'Please let us know how soon you would like to be seen.';
      return undefined;
    }
    case 'consent': {
      if (!values.consent) {
        return 'Please confirm consent for the clinic concierge to contact you.';
      }
      return undefined;
    }
    default:
      return undefined;
  }
}

export function validateBookingForm(
  values: BookingFormValues,
  todayIso: string
): { valid: boolean; errors: BookingFormErrors } {
  const fields: Array<keyof BookingFormValues> = [
    'fullName',
    'phone',
    'email',
    'treatment',
    'preferredDate',
    'preferredTime',
    'urgency',
    'consent',
  ];

  const errors: BookingFormErrors = {};
  for (const field of fields) {
    const err = validateBookingField(field, values, todayIso);
    if (err) {
      errors[field] = err;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildBookingWhatsAppMessage(
  values: BookingFormValues,
  clinicName: string
): string {
  const lines = [
    `Hello ${clinicName}, I would like to request an appointment:`,
    `• Name: ${values.fullName.trim()}`,
    `• Treatment: ${values.treatment}`,
    `• Timeframe: ${values.urgency}`,
    `• Preferred Date: ${values.preferredDate}`,
    `• Preferred Time: ${values.preferredTime}`,
    `• Phone: ${values.phone.trim()}`,
    `• Email: ${values.email.trim()}`,
  ];
  if (values.message.trim()) {
    lines.push(`• Notes: ${values.message.trim()}`);
  }
  return lines.join('\n');
}
