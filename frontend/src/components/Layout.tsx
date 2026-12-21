import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Droplets, Menu, X, Phone, MapPin, Mail } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/book', label: 'Book Now' },
];

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2" aria-label="Aqua Shine Car Wash home">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-electric to-cyan shadow-glow">
        <Droplets className="h-5 w-5 text-ink" />
      </span>
      <span className="leading-tight">
        <span className="block text-lg font-bold tracking-wide text-white">AQUA SHINE</span>
        <span className="block text-[10px] uppercase tracking-[0.3em] text-cyan">Car Wash · Kochi</span>
      </span>
    </Link>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/80 backdrop-blur-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4" aria-label="Main">
          <Logo />
          <div className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium transition hover:text-cyan ${isActive ? 'text-cyan' : 'text-slate-300'}`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link to="/book" className="btn-primary !py-2">Book a Wash</Link>
          </div>
          <button
            className="rounded-lg p-2 text-white md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </button>
        </nav>
        {open && (
          <div className="border-t border-white/10 px-6 pb-6 md:hidden">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className="block py-3 text-base text-slate-200"
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="mt-24 border-t border-white/10 bg-navy/80">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-3">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-slate-400">
              Premium exterior and interior detailing for every kind of car, served across Kochi.
            </p>
          </div>
          <div id="contact">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-white">Contact</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
                {/* PLACEHOLDER: replace with the real showroom address */}
                Your street address, Kochi, Kerala 682 0XX
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-cyan" />
                {/* PLACEHOLDER: replace with the real phone number */}
                +91 00000 00000
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-cyan" />
                {/* PLACEHOLDER: replace with the real email */}
                hello@example.com
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-widest text-white">Hours</h3>
            <p className="mt-4 text-sm text-slate-400">Monday to Sunday</p>
            <p className="text-sm text-slate-400">9:00 AM to 8:00 PM</p>
            <Link to="/book" className="btn-primary mt-6 !py-2 text-sm">Book Online</Link>
          </div>
        </div>
        <div className="border-t border-white/5 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Aqua Shine Car Wash. All rights reserved. ·{' '}
          <Link to="/admin" className="hover:text-cyan">Admin</Link>
        </div>
      </footer>
    </div>
  );
}
