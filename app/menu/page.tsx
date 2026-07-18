'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X, Leaf, Wheat, Flame, Star } from 'lucide-react';

// Rutas relativas seguras
import { Navbar } from '../../components/navbar';
import { Footer } from '../../components/footer';
import { CartDrawer } from '../../components/cart-drawer';
import { ProductCard } from '../../components/product-card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { supabase, type Product, type Category } from '../../lib/supabase';
import { cn, formatCLP } from '../../lib/utils';

type SortOption = 'popular' | 'price_asc' | 'price_desc' | 'rating';

function MenuContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [filters, setFilters] = useState({
    vegan: false,
    vegetarian: false,
    glutenFree: false,
    spicy: false,
    available: false,
    onSale: false,
    maxPrice: 50000,
  });

  useEffect(() => {
    async function fetchData() {
      const [{ data: prods }, { data: cats }] = await Promise.all([
        supabase.from('products').select('*').eq('is_available', true),
        supabase.from('categories').select('*').order('sort_order'),
      ]);
      setProducts(prods || []);
      setCategories(cats || []);
      setLoading(false);
    }
    fetchData();
  }, []);

  const filtered = useMemo(() => {
    let result = [...products];

    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (activeCategory !== 'all') {
      const cat = categories.find((c) => c.slug === activeCategory);
      if (cat) result = result.filter((p) => p.category_id === cat.id);
    }

    if (filters.vegan) result = result.filter((p) => p.is_vegan);
    if (filters.vegetarian) result = result.filter((p) => p.is_vegetarian);
    if (filters.glutenFree) result = result.filter((p) => p.is_gluten_free);
    if (filters.spicy) result = result.filter((p) => p.is_spicy);
    if (filters.available) result = result.filter((p) => p.stock_quantity > 0);
    if (filters.onSale)
      result = result.filter(
        (p) => p.discount_price && p.discount_price < p.price
      );
    result = result.filter((p) => {
      const price = p.discount_price || p.price;
      return price <= filters.maxPrice;
    });

    switch (sortBy) {
      case 'price_asc':
        result.sort(
          (a, b) => (a.discount_price || a.price) - (b.discount_price || b.price)
        );
        break;
      case 'price_desc':
        result.sort(
          (a, b) => (b.discount_price || b.price) - (a.discount_price || a.price)
        );
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        result.sort((a, b) => {
          const aPop = a.tags?.includes('popular') ? 1 : 0;
          const bPop = b.tags?.includes('popular') ? 1 : 0;
          return bPop - aPop || b.rating - a.rating;
        });
    }

    return result;
  }, [products, query, activeCategory, filters, sortBy, categories]);

  const toggleFilter = (key: keyof typeof filters) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeFilterCount = Object.entries(filters).filter(
    ([k, v]) => v === true || (k === 'maxPrice' && typeof v === 'number' && v < 100)
  ).length;

  return (
    <>
      <Navbar />
      <CartDrawer />

      <main className="min-h-screen pt-20 bg-zinc-950 text-white">
        {/* Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <p className="text-amber-500 font-medium text-sm uppercase tracking-wider mb-2">
              Nuestro Menú
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold mb-4">
              Explora cada sabor
            </h1>
            <p className="text-zinc-400 max-w-2xl mx-auto">
              Desde entradas hasta cocktails de autor. Filtra por tus
              preferencias y encuentra tu próximo plato favorito.
            </p>
          </motion.div>

          {/* Search + Filters bar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6 sticky top-16 z-30 py-3 bg-zinc-950/85 backdrop-blur-md rounded-2xl px-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                placeholder="Buscar platos, bebidas..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10 bg-zinc-900 border-zinc-800 text-white placeholder-zinc-500"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={showFilters ? 'default' : 'outline'}
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  "relative rounded-lg border-zinc-800",
                  showFilters ? "bg-amber-500 text-black hover:bg-amber-600" : "text-zinc-300 hover:bg-zinc-900"
                )}
              >
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                Filtros
                {activeFilterCount > 0 && (
                  <span className="ml-2 w-5 h-5 rounded-full bg-amber-500 text-black text-xs flex items-center justify-center font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 text-sm cursor-pointer text-zinc-300 hover:bg-zinc-800 transition-colors focus:outline-none"
              >
                <option value="popular">Más populares</option>
                <option value="price_asc">Precio: menor a mayor</option>
                <option value="price_desc">Precio: mayor a menor</option>
                <option value="rating">Mejor valorados</option>
              </select>
            </div>
          </div>

          {/* Filters panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-6"
              >
                <div className="bg-zinc-900/50 border border-zinc-900 rounded-2xl p-5 flex flex-wrap gap-3">
                  {[
                    { key: 'vegan', label: 'Vegano', icon: Leaf },
                    { key: 'vegetarian', label: 'Vegetariano', icon: Leaf },
                    { key: 'glutenFree', label: 'Sin Gluten', icon: Wheat },
                    { key: 'spicy', label: 'Picante', icon: Flame },
                    { key: 'onSale', label: 'En Oferta', icon: Star },
                    { key: 'available', label: 'Disponible', icon: Star },
                  ].map((f) => (
                    <button
                      key={f.key}
                      onClick={() => toggleFilter(f.key as keyof typeof filters)}
                      className={cn(
                        'px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2',
                        filters[f.key as keyof typeof filters]
                          ? 'bg-amber-500 text-black'
                          : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                      )}
                    >
                      <f.icon className="w-4 h-4" />
                      {f.label}
                    </button>
                  ))}
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <span className="text-sm text-zinc-400">
                      Precio máx: {formatCLP(filters.maxPrice)}
                    </span>
                    <input
                      type="range"
                      min="2000"
                      max="50000"
                      step="1000"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        setFilters({ ...filters, maxPrice: Number(e.target.value) })
                      }
                      className="flex-1 sm:w-40 accent-amber-500"
                    />
                  </div>
                  {activeFilterCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setFilters({
                          vegan: false,
                          vegetarian: false,
                          glutenFree: false,
                          spicy: false,
                          available: false,
                          onSale: false,
                          maxPrice: 100,
                        })
                      }
                      className="ml-auto text-zinc-400 hover:text-white"
                    >
                      <X className="w-4 h-4 mr-1" />
                      Limpiar
                    </Button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Category tabs */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-8">
            <button
              onClick={() => setActiveCategory('all')}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                activeCategory === 'all'
                  ? 'bg-amber-500 text-black'
                  : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-850'
              )}
            >
              Todos
            </button>
            {categories
              .filter((c) => c.slug !== 'promociones')
              .map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.slug)}
                  className={cn(
                    'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                    activeCategory === cat.slug
                      ? 'bg-amber-500 text-black'
                      : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-850'
                  )}
                >
                  {cat.name}
                </button>
              ))}
          </div>

          {/* Results */}
          <div className="mb-4 text-sm text-zinc-500">
            {filtered.length} productos encontrados
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="bg-zinc-900/40 rounded-2xl overflow-hidden border border-zinc-900/80 animate-pulse"
                >
                  <div className="aspect-4/3 bg-zinc-900" />
                  <div className="p-4 space-y-2">
                    <div className="h-5 bg-zinc-900 rounded w-3/4" />
                    <div className="h-4 bg-zinc-900 rounded w-full" />
                    <div className="h-4 bg-zinc-900 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-xl text-zinc-400 mb-2">
                No se encontraron productos
              </p>
              <p className="text-sm text-zinc-500">
                Probá con otros filtros o términos de búsqueda
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <MenuContent />
    </Suspense>
  );
}