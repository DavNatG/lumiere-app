'use client';

import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, ComponentProps } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Star,
  Clock,
  MapPin,
  Calendar,
  Quote,
  UtensilsCrossed,
  Wine,
  Martini,
  Pizza,
  Flame,
} from 'lucide-react';

// Usamos rutas relativas seguras para evitar errores de alias
import { Button } from '../components/ui/button';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { CartDrawer } from '../components/cart-drawer';

// ==========================================
// ICONO INSTAGRAM PERSONALIZADO (Local)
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

// ... (El resto del archivo con specialties, featuredDishes, etc. se mantiene exactamente igual)

const specialties = [
  { icon: Flame, title: 'Carnes Premium', desc: 'Cortes seleccionados a la parrilla', image: 'https://images.pexels.com/photos/769289/pexels-photo-769289.jpeg' },
  { icon: Pizza, title: 'Pizzas Artesanales', desc: 'Masa madre fermentada 48hs', image: 'https://images.pexels.com/photos/315755/pexels-photo-315755.jpeg' },
  { icon: Martini, title: 'Cocktails de Autor', desc: 'Mixología con ingredientes frescos', image: 'https://images.pexels.com/photos/6026961/pexels-photo-6026961.jpeg' },
  { icon: Wine, title: 'Cava de Vinos', desc: 'Selección de etiquetas premium', image: 'https://images.pexels.com/photos/1407846/pexels-photo-1407846.jpeg' },
];

const featuredDishes = [
  { name: 'Bife de Chorizo', price: '$26.990', image: 'https://images.pexels.com/photos/769289/pexels-photo-769289.jpeg', rating: 4.9, tag: 'Más pedido' },
  { name: 'Lumière Signature', price: '$12.500', image: 'https://images.pexels.com/photos/28496633/pexels-photo-28496633.jpeg', rating: 4.9, tag: 'Signature' },
  { name: 'Margherita', price: '$10.990', image: 'https://images.pexels.com/photos/315755/pexels-photo-315755.jpeg', rating: 4.9, tag: 'Clásica' },
  { name: 'Old Fashioned', price: '$9.990', image: 'https://images.pexels.com/photos/8346712/pexels-photo-8346712.jpeg', rating: 4.9, tag: 'Cocktail' },
];

const cocktails = [
  { name: 'Old Fashioned', desc: 'Bourbon, bitter, naranja', price: '$9.990', image: 'https://images.pexels.com/photos/8346712/pexels-photo-8346712.jpeg' },
  { name: 'Negroni', desc: 'Gin, vermut, Campari', price: '$11.990', image: 'https://images.pexels.com/photos/34437244/pexels-photo-34437244.jpeg' },
  { name: 'Mojito', desc: 'Ron, menta, lima, soda', price: '$4.990', image: 'https://images.pexels.com/photos/29095932/pexels-photo-29095932.jpeg' },
  { name: 'Espresso Martini', desc: 'Vodka, espresso, licor de café', price: '$11.990', image: 'https://images.pexels.com/photos/29095936/pexels-photo-29095936.jpeg' },
];

const events = [
  { date: '15 JUL', title: 'Noche de Vinos', desc: 'Maridaje con 5 etiquetas premium', image: 'https://images.pexels.com/photos/1407846/pexels-photo-1407846.jpeg' },
  { date: '22 JUL', title: 'Jazz en Vivo', desc: 'Trío de jazz + menú especial', image: 'https://images.pexels.com/photos/1581384/pexels-photo-1581384.jpeg' },
  { date: '30 JUL', title: 'Festival de Cocktails', desc: 'Mixólogos invitados', image: 'https://images.pexels.com/photos/6026961/pexels-photo-6026961.jpeg' },
];

const reviews = [
  { name: 'María G.', rating: 5, text: 'La mejor experiencia gastronómica. El bife de chorizo es excepcional y el servicio impecable.', avatar: 'M' },
  { name: 'Carlos R.', rating: 5, text: 'Ambiente elegante, cocktails increíbles. El Old Fashioned es el mejor de la ciudad.', avatar: 'C' },
  { name: 'Lucía F.', rating: 5, text: 'Pedí delivery y llegó perfecto. La pizza Margherita es auténtica italiana. Recomendadísimo.', avatar: 'L' },
  { name: 'Diego M.', rating: 5, text: 'Reservamos para aniversario y nos sorprendieron. Atención de primer nivel.', avatar: 'D' },
];

