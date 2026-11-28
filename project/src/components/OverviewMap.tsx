import { ArrowLeft, Map, Navigation, Route, Flag, ShoppingCart, Footprints, BarChart3 } from 'lucide-react';
import type { CartItem } from '../types';
import type { Branch } from '../lib/branches';

interface OverviewMapProps { branch: Branch; items: CartItem[]; onStart: () => void; onOpenPicker?: () => void; onOpenManager?: () => void; }

const AISLE_ROWS = [
  { number: 1, label: 'מקררי חלב', top: 18, color: 'bg-blue-500' },
  { number: 5, label: 'פירות וירקות', top: 30, color: 'bg-green-500' },
  { number: 2, label: 'דגנים ורטבים', top: 44, color: 'bg-amber-500' },
  { number: 3, label: 'חומרי ניקוי', top: 58, color: 'bg-cyan-500' },
  { number: 4, label: 'חטיפים ומשקאות', top: 72, color: 'bg-red-500' },
];

export function OverviewMap({ branch, items, onStart, onOpenPicker, onOpenManager }: OverviewMapProps) {
  const routeItems = items.filter((item) => item.status === 'pending').sort((a, b) => a.aisleNumber - b.aisleNumber);
  const visitedAisles = new Set(routeItems.map((item) => item.aisleNumber));
  const routePath = visitedAisles.size > 0 ? AISLE_ROWS.filter((row) => visitedAisles.has(row.number)) : [];

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6" dir="rtl">
      <div className="mx-auto max-w-6xl">
        <button className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-slate-600" onClick={() => (onOpenPicker ? onOpenPicker() : window.history.back())}>
          <ArrowLeft className="h-4 w-4" /> החלפת סניף
        </button>

        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold text-[#d8232a]">{branch.name}</p>
            <h1 className="text-3xl font-black text-[#124b72]">מפת המסלול שלך</h1>
            <p className="mt-1 text-slate-600">מבט־על לפני שמתחילים ללכת במעברים. המסלול הכחול מסמן את סדר הליקוט המומלץ.</p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm">
            <Route className="h-5 w-5 text-[#0d98b8]" />
            {routeItems.length} תחנות במסלול
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          {/* Top-down store map with continuous route line */}
          <div className="relative min-h-[480px] overflow-hidden rounded-3xl bg-slate-900 shadow-xl">
            <img src={branch.mapImage} alt="מפת החנות" className="absolute inset-0 h-full w-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-slate-950/50" />

            {/* Aisle rows */}
            {AISLE_ROWS.map((row) => {
              const inRoute = visitedAisles.has(row.number);
              const stop = routePath.findIndex((r) => r.number === row.number);
              return (
                <div
                  key={row.number}
                  className={`absolute right-[18%] left-[18%] rounded-lg flex items-center justify-between px-3 transition-all ${inRoute ? `${row.color} bg-opacity-80 shadow-lg` : 'bg-slate-600/70'}`}
                  style={{ top: `${row.top}%`, height: '6%' }}
                >
                  <span className="text-xs font-black text-white truncate">{row.number}. {row.label}</span>
                  {inRoute && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10px] font-black text-[#124b72] shadow">
                      {stop + 1}
                    </span>
                  )}
                </div>
              );
            })}

            {/* SVG continuous blue route line: entrance -> numbered stops -> checkout */}
            <svg className="absolute inset-0 h-full w-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 100">
              <defs>
                <marker id="arrowhead" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
                  <polygon points="0 0, 4 2, 0 4" fill="#0d98b8" />
                </marker>
              </defs>
              {/* Entrance at top-right, go down through each aisle stop, end at bottom-left checkout */}
              {routePath.length > 0 && (() => {
                const points: [number, number][] = [];
                points.push([85, 12]); // entrance
                routePath.forEach((row) => {
                  points.push([70, row.top + 3]); // approach from right side
                  points.push([30, row.top + 3]); // pass the aisle
                });
                points.push([20, 88]); // checkout
                const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
                return (
                  <>
                    <path d={d} fill="none" stroke="#0d98b8" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="0" className="drop-shadow-[0_0_3px_rgba(13,152,184,0.6)]" />
                    <path d={d} fill="none" stroke="#7dd3fc" strokeWidth="0.5" strokeLinecap="round" opacity="0.7" />
                  </>
                );
              })()}
            </svg>

            {/* Entrance marker */}
            <div className="absolute right-[5%] top-[8%] flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-black text-[#124b72] shadow-lg">
              <Flag className="h-3.5 w-3.5 text-[#d8232a]" />
              כניסה
            </div>
            {/* Checkout marker */}
            <div className="absolute left-[5%] bottom-[6%] flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-black text-[#124b72] shadow-lg">
              <ShoppingCart className="h-3.5 w-3.5 text-[#0d98b8]" />
              קופות
            </div>
            {/* Walking direction hint */}
            <div className="absolute bottom-4 right-4 flex items-center gap-2 rounded-xl bg-slate-950/70 px-3 py-2 text-xs font-bold text-white">
              <Footprints className="h-4 w-4 text-[#0d98b8]" />
              מסלול כחול רציף: כניסה → תחנות ליקוט → קופות
            </div>
          </div>

          <aside className="rounded-3xl bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Map className="h-5 w-5 text-[#0d98b8]" />
              <h2 className="font-black text-[#124b72]">תחנות במסלול</h2>
            </div>
            <div className="mt-4 space-y-3">
              {routeItems.map((item, index) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0d98b8] text-sm font-black text-white">{index + 1}</div>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-500">מעבר {item.aisleNumber}</p>
                  </div>
                </div>
              ))}
              {routeItems.length === 0 && <p className="text-sm text-slate-400">אין פריטים במסלול. הוסיפו מוצרים לסל.</p>}
            </div>
            <div className="mt-7 flex items-center gap-2">
              {onOpenManager && (
                <button onClick={onOpenManager} className="flex items-center justify-center gap-1.5 rounded-xl bg-[#124b72] px-4 py-3.5 text-sm font-black text-white shadow transition hover:bg-[#0d3a5a]">
                  <BarChart3 className="h-4 w-4" /> מנהל
                </button>
              )}
              <button onClick={onStart} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#d8232a] px-5 py-3.5 font-black text-white shadow-lg transition hover:bg-[#b91c25]">
                <Navigation className="h-5 w-5" /> התחל ניווט
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
