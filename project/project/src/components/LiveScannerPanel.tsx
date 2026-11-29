import { useRef, useState, useEffect, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { ScanLine, Camera, CameraOff, Loader2, CheckCircle2, XCircle, Plus, Keyboard } from 'lucide-react';
import { useAudioFeedback } from '../hooks/useAudioFeedback';

interface LiveScannerPanelProps {
  /** Called for every decoded barcode while the camera runs. */
  onScan: (barcode: string) => void;
  /** Pending list items offered as one-tap demo scans when no camera is available. */
  demoItems: Array<{ barcode: string; name: string }>;
  /** Fired when the user taps the manual entry shortcut. */
  onManualRequest: () => void;
}

type CameraState = 'idle' | 'starting' | 'running' | 'denied' | 'unavailable';

const READER_ID = 'nav-split-scanner';
const SCAN_COOLDOWN_MS = 1500;

export function LiveScannerPanel({ onScan, demoItems, onManualRequest }: LiveScannerPanelProps) {
  const { playSound, unlock } = useAudioFeedback();
  const [cameraState, setCameraState] = useState<CameraState>('idle');
  const [paused, setPaused] = useState(false);
  const [lastScan, setLastScan] = useState<{ ok: boolean; text: string } | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lockRef = useRef(false);
  const pausedRef = useRef(false);
  const activeRef = useRef(true);

  useEffect(() => { pausedRef.current = paused; }, [paused]);

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current;
    scannerRef.current = null;
    if (!scanner) return;
    try {
      await scanner.stop();
      scanner.clear();
    } catch {
      // already stopped
    }
  }, []);

  const startCamera = useCallback(async () => {
    if (scannerRef.current) return;
    setCameraState('starting');
    setLastScan(null);
    const scanner = new Html5Qrcode(READER_ID, { verbose: false });
    scannerRef.current = scanner;
    try {
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 110 } },
        (decodedText) => {
          if (!activeRef.current || lockRef.current || pausedRef.current) return;
          lockRef.current = true;
          setTimeout(() => { lockRef.current = false; }, SCAN_COOLDOWN_MS);
          setLastScan({ ok: true, text: decodedText });
          onScan(decodedText);
          setTimeout(() => setLastScan(null), 2500);
        },
        () => undefined,
      );
      setCameraState('running');
      unlock();
    } catch {
      scannerRef.current = null;
      setCameraState('denied');
    }
  }, [onScan, unlock]);

  useEffect(() => {
    activeRef.current = true;
    void startCamera();
    return () => {
      activeRef.current = false;
      void stopScanner();
    };
  }, [startCamera, stopScanner]);

  const handleTogglePause = async () => {
    if (paused) {
      setPaused(false);
      await startCamera();
    } else {
      setPaused(true);
      setCameraState('idle');
      await stopScanner();
    }
  };

  const handleDemoScan = (barcode: string) => {
    unlock();
    if (playSound) playSound('click');
    onScan(barcode);
    setLastScan({ ok: true, text: barcode });
    setTimeout(() => setLastScan(null), 2500);
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg" dir="rtl">
      <div className="flex items-center justify-between gap-2 bg-[#124b72] px-4 py-2.5 text-white">
        <div className="flex items-center gap-2">
          <ScanLine className="h-4.5 w-4.5 text-[#d8232a]" />
          <div>
            <p className="text-sm font-black leading-none">סורק חי</p>
            <p className="mt-0.5 text-[10px] text-cyan-100">{paused ? 'מושהה' : cameraState === 'running' ? 'מוכן לסריקה' : cameraState === 'starting' ? 'מפעיל מצלמה...' : 'מצלמה כבויה'}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={() => void handleTogglePause()} disabled={cameraState === 'starting'} className="flex h-8 items-center gap-1 rounded-lg bg-white/15 px-2.5 text-[11px] font-black transition hover:bg-white/25 disabled:opacity-50">
            {paused ? <Camera className="h-3.5 w-3.5" /> : <CameraOff className="h-3.5 w-3.5" />}
            {paused ? 'הפעל' : 'השהה'}
          </button>
          <button onClick={onManualRequest} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 transition hover:bg-white/25" title="הזנה ידנית"><Keyboard className="h-3.5 w-3.5" /></button>
        </div>
      </div>

      <div className="relative aspect-[4/3] bg-slate-950">
        <div id={READER_ID} className="h-full w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover" />

        {/* Reticle overlay */}
        {cameraState === 'running' && !paused && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="relative w-[72%] max-w-xs">
              <div className={`rounded-2xl border-2 transition-colors ${lastScan ? 'border-emerald-400' : 'border-white/70'}`} style={{ aspectRatio: '2.4 / 1' }}>
                <span className="absolute -top-px right-6 h-1.5 w-8 translate-y-[-100%] rounded-t bg-white/80" />
                <span className="absolute -top-px left-6 h-1.5 w-8 translate-y-[-100%] rounded-t bg-white/80" />
                <span className="absolute -bottom-px right-6 h-1.5 w-8 translate-y-[100%] rounded-b bg-white/80" />
                <span className="absolute -bottom-px left-6 h-1.5 w-8 translate-y-[100%] rounded-b bg-white/80" />
                {!lastScan && <div className="absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 rounded bg-[#d8232a]/80 scan-line" />}
              </div>
              <p className="mt-2 text-center text-[10px] font-bold text-white/80">כוונו את הברקוד למסגרת</p>
            </div>
          </div>
        )}

        {/* Result toast */}
        {lastScan && (
          <div className="absolute inset-x-3 top-3 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-black text-white shadow-xl animate-slide-down-in" style={{ backgroundColor: lastScan.ok ? '#059669' : '#dc2626' }}>
            {lastScan.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
            <span className="truncate" dir="ltr">{lastScan.text}</span>
          </div>
        )}

        {/* Idle / paused cover */}
        {(cameraState === 'idle' || paused) && !lastScan && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/90 p-4 text-center">
            <Camera className="h-9 w-9 text-slate-500" />
            <p className="text-sm font-bold text-slate-300">המצלמה כבויה לחיסכון בסוללה</p>
            <button onClick={() => void handleTogglePause()} className="rounded-xl bg-[#0d98b8] px-4 py-2 text-xs font-black text-white transition hover:bg-[#0b7f9c]">הפעל מצלמה</button>
          </div>
        )}

        {/* Starting spinner */}
        {cameraState === 'starting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/80">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-300" />
            <p className="text-xs font-bold text-slate-300">מפעיל מצלמה...</p>
          </div>
        )}

        {/* Denied / no camera */}
        {cameraState === 'denied' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-slate-950/95 p-4 text-center">
            <CameraOff className="h-8 w-8 text-rose-400" />
            <p className="text-xs font-bold leading-5 text-slate-300">אין גישה למצלמה.<br />אפשר לסרוק בדמו או להזין ידנית.</p>
            <button onClick={() => void startCamera()} className="rounded-xl bg-[#d8232a] px-4 py-2 text-xs font-black text-white transition hover:bg-[#b91c25]">נסה שוב</button>
          </div>
        )}
      </div>

      {/* One-tap quick add hint / demo fallback */}
      <div className="border-t border-slate-200 bg-slate-50 px-3 py-2.5">
        <p className="mb-1.5 text-[10px] font-bold text-slate-500">{cameraState === 'denied' ? 'סימולציית סריקה לדמו:' : 'מוצרים שמחכים ברשימה (סריקה מהירה):'}</p>
        <div className="flex flex-wrap gap-1.5">
          {demoItems.slice(0, 4).map((item) => (
            <button key={item.barcode} onClick={() => handleDemoScan(item.barcode)} className="max-w-full truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:border-[#0d98b8]">{item.name}</button>
          ))}
          {demoItems.length === 0 && <span className="text-[11px] text-slate-400">אין פריטים ממתינים</span>}
          <button onClick={onManualRequest} className="flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2.5 py-1 text-[11px] font-bold text-slate-500"><Plus className="h-3 w-3" /> הזנה ידנית</button>
        </div>
      </div>
    </div>
  );
}
