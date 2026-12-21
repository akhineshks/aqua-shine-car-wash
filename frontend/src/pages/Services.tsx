import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { api } from '../lib/api';
import { formatINR } from '../lib/whatsapp';
import type { CarService } from '../types';
import ServiceImage from '../components/ServiceImage';
import { SectionHeading } from './Home';

export default function Services() {
  const [services, setServices] = useState<CarService[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getServices().then(setServices).catch((e) => setError(e.message));
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <SectionHeading eyebrow="Services" title="Choose your shine" />
      {!services && !error && <p className="text-center text-slate-400">Loading services…</p>}
      {error && <p className="text-center text-red-400">{error}</p>}
      {services && services.length === 0 && <p className="text-center text-slate-400">No services are available right now.</p>}
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {services?.map((s) => (
          <article key={s.id} className="card flex flex-col">
            <ServiceImage src={s.imageUrl} alt={s.name} />
            <h2 className="mt-5 text-xl font-semibold text-white">{s.name}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{s.description}</p>
            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
              <div>
                <p className="text-2xl font-bold text-cyan">{formatINR(s.priceInr)}</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                  <Clock className="h-3.5 w-3.5" /> About {s.durationMinutes} min
                </p>
              </div>
              <Link to={`/book?service=${s.id}`} className="btn-primary !px-4 !py-2 text-sm">Book Now</Link>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-10 text-center text-sm text-slate-500">
        Prices are for hatchbacks and sedans. SUVs and luxury cars carry a higher rate, shown in the booking summary.
      </p>
    </section>
  );
}
