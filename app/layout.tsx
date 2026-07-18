import './globals.css';
import type { Metadata } from 'next';
import { Inter, Poppins } from 'next/font/google';
import { CartProvider } from '@/lib/cart-context';
import { Toaster } from 'sonner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://lumiere.example.com'),
  title: 'Lumière — Cocina Premium | Pedidos, Reservas y Más',
  description:
    'Experiencia gastronómica premium. Pide online, reservá tu mesa y disfrutá la mejor cocina con delivery, retiro y pago online.',
  keywords: [
    'restaurante',
    'bar',
    'delivery',
    'pedidos online',
    'reservas',
    'comida premium',
    'Lumière',
  ],
  authors: [{ name: 'Lumière' }],
  openGraph: {
    title: 'Lumière — Cocina Premium',
    description:
      'Pide online, reserva tu mesa y disfruta la mejor cocina con delivery, retiro y pago online.',
    type: 'website',
    locale: 'es_CL', // Cambiado sutilmente a Chile por localización
    siteName: 'Lumière',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lumière — Cocina Premium',
    description: 'Pide online, reserva tu mesa y disfruta la mejor cocina.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${inter.variable} ${poppins.variable}`}>
      {/* Usamos clases estándar seguras mientras se cargan los estilos de Tailwind v4 */}
      <body className="font-sans bg-black text-white min-h-screen antialiased">
        <CartProvider>
          {children}
          <Toaster
            position="bottom-right"
            theme="dark"
            toastOptions={{
              style: {
                background: 'hsl(0 0% 9%)',
                border: '1px solid hsl(0 0% 16%)',
                color: 'hsl(0 0% 98%)',
              },
            }}
          />
        </CartProvider>
      </body>
    </html>
  );
}