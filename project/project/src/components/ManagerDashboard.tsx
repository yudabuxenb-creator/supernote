import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3, TriangleAlert, MapPinned, Check, EyeOff, Loader2, RefreshCw,
  Search, PackageSearch, Footprints, ArrowLeft, Store,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { ProductReport, ReportStatus } from '../hooks/useProductReports';
import type { Branch } from '../lib/branches';

interface SearchEventRow { id: string; term: string; found: boolean; created_at: string; }
interface AisleVisitRow { id: string; aisle_number: number; dwell_seconds: number; created_at: string; }

interface ManagerDashboardProps {
  branch: Branch;
  reports: ProductReport[];
  isLoadingReports: boolean;
  reportsError: string | null;
  onUpdateStatus: (id: string, status: ReportStatus) => Promise<boolean>;
  onRefetch: () => Promise<void>;
  onExit: () => void;
}

const AISLE_LABELS: Record<number, string> = {
  1: 'מקררי חלב ובשרים',
  2: 'דגנים, רטבים ויבשים',
  3: 'חומרי ניקוי',
  4: 'חטיפים ומשקאות',
  5: 'ירקות ופירות',
};

function timeAgo(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'עכשיו';
  if (minutes < 60) return `לפני ${minutes} דק'`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `לפני ${hours} שע'`;
  return `לפני ${Math.floor(hours / 24)} ימים`;
}

