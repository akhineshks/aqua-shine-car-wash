import type { ReactNode } from 'react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, CalendarCheck, Scissors, Settings, LogOut, Search, Trash2, Loader2 } from 'lucide-react';
import { api, ApiError, clearAdminToken, getAdminToken } from '../lib/api';
import { formatDate, formatINR, formatTime } from '../lib/whatsapp';
import { Logo } from '../components/Layout';
import type { AdminBooking, BookingStatus, BusinessSettings, CarService, DashboardStats, UnavailableDate } from '../types';

type Tab = 'overview' | 'bookings' | 'services' | 'settings';
const ALL_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const STATUSES: BookingStatus[] = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('overview');
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Guard: if there is no admin token, go to login.
  useEffect(() => {
    if (!getAdminToken()) navigate('/admin', { replace: true });
  }, [navigate]);

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) {
        clearAdminToken();
        navigate('/admin', { replace: true });
        return;
      }
      setMessage({ type: 'err', text: err instanceof Error ? err.message : 'Something went wrong.' });
    },
    [navigate],
  );

  function flash(text: string) {
    setMessage({ type: 'ok', text });
    setTimeout(() => setMessage(null), 3000);
  }

  function logout() {
    clearAdminToken();
    navigate('/admin', { replace: true });
  }

  const tabs: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
    { id: 'services', label: 'Services & Prices', icon: Scissors },
    { id: 'settings', label: 'Schedule & Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 bg-navy/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Logo />
          <button className="btn-ghost !py-2 text-sm" onClick={logout}><LogOut className="h-4 w-4" /> Log out</button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <nav className="mb-8 flex flex-wrap gap-2" aria-label="Admin sections">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === t.id ? 'bg-gradient-to-r from-electric to-cyan text-ink' : 'border border-white/10 text-slate-300 hover:border-cyan/40'
              }`}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </nav>

        {message && (
          <div role="status" className={`mb-6 rounded-lg p-3 text-sm ${message.type === 'ok' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'}`}>
            {message.text}
          </div>
        )}

        {tab === 'overview' && <Overview onError={handleError} />}
        {tab === 'bookings' && <Bookings onError={handleError} onSaved={flash} />}
        {tab === 'services' && <Services onError={handleError} onSaved={flash} />}
        {tab === 'settings' && <ScheduleSettings onError={handleError} onSaved={flash} />}
      </div>
    </div>
  );
}

function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="card !transform-none hover:!translate-y-0">
      {title && <h2 className="mb-5 text-lg font-semibold text-white">{title}</h2>}
      {children}
    </div>
  );
}

