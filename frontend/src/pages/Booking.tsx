import type { ReactNode } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Car, Check, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { formatDate, formatINR, formatTime, toIsoDate, todayIST } from '../lib/whatsapp';
import type { BookingOptions, BookingRequest, CarService, VehicleTypeOption } from '../types';

const STEPS = ['Vehicle', 'Service', 'Date', 'Time', 'Details', 'Confirm'];
const MAX_DAYS_AHEAD = 60;
const REG_PATTERN = /^[A-Z]{2}\s?\d{1,2}\s?[A-Z]{1,3}\s?\d{1,4}$/i;
const MOBILE_PATTERN = /^[6-9]\d{9}$/;

interface Details {
  customerName: string;
  mobile: string;
  whatsappNumber: string;
  vehicleModel: string;
  registrationNumber: string;
  instructions: string;
}

const emptyDetails: Details = {
  customerName: '',
  mobile: '',
  whatsappNumber: '',
  vehicleModel: '',
  registrationNumber: '',
  instructions: '',
};

/** Strips spaces, dashes and a leading +91 so the 10-digit number can be checked. */
function normalizePhone(value: string): string {
  let digits = value.replace(/[\s-]/g, '');
  if (digits.startsWith('+91')) digits = digits.slice(3);
  else if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2);
  return digits;
}

function validateDetails(d: Details): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = d.customerName.trim();
  if (name.length < 2 || name.length > 80) errors.customerName = 'Enter your full name (2 to 80 characters).';
  if (!MOBILE_PATTERN.test(normalizePhone(d.mobile))) errors.mobile = 'Enter a valid 10-digit Indian mobile number.';
  if (!MOBILE_PATTERN.test(normalizePhone(d.whatsappNumber)))
    errors.whatsappNumber = 'Enter the 10-digit WhatsApp number you use.';
  const model = d.vehicleModel.trim();
  if (model.length < 2 || model.length > 60) errors.vehicleModel = 'Enter your vehicle model, for example Honda City.';
  if (!REG_PATTERN.test(d.registrationNumber.trim()))
    errors.registrationNumber = 'Enter a valid registration number, for example KL 07 AB 1234.';
  if (d.instructions.length > 500) errors.instructions = 'Instructions must be 500 characters or fewer.';
  return errors;
}

