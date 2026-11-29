import { useEffect, useMemo, useState } from 'react';
import {
  Store, MapPin, Search, X, Navigation, Clock, Wallet, Tag, Loader2,
  ChevronDown, TriangleAlert, ArrowLeft,
} from 'lucide-react';
import {
  BRANCHES, CHAINS, distanceKm, getUserLocation, isOpenNow, openingHoursText,
  priceLevelLabel, type Branch,
} from '../lib/branches';
import { estimateCartAtBranch } from '../lib/priceComparison';
import type { CartItem } from '../types';

type SortMode = 'distance' | 'price';

interface BranchPickerProps {
  items: CartItem[];
  activeBranch: Branch | null;
  onSelect: (branch: Branch) => void;
  onClose?: () => void;
  variant?: 'screen' | 'modal';
}

const FILTER_PRICE_OPTIONS: Array<{ id: 'all' | 1 | 2 | 3; label: string }> = [
  { id: 'all', label: 'כל המחירים' },
  { id: 1, label: 'זול' },
  { id: 2, label: 'בינוני' },
  { id: 3, label: 'יוקרתי' },
];

function StatusChip({ branch }: { branch: Branch }) {
  const open = isOpenNow(branch);
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black ${open ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}>
      <Clock className="h-3 w-3" />
      {open ? 'פתוח עכשיו' : 'סגור'} · {openingHoursText(branch)}
    </span>
  );
}

