import { useMemo } from 'react';
import { Navigation, MapPin, ArrowLeft, ArrowRight, ArrowUp, CornerDownLeft, CheckCircle2, Flag, ShoppingCart } from 'lucide-react';
import type { CartItem } from '../types';

interface NavigationMapProps { nextItem: CartItem | null; currentAisle: number; pendingItems: CartItem[]; scannedItems: CartItem[]; allItems: CartItem[]; }

const AISLE_LAYOUT = [
  { number: 1, label: 'מקררי חלב', side: 'left' as const, color: 'from-brand-400 to-brand-500', chipColor: 'bg-blue-500' },
  { number: 2, label: 'דגנים ורטבים', side: 'right' as const, color: 'from-amber-400 to-orange-500', chipColor: 'bg-amber-500' },
  { number: 3, label: 'חומרי ניקוי', side: 'left' as const, color: 'from-cyan-400 to-blue-500', chipColor: 'bg-cyan-500' },
  { number: 4, label: 'חטיפים ומשקאות', side: 'right' as const, color: 'from-red-400 to-rose-500', chipColor: 'bg-red-500' },
];

const SCENES: Record<number, { title: string; subtitle: string; backgroundImage?: string; backgroundColor: string }> = {
  1: { title: 'מעבר 1 · מקררי חלב', subtitle: 'מקררים משמאל · מדפים מימין', backgroundImage: "url('/image copy.png')", backgroundColor: '#52656a' },
  2: { title: 'מעבר 2 · דגנים ורטבים', subtitle: 'מדפי מזון יבשים משני הצדדים', backgroundColor: '#9a6b3d' },
  3: { title: 'מעבר 3 · חומרי ניקוי', subtitle: 'מדפים גבוהים · אזור ניקיון', backgroundColor: '#427c8b' },
  4: { title: 'מעבר 4 · חטיפים ומשקאות', subtitle: 'מדפי חטיפים · מקררי שתייה בקצה', backgroundColor: '#9a4d4d' },
};

function getInstructionIcon(instruction: string) {
  if (instruction.includes('שמאל')) return <ArrowLeft className="h-5 w-5" />;
  if (instruction.includes('ימין')) return <ArrowRight className="h-5 w-5" />;
  return <ArrowUp className="h-5 w-5" />;
}

function makeVirtualAisleBackground(color: string): string {
  return `linear-gradient(90deg, rgba(12,25,35,.7) 0 12%, transparent 12% 88%, rgba(12,25,35,.7) 88%), repeating-linear-gradient(0deg, rgba(255,255,255,.22) 0 3px, transparent 3px 38px), linear-gradient(135deg, ${color}, #1e293b)`;
}