export default function Booking() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [options, setOptions] = useState<BookingOptions | null>(null);
  const [services, setServices] = useState<CarService[]>([]);
  const [loadError, setLoadError] = useState('');

  const [step, setStep] = useState(0);
  const [vehicle, setVehicle] = useState<VehicleTypeOption | null>(null);
  const [service, setService] = useState<CarService | null>(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState<string[] | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [startTime, setStartTime] = useState('');
  const [details, setDetails] = useState<Details>(emptyDetails);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const today = todayIST();
  const maxDate = useMemo(() => {
    const d = new Date(`${today}T00:00:00`);
    d.setDate(d.getDate() + MAX_DAYS_AHEAD);
    return toIsoDate(d);
  }, [today]);

  useEffect(() => {
    Promise.all([api.getBookingOptions(), api.getServices()])
      .then(([opts, svcs]) => {
        setOptions(opts);
        const active = svcs.filter((s) => s.active);
        setServices(active);
        const preselected = Number(searchParams.get('service'));
        const match = active.find((s) => s.id === preselected);
        if (match) {
          setService(match);
          setStep(0);
        }
      })
      .catch((e: Error) => setLoadError(e.message));
    // Load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch real availability whenever the date or service changes.
  useEffect(() => {
    if (!date || !service) return;
    let cancelled = false;
    setSlotsLoading(true);
    setSlots(null);
    setStartTime('');
    api
      .getAvailability(date, service.id)
      .then((res) => !cancelled && setSlots(res.slots))
      .catch((e: Error) => !cancelled && setSubmitError(e.message))
      .finally(() => !cancelled && setSlotsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [date, service]);

  const price = vehicle && service ? Math.round(service.priceInr * vehicle.priceMultiplier) : 0;

  function isWorkingDay(isoDate: string): boolean {
    if (!options) return true;
    const dayName = new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
    return options.workingDays.includes(dayName.slice(0, 3));
  }

  function canAdvance(): boolean {
    if (step === 0) return !!vehicle;
    if (step === 1) return !!service;
    if (step === 2) return !!date && isWorkingDay(date);
    if (step === 3) return !!startTime;
    return true;
  }

  function next() {
    if (!canAdvance()) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  async function submit() {
    if (!vehicle || !service || !date || !startTime) return;
    const validation = validateDetails(details);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const body: BookingRequest = {
      serviceId: service.id,
      vehicleType: vehicle.code,
      vehicleModel: details.vehicleModel.trim(),
      registrationNumber: details.registrationNumber.trim().toUpperCase(),
      customerName: details.customerName.trim(),
      mobile: normalizePhone(details.mobile),
      whatsappNumber: normalizePhone(details.whatsappNumber),
      bookingDate: date,
      startTime,
      instructions: details.instructions.trim() || undefined,
    };

    setSubmitting(true);
    setSubmitError('');
    try {
      const booking = await api.createBooking(body);
      navigate('/booking/confirmed', { state: booking });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        // Someone else took the slot. Refresh the list and send the customer back to pick a time.
        setSubmitError(err.message);
        setStep(3);
        setStartTime('');
        setSlots(null);
        api.getAvailability(date, service.id).then((r) => setSlots(r.slots)).catch(() => undefined);
      } else if (err instanceof ApiError && Object.keys(err.fieldErrors).length > 0) {
        setErrors(err.fieldErrors);
        setSubmitError('Please correct the highlighted fields.');
      } else {
        setSubmitError(err instanceof Error ? err.message : 'Booking failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loadError) {
    return <p className="px-6 py-24 text-center text-red-400">{loadError}</p>;
  }
  if (!options) {
    return (
      <div className="grid place-items-center py-40 text-slate-400">
        <Loader2 className="h-8 w-8 animate-spin text-cyan" />
        <p className="mt-4">Loading booking options…</p>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-center text-3xl font-bold text-white md:text-4xl">Book Your Wash</h1>

      {/* Progress */}
      <ol className="mt-10 flex items-center justify-between gap-2" aria-label="Booking progress">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 flex-col items-center gap-2">
            <span
              className={`grid h-9 w-9 place-items-center rounded-full border text-sm font-semibold transition ${
                i <= step ? 'border-cyan bg-cyan/20 text-cyan' : 'border-white/20 text-slate-500'
              }`}
            >
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={`hidden text-xs sm:block ${i <= step ? 'text-cyan' : 'text-slate-500'}`}>{label}</span>
          </li>
        ))}
      </ol>

      <div className="card mt-10 !transform-none hover:!translate-y-0">
        {/* Step 1: vehicle */}
        {step === 0 && (
          <Step title="What type of vehicle is it?">
            <div className="grid gap-4 sm:grid-cols-2">
              {options.vehicleTypes.map((v) => (
                <OptionButton
                  key={v.code}
                  selected={vehicle?.code === v.code}
                  onClick={() => setVehicle(v)}
                  title={v.label}
                  subtitle={v.priceMultiplier === 1 ? 'Standard rate' : `+${Math.round((v.priceMultiplier - 1) * 100)}% rate`}
                />
              ))}
            </div>
          </Step>
        )}

        {/* Step 2: service */}
        {step === 1 && (
          <Step title="Pick a service">
            {services.length === 0 && <p className="text-slate-400">No services are available right now.</p>}
            <div className="grid gap-4">
              {services.map((s) => (
                <OptionButton
                  key={s.id}
                  selected={service?.id === s.id}
                  onClick={() => setService(s)}
                  title={s.name}
                  subtitle={`${formatINR(s.priceInr)} · about ${s.durationMinutes} min`}
                />
              ))}
            </div>
          </Step>
        )}

        {/* Step 3: date */}
        {step === 2 && (
          <Step title="Choose a date">
            <input
              type="date"
              className="input max-w-xs"
              min={today}
              max={maxDate}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {date && !isWorkingDay(date) && (
              <p className="error-text">We are closed on that day. Please choose another date.</p>
            )}
            <p className="mt-3 text-sm text-slate-500">
              Bookings open for the next {MAX_DAYS_AHEAD} days. Past dates cannot be selected.
            </p>
          </Step>
        )}

        {/* Step 4: time */}
        {step === 3 && (
          <Step title={`Available times on ${formatDate(date)}`}>
            {slotsLoading && <p className="flex items-center gap-2 text-slate-400"><Loader2 className="h-4 w-4 animate-spin" /> Checking availability…</p>}
            {!slotsLoading && slots && slots.length === 0 && (
              <div className="rounded-lg border border-white/10 bg-navy p-6 text-center">
                <p className="text-slate-300">No time slots are free on this date.</p>
                <button className="btn-ghost mt-4 !py-2 text-sm" onClick={() => setStep(2)}>Choose another date</button>
              </div>
            )}
            {!slotsLoading && slots && slots.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {slots.map((t) => (
                  <button
                    key={t}
                    onClick={() => setStartTime(t)}
                    className={`rounded-lg border px-3 py-3 text-sm font-medium transition ${
                      startTime === t
                        ? 'border-cyan bg-cyan/20 text-white shadow-glow'
                        : 'border-white/10 bg-navy text-slate-300 hover:border-cyan/50'
                    }`}
                  >
                    {formatTime(t)}
                  </button>
                ))}
              </div>
            )}
          </Step>
        )}

        {/* Step 5: details */}
        {step === 4 && (
          <Step title="Your details">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Full name" error={errors.customerName}>
                <input className="input" value={details.customerName} onChange={(e) => setDetails({ ...details, customerName: e.target.value })} placeholder="As on your ID" />
              </Field>
              <Field label="Mobile number" error={errors.mobile}>
                <input className="input" inputMode="tel" value={details.mobile} onChange={(e) => setDetails({ ...details, mobile: e.target.value })} placeholder="98765 43210" />
              </Field>
              <Field label="WhatsApp number" error={errors.whatsappNumber}>
                <input className="input" inputMode="tel" value={details.whatsappNumber} onChange={(e) => setDetails({ ...details, whatsappNumber: e.target.value })} placeholder="98765 43210" />
              </Field>
              <Field label="Vehicle model" error={errors.vehicleModel}>
                <input className="input" value={details.vehicleModel} onChange={(e) => setDetails({ ...details, vehicleModel: e.target.value })} placeholder="Honda City ZX" />
              </Field>
              <Field label="Registration number" error={errors.registrationNumber}>
                <input className="input uppercase" value={details.registrationNumber} onChange={(e) => setDetails({ ...details, registrationNumber: e.target.value })} placeholder="KL 07 AB 1234" />
              </Field>
              <Field label="Instructions (optional)" error={errors.instructions} className="sm:col-span-2">
                <textarea className="input min-h-[90px]" maxLength={500} value={details.instructions} onChange={(e) => setDetails({ ...details, instructions: e.target.value })} placeholder="Any special notes for our team" />
              </Field>
            </div>
          </Step>
        )}

        {/* Step 6: summary */}
        {step === 5 && vehicle && service && (
          <Step title="Review and confirm">
            <dl className="grid gap-4 rounded-xl border border-white/10 bg-navy p-6 sm:grid-cols-2">
              <Summary label="Vehicle" value={`${vehicle.label} · ${details.vehicleModel}`} />
              <Summary label="Registration" value={details.registrationNumber.toUpperCase()} />
              <Summary label="Service" value={service.name} />
              <Summary label="Date" value={formatDate(date)} />
              <Summary label="Time" value={formatTime(startTime)} />
              <Summary label="Customer" value={`${details.customerName} · ${details.mobile}`} />
            </dl>
            <div className="mt-6 flex items-center justify-between rounded-xl bg-gradient-to-r from-electric/20 to-cyan/20 p-6">
              <span className="text-slate-300">Total</span>
              <span className="text-3xl font-bold text-white">{formatINR(price)}</span>
            </div>
            <p className="mt-4 text-sm text-slate-500">
              The price is calculated by our server. Final amount is payable at the car wash.
            </p>
          </Step>
        )}

        {submitError && <p className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{submitError}</p>}

        {/* Navigation */}
        <div className="mt-10 flex items-center justify-between gap-4">
          <button
            className="btn-ghost !py-2"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0 || submitting}
          >
            <ChevronLeft className="h-4 w-4" /> Back
          </button>
          {step < 4 && (
            <button className="btn-primary" onClick={next} disabled={!canAdvance()}>
              Continue <ChevronRight className="h-4 w-4" />
            </button>
          )}
          {step === 4 && (
            <button
              className="btn-primary"
              onClick={() => {
                const v = validateDetails(details);
                setErrors(v);
                if (Object.keys(v).length === 0) setStep(5);
              }}
            >
              Review booking <ChevronRight className="h-4 w-4" />
            </button>
          )}
          {step === 5 && (
            <button className="btn-primary" onClick={submit} disabled={submitting}>
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Confirming…</> : <>Confirm Booking</>}
            </button>
          )}
        </div>
      </div>

      {/* Icon for visual anchor */}
      <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
        <Car className="h-3.5 w-3.5" /> Slots shown are live. Taken times are hidden automatically.
      </p>
    </section>
  );
}

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-6 text-xl font-semibold text-white">{title}</h2>
      {children}
    </div>
  );
}

function OptionButton({ selected, onClick, title, subtitle }: { selected: boolean; onClick: () => void; title: string; subtitle: string }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      className={`flex w-full items-center justify-between rounded-xl border p-5 text-left transition duration-300 hover:-translate-y-0.5 ${
        selected ? 'border-cyan bg-cyan/10 shadow-glow' : 'border-white/10 bg-navy hover:border-cyan/40'
      }`}
    >
      <span>
        <span className="block font-semibold text-white">{title}</span>
        <span className="mt-1 block text-sm text-slate-400">{subtitle}</span>
      </span>
      {selected && <Check className="h-5 w-5 text-cyan" />}
    </button>
  );
}

function Field({ label, error, children, className = '' }: { label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-slate-500">{label}</dt>
      <dd className="mt-1 font-medium text-white">{value}</dd>
    </div>
  );
}