export function BranchPicker({ items, activeBranch, onSelect, onClose, variant = 'screen' }: BranchPickerProps) {
  const [query, setQuery] = useState('');
  const [chainFilter, setChainFilter] = useState<string>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [priceFilter, setPriceFilter] = useState<'all' | 1 | 2 | 3>('all');
  const [openOnly, setOpenOnly] = useState(false);
  const [nearestOnly, setNearestOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('distance');
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number; label: string | null } | null>(null);
  const [locating, setLocating] = useState(true);
  const [showCityList, setShowCityList] = useState(false);

  useEffect(() => {
    let active = true;
    getUserLocation().then((loc) => {
      if (active) { setUserLoc(loc); setLocating(false); }
    });
    return () => { active = false; };
  }, []);

  const distances = useMemo(() => {
    const map = new Map<string, number>();
    const origin = userLoc ?? { lat: 32.0853, lng: 34.8338 };
    for (const branch of BRANCHES) map.set(branch.id, distanceKm(origin, branch));
    return map;
  }, [userLoc]);

  const cities = useMemo(() => Array.from(new Set(BRANCHES.map((branch) => branch.city))).sort(), []);

  const filtered = useMemo(() => {
    const q = query.trim();
    let list = BRANCHES.filter((branch) => {
      if (chainFilter !== 'all' && branch.chainId !== chainFilter) return false;
      if (cityFilter !== 'all' && branch.city !== cityFilter) return false;
      if (priceFilter !== 'all' && branch.priceLevel !== priceFilter) return false;
      if (openOnly && !isOpenNow(branch)) return false;
      if (nearestOnly && (distances.get(branch.id) ?? 99) > 10) return false;
      if (q && !`${branch.name} ${branch.city} ${branch.address} ${branch.chainName}`.includes(q)) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sortMode === 'price') {
        const ea = estimateCartAtBranch(a, items).subtotal;
        const eb = estimateCartAtBranch(b, items).subtotal;
        return ea - eb;
      }
      return (distances.get(a.id) ?? 99) - (distances.get(b.id) ?? 99);
    });
    return list;
  }, [query, chainFilter, cityFilter, priceFilter, openOnly, nearestOnly, sortMode, distances, items]);

  const activeFilters = [chainFilter !== 'all', cityFilter !== 'all', priceFilter !== 'all', openOnly, nearestOnly].filter(Boolean).length;

  const header = (
    <div className="mb-6 text-center">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#d8232a] text-white shadow-lg">
        <Store className="h-8 w-8" />
      </div>
      <h1 className="mt-2 text-3xl font-black text-[#124b72]">בחירת סופרמרקט וסניף</h1>
      <p className="mt-2 text-slate-600">סננו לפי רשת, עיר, מרחק, שעות פתיחה ומחיר — וצפו בהערכת עלות הסל שלכם בכל סניף.</p>
    </div>
  );

  return (
    <div className={variant === 'modal' ? 'fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-6' : 'min-h-screen bg-slate-100 px-4 py-8'} dir="rtl">
      <div className={variant === 'modal'
        ? 'flex h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-slate-50 shadow-2xl sm:rounded-3xl'
        : 'mx-auto w-full max-w-3xl'}>
        <div className={variant === 'modal' ? 'flex-1 overflow-y-auto px-4 py-6' : ''}>
          {header}
          {variant === 'modal' && onClose && (
            <button onClick={onClose} className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-slate-500 shadow-md hover:text-slate-700" aria-label="סגירה">
              <X className="h-5 w-5" />
            </button>
          )}

          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="חיפוש חופשי: רשת, סניף, עיר או כתובת..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-9 text-sm outline-none transition focus:border-[#0d98b8] focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <div className="relative">
                <select value={chainFilter} onChange={(event) => setChainFilter(event.target.value)} className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-9 text-xs font-bold text-slate-700 outline-none focus:border-[#0d98b8]">
                  <option value="all">כל הרשתות</option>
                  {CHAINS.map((chain) => <option key={chain.id} value={chain.id}>{chain.name}</option>)}
                </select>
                <Tag className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <ChevronDown className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>

              <div className="relative">
                <button onClick={() => setShowCityList((value) => !value)} className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {cityFilter === 'all' ? 'כל הערים' : cityFilter}
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>
                {showCityList && (
                  <div className="absolute right-0 top-11 z-30 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                    <button onClick={() => { setCityFilter('all'); setShowCityList(false); }} className="block w-full px-3 py-2 text-right text-xs font-bold text-slate-600 hover:bg-slate-50">כל הערים</button>
                    {cities.map((city) => (
                      <button key={city} onClick={() => { setCityFilter(city); setShowCityList(false); }} className="block w-full px-3 py-2 text-right text-xs font-bold text-slate-700 hover:bg-slate-50">{city}</button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex overflow-hidden rounded-xl border border-slate-200">
                {FILTER_PRICE_OPTIONS.map((option) => (
                  <button key={String(option.id)} onClick={() => setPriceFilter(option.id)} className={`px-2.5 py-2 text-xs font-bold transition ${priceFilter === option.id ? 'bg-[#124b72] text-white' : 'bg-slate-50 text-slate-500 hover:text-[#124b72]'}`}>{option.label}</button>
                ))}
              </div>

              <button onClick={() => setOpenOnly((value) => !value)} className={`rounded-xl px-3 py-2 text-xs font-bold transition ${openOnly ? 'bg-emerald-600 text-white' : 'border border-slate-200 bg-slate-50 text-slate-600'}`}>פתוח כעת</button>
              <button onClick={() => setNearestOnly((value) => !value)} className={`flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition ${nearestOnly ? 'bg-[#0d98b8] text-white' : 'border border-slate-200 bg-slate-50 text-slate-600'}`}>
                <Navigation className="h-3.5 w-3.5" /> עד 10 ק"מ
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-1 text-xs text-slate-500">
                {locating ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> מאתר מיקום...</> : userLoc?.label ? <>{userLoc.label}</> : <><MapPin className="h-3.5 w-3.5 text-[#0d98b8]" /> לפי המיקום שלכם</>}
                {activeFilters > 0 && <span className="mr-2 rounded-full bg-[#d8232a]/10 px-2 py-0.5 font-bold text-[#d8232a]">{activeFilters} מסננים</span>}
              </div>
              <div className="flex overflow-hidden rounded-lg border border-slate-200 text-xs font-bold">
                <button onClick={() => setSortMode('distance')} className={`px-3 py-1.5 ${sortMode === 'distance' ? 'bg-[#124b72] text-white' : 'bg-white text-slate-500'}`}>מהקרוב</button>
                <button onClick={() => setSortMode('price')} className={`px-3 py-1.5 ${sortMode === 'price' ? 'bg-[#124b72] text-white' : 'bg-white text-slate-500'}`}>מהזול</button>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-3 pb-6">
            {filtered.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <TriangleAlert className="mx-auto h-8 w-8 text-amber-500" />
                <p className="mt-3 font-bold text-slate-700">לא נמצאו סניפים</p>
                <p className="mt-1 text-sm text-slate-500">נסו לשחרר מסננים או לשנות את החיפוש.</p>
              </div>
            )}

            {filtered.map((branch) => {
              const estimate = estimateCartAtBranch(branch, items);
              const distance = distances.get(branch.id);
              const isActive = activeBranch?.id === branch.id;
              return (
                <button
                  key={branch.id}
                  onClick={() => onSelect(branch)}
                  className={`block w-full rounded-2xl border bg-white p-4 text-right shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg ${isActive ? 'border-[#0d98b8] ring-2 ring-cyan-100' : 'border-slate-200'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-black text-[#124b72]">{branch.name}</h2>
                        {isActive && <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[10px] font-black text-cyan-700">סניף פעיל</span>}
                      </div>
                      <p className="mt-1 flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-3.5 w-3.5" /> {branch.address}, {branch.city}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <StatusChip branch={branch} />
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                          <Navigation className="h-3 w-3 text-[#0d98b8]" /> {distance !== undefined ? `${distance} ק"מ` : '—'}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">רמת מחיר: {priceLevelLabel(branch.priceLevel)}</span>
                      </div>
                    </div>
                    <div className="shrink-0 rounded-2xl bg-gradient-to-b from-[#124b72] to-[#0d98b8] px-3 py-2 text-center text-white shadow">
                      <p className="text-[10px] font-bold text-cyan-100">הערכת הסל</p>
                      <p className="text-lg font-black leading-tight">₪{estimate.subtotal.toFixed(2)}</p>
                      {estimate.missingCount > 0 && <p className="text-[10px] font-bold text-amber-200">חסרים {estimate.missingCount} פריטים</p>}
                    </div>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-black text-[#0d98b8]">{isActive ? 'המשך בסניף זה' : 'מעבר לסניף'} <ArrowLeft className="h-4 w-4" /></span>
                </button>
              );
            })}
          </div>
        </div>

        {variant === 'modal' && onClose && (
          <div className="border-t border-slate-200 bg-white p-3">
            <button onClick={onClose} className="w-full rounded-xl bg-slate-100 py-3 text-sm font-black text-slate-600 hover:bg-slate-200">סגירה</button>
          </div>
        )}
      </div>
    </div>
  );
}

export function WelcomeBranchSelection({ items, onSelect }: { items: CartItem[]; onSelect: (branch: Branch) => void }) {
  return <div className="min-h-screen bg-slate-100"><BranchPicker items={items} activeBranch={null} onSelect={onSelect} variant="screen" /></div>;
}
