import { useState, useMemo } from 'react';
import { Star, Plus, Check, Search, MapPin } from 'lucide-react';
import { FAVORITE_PRODUCTS } from '../data';
import type { Product } from '../types';

interface FavoritesGridProps {
  onQuickAdd: (product: Product) => void;
  activeBarcodes: string[];
}

const CATEGORY_LABELS: Record<number, string> = {
  1: 'חלב ומקרר',
  2: 'מדפים יבשים',
  5: 'פירות וירקות',
};

export function FavoritesGrid({ onQuickAdd, activeBarcodes }: FavoritesGridProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const activeSet = useMemo(() => new Set(activeBarcodes), [activeBarcodes]);

  const categories = useMemo(() => {
    const set = new Set(FAVORITE_PRODUCTS.map((p) => p.aisleNumber));
    return Array.from(set).sort((a, b) => a - b);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim();
    return FAVORITE_PRODUCTS.filter((p) => {
      if (selectedCategory !== null && p.aisleNumber !== selectedCategory) return false;
      if (q && !p.name.includes(q)) return false;
      return true;
    });
  }, [query, selectedCategory]);

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-l from-[#124b72] to-[#0d98b8] p-5 text-white">
        <div className="flex items-center gap-2">
          <Star className="h-6 w-6 text-[#d8232a]" />
          <div>
            <p className="text-sm text-cyan-100">הקנייה הקבועה שלי</p>
            <h2 className="text-2xl font-black">מועדפים — הוספה מהירה</h2>
          </div>
        </div>
        <p className="mt-2 text-sm text-cyan-100">
          לחצו על מוצר כדי להוסיף אותו מיד לסל הקניות האקטיבי. מוצרים שכבר בסל מסומנים.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="חיפוש מוצר..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-4 text-sm text-slate-800 outline-none focus:border-[#0d98b8] focus:ring-2 focus:ring-[#0d98b8]/20"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
              selectedCategory === null ? 'bg-[#124b72] text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            הכל
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                selectedCategory === cat ? 'bg-[#124b72] text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {CATEGORY_LABELS[cat] ?? `מעבר ${cat}`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          <p className="font-bold">לא נמצאו מוצרים</p>
          <p className="text-sm">נסה חיפוש אחר או החלף קטגוריה.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) => {
            const inCart = activeSet.has(product.barcode);
            return (
              <button
                key={product.id}
                onClick={() => onQuickAdd(product)}
                disabled={inCart}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white text-right shadow-sm transition-all ${
                  inCart
                    ? 'border-brand-300 opacity-80'
                    : 'border-slate-200 hover:-translate-y-1 hover:border-[#0d98b8] hover:shadow-lg'
                }`}
              >
                <div className="relative h-32 overflow-hidden bg-slate-100">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                      inCart ? 'grayscale' : ''
                    }`}
                  />
                  <div className="absolute top-2 right-2 rounded-lg bg-white/90 px-2 py-1 text-[11px] font-bold text-slate-600 shadow-sm">
                    ₪{product.price.toFixed(2)}
                  </div>
                  {inCart && (
                    <div className="absolute inset-0 flex items-center justify-center bg-brand-500/25">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg">
                        <Check className="h-6 w-6" />
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-3">
                  <h3 className="text-sm font-black leading-5 text-slate-800">{product.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                    <MapPin className="h-3 w-3" />
                    {CATEGORY_LABELS[product.aisleNumber] ?? `מעבר ${product.aisleNumber}`}
                  </p>
                  <span
                    className={`mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition-colors ${
                      inCart
                        ? 'bg-brand-50 text-brand-600'
                        : 'bg-[#d8232a] text-white group-hover:bg-[#b91c25]'
                    }`}
                  >
                    {inCart ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> בסל
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" /> הוסף
                      </>
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
