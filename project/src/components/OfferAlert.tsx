import { Tag, Plus, X } from 'lucide-react';
import type { StoreOffer } from '../types';

interface OfferAlertProps {
  offer: StoreOffer | null;
  onClose: () => void;
  onAdd: (offer: StoreOffer) => void;
}

export function OfferAlert({ offer, onClose, onAdd }: OfferAlertProps) {
  if (!offer) return null;

  const discount = Math.round((1 - offer.price / offer.originalPrice) * 100);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in p-4">
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-bounce-in">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 left-3 z-10 w-8 h-8 rounded-full bg-black/20 hover:bg-black/30 flex items-center justify-center transition-colors backdrop-blur-sm"
        >
          <X className="w-4 h-4 text-white" />
        </button>

        {/* Top image with discount badge */}
        <div className="relative h-32 bg-gradient-to-l from-accent-500 to-accent-400">
          <img
            src={offer.productImage}
            alt={offer.productName}
            className="w-full h-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <div className="absolute top-3 right-3 bg-accent-500 text-white px-3 py-1.5 rounded-full text-sm font-black shadow-lg flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5" />
            מבצע!
          </div>
          <div className="absolute bottom-3 right-3 bg-white rounded-xl px-3 py-1.5 shadow-lg">
            <span className="text-accent-600 font-black text-xl">-{discount}%</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <h2 className="text-lg font-black text-slate-800 mb-1">{offer.productName}</h2>
          <p className="text-sm text-slate-600 mb-3">{offer.description}</p>

          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl font-black text-accent-600">₪{offer.price.toFixed(2)}</span>
            <span className="text-sm text-slate-400 line-through">₪{offer.originalPrice.toFixed(2)}</span>
            <span className="px-2 py-0.5 bg-accent-100 text-accent-700 text-xs font-bold rounded-full">
              {offer.discountText}
            </span>
          </div>

          {/* Add to cart button */}
          <button
            onClick={() => onAdd(offer)}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-l from-accent-500 to-accent-400 text-white rounded-xl font-bold hover:from-accent-600 hover:to-accent-500 transition-all active:scale-[0.98] shadow-lg"
          >
            <Plus className="w-5 h-5" />
            הוסף לסל במחיר המבצע
          </button>

          <button
            onClick={onClose}
            className="w-full mt-2 py-2 text-slate-400 text-sm font-medium hover:text-slate-600 transition-colors"
          >
            לא תודה, אמשיך בקניות
          </button>
        </div>
      </div>
    </div>
  );
}
