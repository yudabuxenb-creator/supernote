import { useMemo } from 'react';
import {
  Trophy, TrendingDown, TriangleAlert, Navigation, Store, ArrowLeft, Sparkles, Wallet, MapPin,
} from 'lucide-react';
import { compareCartAcrossBranches, type BranchPriceEstimate } from '../lib/priceComparison';
import { distanceKm, getChainColor, isOpenNow, priceLevelLabel, type Branch } from '../lib/branches';
import type { CartItem } from '../types';

interface PriceComparisonProps {
  items: CartItem[];
  activeBranch: Branch;
  onSelectBranch: (branch: Branch) => void;
  onNavigateBranch: (branch: Branch) => void;
  userLocation?: { lat: number; lng: number } | null;
}

function rankBadge(index: number): string {
  if (index === 0) return 'bg-amber-100 text-amber-700';
  if (index === 1) return 'bg-slate-200 text-slate-600';
  if (index === 2) return 'bg-orange-100 text-orange-700';
  return 'bg-slate-100 text-slate-400';
}

function EstimateCard({ estimate, rank, isActive, isCheapest, userLocation, onSelect, onNavigate }: {
  estimate: BranchPriceEstimate;
  rank: number;
  isActive: boolean;
  isCheapest: boolean;
  userLocation?: { lat: number; lng: number } | null;
  onSelect: () => void;
  onNavigate: () => void;
}) {
  const branch = estimate.branch;
  const distance = userLocation ? distanceKm(userLocation, branch) : null;

  return (
    <div className={`relative overflow-hidden rounded-2xl border bg-white shadow-sm transition-all hover:shadow-lg ${isActive ? 'border-[#0d98b8] ring-2 ring-cyan-100' : isCheapest ? 'border-emerald-300' : 'border-slate-200'}`}>
      {isCheapest && (
        <div className="flex items-center gap-1.5 bg-emerald-600 px-4 py-1.5 text-xs font-black text-white">
          <Trophy className="h-3.5 w-3.5" /> הסל הזול ביותר
        </div>
      )}
      {isActive && !isCheapest && (
        <div className="flex items-center gap-1.5 bg-[#0d98b8] px-4 py-1.5 text-xs font-black text-white">
          <Store className="h-3.5 w-3.5" /> הסניף הנוכחי שלכם
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black" style={{ backgroundColor: `${getChainColor(branch.chainId)}1a`, color: getChainColor(branch.chainId) }}>{rank + 1}</span>
              <h3 className="truncate font-black text-[#124b72]">{branch.name}</h3>
            </div>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3 w-3" /> {branch.city} · {priceLevelLabel(branch.priceLevel)}{distance !== null && <> · {distance} ק"מ</>}</p>
            {!isOpenNow(branch) && <p className="mt-1 text-[11px] font-bold text-rose-500">סגור כעת</p>}
          </div>
          <div className="shrink-0 text-left">
            <p className={`text-2xl font-black ${isCheapest ? 'text-emerald-600' : 'text-slate-800'}`}>₪{estimate.subtotal.toFixed(2)}</p>
            {estimate.missingCount > 0 ? (
              <p className="flex items-center justify-end gap-1 text-[11px] font-bold text-amber-600"><TriangleAlert className="h-3 w-3" /> חסרים {estimate.missingCount} פריטים</p>
            ) : (
              <p className="text-[11px] font-bold text-emerald-600">כל הפריטים במלאי</p>
            )}
          </div>
        </div>

        {estimate.missingCount > 0 && (
          <p className="mt-2 truncate rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-700">חסר בסניף: {estimate.missingNames.join(', ')}</p>
        )}

        <div className="mt-3 flex gap-2">
          <button onClick={onSelect} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#124b72] px-3 py-2.5 text-xs font-black text-white transition hover:bg-[#0d3a5a]">
            מעבר לסניף <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button onClick={onNavigate} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0d98b8] px-3 py-2.5 text-xs font-black text-white transition hover:bg-[#0b7f9c]">
            <Navigation className="h-3.5 w-3.5" /> מפת הסניף
          </button>
        </div>
      </div>
    </div>
  );
}

export function PriceComparison({ items, activeBranch, onSelectBranch, onNavigateBranch, userLocation }: PriceComparisonProps) {
  const comparison = useMemo(() => compareCartAcrossBranches(items, activeBranch.id), [items, activeBranch.id]);

  if (comparison.estimates.every((estimate) => estimate.itemCount === 0)) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <Wallet className="mx-auto h-10 w-10 text-slate-300" />
        <h2 className="mt-4 text-xl font-black text-[#124b72]">אין פריטים בסל להשוואה</h2>
        <p className="mt-2 text-sm text-slate-500">הוסיפו מוצרים לסל הקניות כדי להשוות מחירים בין הסניפים הקרובים.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-gradient-to-l from-[#124b72] to-[#0d98b8] p-5 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15"><Sparkles className="h-6 w-6" /></div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-cyan-100">השוואת מחירים חכמה · {comparison.estimates[0]?.itemCount ?? 0} פריטים בסל</p>
            {comparison.cheapest && (
              <p className="text-lg font-black leading-tight">
                הסל הזול ביותר: {comparison.cheapest.branch.name} ב-₪{comparison.cheapest.subtotal.toFixed(2)}
              </p>
            )}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div className="rounded-xl bg-white/10 p-3">
            <p className="text-[11px] text-cyan-100">חיסכון מול הסניף שלכם</p>
            <p className={`text-lg font-black ${comparison.savingsVsActive > 0 ? 'text-amber-300' : 'text-white'}`}>
              {comparison.savingsVsActive > 0 ? `₪${comparison.savingsVsActive.toFixed(2)}` : 'אתם במקום הטוב ביותר'}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-3">
            <p className="text-[11px] text-cyan-100">חיסכון מול היקר ביותר</p>
            <p className="flex items-center gap-1 text-lg font-black text-emerald-300"><TrendingDown className="h-4 w-4" /> ₪{comparison.savingsVsMostExpensive.toFixed(2)}</p>
          </div>
          <div className="col-span-2 rounded-xl bg-white/10 p-3 sm:col-span-1">
            <p className="text-[11px] text-cyan-100">הסניף הנוכחי</p>
            <p className="text-lg font-black">₪{comparison.activeEstimate?.subtotal.toFixed(2) ?? '—'}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {comparison.estimates.map((estimate, index) => (
          <EstimateCard
            key={estimate.branch.id}
            estimate={estimate}
            rank={index}
            isActive={estimate.branch.id === activeBranch.id}
            isCheapest={comparison.cheapest?.branch.id === estimate.branch.id}
            userLocation={userLocation}
            onSelect={() => onSelectBranch(estimate.branch)}
            onNavigate={() => onNavigateBranch(estimate.branch)}
          />
        ))}
      </div>
    </div>
  );
}
