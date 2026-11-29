import { useRef, useState, useEffect, useCallback } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { ScanLine, Camera, Keyboard, CheckCircle2, RefreshCw } from 'lucide-react';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  knownBarcodes: string[];
  demoUnknownBarcode: string;
}

const formats = [Html5QrcodeSupportedFormats.EAN_13, Html5QrcodeSupportedFormats.EAN_8, Html5QrcodeSupportedFormats.UPC_A, Html5QrcodeSupportedFormats.UPC_E];

export function BarcodeScanner({ onScan, knownBarcodes, demoUnknownBarcode }: BarcodeScannerProps) {
  const [mode, setMode] = useState<'camera' | 'manual'>('camera');
  const [manualInput, setManualInput] = useState('');
  const [scanAnimation, setScanAnimation] = useState(false);
  const [lastScan, setLastScan] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scanLockRef = useRef(false);

  const stopScanner = useCallback(async () => {
    if (!scannerRef.current) return;
    try {
      await scannerRef.current.stop();
      scannerRef.current.clear();
    } catch {
      // The scanner may already be stopped when the tab changes.
    }
    scannerRef.current = null;
  }, []);

  useEffect(() => {
    let active = true;
    async function startScanner() {
      if (mode !== 'camera') return;
      setCameraError(null);
      const scanner = new Html5Qrcode('mobile-barcode-reader', { formatsToSupport: formats, verbose: false });
      scannerRef.current = scanner;
      try {
        await scanner.start({ facingMode: 'environment' }, { fps: 12, qrbox: { width: 280, height: 120 }, aspectRatio: 1.777 }, (decodedText) => {
          if (!active || scanLockRef.current) return;
          scanLockRef.current = true;
          setTimeout(() => { scanLockRef.current = false; }, 1200);
          setScanAnimation(true);
          setLastScan(decodedText);
          onScan(decodedText);
          setTimeout(() => setScanAnimation(false), 1000);
        }, () => undefined);
      } catch {
        if (active) setCameraError('לא ניתן להפעיל את המצלמה. אפשר לעבור להזנה ידנית או להשתמש בסימולציה.');
      }
    }
    void startScanner();
    return () => { active = false; void stopScanner(); };
  }, [mode, onScan, stopScanner]);

  const triggerScan = useCallback((barcode: string) => {
    const value = barcode.trim();
    if (!value) return;
    setScanAnimation(true);
    setLastScan(value);
    onScan(value);
    setTimeout(() => setScanAnimation(false), 1000);
  }, [onScan]);

  const handleManualSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    triggerScan(manualInput);
    setManualInput('');
  };

  const demoProducts = knownBarcodes.map((barcode, index) => ({ barcode, label: ['חלב תנובה 3%', 'קטשופ', 'משקה מנגו'][index] || barcode }));

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
      <div className="flex items-center justify-between bg-[#124b72] px-4 py-3 text-white"><div className="flex items-center gap-2"><ScanLine className="h-5 w-5 text-[#d8232a]" /><span className="font-bold text-sm">סורק ברקודים</span></div><div className="flex gap-1 rounded-lg bg-white/10 p-0.5"><button onClick={() => setMode('camera')} className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium ${mode === 'camera' ? 'bg-[#d8232a] text-white' : 'text-slate-200'}`}><Camera className="h-3.5 w-3.5" /> מצלמה</button><button onClick={() => { setMode('manual'); void stopScanner(); }} className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium ${mode === 'manual' ? 'bg-[#d8232a] text-white' : 'text-slate-200'}`}><Keyboard className="h-3.5 w-3.5" /> ידני</button></div></div>
      {mode === 'camera' ? <div className="relative min-h-64 bg-slate-950"><div id="mobile-barcode-reader" className="h-full min-h-64 w-full" />{scanAnimation && <div className="absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-2 rounded-full bg-brand-500 px-4 py-1.5 text-sm font-bold text-white shadow-lg animate-scale-in"><CheckCircle2 className="h-4 w-4" /> נסרק!</div>}{cameraError && <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center"><Camera className="mb-3 h-12 w-12 text-slate-500" /><p className="max-w-xs text-sm text-slate-300">{cameraError}</p><button onClick={() => setMode('manual')} className="mt-4 rounded-xl bg-[#d8232a] px-4 py-2 text-sm font-bold text-white">עבור להזנה ידנית</button></div>}</div> : <div className="bg-slate-50 p-5"><form onSubmit={handleManualSubmit} className="space-y-3"><label className="block text-sm font-bold text-slate-700">הקלד או הדבק ברקוד</label><div className="flex gap-2"><input required value={manualInput} onChange={(event) => setManualInput(event.target.value)} placeholder="EAN-13 / EAN-8 / UPC" className="min-w-0 flex-1 rounded-xl border-2 border-slate-200 px-4 py-3 text-lg font-mono tracking-wider outline-none focus:border-[#0d98b8]" dir="ltr" /><button type="submit" className="rounded-xl bg-[#d8232a] px-5 py-3 font-bold text-white">סרוק</button></div></form></div>}
      {lastScan && <div className="flex items-center gap-2 border-t border-brand-100 bg-brand-50 px-4 py-2 text-xs font-mono text-brand-700" dir="ltr"><CheckCircle2 className="h-3.5 w-3.5" /> {lastScan}</div>}
      <div className="border-t border-slate-200 bg-slate-50 p-3"><div className="mb-2 flex items-center justify-between"><p className="text-[11px] font-bold text-slate-500">דמה סריקה ללא מצלמה</p><RefreshCw className="h-3.5 w-3.5 text-slate-400" /></div><div className="flex flex-wrap justify-center gap-2">{demoProducts.map((product) => <button key={product.barcode} onClick={() => triggerScan(product.barcode)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm hover:border-[#0d98b8]">{product.label}</button>)}<button onClick={() => triggerScan(demoUnknownBarcode)} className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">ברקוד לא מוכר</button></div></div>
    </div>
  );
}
