import { useState } from 'react';
import { X, TriangleAlert, MapPinned, Send, Loader2, CheckCircle2 } from 'lucide-react';
import type { CartItem } from '../types';
import type { ReportType } from '../hooks/useProductReports';

const AISLE_OPTIONS = [
  { number: 1, label: 'מקררי חלב ובשרים' },
  { number: 5, label: 'ירקות ופירות' },
  { number: 2, label: 'דגנים, רטבים ויבשים' },
  { number: 3, label: 'חומרי ניקוי' },
  { number: 4, label: 'חטיפים ומשקאות' },
];

interface ReportModalProps {
  item: CartItem;
  onClose: () => void;
  onSubmit: (reportType: ReportType, newAisleNumber: number | null, note: string) => Promise<boolean>;
}

export function ReportModal({ item, onClose, onSubmit }: ReportModalProps) {
  const [reportType, setReportType] = useState<ReportType>('missing');
  const [newAisle, setNewAisle] = useState<number>(item.aisleNumber === 1 ? 2 : 1);
  const [note, setNote] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    setSending(true);
    const ok = await onSubmit(reportType, reportType === 'moved' ? newAisle : null, note.trim());
    setSending(false);
    if (ok) {
      setDone(true);
      setTimeout(onClose, 900);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 sm:items-center sm:p-6" dir="rtl" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl animate-slide-up" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600"><TriangleAlert className="h-5 w-5" /></div>
            <div>
              <h2 className="font-black text-[#124b72]">דיווח על {item.name}</h2>
              <p className="text-xs text-slate-500">{item.location}</p>
            </div>
          </div>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500" aria-label="סגירה"><X className="h-4 w-4" /></button>
        </div>

        {done ? (
          <div className="flex flex-col items-center gap-2 py-8 animate-bounce-in">
            <CheckCircle2 className="h-12 w-12 text-emerald-500" />
            <p className="font-black text-emerald-700">הדיווח נשלח. תודה!</p>
          </div>
        ) : (
          <>
            <div className="mt-4 space-y-2">
              <button onClick={() => setReportType('missing')} className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-right transition ${reportType === 'missing' ? 'border-amber-500 bg-amber-50' : 'border-slate-200'}`}>
                <TriangleAlert className={`h-5 w-5 shrink-0 ${reportType === 'missing' ? 'text-amber-600' : 'text-slate-400'}`} />
                <div><p className="text-sm font-black text-slate-800">המוצר חסר על המדף</p><p className="text-xs text-slate-500">אזל מהמלאי במקום הרגיל</p></div>
              </button>
              <button onClick={() => setReportType('moved')} className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3 text-right transition ${reportType === 'moved' ? 'border-cyan-600 bg-cyan-50' : 'border-slate-200'}`}>
                <MapPinned className={`h-5 w-5 shrink-0 ${reportType === 'moved' ? 'text-cyan-700' : 'text-slate-400'}`} />
                <div><p className="text-sm font-black text-slate-800">המוצר הועבר למקום אחר</p><p className="text-xs text-slate-500">בחרו מחלקה חדשה על המפה</p></div>
              </button>
            </div>

            {reportType === 'moved' && (
              <div className="mt-3">
                <p className="mb-1.5 text-xs font-bold text-slate-600">המיקום החדש</p>
                <div className="flex flex-wrap gap-1.5">
                  {AISLE_OPTIONS.filter((option) => option.number !== item.aisleNumber).map((option) => (
                    <button key={option.number} onClick={() => setNewAisle(option.number)} className={`rounded-xl px-3 py-2 text-xs font-bold transition ${newAisle === option.number ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{option.label}</button>
                  ))}
                </div>
              </div>
            )}

            <textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="הערה קצרה (לא חובה)..." rows={2} className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-[#0d98b8]" />

            <button onClick={handleSubmit} disabled={sending} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#d8232a] py-3 text-sm font-black text-white transition hover:bg-[#b91c25] disabled:opacity-50">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              שליחת דיווח
            </button>
          </>
        )}
      </div>
    </div>
  );
}
