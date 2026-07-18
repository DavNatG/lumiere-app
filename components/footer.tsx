'use client';

import Link from 'next/link';
import { ComponentProps } from 'react';
import {
  UtensilsCrossed,
  MapPin,
  Phone,
  Mail,
  Clock,
} from 'lucide-react';

// ==========================================
// COMPONENTES DE REDES SOCIALES PERSONALIZADOS (Locales)
// ==========================================
const Instagram = (props: ComponentProps<'svg'>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const Facebook = (props: ComponentProps<'svg'>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const Twitter = (props: ComponentProps<'svg'>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const footerLinks = {
  Restaurante: [
    { label: 'Menú', href: '/menu' },
    { label: 'Promociones', href: '/#promociones' },
    { label: 'Reservas', href: '/reservas' },
    { label: 'Eventos', href: '/#eventos' },
  ],
  Empresa: [
    { label: 'Nosotros', href: '/#nosotros' },
    { label: 'Contacto', href: '/#contacto' },
    { label: 'Blog', href: '/blog' },
    { label: 'Carreras', href: '/#nosotros' },
  ],
  Legal: [
    { label: 'Términos', href: '/terminos' },
    { label: 'Privacidad', href: '/privacidad' },
    { label: 'Cookies', href: '/cookies' },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-zinc-900 bg-zinc-950/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-amber-500 to-yellow-600 flex items-center justify-center">
                <UtensilsCrossed className="w-5 h-5 text-black" />
              </div>
              <span className="font-display text-xl font-bold text-white">Lumière</span>
            </Link>
            <p className="text-sm text-zinc-400 mb-6 max-w-xs">
              Cocina premium con pasión. Una experiencia gastronómica
              inolvidable en cada visita.
            </p>
            <div className="space-y-2 text-sm text-zinc-400">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-500" />
                Av. Los Pajaritos 1234, Maipú
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-500" />
                +56 912 345 678
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-500" />
                contacto@lumiere.com
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                Lun-Dom: 12:00 - 00:00
              </p>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-white">
                {title}
              </h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-zinc-400 hover:text-amber-500 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-zinc-500">
            © {new Date().getFullYear()} Lumière. Todos los derechos
            reservados.
          </p>
          <div className="flex items-center gap-4">
            {[Instagram, Facebook, Twitter].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="w-9 h-9 rounded-full bg-zinc-900 flex items-center justify-center hover:bg-amber-500 hover:text-black text-zinc-400 transition-all"
                aria-label="Red social"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}