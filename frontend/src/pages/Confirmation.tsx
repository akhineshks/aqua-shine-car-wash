import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, MessageCircle, AlertTriangle } from 'lucide-react';
import { api } from '../lib/api';
import { buildBookingMessage, buildWhatsAppLink, formatDate, formatINR, formatTime } from '../lib/whatsapp';
import type { BookingOptions, BookingResponse } from '../types';

export default function Confirmation() {
  const location = useLocation();
  const booking = location.state as BookingResponse | null;
  const [options, setOptions] = useState<BookingOptions | null>(null);

  useEffect(() => {
    api.getBookingOptions().then(setOptions).catch(() => undefined);
  }, []);

  if (!booking) {
    return (
      <section className="mx-auto max-w-xl px-6 py-32 text-center">
        <h1 className="text-2xl font-bold text-white">No booking to show</h1>
        <p className="mt-3 text-slate-400">
          Your confirmation is shown right after you book. If you have a booking ID, keep it safe and contact us.
        </p>
        <Link to="/book" className="btn-primary mt-8">Make a booking</Link>
      </section>
    );
  }

  const message = buildBookingMessage(booking);
  const whatsappNumber = options?.whatsappNumber ?? '';
  const link = whatsappNumber ? buildWhatsAppLink(whatsappNumber, message) : '';

  return (
    <section className="mx-auto max-w-2xl px-6 py-20">
      <div className="card text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-cyan" />
        <h1 className="mt-4 text-3xl font-bold text-white">Booking Received</h1>
        <p className="mt-2 text-slate-400">Your booking is saved. Please send the confirmation on WhatsApp to lock it in.</p>

        <div className="mt-8 rounded-xl border border-cyan/30 bg-cyan/10 p-5">
          <p className="text-xs uppercase tracking-widest text-slate-400">Booking ID</p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-cyan">{booking.bookingCode}</p>
        </div>

        <dl className="mt-8 grid gap-4 text-left sm:grid-cols-2">
          <Row label="Name" value={booking.customerName} />
          <Row label="Vehicle" value={`${booking.vehicleModel} · ${booking.registrationNumber}`} />
          <Row label="Service" value={booking.serviceName} />
          <Row label="Date" value={formatDate(booking.bookingDate)} />
          <Row label="Time" value={`${formatTime(booking.startTime)} – ${formatTime(booking.endTime)}`} />
          <Row label="Total" value={formatINR(booking.price)} />
        </dl>

        {options?.whatsappIsPlaceholder && (
          <p className="mt-8 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-left text-sm text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            Admin note: the business WhatsApp number is still a placeholder. Set it in the admin dashboard before going live.
          </p>
        )}

        {link ? (
          <a href={link} target="_blank" rel="noopener noreferrer" className="btn-primary mt-8 w-full sm:w-auto">
            <MessageCircle className="h-5 w-5" /> Send Confirmation on WhatsApp
          </a>
        ) : (
          <p className="mt-8 text-sm text-slate-500">Loading WhatsApp link…</p>
        )}
        <p className="mt-4 text-xs text-slate-500">
          WhatsApp opens with your booking details filled in. Your booking is only confirmed once you press Send in WhatsApp.
        </p>
        <Link to="/" className="btn-ghost mt-8">Back to home</Link>
      </div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-slate-500">{label}</dt>
      <dd className="mt-1 text-white">{value}</dd>
    </div>
  );
}
