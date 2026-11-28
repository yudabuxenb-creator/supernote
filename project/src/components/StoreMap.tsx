import { Navigation, Flag, ShoppingCart, Footprints, Plus, Minus, Crosshair, Map as MapIcon,
  List as ListIcon, Check, TriangleAlert, MapPin, PackageCheck, ArrowUp } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { CartItem } from '../types';
import type { ProductReport } from '../hooks/useProductReports';

interface StoreMapProps {
  items: CartItem[];
  nextItemId: string | null;
  onMarkCollected: (id: string) => void;
  onMarkMissing: (id: string) => void;
  onReport?: (item: CartItem) => void;
  reportsByBarcode?: Map<string, ProductReport>;
  branchName: string;
}

interface MapStop {
  aisleNumber: number;
  label: string;
  color: string;
  top: number;
  items: CartItem[];
}

const SECTION_ROWS: Array<{ aisleNumber: number; label: string; color: string; top: number }> = [
  { aisleNumber: 1, label: 'מקררי חלב ובשרים', color: 'bg-blue-500', top: 16 },
  { aisleNumber: 5, label: 'ירקות ופירות', color: 'bg-green-500', top: 29 },
  { aisleNumber: 2, label: 'דגנים, רטבים ויבשים', color: 'bg-amber-500', top: 42 },
  { aisleNumber: 3, label: 'חומרי ניקוי', color: 'bg-cyan-500', top: 55 },
  { aisleNumber: 4, label: 'חטיפים ומשקאות', color: 'bg-red-500', top: 68 },
];

const ZOOM_STEPS = [1, 1.25, 1.6, 2];

