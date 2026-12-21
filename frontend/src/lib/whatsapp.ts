import type { BookingResponse } from '../types';

/** Builds the pre-filled WhatsApp text. The customer still has to press Send. */
export function buildBookingMessage(b: BookingResponse): string {
  return [
    'Hello Aqua Shine Car Wash, I would like to confirm my booking.',
    '',
    `Booking ID: ${b.bookingCode}`,
    `Name: ${b.customerName}`,
    `Vehicle: ${b.vehicleModel} (${b.registrationNumber})`,
    `Service: ${b.serviceName}`,
    `Date: ${formatDate(b.bookingDate)}`,
    `Time: ${formatTime(b.startTime)} - ${formatTime(b.endTime)}`,
    `Total: ${formatINR(b.price)}`,
  ].join('\n');
}

/** Opens wa.me with a correctly encoded message. Digits only, country code included. */
export function buildWhatsAppLink(number: string, message: string): string {
  const digits = number.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

export function formatDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Converts "14:30" or "14:30:00" to "2:30 PM". */
export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** Today's date in Asia/Kolkata as YYYY-MM-DD (the business timezone). */
export function todayIST(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  return parts;
}

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
