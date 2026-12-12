import type { PublicReservation } from './types';
import { CONTACT } from '@/components/contact/contact-data';
import { CHECK_IN_TIME, CHECK_OUT_TIME } from '@/components/booking/booking-data';

const esc = (s: string) => s.replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');
const day = (iso: string) => iso.replaceAll('-', '');

/** Builds a calendar file (all-day event from check-in to check-out) and downloads it. */
export function downloadCalendarFile(r: PublicReservation) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Grace Suites//Reservation//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${r.reference}@gracesuites`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day(r.checkIn)}`,
    `DTEND;VALUE=DATE:${day(r.checkOut)}`, // end date is exclusive, which is exactly the check-out morning
    `SUMMARY:${esc(`Stay at Grace Suites (${r.suite})`)}`,
    `DESCRIPTION:${esc(`Reservation ${r.reference}. Check-in from ${CHECK_IN_TIME}, check-out by ${CHECK_OUT_TIME}.`)}`,
    `LOCATION:${esc(CONTACT.address)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `grace-suites-${r.reference}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
