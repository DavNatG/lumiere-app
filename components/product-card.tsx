'use client';

import { motion } from 'framer-motion';
import { Plus, Heart, Share2, Star, Clock, Flame } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

// Rutas relativas seguras
import { Button } from './ui/button';
import { useCart } from '../lib/cart-context';
import type { Product } from '../lib/supabase';
import { cn, formatCLP } from '../lib/utils';

type ProductCardProps = {
  product: Product;
  index?: number;
};

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem } = useCart();
  const [fav, setFav] = useState(false);

  const price = product.discount_price || product.price;
  const hasDiscount =
    product.discount_price && product.discount_price < product.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min((index % 4) * 0.05, 0.2) }}
      className="group relative bg-zinc-900/40 rounded-2xl overflow-hidden border border-zinc-900 hover:border-amber-500/30 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/5 will-change-transform"
    >
      {/* Image */}
      <div className="relative aspect-4/3 overflow-hidden bg-zinc-950 rounded-t-2xl">
        {product.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy" // Evita cargar imágenes fuera de pantalla de golpe
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 will-change-transform"
          />
        )}
        {/* Top badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {hasDiscount && (
            <span className="px-2.5 py-1 rounded-full bg-red-500/90 text-white text-xs font-bold shadow-md">
              -{Math.round((1 - product.discount_price! / product.price) * 100)}%
            </span>
          )}
          {product.is_spicy && (
            <span className="px-2.5 py-1 rounded-full bg-amber-500/90 text-black text-xs font-bold flex items-center gap-1 shadow-md">
              <Flame className="w-3 h-3 fill-black" /> Picante
            </span>
          )}
        </div>

        {/* Top right actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
          <button
            onClick={() => {
              setFav(!fav);
              toast.success(fav ? 'Quitado de favoritos' : 'Agregado a favoritos');
            }}
            className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-zinc-800/50 flex items-center justify-center hover:bg-black/80 text-white transition-colors"
            aria-label="Favorito"
          >
            <Heart
              className={cn('w-4 h-4 transition-colors', fav ? 'fill-red-500 text-red-500' : 'text-zinc-300')}
            />
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/menu?q=${encodeURIComponent(product.name)}`);
              toast.success('Link copiado al portapapeles');
            }}
            className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md border border-zinc-800/50 flex items-center justify-center hover:bg-black/80 text-zinc-300 hover:text-white transition-colors"
            aria-label="Compartir"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Rating */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-zinc-800/50 text-xs font-medium text-white shadow-sm z-10">
          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
          {product.rating.toFixed(1)}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-base mb-1 line-clamp-1 text-white">
          {product.name}
        </h3>
        <p className="text-sm text-zinc-400 line-clamp-2 mb-3 h-10">
          {product.description}
        </p>

        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-zinc-500 mb-3">
          {product.prep_time_minutes && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-zinc-600" />
              {product.prep_time_minutes} min
            </span>
          )}
          {product.calories != null && product.calories > 0 && (
            <span>{product.calories} kcal</span>
          )}
          {product.is_vegan && (
            <span className="text-emerald-500 font-medium">Vegano</span>
          )}
          {product.is_gluten_free && (
            <span className="text-emerald-500 font-medium">S/Gluten</span>
          )}
        </div>

        {/* Price + Add */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-amber-500">
              {formatCLP(price)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-zinc-500 line-through">
                {formatCLP(product.price)}
              </span>
            )}
          </div>
          <Button
            size="sm"
            onClick={() => addItem(product)}
            disabled={!product.is_available}
            className="rounded-full bg-amber-500 hover:bg-amber-600 text-black font-semibold disabled:bg-zinc-800 disabled:text-zinc-600 transition-colors"
          >
            <Plus className="w-4 h-4 mr-1" />
            Agregar
          </Button>
        </div>
      </div>
    </motion.div>
  );
}