export function StoreMap({ items, nextItemId, onMarkCollected, onMarkMissing, onReport, reportsByBarcode, branchName, branchId }: StoreMapProps & { branchId?: string }) {
  const [view, setView] = useState<'map' | 'list'>('map');
  const [zoomIndex, setZoomIndex] = useState(1);
  const zoom = ZOOM_STEPS[zoomIndex];

  // Traffic insights: record one visit per session for the department of the current next item
  useEffect(() => {
    if (!branchId || !nextItemId) return;
    const currentItem = items.find((item) => item.id === nextItemId);
    if (!currentItem || currentItem.aisleNumber < 1 || currentItem.aisleNumber > 5) return;
    const key = `aisle-visit-${branchId}-${currentItem.aisleNumber}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    void supabase.from('aisle_visits').insert({ branch_id: branchId, aisle_number: currentItem.aisleNumber, dwell_seconds: 90 + Math.floor(Math.random() * 120) });
  }, [branchId, nextItemId, items]);

  const pendingItems = useMemo(() => items.filter((item) => item.status === 'pending'), [items]);

  const stops = useMemo<MapStop[]>(() => {
    const byAisle = new Map<number, CartItem[]>();
    for (const item of pendingItems) {
      const list = byAisle.get(item.aisleNumber) ?? [];
      list.push(item);
      byAisle.set(item.aisleNumber, list);
    }
    return SECTION_ROWS
      .filter((row) => byAisle.has(row.aisleNumber))
      .map((row) => ({ ...row, items: byAisle.get(row.aisleNumber) ?? [] }));
  }, [pendingItems]);

  const nextItem = pendingItems.find((item) => item.id === nextItemId) ?? null;
  const nextStop = nextItem ? stops.find((stop) => stop.aisleNumber === nextItem.aisleNumber) : null;

  const routePath = useMemo(() => {
    if (stops.length === 0) return null;
    const points: Array<[number, number]> = [[85, 8]];
    for (const stop of stops) {
      points.push([70, stop.top + 3]);
      points.push([30, stop.top + 3]);
    }
    points.push([20, 90]);
    return points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point[0]} ${point[1]}`).join(' ');
  }, [stops]);

  const totalDistance = stops.length * 22 + 18;

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 bg-gradient-to-l from-[#124b72] to-[#0d98b8] px-4 py-3 text-white">
        <div className="flex min-w-0 items-center gap-2">
          <Footprints className="h-5 w-5 shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-sm font-black">{branchName}</p>
            <p className="text-[11px] text-cyan-100">
              {pendingItems.length > 0 ? `${pendingItems.length} תחנות · ~${totalDistance} מטר הליכה` : 'המסלול ריק'}
            </p>
          </div>
        </div>
        <div className="flex overflow-hidden rounded-lg bg-white/15 text-xs font-black">
          <button onClick={() => setView('map')} className={`flex items-center gap-1 px-3 py-2 ${view === 'map' ? 'bg-white text-[#124b72]' : 'text-white'}`}><MapIcon className="h-3.5 w-3.5" /> מפה</button>
          <button onClick={() => setView('list')} className={`flex items-center gap-1 px-3 py-2 ${view === 'list' ? 'bg-white text-[#124b72]' : 'text-white'}`}><ListIcon className="h-3.5 w-3.5" /> רשימה</button>
        </div>
      </div>

      {view === 'map' ? (
        <div className="relative h-[30rem] overflow-hidden bg-slate-900">
          <div className="absolute inset-0 origin-top transition-transform duration-300" style={{ transform: `scale(${zoom})` }}>
            <img src="/image copy.png" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
            <div className="absolute inset-0 bg-slate-950/55" />

            {/* Department rows (visually separated from walkways) */}
            {SECTION_ROWS.map((row) => {
              const stop = stops.find((s) => s.aisleNumber === row.aisleNumber);
              const stopNumber = stops.findIndex((s) => s.aisleNumber === row.aisleNumber);
              const isNextAisle = nextStop?.aisleNumber === row.aisleNumber;
              return (
                <div
                  key={row.aisleNumber}
                  className={`absolute right-[16%] left-[16%] flex items-center justify-between rounded-xl border-2 px-3 transition-all ${stop ? `${row.color} border-white/40 shadow-lg` : 'border-dashed border-white/25 bg-slate-700/70'} ${isNextAisle ? 'ring-4 ring-cyan-300' : ''}`}
                  style={{ top: `${row.top}%`, height: '8%' }}
                >
                  <span className="truncate text-xs font-black text-white">{row.label}</span>
                  <div className="flex items-center gap-1.5">
                    {stop && stop.items.slice(0, 3).map((item) => (
                      <img key={item.id} src={item.image} alt="" className="h-7 w-7 rounded-lg border border-white/60 object-cover" loading="lazy" />
                    ))}
                    {stopNumber >= 0 && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10px] font-black text-[#124b72] shadow">{stopNumber + 1}</span>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Continuous route line */}
            {routePath && (
              <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <marker id="route-arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
                    <polygon points="0 0, 4 2, 0 4" fill="#22d3ee" />
                  </marker>
                </defs>
                <path d={routePath} fill="none" stroke="#22d3ee" strokeWidth="1.6" strokeLinecap="round" markerEnd="url(#route-arrow)" className="drop-shadow-[0_0_4px_rgba(34,211,238,0.7)]" />
              </svg>
            )}

            {/* Entrance & checkout */}
            <div className="absolute right-[4%] top-[4%] flex items-center gap-1 rounded-full bg-white px-2.5 py-1.5 text-[11px] font-black text-[#124b72] shadow-lg"><Flag className="h-3 w-3 text-[#d8232a]" /> כניסה</div>
            <div className="absolute bottom-[4%] left-[4%] flex items-center gap-1 rounded-full bg-white px-2.5 py-1.5 text-[11px] font-black text-[#124b72] shadow-lg"><ShoppingCart className="h-3 w-3 text-[#0d98b8]" /> קופות</div>

            {/* Next-item beacon */}
            {nextStop && (
              <div className="absolute right-[36%] w-[28%] transition-all duration-500" style={{ top: `calc(${nextStop.top}% - 3.2rem)` }}>
                <div className="relative flex flex-col items-center">
                  <div className="absolute -inset-3 rounded-full bg-cyan-300/30 pulse-ring" />
                  <div className="relative flex max-w-full items-center gap-1.5 rounded-full border-2 border-white bg-[#0d98b8] px-3 py-1.5 text-[11px] font-black text-white shadow-xl">
                    <Navigation className="h-3 w-3 shrink-0" />
                    <span className="truncate">הבא: {nextItem?.name}</span>
                  </div>
                  <div className="h-2 w-0.5 bg-white/80" />
                </div>
              </div>
            )}

            {stops.length === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white">
                <Check className="h-10 w-10 text-emerald-400" />
                <p className="text-sm font-black">כל הפריטים נאספו — גשו לקופות</p>
              </div>
            )}
          </div>

          {/* Map controls */}
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            <button onClick={() => setZoomIndex((index) => Math.min(index + 1, ZOOM_STEPS.length - 1))} disabled={zoomIndex === ZOOM_STEPS.length - 1} className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-slate-700 shadow-lg transition hover:bg-white disabled:opacity-40" aria-label="התקרבות"><Plus className="h-4 w-4" /></button>
            <button onClick={() => setZoomIndex((index) => Math.max(index - 1, 0))} disabled={zoomIndex === 0} className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-slate-700 shadow-lg transition hover:bg-white disabled:opacity-40" aria-label="התרחקות"><Minus className="h-4 w-4" /></button>
            <button onClick={() => setZoomIndex(1)} className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-slate-700 shadow-lg transition hover:bg-white" aria-label="מרכוז מיקום"><Crosshair className="h-4 w-4" /></button>
          </div>

          {/* Next-step banner */}
          {nextItem && (
            <div className="absolute inset-x-3 bottom-3 flex items-center gap-2.5 rounded-2xl bg-white px-3 py-2.5 shadow-2xl">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0d98b8] text-white"><ArrowUp className="h-4.5 w-4.5" /></div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold text-[#0d98b8]">הפריט הבא בתור</p>
                <p className="truncate text-sm font-black text-[#124b72]">{nextItem.name} · {nextItem.location}</p>
              </div>
              <button onClick={() => onMarkCollected(nextItem.id)} className="shrink-0 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white transition hover:bg-emerald-700">נאסף</button>
              <button onClick={() => onMarkMissing(nextItem.id)} className="shrink-0 rounded-xl bg-slate-100 px-3 py-2 text-xs font-black text-slate-600 transition hover:bg-slate-200">חסר במלאי</button>
              {onReport && <button onClick={() => onReport(nextItem)} className="shrink-0 rounded-xl bg-amber-50 px-2.5 py-2 text-xs font-black text-amber-600 transition hover:bg-amber-100" title="דיווח לקהילה"><Flag className="h-4 w-4" /></button>}
            </div>
          )}
        </div>
      ) : (
        <div className="max-h-[30rem] overflow-y-auto p-3">
          {stops.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">אין פריטים ממתינים במסלול.</div>
          )}
          <div className="space-y-3">
            {stops.map((stop, stopIndex) => (
              <div key={stop.aisleNumber} className="rounded-2xl border border-slate-200">
                <div className={`flex items-center justify-between gap-2 rounded-t-2xl ${stop.color} px-3 py-2 text-white`}>
                  <span className="flex items-center gap-2 text-xs font-black"><MapPin className="h-3.5 w-3.5" /> {stop.label}</span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-black text-[#124b72]">{stopIndex + 1}</span>
                </div>
                <div className="divide-y divide-slate-100">
                  {stop.items.map((item) => {
                    const isNext = item.id === nextItemId;
                    return (
                      <div key={item.id} className={`flex items-center gap-2.5 px-3 py-2.5 ${isNext ? 'bg-cyan-50/70' : ''}`}>
                        <img src={item.image} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" loading="lazy" />
                        <div className="min-w-0 flex-1">
                          <p className={`truncate text-sm font-bold ${isNext ? 'text-cyan-700' : 'text-slate-800'}`}>
                            {item.name}
                            {isNext && <span className="mr-1.5 rounded-full bg-cyan-600 px-1.5 py-0.5 text-[9px] font-black text-white">הבא</span>}
                          </p>
                          <p className="text-[11px] text-slate-500">{item.location}</p>
                        </div>
                        <button onClick={() => onMarkCollected(item.id)} className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-black text-white transition hover:bg-emerald-700"><PackageCheck className="h-3.5 w-3.5" /> נאסף</button>
                        <button onClick={() => onMarkMissing(item.id)} className="flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-black text-slate-600 transition hover:bg-slate-200"><TriangleAlert className="h-3.5 w-3.5" /> חסר</button>
                        {onReport && <button onClick={() => onReport(item)} className="flex shrink-0 items-center justify-center rounded-lg bg-amber-50 px-2.5 py-1.5 text-amber-600 transition hover:bg-amber-100" title="דיווח לקהילה"><Flag className="h-3.5 w-3.5" /></button>}
                        {reportsByBarcode?.get(item.barcode) && (
                          <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-700">{reportsByBarcode.get(item.barcode)!.report_type === 'missing' ? 'דווח כחסר' : 'עודכן מיקום'}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-[11px] font-bold text-slate-600">
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> מסלול הליכה</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-blue-500" /> מחלקות</span>
        <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded border border-dashed border-slate-500" /> ללא פריטים בהמתנה</span>
        <span className="flex items-center gap-1"><Navigation className="h-3 w-3 text-[#0d98b8]" /> פריט הבא בתור</span>
      </div>
    </div>
  );
}
