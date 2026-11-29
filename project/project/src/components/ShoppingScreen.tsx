import { useState, useEffect, useCallback, useMemo } from 'react';
import { ShoppingCart, RotateCcw, CheckCircle2, Package, Volume2, VolumeX, Navigation, Pencil, ScanLine, Cloud, AlertCircle, Star, List, Store, ChevronDown, Scale, BarChart3, Plus, X, Maximize2, Minimize2 } from 'lucide-react';
import { useShoppingCart } from '../hooks/useShoppingCart';
import { useAudioFeedback } from '../hooks/useAudioFeedback';
import { useProductReports, type ReportType } from '../hooks/useProductReports';
import { StoreMap } from './StoreMap';
import { BarcodeScanner } from './BarcodeScanner';
import { LiveScannerPanel } from './LiveScannerPanel';
import { ProductList } from './ProductList';
import { ShoppingListEditor } from './ShoppingListEditor';
import { FavoritesGrid } from './FavoritesGrid';
import { UnknownProductModal } from './UnknownProductModal';
import { OfferAlert } from './OfferAlert';
import { OverviewMap } from './OverviewMap';
import { BranchPicker } from './BranchPicker';
import { PriceComparison } from './PriceComparison';
import { ReportModal } from './ReportModal';
import { ManagerDashboard } from './ManagerDashboard';
import { getUserLocation, type Branch } from '../lib/branches';
import { STORE_OFFERS, KNOWN_BARCODES, DEMO_UNKNOWN_BARCODE, PERMANENT_PRODUCTS, FAVORITE_PRODUCTS } from '../data';
import type { StoreOffer, UnknownProduct, Product, CartItem } from '../types';

type ActiveTab = 'navigation' | 'editor' | 'scanner' | 'compare';

interface ShoppingScreenProps { branch: Branch; onBranchChange: (branch: Branch) => void; }

const tabs = [
  { id: 'navigation' as const, label: 'ניווט וקניות', icon: Navigation },
  { id: 'editor' as const, label: 'עריכת סל הקניות', icon: Pencil },
  { id: 'scanner' as const, label: 'סורק / סימולציה', icon: ScanLine },
  { id: 'compare' as const, label: 'השוואת מחירים', icon: Scale },
];