const instagramPosts = [
  'https://images.pexels.com/photos/315755/pexels-photo-315755.jpeg',
  'https://images.pexels.com/photos/769289/pexels-photo-769289.jpeg',
  'https://images.pexels.com/photos/6026961/pexels-photo-6026961.jpeg',
  'https://images.pexels.com/photos/34437244/pexels-photo-34437244.jpeg',
  'https://images.pexels.com/photos/1407846/pexels-photo-1407846.jpeg',
  'https://images.pexels.com/photos/6880219/pexels-photo-6880219.jpeg',
];

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);

  return (
    <>
      <Navbar />
      <CartDrawer />

      {/* HERO */}
      <section ref={heroRef} className="relative h-screen flex items-center justify-center overflow-hidden">
        <motion.div
          style={{ y: heroY, scale: heroScale }}
          className="absolute inset-0 z-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.pexels.com/photos/1813466/pexels-photo-1813466.jpeg"
            alt="Lumière Restaurant"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-b from-black/60 via-black/40 to-black" />
        </motion.div>

        <motion.div
          style={{ opacity: heroOpacity }}
          className="relative z-10 text-center px-4 max-w-4xl"
        >
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-block px-4 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-800 text-sm text-amber-500 font-medium mb-6"
          >
            Cocina Premium · Desde 2015
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl sm:text-7xl lg:text-8xl font-bold tracking-tight mb-6 text-white"
          >
            Sabores que
            <br />
            <span className="bg-linear-to-r from-amber-400 to-yellow-600 bg-clip-text text-transparent">iluminan</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg sm:text-xl text-zinc-400 mb-10 max-w-2xl mx-auto"
          >
            Una experiencia gastronómica única. Pide online, reserva tu mesa
            y disfruta la mejor cocina con delivery, retiro y pago online.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button size="lg" className="rounded-full text-base px-8 h-14 group bg-amber-500 hover:bg-amber-600 text-black font-semibold" asChild>
              <Link href="/menu">
                Pedir Ahora
                <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full text-base px-8 h-14 bg-zinc-900/50 text-white border-zinc-800 hover:bg-zinc-800"
              asChild
            >
              <Link href="/reservas">
                <Calendar className="w-5 h-5 mr-2" />
                Reservar Mesa
              </Link>
            </Button>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="w-6 h-10 rounded-full border-2 border-zinc-700 flex items-start justify-center p-1.5"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          </motion.div>
        </motion.div>
      </section>

      {/* SPECIALTIES */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-amber-500 font-medium text-sm uppercase tracking-wider mb-2">
            Nuestras Especialidades
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white">
            Hecho con pasión
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {specialties.map((spec, i) => (
            <motion.div
              key={spec.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -8 }}
              className="group relative rounded-2xl overflow-hidden aspect-3/4 cursor-pointer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={spec.image}
                alt={spec.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="w-12 h-12 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-center mb-3">
                  <spec.icon className="w-6 h-6 text-amber-500" />
                </div>
                <h3 className="text-xl font-bold mb-1 text-white">
                  {spec.title}
                </h3>
                <p className="text-sm text-zinc-400">{spec.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURED DISHES */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-zinc-900/20">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-amber-500 font-medium text-sm uppercase tracking-wider mb-2">
                Platos Destacados
              </p>
              <h2 className="text-4xl sm:text-5xl font-bold text-white">
                Los favoritos
              </h2>
            </motion.div>
            <Button variant="ghost" className="hidden sm:flex text-zinc-400 hover:text-white" asChild>
              <Link href="/menu">
                Ver todo <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredDishes.map((dish, i) => (
              <motion.div
                key={dish.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className="group relative rounded-2xl overflow-hidden bg-zinc-900/50 border border-zinc-800/80 hover:border-amber-500/30 transition-colors"
              >
                <div className="relative aspect-square overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-zinc-900/80 border border-zinc-800 text-xs font-medium text-white">
                    {dish.tag}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-white">{dish.name}</h3>
                    <span className="text-amber-500 font-bold">{dish.price}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-zinc-400">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {dish.rating}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* COCKTAILS */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-amber-500 font-medium text-sm uppercase tracking-wider mb-2">
            Cocktails de Autor
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white">
            Mixología premium
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cocktails.map((cocktail, i) => (
            <motion.div
              key={cocktail.name}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              className="group relative rounded-2xl overflow-hidden aspect-3/4 bg-zinc-900/50 border border-zinc-800/80 hover:border-amber-500/30 transition-colors"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cocktail.image}
                alt={cocktail.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black via-black/50 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <h3 className="text-lg font-bold mb-1 text-white">
                  {cocktail.name}
                </h3>
                <p className="text-sm text-zinc-400 mb-2">
                  {cocktail.desc}
                </p>
                <p className="text-amber-500 font-bold">{cocktail.price}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PROMOTIONS */}
      <section id="promociones" className="py-24 px-4 sm:px-6 lg:px-8 bg-zinc-900/10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-amber-500 font-medium text-sm uppercase tracking-wider mb-2">
              Promociones
            </p>
            <h2 className="text-4xl sm:text-5xl font-bold text-white">
              Ofertas imperdibles
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: 'Happy Hour', desc: '2x1 en cocktails', detail: 'Lun a Jue · 18-20hs', color: 'from-amber-500/10 to-zinc-950', image: 'https://images.pexels.com/photos/6026961/pexels-photo-6026961.jpeg' },
              { title: 'Martes de Pizza', desc: '30% off en pizzas', detail: 'Todos los martes', color: 'from-amber-500/10 to-zinc-950', image: 'https://images.pexels.com/photos/315755/pexels-photo-315755.jpeg' },
              { title: 'Menú Ejecutivo', desc: 'Entrada + Principal + Postre', detail: '$19.90 · Mediodías', color: 'from-amber-500/10 to-zinc-950', image: 'https://images.pexels.com/photos/704569/pexels-photo-704569.jpeg' },
            ].map((promo, i) => (
              <motion.div
                key={promo.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className={`group relative rounded-2xl overflow-hidden bg-linear-to-br ${promo.color} border border-zinc-800 p-8 min-h-70 flex flex-col justify-between`}
              >
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold mb-2 text-white">
                    {promo.title}
                  </h3>
                  <p className="text-lg text-zinc-300 mb-1">{promo.desc}</p>
                  <p className="text-sm text-zinc-500">{promo.detail}</p>
                </div>
                <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full overflow-hidden opacity-30 group-hover:opacity-50 group-hover:scale-110 transition-all duration-500">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={promo.image} alt={promo.title} className="w-full h-full object-cover" />
                </div>
                <Button variant="outline" size="sm" className="relative z-10 w-fit mt-4 border-zinc-700 text-zinc-300 hover:bg-zinc-850" asChild>
                  <Link href="/menu">Aprovechar</Link>
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* EVENTS */}
      <section id="eventos" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-amber-500 font-medium text-sm uppercase tracking-wider mb-2">
            Próximos Eventos
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white">
            Experiencias únicas
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {events.map((event, i) => (
            <motion.div
              key={event.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              className="group rounded-2xl overflow-hidden bg-zinc-900/30 border border-zinc-800 hover:border-amber-500/30 transition-colors"
            >
              <div className="relative aspect-video overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4 px-3 py-1.5 rounded-lg bg-zinc-900/90 border border-zinc-800 text-sm font-bold text-amber-500">
                  {event.date}
                </div>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-bold mb-1 text-white">
                  {event.title}
                </h3>
                <p className="text-sm text-zinc-400">{event.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-zinc-900/10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-amber-500 font-medium text-sm uppercase tracking-wider mb-2">
              Opiniones
            </p>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 text-white">
              Lo que dicen nuestros clientes
            </h2>
            <div className="flex items-center justify-center gap-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-lg font-semibold text-white">4.9</span>
              <span className="text-zinc-500">· 2,847 reseñas</span>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {reviews.map((review, i) => (
              <motion.div
                key={review.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-zinc-950 rounded-2xl p-6 border border-zinc-900"
              >
                <Quote className="w-8 h-8 text-amber-500/30 mb-4" />
                <div className="flex mb-3">
                  {[...Array(review.rating)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <p className="text-sm text-zinc-400 mb-4">
                  {review.text}
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-linear-to-br from-amber-500 to-yellow-600 flex items-center justify-center font-bold text-black">
                    {review.avatar}
                  </div>
                  <span className="font-medium text-sm text-zinc-300">{review.name}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* INSTAGRAM FEED */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-amber-500 font-medium text-sm uppercase tracking-wider mb-2">
            @lumiere
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-white">
            Síguenos en Instagram
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {instagramPosts.map((post, i) => (
            <motion.a
              key={i}
              href="#"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="group relative aspect-square rounded-xl overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post}
                alt="Instagram post"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <Instagram className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </motion.a>
          ))}
        </div>
      </section>

      {/* MAP / CONTACT */}
      <section id="contacto" className="py-24 px-4 sm:px-6 lg:px-8 bg-zinc-900/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-amber-500 font-medium text-sm uppercase tracking-wider mb-2">
              Visítanos
            </p>
            <h2 className="text-4xl sm:text-5xl font-bold mb-6 text-white">
              Te esperamos
            </h2>
            <div className="space-y-4 text-zinc-400">
              <p className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                <span>Av. Los Pajaritos 1234, Maipu</span>
              </p>
              <p className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                <span>Lunes a Domingo · 12:00 - 00:00</span>
              </p>
              <p className="flex items-start gap-3">
                <UtensilsCrossed className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                <span>Reservas al +56 912 345 678</span>
              </p>
            </div>
            <div className="mt-8 flex gap-4">
              <Button size="lg" className="rounded-full bg-amber-500 hover:bg-amber-600 text-black font-semibold" asChild>
                <Link href="/reservas">
                  <Calendar className="w-5 h-5 mr-2" />
                  Reservar
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-zinc-700 text-zinc-300 hover:bg-zinc-850" asChild>
                <Link href="/menu">Ver Menú</Link>
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative rounded-2xl overflow-hidden h-100 border border-zinc-800"
          >
            <iframe
              src="https://maps.google.com/maps?q=Santiago,%20Chile&t=&z=14&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full"
              style={{ border: 0, filter: 'invert(0.9) hue-rotate(180deg) brightness(0.9) contrast(0.9)' }}
              loading="lazy"
              title="Mapa Lumière"
            />
          </motion.div>
        </div>
      </section>

      <Footer />
    </>
  );
}