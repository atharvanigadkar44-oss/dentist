import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingWhatsAppMessage,
  formatWhatsAppUrl,
  isClinicOpenNow,
  validateBookingForm,
  type BookingFormValues,
} from './clinicHours';
import { siteConfig } from '../config/siteConfig';

test('isClinicOpenNow detects open weekday hours in clinic timezone', () => {
  // Monday 2026-11-30 15:00 UTC => 10:00 AM America/New_York (EST)
  const mondayMorning = new Date('2026-11-30T15:00:00Z');
  const status = isClinicOpenNow(siteConfig.hours, 'America/New_York', mondayMorning);
  assert.equal(status.isOpen, true);
  assert.equal(status.statusLabel, 'Open now');
  assert.equal(status.detailLabel, 'Closes at 6:00 PM');
});

test('isClinicOpenNow detects closed Sunday and finds Monday opening', () => {
  // Sunday 2026-11-29 17:00 UTC => 12:00 PM America/New_York
  const sundayNoon = new Date('2026-11-29T17:00:00Z');
  const status = isClinicOpenNow(siteConfig.hours, 'America/New_York', sundayNoon);
  assert.equal(status.isOpen, false);
  assert.equal(status.statusLabel, 'Closed now');
  assert.equal(status.detailLabel, 'Opens tomorrow at 9:00 AM');
});

test('validateBookingForm catches missing and invalid fields including urgency', () => {
  const empty: BookingFormValues = {
    fullName: '',
    phone: '123',
    email: 'invalid-email',
    treatment: '',
    preferredDate: '2026-01-01',
    preferredTime: '',
    urgency: '',
    message: '',
    consent: false,
    honeypot: '',
  };
  const result = validateBookingForm(empty, '2026-11-28');
  assert.equal(result.valid, false);
  assert.ok(result.errors.fullName);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.email);
  assert.ok(result.errors.treatment);
  assert.ok(result.errors.preferredDate);
  assert.ok(result.errors.preferredTime);
  assert.ok(result.errors.urgency);
  assert.ok(result.errors.consent);
});

test('validateBookingForm passes valid booking submission with Not sure yet', () => {
  const validValues: BookingFormValues = {
    fullName: 'Clara Bennett',
    phone: '+1 555 234 5678',
    email: 'clara@example.com',
    treatment: 'Not sure yet',
    preferredDate: '2026-12-04',
    preferredTime: 'Morning (9:00 AM – 12:00 PM)',
    urgency: 'Within the next 2 weeks',
    message: 'Interested in a conservative consultation.',
    consent: true,
    honeypot: '',
  };
  const result = validateBookingForm(validValues, '2026-11-28');
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('formatWhatsAppUrl and buildBookingWhatsAppMessage include urgency and encode properly', () => {
  const msg = buildBookingWhatsAppMessage(
    {
      fullName: 'Clara Bennett',
      phone: '+1 555 234 5678',
      email: 'clara@example.com',
      treatment: 'Teeth Whitening',
      preferredDate: '2026-12-04',
      preferredTime: 'Afternoon',
      urgency: 'As soon as possible',
      message: '',
      consent: true,
      honeypot: '',
    },
    'Atelier Clinic'
  );
  assert.match(msg, /Atelier Clinic/);
  assert.match(msg, /Clara Bennett/);
  assert.match(msg, /As soon as possible/);
  const url = formatWhatsAppUrl('+1 (555) 019-2834', msg);
  assert.ok(url.startsWith('https://wa.me/15550192834?text='));
});
