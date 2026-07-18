'use client';

import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Menu,
  X,
  Search,
  User as UserIcon,
  UtensilsCrossed,
  LogOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/lib/cart-context';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

const navLinks = [
  { label: 'Inicio', href: '/' },
  { label: 'Menú', href: '/menu' },
  { label: 'Promociones', href: '/#promociones' },
  { label: 'Reservas', href: '/reservas' },
  { label: 'Nosotros', href: '/#nosotros' },
  { label: 'Contacto', href: '/#contacto' },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { itemCount, openCart } = useCart();

  // Estados para Auth y control de hidratación
  const [user, setUser] = useState<unknown>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // Evita parpadeos de hidratación en el cliente
    const handle = setTimeout(() => {
      setIsMounted(true);
    }, 0);

    // Control de scroll para cambiar el fondo
    const handler = () => setScrolled(window.scrollY > 20);
    handler();
    window.addEventListener('scroll', handler);

    // Listener de autenticación de Supabase
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    // Obtener sesión activa al cargar
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    return () => {
      clearTimeout(handle);
      window.removeEventListener('scroll', handler);
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // Función para scroll suave al inicio si ya estamos en la página principal
  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b',
          scrolled 
            ? 'bg-zinc-950/85 backdrop-blur-lg border-zinc-900/80 shadow-xl shadow-black/40' 
            : 'bg-transparent border-transparent'
        )}
      >
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            
            {/* Logo con degradado explícito y acción de scroll suave */}
            <Link href="/" onClick={handleHomeClick} className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-amber-500 via-orange-600 to-amber-800 flex items-center justify-center transition-transform group-hover:scale-110 shadow-lg shadow-orange-950/20">
                <UtensilsCrossed className="w-5 h-5 text-zinc-950" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight text-white">
                Lumière
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                const isHome = link.href === '/';
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={isHome ? handleHomeClick : undefined}
                    className={cn(
                      'text-sm font-medium transition-colors relative group',
                      isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {link.label}
                    <span className={cn(
                      'absolute -bottom-1 left-0 h-0.5 bg-primary transition-all group-hover:w-full',
                      isActive ? 'w-full' : 'w-0'
                    )} />
                  </Link>
                );
              })}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Buscador */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-full hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Buscar"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Botón de Perfil / Iniciar Sesión dinámico */}
              {isMounted && user ? (
                <div className="flex items-center gap-1">
                  <Link href="/perfil">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="hidden sm:flex text-muted-foreground hover:text-foreground"
                      aria-label="Mi Cuenta"
                    >
                      <UserIcon className="w-5 h-5" />
                    </Button>
                  </Link>
                  <Button
                    onClick={handleLogout}
                    variant="ghost"
                    size="icon"
                    className="hidden sm:flex text-muted-foreground hover:text-red-400"
                    aria-label="Cerrar sesión"
                  >
                    <LogOut className="w-5 h-5" />
                  </Button>
                </div>
              ) : (
                <Link href="/login">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="hidden sm:flex text-muted-foreground hover:text-foreground"
                    aria-label="Iniciar sesión"
                  >
                    <UserIcon className="w-5 h-5" />
                  </Button>
                </Link>
              )}

              {/* Carrito */}
              <button
                onClick={openCart}
                className="relative p-2 rounded-full hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
                aria-label="Carrito"
              >
                <ShoppingBag className="w-5 h-5" />
                <AnimatePresence>
                  {isMounted && itemCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shadow-lg shadow-primary/20"
                    >
                      {itemCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* Menú de Hamburguesa Móvil */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-full hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
                aria-label="Menú"
              >
                {mobileOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Search bar desplegable */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden pb-4"
              >
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar platos, bebidas, postres..."
                    className="pl-10 glass border-border"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        const value = (e.target as HTMLInputElement).value;
                        window.location.href = `/menu?q=${encodeURIComponent(value)}`;
                      }
                    }}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden glass-strong border-t border-border"
            >
              <div className="px-4 py-6 space-y-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={(e) => {
                      setMobileOpen(false);
                      if (link.href === '/') {
                        handleHomeClick(e);
                      }
                    }}
                    className="block text-base font-medium text-muted-foreground hover:text-foreground transition-colors py-2"
                  >
                    {link.label}
                  </Link>
                ))}

                {/* Área Auth Móvil */}
                {isMounted && user ? (
                  <div className="flex flex-col gap-2 pt-2 border-t border-border">
                    <Link href="/perfil" onClick={() => setMobileOpen(false)}>
                      <Button variant="outline" className="w-full justify-start gap-2 rounded-xl">
                        <UserIcon className="w-4 h-4 text-primary" />
                        Mi Cuenta
                      </Button>
                    </Link>
                    <Button 
                      variant="ghost" 
                      onClick={() => {
                        handleLogout();
                        setMobileOpen(false);
                      }} 
                      className="w-full justify-start gap-2 text-red-400 hover:bg-red-500/5 rounded-xl"
                    >
                      <LogOut className="w-4 h-4" />
                      Cerrar sesión
                    </Button>
                  </div>
                ) : (
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full rounded-xl">
                      <UserIcon className="w-4 h-4 mr-2" />
                      Iniciar sesión
                    </Button>
                  </Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}