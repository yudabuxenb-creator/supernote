import { PackagePlus, ShoppingCart, Save, X } from 'lucide-react';
import type { UnknownProduct } from '../types';

interface UnknownProductModalProps {
  product: UnknownProduct | null;
  onClose: () => void;
  onAddOnce: () => void;
  onAddPermanent: () => void;
}

export function UnknownProductModal({ product, onClose, onAddOnce, onAddPermanent }: UnknownProductModalProps) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="bg-gradient-to-l from-accent-500 to-accent-400 px-5 py-4 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-3 left-3 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <PackagePlus className="w-6 h-6" />
            <div>
              <h2 className="text-lg font-bold">מוצר חדש בסליקה!</h2>
              <p className="text-sm text-accent-100">המוצר לא נמצא בסל הקניות</p>
            </div>
          </div>
        </div>

        {/* Product info */}
        <div className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
              <PackagePlus className="w-7 h-7 text-slate-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-800 text-base">{product.guessedName}</p>
              <p className="text-xs text-slate-500 font-mono mt-0.5" dir="ltr">{product.barcode}</p>
            </div>
          </div>

          <p className="text-sm text-slate-600 mb-4">איך תרצה להוסיף את המוצר?</p>

          {/* Action buttons */}
          <div className="space-y-2.5">
            <button
              onClick={onAddOnce}
              className="w-full flex items-center gap-3 p-3.5 rounded-xl bg-brand-50 hover:bg-brand-100 border-2 border-brand-200 transition-all active:scale-[0.98] text-right"
            >
              <div className="w-10 h-10 rounded-lg bg-brand-500 flex items-center justify-center flex-shrink-0">
                <ShoppingCart className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-brand-800 text-sm">הוסף פעם אחת</p>
                <p className="text-xs text-brand-600">לסל הקניות הנוכחי בלבד</p>
              </div>
            </button>

            <button
              onClick={onAddPermanent}
              className="w-full flex items-center gap-3 p-3.5 rounded-xl bg-info-50 hover:bg-info-100 border-2 border-info-200 transition-all active:scale-[0.98] text-right"
            >
              <div className="w-10 h-10 rounded-lg bg-info-500 flex items-center justify-center flex-shrink-0">
                <Save className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-info-800 text-sm">הוסף ושמור לתמיד</p>
                <p className="text-xs text-info-600">גם לסל הקבוע לפעמים הבאות</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