// ---------- Overview ----------
function Overview({ onError }: { onError: (e: unknown) => void }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  useEffect(() => {
    api.adminDashboard().then(setStats).catch(onError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!stats) return <Loader2 className="h-6 w-6 animate-spin text-cyan" />;

  const tiles = [
    { label: 'Total bookings', value: stats.totalBookings },
    { label: "Today's bookings", value: stats.todayBookings },
    { label: 'Pending', value: stats.pendingBookings },
    { label: 'Confirmed', value: stats.confirmedBookings },
    { label: 'Completed', value: stats.completedBookings },
    { label: 'Cancelled', value: stats.cancelledBookings },
  ];
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="card !transform-none hover:!translate-y-0">
            <p className="text-sm text-slate-400">{t.label}</p>
            <p className="mt-2 text-3xl font-bold text-white">{t.value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Total revenue (confirmed + completed)">
          <p className="text-3xl font-bold text-cyan">{formatINR(stats.totalRevenue)}</p>
        </Card>
        <Card title="Today's revenue">
          <p className="text-3xl font-bold text-cyan">{formatINR(stats.todayRevenue)}</p>
        </Card>
      </div>
    </div>
  );
}

// ---------- Bookings ----------
function Bookings({ onError, onSaved }: { onError: (e: unknown) => void; onSaved: (m: string) => void }) {
  const [bookings, setBookings] = useState<AdminBooking[] | null>(null);
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [q, setQ] = useState('');

  const load = useCallback(() => {
    setBookings(null);
    api.adminBookings({ status, date, q }).then(setBookings).catch(onError);
  }, [status, date, q, onError]);

  useEffect(() => {
    const t = setTimeout(load, 250); // small debounce for search typing
    return () => clearTimeout(t);
  }, [load]);

  async function changeStatus(id: number, next: BookingStatus) {
    try {
      await api.updateBookingStatus(id, next);
      onSaved(`Booking status changed to ${next.toLowerCase()}.`);
      load();
    } catch (e) {
      onError(e);
    }
  }

  return (
    <Card title="Bookings">
      <div className="mb-6 grid gap-3 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input className="input pl-9" placeholder="Search by ID, name, mobile or registration" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Filter by date" />
      </div>

      {!bookings && <Loader2 className="h-6 w-6 animate-spin text-cyan" />}
      {bookings && bookings.length === 0 && <p className="py-10 text-center text-slate-400">No bookings match these filters.</p>}
      {bookings && bookings.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 pr-4">Booking</th>
                <th className="py-3 pr-4">When</th>
                <th className="py-3 pr-4">Customer</th>
                <th className="py-3 pr-4">Vehicle</th>
                <th className="py-3 pr-4">Service</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {bookings.map((b) => (
                <tr key={b.id} className="align-top">
                  <td className="py-3 pr-4 font-mono text-cyan">{b.bookingCode}</td>
                  <td className="py-3 pr-4 text-slate-300">{formatDate(b.bookingDate)}<br /><span className="text-slate-500">{formatTime(b.startTime)}</span></td>
                  <td className="py-3 pr-4 text-slate-300">{b.customerName}<br /><span className="text-slate-500">{b.mobile}</span></td>
                  <td className="py-3 pr-4 text-slate-300">{b.vehicleModel}<br /><span className="text-slate-500">{b.registrationNumber}</span></td>
                  <td className="py-3 pr-4 text-slate-300">{b.serviceName}</td>
                  <td className="py-3 pr-4 text-white">{formatINR(b.price)}</td>
                  <td className="py-3 pr-4">
                    <select
                      className="input !py-1.5 !text-xs"
                      value={b.status}
                      onChange={(e) => changeStatus(b.id, e.target.value as BookingStatus)}
                      aria-label={`Status for ${b.bookingCode}`}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

// ---------- Services ----------
function Services({ onError, onSaved }: { onError: (e: unknown) => void; onSaved: (m: string) => void }) {
  const [services, setServices] = useState<CarService[] | null>(null);

  const load = useCallback(() => {
    api.adminServices().then(setServices).catch(onError);
  }, [onError]);
  useEffect(load, [load]);

  function update(id: number, patch: Partial<CarService>) {
    setServices((prev) => prev?.map((s) => (s.id === id ? { ...s, ...patch } : s)) ?? null);
  }

  async function save(s: CarService) {
    try {
      await api.updateService(s.id, {
        name: s.name,
        description: s.description,
        imageUrl: s.imageUrl,
        priceInr: s.priceInr,
        durationMinutes: s.durationMinutes,
        active: s.active,
      });
      onSaved(`${s.name} saved.`);
    } catch (e) {
      onError(e);
    }
  }

  if (!services) return <Loader2 className="h-6 w-6 animate-spin text-cyan" />;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {services.map((s) => (
        <Card key={s.id}>
          <div className="space-y-4">
            <Input label="Name" value={s.name} onChange={(v) => update(s.id, { name: v })} />
            <div>
              <label className="label">Description</label>
              <textarea className="input min-h-[80px]" value={s.description} onChange={(e) => update(s.id, { description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Price (₹)" type="number" value={String(s.priceInr)} onChange={(v) => update(s.id, { priceInr: Number(v) })} />
              <Input label="Duration (min)" type="number" value={String(s.durationMinutes)} onChange={(v) => update(s.id, { durationMinutes: Number(v) })} />
            </div>
            <Input label="Image path or URL" value={s.imageUrl} onChange={(v) => update(s.id, { imageUrl: v })} />
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" checked={s.active} onChange={(e) => update(s.id, { active: e.target.checked })} /> Active (shown to customers)
            </label>
            <button className="btn-primary !py-2 text-sm" onClick={() => save(s)}>Save service</button>
          </div>
        </Card>
      ))}
    </div>
  );
}

// ---------- Schedule & settings ----------
function ScheduleSettings({ onError, onSaved }: { onError: (e: unknown) => void; onSaved: (m: string) => void }) {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [dates, setDates] = useState<UnavailableDate[]>([]);
  const [newDate, setNewDate] = useState('');
  const [newReason, setNewReason] = useState('');

  const loadDates = useCallback(() => {
    api.unavailableDates().then(setDates).catch(onError);
  }, [onError]);

  useEffect(() => {
    api.adminSettings().then(setSettings).catch(onError);
    loadDates();
  }, [onError, loadDates]);

  if (!settings) return <Loader2 className="h-6 w-6 animate-spin text-cyan" />;

  function toggleDay(day: string) {
    if (!settings) return;
    const days = settings.workingDays.includes(day)
      ? settings.workingDays.filter((d) => d !== day)
      : [...settings.workingDays, day];
    setSettings({ ...settings, workingDays: ALL_DAYS.filter((d) => days.includes(d)) });
  }

  async function saveSettings(e: FormEvent) {
    e.preventDefault();
    if (!settings) return;
    try {
      const saved = await api.updateSettings({
        ...settings,
        openingTime: settings.openingTime.slice(0, 5),
        closingTime: settings.closingTime.slice(0, 5),
        breakStart: settings.breakStart ? settings.breakStart.slice(0, 5) : null,
        breakEnd: settings.breakEnd ? settings.breakEnd.slice(0, 5) : null,
      });
      setSettings(saved);
      onSaved('Settings saved.');
    } catch (err) {
      onError(err);
    }
  }

  async function addDate(e: FormEvent) {
    e.preventDefault();
    if (!newDate) return;
    try {
      await api.addUnavailableDate(newDate, newReason);
      setNewDate('');
      setNewReason('');
      loadDates();
      onSaved('Unavailable date added.');
    } catch (err) {
      onError(err);
    }
  }

  async function removeDate(id: number) {
    try {
      await api.deleteUnavailableDate(id);
      loadDates();
    } catch (err) {
      onError(err);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title="Business hours, slots and WhatsApp">
        <form onSubmit={saveSettings} className="space-y-5">
          <Input label="Business name" value={settings.businessName} onChange={(v) => setSettings({ ...settings, businessName: v })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Opens" type="time" value={settings.openingTime.slice(0, 5)} onChange={(v) => setSettings({ ...settings, openingTime: v })} />
            <Input label="Closes" type="time" value={settings.closingTime.slice(0, 5)} onChange={(v) => setSettings({ ...settings, closingTime: v })} />
            <Input label="Slot length (min)" type="number" value={String(settings.slotMinutes)} onChange={(v) => setSettings({ ...settings, slotMinutes: Number(v) })} />
            <Input label="Max bookings at once" type="number" value={String(settings.maxConcurrentBookings)} onChange={(v) => setSettings({ ...settings, maxConcurrentBookings: Number(v) })} />
            <Input label="Break start (optional)" type="time" value={settings.breakStart?.slice(0, 5) ?? ''} onChange={(v) => setSettings({ ...settings, breakStart: v || null })} />
            <Input label="Break end (optional)" type="time" value={settings.breakEnd?.slice(0, 5) ?? ''} onChange={(v) => setSettings({ ...settings, breakEnd: v || null })} />
          </div>
          <div>
            <span className="label">Working days</span>
            <div className="flex flex-wrap gap-2">
              {ALL_DAYS.map((d) => (
                <button
                  type="button"
                  key={d}
                  onClick={() => toggleDay(d)}
                  className={`rounded-lg px-3 py-1.5 text-sm ${settings.workingDays.includes(d) ? 'bg-cyan/20 text-cyan' : 'border border-white/10 text-slate-500'}`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <Input label="Business WhatsApp number (with country code, e.g. 919876543210)" value={settings.whatsappNumber} onChange={(v) => setSettings({ ...settings, whatsappNumber: v })} />
          <button type="submit" className="btn-primary !py-2 text-sm">Save settings</button>
        </form>
      </Card>

      <Card title="Unavailable dates and holidays">
        <form onSubmit={addDate} className="mb-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input type="date" className="input" value={newDate} onChange={(e) => setNewDate(e.target.value)} required aria-label="Unavailable date" />
          <input className="input" placeholder="Reason (optional)" value={newReason} onChange={(e) => setNewReason(e.target.value)} aria-label="Reason" />
          <button type="submit" className="btn-primary !py-2 text-sm">Add</button>
        </form>
        {dates.length === 0 && <p className="text-sm text-slate-500">No unavailable dates set.</p>}
        <ul className="divide-y divide-white/5">
          {dates.map((d) => (
            <li key={d.id} className="flex items-center justify-between py-3">
              <span className="text-slate-300">{formatDate(d.date)} {d.reason && <span className="text-slate-500">· {d.reason}</span>}</span>
              <button className="text-red-400 hover:text-red-300" onClick={() => removeDate(d.id)} aria-label={`Remove ${d.date}`}>
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input type={type} className="input" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