export function NavigationMap({ nextItem, currentAisle, pendingItems, scannedItems, allItems }: NavigationMapProps) {
  const nextAisleNumber = nextItem?.aisleNumber ?? currentAisle;
  const scene = SCENES[currentAisle] ?? SCENES[1];

  const aisleStatus = useMemo(() => {
    const status: Record<number, 'done' | 'active' | 'pending'> = {};
    for (const aisle of AISLE_LAYOUT) {
      const aisleItems = allItems.filter((item) => item.aisleNumber === aisle.number);
      status[aisle.number] = aisleItems.length > 0 && aisleItems.every((item) => item.status !== 'pending') ? 'done' : aisle.number === nextAisleNumber ? 'active' : 'pending';
    }
    return status;
  }, [allItems, nextAisleNumber]);

  const stationNumber = useMemo(() => {
    const pending = allItems.filter((i) => i.status !== 'scanned' && i.status !== 'skipped').sort((a, b) => a.aisleNumber - b.aisleNumber);
    const idx = pending.findIndex((i) => i.id === nextItem?.id);
    return idx >= 0 ? idx + 1 : null;
  }, [allItems, nextItem]);

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
      <div className="flex items-center gap-3 bg-gradient-to-l from-[#124b72] to-[#0d98b8] px-4 py-4 text-white">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15"><Navigation className="h-6 w-6" /></div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-cyan-100">ניווט חי · {scene.title}</p>
          {nextItem ? (
            <>
              <p className="truncate text-lg font-black">{nextItem.name}</p>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-cyan-100">{getInstructionIcon(nextItem.instruction)}{nextItem.instruction}</p>
            </>
          ) : (
            <p className="text-lg font-black">כל המוצרים נקנו - סיימת!</p>
          )}
        </div>
        {nextItem && (
          <div className="text-center">
            <p className="text-[11px] text-cyan-100">תחנה</p>
            <p className="text-3xl font-black">{stationNumber ?? '-'}</p>
          </div>
        )}
      </div>

      <div className="relative h-[28rem] overflow-hidden bg-cover bg-center transition-all duration-700" style={{ backgroundColor: scene.backgroundColor, backgroundImage: scene.backgroundImage ?? makeVirtualAisleBackground(scene.backgroundColor) }}>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/20 via-transparent to-slate-950/55" />
        <div className="absolute right-4 top-4 rounded-xl bg-slate-950/65 px-3 py-2 text-white backdrop-blur"><p className="text-sm font-black">{scene.title}</p><p className="text-[11px] text-slate-200">{scene.subtitle}</p></div>
        <div className="absolute bottom-0 left-1/2 top-0 w-28 -translate-x-1/2 border-x border-white/20 bg-white/10" />
        <div className="absolute bottom-0 left-1/2 top-1/2 w-1 -translate-x-1/2 rounded-full bg-cyan-300/40"><div className="h-1/2 w-full rounded-full bg-cyan-300 transition-all duration-1000" /></div>

        <div className="absolute left-4 top-4 flex flex-col gap-2">
          {AISLE_LAYOUT.map((aisle) => {
            const state = aisleStatus[aisle.number];
            return (
              <div key={aisle.number} className={`flex items-center gap-2 rounded-xl px-3 py-2 shadow-lg transition-all duration-500 ${state === 'active' ? `scale-105 bg-gradient-to-l ${aisle.color} text-white ring-2 ring-white` : state === 'done' ? 'bg-brand-100/90 text-brand-800' : 'bg-white/85 text-slate-700'}`}>
                <MapPin className="h-3.5 w-3.5" />
                <span className="text-xs font-black">{aisle.number}. {aisle.label}</span>
                {state === 'active' && <span className="h-2 w-2 animate-pulse rounded-full bg-white" />}
                {state === 'done' && <CheckCircle2 className="h-3.5 w-3.5 text-brand-600" />}
              </div>
            );
          })}
        </div>

        {/* Dynamic real-time arrow */}
        {nextItem && (
          <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 transition-all duration-1000">
            <div className="absolute -inset-5 rounded-full bg-cyan-300/35 pulse-ring" />
            <div className="relative flex flex-col items-center">
              <div className="flex h-16 w-16 animate-walk items-center justify-center rounded-full border-4 border-white bg-[#0d98b8] text-white shadow-2xl">
                <Navigation className="h-8 w-8 -rotate-45" />
              </div>
              <div className="mt-2 whitespace-nowrap rounded-full bg-slate-950/80 px-3 py-1 text-center text-xs font-black text-white">
                {stationNumber ? `תחנה ${stationNumber} מתוך ${pendingItems.length + scannedItems.filter((i) => i.status === 'scanned').length}` : 'מתקדם'} · מעבר {currentAisle}
              </div>
            </div>
          </div>
        )}
        {!nextItem && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-500 shadow-xl animate-bounce-in">
              <CheckCircle2 className="h-12 w-12 text-white" />
            </div>
            <div className="flex items-center gap-2 rounded-full bg-slate-950/70 px-4 py-2 text-sm font-bold text-white">
              <ShoppingCart className="h-4 w-4 text-[#0d98b8]" /> גש לקופות לסיום
            </div>
          </div>
        )}

        {/* Station-by-station instruction bar */}
        {nextItem && (
          <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[#124b72] shadow-2xl">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#d8232a] text-white"><CornerDownLeft className="h-5 w-5" /></div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#d8232a]">הוראת הליכה · תחנה {stationNumber}</p>
              <p className="text-sm font-black">{currentAisle !== nextAisleNumber ? `צעד לקצה מעבר ${currentAisle}, ואז פנה למעבר ${nextAisleNumber}` : nextItem.instruction}</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs">
        <span className="font-bold text-slate-600"><span className="text-brand-600">{scannedItems.length}</span> נקנו · <span className="text-[#d8232a]">{pendingItems.length}</span> בהמתנה</span>
        {nextItem && <span className="font-black text-[#0d98b8]">היעד הבא: {nextItem.name}</span>}
      </div>
    </div>
  );
}