export function ShoppingScreen({ branch, onBranchChange }: ShoppingScreenProps) {
  const cart = useShoppingCart(branch.id);
  const { playSound, unlock } = useAudioFeedback();
  const [activeTab, setActiveTab] = useState<ActiveTab>('navigation');
  const [unknownProduct, setUnknownProduct] = useState<UnknownProduct | null>(null);
  const [activeOffer, setActiveOffer] = useState<StoreOffer | null>(null);
  const [shownOffers, setShownOffers] = useState<Set<string>>(new Set());
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showDoneScreen, setShowDoneScreen] = useState(false);
  const [navigationStarted, setNavigationStarted] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [editorView, setEditorView] = useState<'list' | 'favorites'>('list');
  const [showBranchPicker, setShowBranchPicker] = useState(false);
  const [reportItem, setReportItem] = useState<CartItem | null>(null);
  const [managerMode, setManagerMode] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [scanToast, setScanToast] = useState<{ kind: 'collected' | 'notinlist'; title: string; subtitle: string; product?: Product } | null>(null);
  const [scannerExpanded, setScannerExpanded] = useState(false);

  const reportsState = useProductReports(branch.id);

  useEffect(() => {
    let active = true;
    getUserLocation().then((loc) => { if (active) setUserLocation({ lat: loc.lat, lng: loc.lng }); });
    return () => { active = false; };
  }, []);

  const knownBarcodes = useMemo(() => cart.items.filter((item) => item.status === 'pending').map((item) => item.barcode), [cart.items]);

  const { nextRecommended, setCurrentAisle } = cart;

  useEffect(() => {
    if (nextRecommended) setCurrentAisle(nextRecommended.aisleNumber);
  }, [nextRecommended, setCurrentAisle]);

  useEffect(() => {
    if (!cart.nextRecommended) return;
    const offer = STORE_OFFERS.find((item) => item.triggerAisle === cart.nextRecommended?.aisleNumber && !shownOffers.has(item.id));
    if (!offer) return;
    const timer = setTimeout(() => { setActiveOffer(offer); setShownOffers((previous) => new Set(previous).add(offer.id)); if (soundEnabled) playSound('offer'); }, 1200);
    return () => clearTimeout(timer);
  }, [cart.nextRecommended, shownOffers, soundEnabled, playSound]);

  useEffect(() => { if (cart.allDone) setShowDoneScreen(true); }, [cart.allDone]);

  const handleScan = useCallback((barcode: string) => {
    if (soundEnabled) unlock();
    const result = cart.scanByBarcode(barcode);
    if (result.found) { if (soundEnabled) playSound('success'); return; }
    const offerProduct = STORE_OFFERS.find((offer) => offer.barcode === barcode);
    if (offerProduct) { if (soundEnabled) playSound('success'); return; }
    const known = KNOWN_BARCODES[barcode];
    setUnknownProduct({ barcode, guessedName: known?.name || 'מוצר לא מזוהה' });
    if (soundEnabled) playSound('error');
  }, [cart, soundEnabled, unlock, playSound]);

  const handleAddUnknown = useCallback((permanent: boolean) => {
    if (!unknownProduct) return;
    const known = KNOWN_BARCODES[unknownProduct.barcode];
    const product: Product = { id: `${permanent ? 'perm' : 'temp'}-${Date.now()}`, name: unknownProduct.guessedName, barcode: unknownProduct.barcode, location: permanent ? 'נוסף לסל הקבוע' : 'נוסף ידנית', instruction: 'נוסף לסל', image: known?.image || '', price: 0, quantity: 1, aisleNumber: 99, isPermanent: permanent };
    cart.addItem(product, permanent);
    setUnknownProduct(null);
    if (soundEnabled) playSound('success');
  }, [unknownProduct, cart, soundEnabled, playSound]);

  const handleAddOffer = useCallback((offer: StoreOffer) => {
    cart.addItem({ id: `offer-${offer.id}-${Date.now()}`, name: offer.productName, barcode: offer.barcode, location: offer.location, instruction: offer.instruction, image: offer.productImage, price: offer.price, quantity: 1, aisleNumber: offer.triggerAisle, isPermanent: false }, false);
    setActiveOffer(null);
    if (soundEnabled) playSound('success');
  }, [cart, soundEnabled, playSound]);

  const handleReset = useCallback(() => { cart.resetCart(); setShownOffers(new Set()); setShowDoneScreen(false); setDemoMode(false); if (soundEnabled) playSound('click'); }, [cart, soundEnabled, playSound]);

  useEffect(() => {
    if (!demoMode || !cart.nextRecommended) {
      if (!cart.nextRecommended) setDemoMode(false);
      return;
    }
    const timer = setTimeout(() => handleScan(cart.nextRecommended?.barcode ?? ''), 2200);
    return () => clearTimeout(timer);
  }, [demoMode, cart.nextRecommended, handleScan]);
  const handleDelete = useCallback((id: string) => { if (window.confirm('למחוק את המוצר מהסל הקבוע?')) cart.deleteProduct(id); }, [cart]);

  const handleQuickAdd = useCallback((product: Product) => { cart.addItem(product, true, 'pending'); if (soundEnabled) playSound('success'); }, [cart, soundEnabled, playSound]);

  const handleMockScan = useCallback((id: string) => { cart.markScanned(id); if (soundEnabled) { unlock(); playSound('success'); } }, [cart, soundEnabled, unlock, playSound]);

  const handleMarkCollected = useCallback((id: string) => { cart.markScanned(id); if (soundEnabled) { unlock(); playSound('success'); } }, [cart, soundEnabled, unlock, playSound]);

  const handleMarkMissing = useCallback((id: string) => { cart.skipItem(id); if (soundEnabled) playSound('click'); }, [cart, soundEnabled, playSound]);

  const handleSubmitReport = useCallback(async (reportType: ReportType, newAisleNumber: number | null, note: string): Promise<boolean> => {
    if (!reportItem) return false;
    const ok = await reportsState.addReport({ productBarcode: reportItem.barcode, productName: reportItem.name, reportType, newAisleNumber, note });
    if (ok && soundEnabled) playSound('success');
    return ok;
  }, [reportItem, reportsState, soundEnabled, playSound]);

  const handleConfirmReport = useCallback((id: string) => { void reportsState.confirmReport(id); }, [reportsState]);

  const catalog = useMemo(() => [...PERMANENT_PRODUCTS, ...FAVORITE_PRODUCTS, ...STORE_OFFERS.map((offer) => ({ barcode: offer.barcode, name: offer.productName, price: offer.price, image: offer.productImage, location: offer.location, instruction: offer.instruction, aisleNumber: offer.triggerAisle, id: `offer-${offer.id}`, isPermanent: false, quantity: 1 } as Product))], []);

  const showScanToast = useCallback((toast: NonNullable<typeof scanToast>) => {
    setScanToast(toast);
    setTimeout(() => setScanToast((current) => (current && current.title === toast.title ? null : current)), 4000);
  }, []);

  const handleLiveScan = useCallback((barcode: string) => {
    if (soundEnabled) unlock();
    const result = cart.scanByBarcode(barcode);
    if (result.found && result.item) {
      if (soundEnabled) playSound('success');
      showScanToast({ kind: 'collected', title: result.item.name, subtitle: `נאסף · ₪${(result.item.price * result.item.quantity).toFixed(2)}` });
      return;
    }
    const known = KNOWN_BARCODES[barcode];
    const catalogProduct = catalog.find((product) => product.barcode === barcode);
    if (catalogProduct || known) {
      if (soundEnabled) playSound('click');
      showScanToast({
        kind: 'notinlist',
        title: catalogProduct?.name ?? known?.name ?? barcode,
        subtitle: catalogProduct ? `מחיר: ₪${catalogProduct.price.toFixed(2)} · לא ברשימה` : 'מוצר זוהה · לא ברשימה',
        product: catalogProduct ?? known ? { ...(catalogProduct ?? { id: `known-${barcode}`, name: known!.name, barcode, price: 0, image: known?.image ?? '', location: '', instruction: '', quantity: 1, aisleNumber: 99, isPermanent: false }) } : undefined,
      });
      return;
    }
    if (soundEnabled) playSound('error');
    showScanToast({ kind: 'notinlist', title: barcode, subtitle: 'ברקוד לא מזוהה' });
  }, [cart, catalog, soundEnabled, unlock, playSound, showScanToast]);

  const handleQuickAddScanned = useCallback((product: Product) => {
    cart.addItem(product, false, 'pending');
    if (soundEnabled) playSound('success');
    showScanToast({ kind: 'collected', title: product.name, subtitle: `נוסף לסל · ₪${product.price.toFixed(2)}` });
  }, [cart, soundEnabled, playSound, showScanToast]);

  const pendingForDemo = useMemo(() => cart.pendingItems.slice(0, 4).map((item) => ({ barcode: item.barcode, name: item.name })), [cart.pendingItems]);

  if (!navigationStarted) return <OverviewMap branch={branch} items={cart.items} onStart={() => setNavigationStarted(true)} onOpenPicker={() => setShowBranchPicker(true)} onOpenManager={() => setManagerMode(true)} />;

  if (managerMode) {
    return <ManagerDashboard branch={branch} reports={reportsState.reports} isLoadingReports={reportsState.isLoading} reportsError={reportsState.error} onUpdateStatus={reportsState.updateStatus} onRefetch={reportsState.refetch} onExit={() => setManagerMode(false)} />;
  }

  if (showDoneScreen && cart.allDone) {
    return <div className="min-h-screen bg-gradient-to-br from-brand-50 to-brand-100 flex flex-col items-center justify-center p-6 animate-fade-in"><div className="w-24 h-24 rounded-full bg-brand-500 flex items-center justify-center shadow-xl mb-6 animate-bounce-in"><CheckCircle2 className="w-14 h-14 text-white" /></div><h1 className="text-3xl font-black text-slate-800 mb-2">סיימת את הקנייה!</h1><p className="text-slate-600 mb-2">{cart.scannedItems.length} מוצרים נקנו</p><p className="text-2xl font-black text-brand-600 mb-8">₪{cart.scannedItems.reduce((sum, item) => sum + item.price, 0).toFixed(2)}</p><button onClick={handleReset} className="flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700"><RotateCcw className="w-5 h-5" /> התחל קנייה חדשה</button></div>;
  }

  return (
    <div className="min-h-screen bg-slate-100" onClick={() => { if (soundEnabled) unlock(); }}>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0d98b8] shadow-md"><ShoppingCart className="h-6 w-6 text-white" /></div><div><h1 className="text-xl font-black text-[#124b72] leading-none">אושר עד</h1><p className="text-xs text-slate-500">קניות חכמות בסופר</p></div></div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowBranchPicker(true)} className="flex items-center gap-2 rounded-xl border-2 border-[#d8232a] bg-[#d8232a]/5 px-3 py-2 text-right transition hover:bg-[#d8232a]/10">
              <Store className="h-5 w-5 shrink-0 text-[#d8232a]" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-[#d8232a]">סניף פעיל</p>
                <p className="flex items-center gap-1 truncate text-sm font-black text-[#124b72]">{branch.name} <ChevronDown className="h-3.5 w-3.5 text-slate-400" /></p>
              </div>
            </button>
            <div className="hidden items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 sm:flex"><Cloud className="h-3.5 w-3.5" /> סל מסונכרן</div>
            <button onClick={() => setManagerMode(true)} className="flex h-9 items-center gap-1.5 rounded-lg bg-[#124b72] px-3 text-xs font-black text-white transition hover:bg-[#0d3a5a]" title="מצב מנהל"><BarChart3 className="h-4 w-4" /><span className="hidden sm:inline">מנהל</span></button>
            <button onClick={() => setSoundEnabled(!soundEnabled)} className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500">{soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}</button>
            <button onClick={handleReset} className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><RotateCcw className="h-4 w-4" /></button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 lg:px-8" aria-label="ניווט ראשי">{tabs.map((tab) => { const Icon = tab.icon; return <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition-colors ${activeTab === tab.id ? 'border-[#d8232a] text-[#c51f2b]' : 'border-transparent text-slate-500 hover:text-[#124b72]'}`}><Icon className="h-4 w-4" />{tab.label}</button>; })}</nav>
        <div className="mx-auto max-w-7xl px-4 pb-2 lg:px-8"><div className="flex items-center gap-2"><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-gradient-to-l from-[#d8232a] to-[#0d98b8] transition-all duration-500" style={{ width: `${cart.progress}%` }} /></div><span className="text-xs font-black text-slate-600">{Math.round(cart.progress)}%</span></div></div>
      </header>

      {cart.syncError && <div className="mx-auto mt-3 flex max-w-7xl items-center gap-2 px-4 text-xs font-medium text-amber-700 lg:px-8"><AlertCircle className="h-4 w-4" />{cart.syncError}</div>}
      {cart.isLoading && <div className="mx-auto mt-3 max-w-7xl px-4 text-xs text-slate-500 lg:px-8">טוען את הסל הקבוע...</div>}

      <main className="mx-auto max-w-7xl px-4 py-5 lg:px-8">
        {activeTab === 'compare' && <PriceComparison items={cart.items} activeBranch={branch} userLocation={userLocation} onSelectBranch={(selected) => { onBranchChange(selected); }} onNavigateBranch={(selected) => { onBranchChange(selected); setActiveTab('navigation'); setNavigationStarted(true); window.scrollTo({ top: 0 }); }} />}
        {activeTab === 'editor' && <div className="space-y-5"><div className="flex gap-2 rounded-2xl bg-white p-1.5 shadow-sm"><button onClick={() => setEditorView('list')} className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-colors ${editorView === 'list' ? 'bg-[#124b72] text-white' : 'text-slate-500'}`}><List className="h-4 w-4" /> הסל שלי</button><button onClick={() => setEditorView('favorites')} className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition-colors ${editorView === 'favorites' ? 'bg-[#124b72] text-white' : 'text-slate-500'}`}><Star className="h-4 w-4" /> מועדפים</button></div>{editorView === 'list' ? <ShoppingListEditor items={cart.items} onAdd={(product) => cart.addItem(product, true, 'pending')} onUpdate={cart.updateProduct} onDelete={handleDelete} /> : <FavoritesGrid onQuickAdd={handleQuickAdd} activeBarcodes={cart.items.filter((item) => item.status === 'pending').map((item) => item.barcode)} />}</div>}
        {activeTab === 'scanner' && <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-[1fr_0.75fr]"><div><div className="mb-4"><p className="text-sm font-bold text-[#d8232a]">בדיקה ללא מצלמה</p><h2 className="text-3xl font-black text-[#124b72]">סורק וסימולציה</h2><p className="mt-1 text-slate-600">בחר מוצר לדוגמה או הקלד ברקוד אקראי כדי לבדוק את כל תרחישי הקנייה.</p></div><BarcodeScanner onScan={handleScan} knownBarcodes={knownBarcodes} demoUnknownBarcode={DEMO_UNKNOWN_BARCODE} /></div><aside className="rounded-3xl bg-[#124b72] p-6 text-white"><ScanLine className="mb-5 h-9 w-9 text-[#d8232a]" /><h3 className="text-xl font-black">מצב סימולציה</h3><p className="mt-2 text-sm leading-6 text-slate-200">הסריקה המדומה זמינה גם במסך הניווט. אפשר לבדוק סריקה נכונה, מוצר שכבר נקנה, או ברקוד שאינו בסל.</p><div className="mt-6 space-y-3 text-sm"><div className="rounded-xl bg-white/10 p-3">סריקה נכונה → המוצר יורד מיד מהרשימה</div><div className="rounded-xl bg-white/10 p-3">ברקוד לא מוכר → חלונית הוספה דינמית</div></div></aside></div>}
        {activeTab === 'navigation' && <div className="space-y-5">
          {scanToast && (
            <div className={`fixed inset-x-4 top-24 z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-white shadow-2xl animate-slide-down-in ${scanToast.kind === 'collected' ? 'bg-emerald-600' : 'bg-[#124b72]'}`} dir="rtl">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-black">{scanToast.title}</p>
                <p className="text-xs text-white/85">{scanToast.subtitle}</p>
              </div>
              {scanToast.kind === 'notinlist' && scanToast.product && (
                <button onClick={() => handleQuickAddScanned(scanToast.product!)} className="flex shrink-0 items-center gap-1 rounded-xl bg-white/20 px-3 py-2 text-xs font-black transition hover:bg-white/30"><Plus className="h-3.5 w-3.5" /> הוסף לסל</button>
              )}
              <button onClick={() => setScanToast(null)} className="shrink-0 rounded-full bg-white/15 p-1.5" aria-label="סגירה"><X className="h-3.5 w-3.5" /></button>
            </div>
          )}

          <div className={`grid items-start gap-4 transition-all ${scannerExpanded ? 'lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]' : 'lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]'}`}>
            <StoreMap items={cart.items} nextItemId={cart.nextRecommended?.id ?? null} onMarkCollected={handleMarkCollected} onMarkMissing={handleMarkMissing} onReport={(item) => setReportItem(item)} reportsByBarcode={reportsState.recentByBarcode} branchName={branch.name} branchId={branch.id} />
            <div className="relative">
              <button onClick={() => setScannerExpanded((value) => !value)} className="absolute -top-2 left-3 z-10 flex h-8 items-center gap-1 rounded-full bg-[#124b72] px-3 text-[11px] font-black text-white shadow-lg transition hover:bg-[#0d3a5a]">
                {scannerExpanded ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                {scannerExpanded ? 'כווץ סורק' : 'הגדל סורק'}
              </button>
              <LiveScannerPanel onScan={handleLiveScan} demoItems={pendingForDemo} onManualRequest={() => setActiveTab('scanner')} />
            </div>
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.8fr)]">
            <div><div className="mb-3 flex items-center gap-2 px-1"><Package className="h-4 w-4 text-slate-500" /><h2 className="text-sm font-bold text-slate-700">רשימת הקניות</h2></div><ProductList items={cart.items} nextItem={cart.nextRecommended} onSkip={(id) => { cart.skipItem(id); if (soundEnabled) playSound('click'); }} onMockScan={handleMockScan} onScan={() => {}} onReport={(item) => setReportItem(item)} reportsByBarcode={reportsState.recentByBarcode} onConfirmReport={handleConfirmReport} /></div>
            <div className="space-y-5">
              <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-bold text-[#d8232a]">המלצת ניווט חכמה</p>{cart.nextRecommended ? <><h2 className="mt-2 text-2xl font-black text-[#124b72]">{cart.nextRecommended.name}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{cart.nextRecommended.instruction}</p><button onClick={() => setDemoMode((value) => !value)} className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-black transition ${demoMode ? 'bg-[#124b72] text-white' : 'bg-[#d8232a] text-white hover:bg-[#b91c25]'}`}><ScanLine className="h-4 w-4" />{demoMode ? 'עצור מצב הדגמה' : 'הפעל מצב הדגמה'}</button><div className="mt-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-3"><img src={cart.nextRecommended.image} alt="" className="h-14 w-14 rounded-xl object-cover" /><div><p className="text-xs text-slate-500">מיקום</p><p className="font-bold text-slate-800">{cart.nextRecommended.location}</p></div></div></> : <><h2 className="mt-2 text-2xl font-black text-brand-700">הסל הושלם</h2><p className="mt-2 text-slate-600">כל המוצרים טופלו.</p></>}</aside>
              <div className="lg:sticky lg:top-40"><BarcodeScanner onScan={handleScan} knownBarcodes={knownBarcodes} demoUnknownBarcode={DEMO_UNKNOWN_BARCODE} /></div>
            </div>
          </div>
        </div>}
      </main>

      {showBranchPicker && (
        <BranchPicker
          items={cart.items}
          activeBranch={branch}
          variant="modal"
          onClose={() => setShowBranchPicker(false)}
          onSelect={(selected) => { setShowBranchPicker(false); if (selected.id !== branch.id) onBranchChange(selected); }}
        />
      )}

      <UnknownProductModal product={unknownProduct} onClose={() => setUnknownProduct(null)} onAddOnce={() => handleAddUnknown(false)} onAddPermanent={() => handleAddUnknown(true)} />
      <OfferAlert offer={activeOffer} onClose={() => setActiveOffer(null)} onAdd={handleAddOffer} />
      {reportItem && (
        <ReportModal
          item={reportItem}
          onClose={() => setReportItem(null)}
          onSubmit={handleSubmitReport}
        />
      )}
    </div>
  );
}
