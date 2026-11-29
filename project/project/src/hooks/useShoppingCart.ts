import { useState, useEffect, useCallback } from 'react';
import type { CartItem, Product, ProductStatus } from '../types';
import { PERMANENT_PRODUCTS } from '../data';
import { supabase } from '../lib/supabase';

const STORAGE_KEY = 'osher-ad-cart';

type ProductRow = {
  id: string;
  name: string;
  barcode: string;
  location: string;
  instruction: string;
  image: string;
  price: number;
  quantity: number;
  aisle_number: number;
  is_permanent: boolean;
  branch_id: string;
};

function loadCart(): CartItem[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function saveCart(items: CartItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Local persistence is a convenience fallback.
  }
}

function buildDefaultCart(products: Product[] = PERMANENT_PRODUCTS): CartItem[] {
  return products.map((product) => ({ ...product, status: 'pending' as ProductStatus }));
}

function rowToProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    barcode: row.barcode,
    location: row.location,
    instruction: row.instruction,
    image: row.image,
    price: Number(row.price),
    quantity: row.quantity || 1,
    aisleNumber: row.aisle_number,
    isPermanent: row.is_permanent,
  };
}

function productToRow(product: Product, branchId: string): ProductRow {
  return {
    id: product.id,
    name: product.name,
    barcode: product.barcode,
    location: product.location,
    instruction: product.instruction,
    image: product.image,
    price: product.price,
    quantity: product.quantity,
    aisle_number: product.aisleNumber,
    is_permanent: product.isPermanent,
    branch_id: branchId,
  };
}

async function seedProducts(branchId: string): Promise<Product[]> {
  const rows = PERMANENT_PRODUCTS.map((product) => productToRow(product, branchId));
  const { data, error } = await supabase.from('shopping_products').upsert(rows).select();
  if (error || !data) throw error ?? new Error('Unable to seed products');
  return (data as ProductRow[]).map(rowToProduct);
}

export interface ShoppingCart {
  items: CartItem[];
  scannedItems: CartItem[];
  pendingItems: CartItem[];
  nextRecommended: CartItem | null;
  progress: number;
  allDone: boolean;
  isLoading: boolean;
  syncError: string | null;
  scanByBarcode: (barcode: string) => { found: boolean; item?: CartItem };
  markScanned: (id: string) => void;
  skipItem: (id: string) => void;
  addItem: (product: Product, isPermanent: boolean, status?: ProductStatus) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  resetCart: () => void;
  currentAisle: number;
  setCurrentAisle: (n: number) => void;
}

export function useShoppingCart(branchId: string): ShoppingCart {
  const [items, setItems] = useState<CartItem[]>(() => loadCart() ?? buildDefaultCart());
  const [isLoading, setIsLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [currentAisle, setCurrentAisle] = useState(1);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      const { data, error } = await supabase.from('shopping_products').select('*').eq('branch_id', branchId).order('created_at');
      if (!active) return;
      if (error) {
        setSyncError('לא ניתן לטעון את סל הקניות המשותף. מוצגים הנתונים האחרונים מהמכשיר.');
        setIsLoading(false);
        return;
      }
      try {
        const products = data && data.length > 0 ? (data as ProductRow[]).map(rowToProduct) : await seedProducts(branchId);
        const saved = loadCart();
        const statusById = new Map((saved ?? []).map((item) => [item.id, item]));
        setItems(products.map((product) => ({ ...product, ...statusById.get(product.id), ...product, status: statusById.get(product.id)?.status ?? 'pending' })));
      } catch {
        setSyncError('לא ניתן לשמור את סל הקניות בענן כרגע.');
      } finally {
        setIsLoading(false);
      }
    }
    loadProducts();
    return () => { active = false; };
  }, [branchId]);

  useEffect(() => saveCart(items), [items]);

  const scanByBarcode = useCallback((barcode: string): { found: boolean; item?: CartItem } => {
    let result: { found: boolean; item?: CartItem } = { found: false };
    setItems((prev) => {
      const index = prev.findIndex((item) => item.barcode === barcode && item.status === 'pending');
      if (index < 0) return prev;
      const updated = [...prev];
      updated[index] = { ...updated[index], status: 'scanned', scannedAt: Date.now() };
      result = { found: true, item: updated[index] };
      return updated;
    });
    return result;
  }, []);

  const markScanned = useCallback((id: string) => {
    setItems((prev) => prev.map((item) => item.id === id && item.status === 'pending' ? { ...item, status: 'scanned', scannedAt: Date.now() } : item));
  }, []);

  const skipItem = useCallback((id: string) => {
    setItems((prev) => prev.map((item) => item.id === id ? { ...item, status: 'skipped', skippedAt: Date.now() } : item));
  }, []);

  const addItem = useCallback((product: Product, isPermanent: boolean, status: ProductStatus = 'scanned') => {
    const productWithId = { ...product, id: product.id || `added-${Date.now()}`, isPermanent };
    setItems((prev) => prev.some((item) => item.barcode === product.barcode && item.status === 'pending') ? prev : [...prev, { ...productWithId, status, ...(status === 'scanned' ? { scannedAt: Date.now() } : {}) }]);
    if (isPermanent) {
      void supabase.from('shopping_products').upsert(productToRow(productWithId, branchId)).then(({ error }) => {
        if (error) setSyncError('המוצר נוסף לקנייה הזו, אך לא נשמר לסל הקבוע.');
      });
    }
  }, [branchId]);

  const updateProduct = useCallback((product: Product) => {
    setItems((prev) => prev.map((item) => item.id === product.id ? { ...product, status: item.status, scannedAt: item.scannedAt, skippedAt: item.skippedAt } : item));
    void supabase.from('shopping_products').upsert(productToRow(product, branchId)).then(({ error }) => {
      if (error) setSyncError('השינוי נשמר במכשיר, אך לא הסתנכרן לסל הקבוע.');
    });
  }, [branchId]);

  const deleteProduct = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    void supabase.from('shopping_products').delete().eq('id', id).eq('branch_id', branchId).then(({ error }) => {
      if (error) setSyncError('המוצר נמחק מהמכשיר, אך לא מהסל המשותף.');
    });
  }, [branchId]);

  const resetCart = useCallback(() => {
    setItems((prev) => prev.map((item) => ({ ...item, status: 'pending' as ProductStatus, scannedAt: undefined, skippedAt: undefined })));
    setCurrentAisle(1);
  }, []);

  const scannedItems = items.filter((item) => item.status === 'scanned');
  const pendingItems = items.filter((item) => item.status === 'pending');
  const activeItems = items.filter((item) => item.status !== 'scanned' && item.status !== 'skipped');
  const nextRecommended = activeItems.slice().sort((a, b) => a.aisleNumber - b.aisleNumber)[0] ?? null;
  const completedItems = items.filter((item) => item.status === 'scanned' || item.status === 'skipped').length;

  return {
    items,
    scannedItems,
    pendingItems,
    nextRecommended,
    progress: items.length ? (completedItems / items.length) * 100 : 0,
    allDone: activeItems.length === 0 && items.length > 0,
    isLoading,
    syncError,
    scanByBarcode,
    markScanned,
    skipItem,
    addItem,
    updateProduct,
    deleteProduct,
    resetCart,
    currentAisle,
    setCurrentAisle,
  };
}
