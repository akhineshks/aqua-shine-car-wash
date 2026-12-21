import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgePercent, Clock, ShieldCheck, Star, Phone, MapPin, Mail, Sparkles, Timer } from 'lucide-react';
import { api } from '../lib/api';
import { formatINR } from '../lib/whatsapp';
import { howItWorks, offers, reviews, whyChoose } from '../lib/content';
import type { CarService } from '../types';
import ServiceImage from '../components/ServiceImage';

export default function Home() {
  const [services, setServices] = useState<CarService[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getServices()
      .then(setServices)
      .catch(() => setError('We could not load our services right now.'))
      .finally(() => setLoadingServices(false));
  }, []);

  return (
    <>
      {/* Hero. Drop a real car photo at public/images/hero.jpg to use it as the background. */}
      <section
        className="relative isolate overflow-hidden"
        style={{ backgroundImage: "url('/images/hero.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-ink via-navy to-electric/40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-28 md:grid-cols-2 md:py-40">
          <div className="animate-fade-in">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-cyan/10 px-4 py-1.5 text-xs font-medium uppercase tracking-widest text-cyan">
              <Sparkles className="h-3.5 w-3.5" /> Premium Detailing · Kochi
            </p>
            <h1 className="text-4xl font-extrabold leading-tight text-white md:text-6xl">
              Give Your Car the <span className="bg-gradient-to-r from-electric to-cyan bg-clip-text text-transparent">Shine</span> It Deserves.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-300">
              Hand-finished washes, interior care and ceramic protection, booked online in a minute.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/book" className="btn-primary">Book Now <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/services" className="btn-ghost">View Services</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <SectionHeading eyebrow="Our Services" title="Care for every finish" />
        {loadingServices && <p className="text-center text-slate-400">Loading services…</p>}
        {error && <p className="text-center text-red-400">{error}</p>}
        {!loadingServices && !error && services.length === 0 && (
          <p className="text-center text-slate-400">Services will appear here shortly.</p>
        )}
        <div className="grid gap-6 md:grid-cols-3">
          {services.slice(0, 3).map((s) => (
            <article key={s.id} className="card flex flex-col">
              <ServiceImage src={s.imageUrl} alt={s.name} />
              <h3 className="mt-5 text-xl font-semibold text-white">{s.name}</h3>
              <p className="mt-2 flex-1 text-sm text-slate-400">{s.description}</p>
              <div className="mt-5 flex items-center justify-between">
                <span className="text-2xl font-bold text-cyan">{formatINR(s.priceInr)}</span>
                <span className="text-sm text-slate-400">{s.durationMinutes} min</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Why choose */}
      <section className="border-y border-white/10 bg-navy/50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading eyebrow="Why Aqua Shine" title="Why choose us" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyChoose.map((w, i) => {
              const icons = [ShieldCheck, Sparkles, Timer, BadgePercent];
              const Icon = icons[i];
              return (
                <div key={w.title} className="card">
                  <Icon className="h-8 w-8 text-cyan" />
                  <h3 className="mt-4 font-semibold text-white">{w.title}</h3>
                  <p className="mt-2 text-sm text-slate-400">{w.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <SectionHeading eyebrow="How It Works" title="Booked in three simple steps" />
        <div className="grid gap-6 md:grid-cols-3">
          {howItWorks.map((h) => (
            <div key={h.step} className="card">
              <span className="text-4xl font-black text-electric/60">{h.step}</span>
              <h3 className="mt-3 text-lg font-semibold text-white">{h.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{h.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="border-y border-white/10 bg-navy/50 py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading eyebrow="Reviews" title="What our customers say" />
          <div className="grid gap-6 md:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r.name} className="card">
                <div className="flex gap-1 text-cyan">
                  {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <blockquote className="mt-4 text-slate-300">“{r.text}”</blockquote>
                <figcaption className="mt-4 text-sm font-medium text-white">{r.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Offers */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <SectionHeading eyebrow="Special Offers" title="Shine for less" />
        <div className="grid gap-6 md:grid-cols-2">
          {offers.map((o) => (
            <div key={o.title} className="card border-cyan/30 bg-gradient-to-br from-steel to-electric/20">
              <BadgePercent className="h-8 w-8 text-cyan" />
              <h3 className="mt-4 text-xl font-semibold text-white">{o.title}</h3>
              <p className="mt-2 text-slate-300">{o.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact summary */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="grid items-center gap-10 rounded-3xl border border-white/10 bg-gradient-to-r from-steel to-navy p-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold text-white">Ready for a showroom finish?</h2>
            <p className="mt-3 text-slate-400">Book your slot now or reach us directly.</p>
            <Link to="/book" className="btn-primary mt-6">Book Now</Link>
          </div>
          <ul className="space-y-4 text-slate-300">
            <li className="flex items-center gap-3"><MapPin className="h-5 w-5 text-cyan" /> Kochi, Kerala</li>
            <li className="flex items-center gap-3"><Phone className="h-5 w-5 text-cyan" /> +91 00000 00000 (placeholder)</li>
            <li className="flex items-center gap-3"><Mail className="h-5 w-5 text-cyan" /> hello@example.com (placeholder)</li>
            <li className="flex items-center gap-3"><Clock className="h-5 w-5 text-cyan" /> Open daily, 9:00 AM to 8:00 PM</li>
          </ul>
        </div>
      </section>
    </>
  );
}

export function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-14 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-bold text-white md:text-4xl">{title}</h2>
    </div>
  );
}