export function ManagerDashboard({ branch, reports, isLoadingReports, reportsError, onUpdateStatus, onRefetch, onExit }: ManagerDashboardProps) {
  const [searchEvents, setSearchEvents] = useState<SearchEventRow[]>([]);
  const [aisleVisits, setAisleVisits] = useState<AisleVisitRow[]>([]);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(true);
  const [analyticsError, setAnalyticsError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setIsLoadingAnalytics(true);
    (async () => {
      const [searchResult, visitsResult] = await Promise.all([
        supabase.from('search_events').select('*').eq('branch_id', branch.id).order('created_at', { ascending: false }).limit(300),
        supabase.from('aisle_visits').select('*').eq('branch_id', branch.id).order('created_at', { ascending: false }).limit(500),
      ]);
      if (!active) return;
      if (searchResult.error || visitsResult.error) {
        setAnalyticsError('לא ניתן לטעון את נתוני האנליטיקה כרגע.');
      } else {
        setAnalyticsError(null);
        setSearchEvents((searchResult.data ?? []) as SearchEventRow[]);
        setAisleVisits((visitsResult.data ?? []) as AisleVisitRow[]);
      }
      setIsLoadingAnalytics(false);
    })();
    return () => { active = false; };
  }, [branch.id]);

  const groupedReports = useMemo(() => {
    const map = new Map<string, { report: ProductReport; count: number; latest: ProductReport }>();
    for (const report of reports.filter((item) => item.status === 'open')) {
      const key = `${report.product_barcode}-${report.report_type}`;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        if (new Date(report.created_at) > new Date(existing.latest.created_at)) existing.latest = report;
      } else {
        map.set(key, { report, count: 1, latest: report });
      }
    }
    return Array.from(map.values()).sort((a, b) => new Date(b.latest.created_at).getTime() - new Date(a.latest.created_at).getTime());
  }, [reports]);

  const topSearches = useMemo(() => {
    const map = new Map<string, { term: string; count: number; notFound: number }>();
    for (const event of searchEvents) {
      const term = event.term.trim();
      if (!term) continue;
      const entry = map.get(term) ?? { term, count: 0, notFound: 0 };
      entry.count += 1;
      if (!event.found) entry.notFound += 1;
      map.set(term, entry);
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 8);
  }, [searchEvents]);

  const traffic = useMemo(() => {
    const map = new Map<number, { visits: number; totalDwell: number }>();
    for (const visit of aisleVisits) {
      const entry = map.get(visit.aisle_number) ?? { visits: 0, totalDwell: 0 };
      entry.visits += 1;
      entry.totalDwell += visit.dwell_seconds;
      map.set(visit.aisle_number, entry);
    }
    const rows = Array.from(map.entries()).map(([aisleNumber, data]) => ({
      aisleNumber,
      label: AISLE_LABELS[aisleNumber] ?? `מעבר ${aisleNumber}`,
      visits: data.visits,
      avgDwell: data.visits > 0 ? Math.round(data.totalDwell / data.visits) : 0,
    })).sort((a, b) => b.visits - a.visits);
    const maxVisits = rows[0]?.visits ?? 0;
    return rows.map((row) => ({ ...row, intensity: maxVisits > 0 ? row.visits / maxVisits : 0 }));
  }, [aisleVisits]);

  const handleAction = async (id: string, status: ReportStatus) => {
    setBusyId(id);
    await onUpdateStatus(id, status);
    setBusyId(null);
  };

  return (
    <div className="min-h-screen bg-slate-100 pb-10" dir="rtl">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#124b72] shadow-md"><BarChart3 className="h-6 w-6 text-white" /></div>
            <div>
              <h1 className="text-lg font-black leading-none text-[#124b72]">מצב מנהל סניף</h1>
              <p className="flex items-center gap-1 text-xs text-slate-500"><Store className="h-3 w-3" /> {branch.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => void onRefetch()} className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500" aria-label="רענון"><RefreshCw className="h-4 w-4" /></button>
            <button onClick={onExit} className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-black text-white">יציאה <ArrowLeft className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-5">
        {/* Reports management */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-black text-[#124b72]"><TriangleAlert className="h-5 w-5 text-amber-500" /> דיווחי קונים בזמן אמת</h2>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-black text-amber-700">{groupedReports.length} פתוחים</span>
          </div>

          {isLoadingReports && (
            <div className="flex items-center gap-2 py-8 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> טוען דיווחים...</div>
          )}
          {reportsError && !isLoadingReports && <p className="py-6 text-sm font-bold text-amber-700">{reportsError}</p>}
          {!isLoadingReports && !reportsError && groupedReports.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">
              <Check className="mx-auto h-8 w-8 text-emerald-500" />
              <p className="mt-2 font-bold text-slate-700">אין דיווחים פתוחים</p>
              <p className="text-sm text-slate-500">כל המוצרים במקומם לפי דיווחי הקונים.</p>
            </div>
          )}

          <div className="mt-4 space-y-3">
            {groupedReports.map(({ report, count, latest }) => (
              <div key={`${report.report_type}-${report.product_barcode}`} className="rounded-2xl border border-slate-200 p-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-black text-slate-800">{report.product_name}</p>
                      <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-black ${report.report_type === 'missing' ? 'bg-amber-100 text-amber-700' : 'bg-cyan-100 text-cyan-700'}`}>
                        {report.report_type === 'missing' ? <><TriangleAlert className="h-3 w-3" /> חסר על המדף</> : <><MapPinned className="h-3 w-3" /> הועבר מקום</>}
                      </span>
                      {report.new_aisle_number !== null && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">מיקום חדש: {AISLE_LABELS[report.new_aisle_number] ?? `מעבר ${report.new_aisle_number}`}</span>}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {timeAgo(latest.created_at)} · {count > 1 ? `${count} דיווחים על המוצר` : 'דיווח אחד'}{report.note && <> · "{report.note}"</>}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => void handleAction(report.id, 'resolved')} disabled={busyId === report.id} className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white transition hover:bg-emerald-700 disabled:opacity-50"><Check className="h-3.5 w-3.5" /> טופל / חודש מלאי</button>
                    <button onClick={() => void handleAction(report.id, 'ignored')} disabled={busyId === report.id} className="flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-black text-slate-600 transition hover:bg-slate-200 disabled:opacity-50"><EyeOff className="h-3.5 w-3.5" /> התעלם</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Search analytics */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-black text-[#124b72]"><Search className="h-5 w-5 text-[#0d98b8]" /> אנליטיקת חיפושים וביקוש</h2>
          {isLoadingAnalytics && <div className="flex items-center gap-2 py-8 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> טוען נתוני חיפוש...</div>}
          {analyticsError && !isLoadingAnalytics && <p className="py-6 text-sm font-bold text-amber-700">{analyticsError}</p>}
          {!isLoadingAnalytics && !analyticsError && topSearches.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">
              <PackageSearch className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 font-bold text-slate-700">אין נתוני חיפוש עדיין</p>
              <p className="text-sm text-slate-500">החיפושים של הקונים בסניף יופיעו כאן.</p>
            </div>
          )}
          {topSearches.length > 0 && (
            <div className="mt-4 space-y-2">
              {topSearches.map((entry, index) => (
                <div key={entry.term} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#124b72] text-xs font-black text-white">{index + 1}</span>
                  <p className="min-w-0 flex-1 truncate text-sm font-bold text-slate-800">{entry.term}</p>
                  {entry.notFound > 0 && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-700">חיפשו ולא נמצאו ×{entry.notFound}</span>}
                  <span className="shrink-0 text-xs font-black text-slate-500">{entry.count} חיפושים</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Traffic insights */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-black text-[#124b72]"><Footprints className="h-5 w-5 text-[#0d98b8]" /> תנועת קונים לפי מחלקות</h2>
          {isLoadingAnalytics && <div className="flex items-center gap-2 py-8 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> טוען נתוני תנועה...</div>}
          {!isLoadingAnalytics && !analyticsError && traffic.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">
              <Footprints className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 font-bold text-slate-700">אין נתוני תנועה עדיין</p>
              <p className="text-sm text-slate-500">ביקורי הקונים במחלקות יופיעו כאן.</p>
            </div>
          )}
          {traffic.length > 0 && (
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {traffic.map((row) => (
                <div key={row.aisleNumber} className="rounded-2xl border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-black text-slate-800">{row.label}</p>
                    <span className="text-xs font-black text-slate-500">{row.visits} ביקורים</span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-gradient-to-l from-[#d8232a] to-[#0d98b8] transition-all duration-500" style={{ width: `${Math.max(8, Math.round(row.intensity * 100))}%` }} />
                  </div>
                  <p className="mt-1.5 text-[11px] font-bold text-slate-500">שהייה ממוצעת: {Math.floor(row.avgDwell / 60)} דק' {row.avgDwell % 60} שנ'</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
