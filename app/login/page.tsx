'use client';

import { useState, Suspense, SyntheticEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { UtensilsCrossed, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';

// Componentes y utilidades con rutas relativas
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { supabase } from '../../lib/supabase';

// Componente interno para manejar los parámetros de búsqueda de manera segura en Next.js
function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Capturar si hay una ruta de redirección guardada en la URL (ej: /checkout)
  const redirectUrl = searchParams.get('redirect') || '/';

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast.error('Credenciales inválidas', {
          description: 'Por favor verifica tu correo y contraseña.',
        });
        return;
      }

      toast.success('¡Bienvenido de vuelta a Lumière!', {
        description: 'Redirigiendo a tu cuenta...',
      });
      
      router.push(redirectUrl);
    } catch {
      toast.error('Ocurrió un error inesperado al intentar iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="w-full max-w-md relative z-10"
    >
      {/* Mobile logo */}
      <div className="lg:hidden mb-8 text-center">
        <Link href="/" className="inline-flex items-center gap-3 group">
          <div className="w-12 h-12 rounded-xl bg-linear-to-br from-amber-500 to-amber-600 flex items-center justify-center transition-transform group-hover:scale-110 mx-auto">
            <UtensilsCrossed className="w-6 h-6 text-black" />
          </div>
        </Link>
        <p className="font-display text-2xl font-bold mt-3 text-white">Lumière</p>
      </div>

      {/* Header */}
      <div className="mb-8">
        <h2 className="font-display text-3xl font-bold mb-2 text-white">
          Iniciar Sesión
        </h2>
        <p className="text-zinc-400">
          Accede a tu cuenta para continuar tu experiencia culinaria en Santiago.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email */}
        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-zinc-300">
            Correo electrónico
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
            <Input
              id="email"
              type="email"
              placeholder="tu@email.cl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="pl-11 bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-zinc-300">
              Contraseña
            </label>
            <Link
              href="#"
              className="text-xs text-amber-500 hover:underline"
              onClick={(e) => {
                e.preventDefault();
                toast.info('Recuperación de contraseña', {
                  description: 'Esta funcionalidad de seguridad estará disponible muy pronto.',
                });
              }}
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="pl-11 pr-10 bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={loading}
          size="lg"
          className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold h-12 rounded-full shadow-lg text-base disabled:bg-zinc-800 disabled:text-zinc-600 group"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-black" />
              Verificando...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-1">
              Ingresar
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          )}
        </Button>
      </form>

      {/* Divider */}
      <div className="my-6 flex items-center gap-4">
        <div className="flex-1 h-px bg-zinc-900" />
        <span className="text-xs text-zinc-600 uppercase tracking-wider">
          o
        </span>
        <div className="flex-1 h-px bg-zinc-900" />
      </div>

      {/* Signup link */}
      <p className="text-center text-sm text-zinc-400">
        ¿No tienes una cuenta?{' '}
        <Link
          href="/signup"
          className="text-amber-500 font-bold hover:underline inline-flex items-center gap-1"
        >
          Regístrate aquí
          <ArrowRight className="w-3 h-3" />
        </Link>
      </p>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex bg-zinc-950 text-white">
      {/* Left side — Image (hidden on mobile) */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.pexels.com/photos/1813466/pexels-photo-1813466.jpeg"
          alt="Lumière — Experiencia gastronómica premium"
          className="absolute inset-0 w-full h-full object-cover grayscale opacity-80"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-linear-to-br from-zinc-950/90 via-zinc-950/40 to-amber-500/10" />
        <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-transparent to-transparent" />

        {/* Content overlay */}
        <div className="relative h-full flex flex-col justify-between p-12 z-10">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-xl bg-linear-to-br from-amber-500 to-amber-600 flex items-center justify-center transition-transform group-hover:scale-110 shrink-0">
                <UtensilsCrossed className="w-6 h-6 text-black" />
              </div>
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                Lumière
              </span>
            </Link>
          </motion.div>

          {/* Tagline */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
            className="max-w-md"
          >
            <h1 className="font-display text-4xl xl:text-5xl font-bold leading-tight mb-4 text-white">
              Una experiencia{' '}
              <span className="text-amber-500">gastronómica</span>{' '}
              inolvidable
            </h1>
            <p className="text-lg text-zinc-400 leading-relaxed">
              Pide online, reserva tu mesa y disfruta de la mejor cocina de Santiago con delivery de alta fidelidad.
            </p>
          </motion.div>

          {/* Decorative dots */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="w-2 h-2 rounded-full bg-amber-500/50" />
            <span className="w-2 h-2 rounded-full bg-amber-500/20" />
          </motion.div>
        </div>
      </div>

      {/* Right side — Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
        </div>

        {/* Suspense is required in Next.js App Router when using useSearchParams inside components */}
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            <p className="text-sm text-zinc-500">Cargando...</p>
          </div>
        }>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}