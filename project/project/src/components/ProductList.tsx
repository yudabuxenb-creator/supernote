import { CheckCircle2, SkipForward, MapPin, X, ScanLine, TriangleAlert, Flag, ThumbsUp } from 'lucide-react';
import type { CartItem } from '../types';
import type { ProductReport } from '../hooks/useProductReports';

interface ProductListProps {
  items: CartItem[];
  nextItem: CartItem | null;
  onSkip: (id: string) => void;
  onMockScan: (id: string) => void;
  onScan: (barcode: string) => void;
}

function timeAgo(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'עכשיו';
  if (minutes < 60) return `לפני ${minutes} דק'`;
  const hours = Math.floor(minutes / 60);
  return `לפני ${hours} שע'`;
}

function ProductCard({ item, isNext, onSkip, onMockScan, onReport, reportInfo, onConfirmReport }: {
  item: CartItem;
  isNext: boolean;
  onSkip: (id: string) => void;
  onMockScan: (id: string) => void;
  onReport?: (item: CartItem) => void;
  reportInfo?: ProductReport | null;
  onConfirmReport?: (id: string) => void;
}) {
  const isScanned = item.status === 'scanned';
  const isSkipped = item.status === 'skipped';

  return (
    <div
      className={`relative flex items-center gap-3 p-3 rounded-xl transition-all duration-300 ${
        isScanned
          ? 'bg-brand-50 opacity-60'
          : isSkipped
          ? 'bg-slate-100 opacity-50'
          : isNext
          ? 'bg-gradient-to-l from-info-50 to-white ring-2 ring-info-300 shadow-md'
          : 'bg-white border border-slate-200'
      }`}
    >
      {/* Product image */}
      <div className="relative flex-shrink-0">
        <img
          src={item.image}
          alt={item.name}
          className={`w-16 h-16 rounded-xl object-cover transition-all ${
            isScanned || isSkipped ? 'grayscale opacity-50' : ''
          }`}
          loading="lazy"
        />
        {isScanned && (
          <div className="absolute inset-0 rounded-xl bg-brand-500/20 flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7 text-brand-600 bg-white rounded-full" />
          </div>
        )}
        {isSkipped && (
          <div className="absolute inset-0 rounded-xl bg-slate-400/20 flex items-center justify-center">
            <X className="w-6 h-6 text-slate-500 bg-white rounded-full p-0.5" />
          </div>
        )}
      </div>

      {/* Product info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h3 className={`font-bold text-sm truncate ${isScanned ? 'text-brand-700' : 'text-slate-800'}`}>
            {item.name}
          </h3>
          {isNext && !isScanned && !isSkipped && (
            <span className="flex-shrink-0 px-2 py-0.5 bg-info-500 text-white text-[10px] font-bold rounded-full">
              הבא
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500">
          <MapPin className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{item.location}</span>
        </div>
        <div className="flex items-center justify-between mt-1.5">
          <span className="text-xs text-slate-400 font-mono" dir="ltr">{item.barcode}</span>
          <span className="text-sm font-bold text-slate-700">₪{(item.price * item.quantity).toFixed(2)}</span><span className="text-[11px] text-slate-400">×{item.quantity}</span>
        </div>
      </div>

      {reportInfo && (
        <div className={`flex items-center justify-between gap-2 border-t px-3 py-1.5 text-[11px] font-bold ${reportInfo.report_type === 'missing' ? 'border-amber-100 bg-amber-50 text-amber-700' : 'border-cyan-100 bg-cyan-50 text-cyan-700'}`}>
          <span className="flex min-w-0 items-center gap-1">
            {reportInfo.report_type === 'missing' ? <TriangleAlert className="h-3 w-3 shrink-0" /> : <MapPin className="h-3 w-3 shrink-0" />}
            <span className="truncate">{reportInfo.report_type === 'missing' ? `דווח כחסר לאחרונה · ${timeAgo(reportInfo.created_at)}` : `עודכן מיקום ע"י קונים · ${timeAgo(reportInfo.created_at)}`}</span>
          </span>
          {onConfirmReport && (
            <button onClick={() => onConfirmReport(reportInfo.id)} className="flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 font-black text-emerald-600 shadow-sm">
              <ThumbsUp className="h-3 w-3" /> עדיין רלוונטי
            </button>
          )}
        </div>
      )}

      {/* Action buttons */}
      {!isScanned && !isSkipped && (
        <div className="flex-shrink-0 flex flex-col gap-1.5">
          <button
            onClick={() => onMockScan(item.id)}
            className="flex items-center justify-center w-12 h-12 rounded-xl bg-brand-500 hover:bg-brand-600 text-white transition-all active:scale-90"
            title="דמה סריקה / אישור ידני"
          >
            <ScanLine className="w-5 h-5" />
          </button>
          <button
            onClick={() => onSkip(item.id)}
            className="flex flex-col items-center justify-center w-12 h-7 rounded-lg bg-slate-100 hover:bg-accent-50 hover:text-accent-600 text-slate-400 transition-all active:scale-90"
            title="דלג / לא מצאתי"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {onReport && !isScanned && (
        <button
          onClick={() => onReport(item)}
          className="flex-shrink-0 flex h-9 w-9 items-center justify-center self-end rounded-lg bg-amber-50 text-amber-600 transition-all hover:bg-amber-100 active:scale-90"
          title="דיווח לקהילה: חסר / הועבר"
        >
          <Flag className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function ProductList({ items, nextItem, onSkip, onMockScan, onReport, reportsByBarcode, onConfirmReport }: ProductListProps & {
  onReport?: (item: CartItem) => void;
  reportsByBarcode?: Map<string, ProductReport>;
  onConfirmReport?: (id: string) => void;
}) {
  const active = items.filter((i) => i.status === 'pending');
  const scanned = items.filter((i) => i.status === 'scanned');
  const skipped = items.filter((i) => i.status === 'skipped');

  return (
    <div className="space-y-4">
      {/* Active items */}
      {active.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-slate-700 mb-2 px-1 flex items-center justify-between">
            <span>בסל שלי ({active.length})</span>
            <span className="text-xs text-slate-400 font-normal">לחץ סריקה ירוקה לאישור ידני, או "דלג" אם אין במלאי</span>
          </h2>
          <div className="space-y-2">
            {active.map((item) => (
              <ProductCard
                key={item.id}
                item={item}
                isNext={nextItem?.id === item.id}
                onSkip={onSkip}
                onMockScan={onMockScan}
                onReport={onReport}
                reportInfo={reportsByBarcode?.get(item.barcode) ?? null}
                onConfirmReport={onConfirmReport}
              />
            ))}
          </div>
        </div>
      )}

      {/* Scanned items */}
      {scanned.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-brand-700 mb-2 px-1 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            נקנו ({scanned.length})
          </h2>
          <div className="space-y-2">
            {scanned.map((item) => (
              <ProductCard key={item.id} item={item} isNext={false} onSkip={() => {}} onMockScan={() => {}} />
            ))}
          </div>
        </div>
      )}

      {/* Skipped items */}
      {skipped.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-slate-500 mb-2 px-1">
            דולגו ({skipped.length})
          </h2>
          <div className="space-y-2">
            {skipped.map((item) => (
              <ProductCard key={item.id} item={item} isNext={false} onSkip={() => {}} onMockScan={() => {}} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
