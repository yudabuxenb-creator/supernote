import { useState } from 'react';
import { Plus, Pencil, Trash2, Save, X, Image as ImageIcon, MapPin, Barcode, Package } from 'lucide-react';
import type { CartItem, Product } from '../types';

interface ShoppingListEditorProps {
  items: CartItem[];
  onAdd: (product: Product) => void;
  onUpdate: (product: Product) => void;
  onDelete: (id: string) => void;
}

type FormValues = Omit<Product, 'id' | 'isPermanent'>;
const emptyForm: FormValues = { name: '', barcode: '', location: '', instruction: '', image: '', price: 0, quantity: 1, aisleNumber: 1 };

function ProductForm({ initial, onSave, onCancel }: { initial?: Product; onSave: (values: FormValues) => void; onCancel: () => void }) {
  const [form, setForm] = useState<FormValues>(initial ? { name: initial.name, barcode: initial.barcode, location: initial.location, instruction: initial.instruction, image: initial.image, price: initial.price, quantity: initial.quantity, aisleNumber: initial.aisleNumber } : emptyForm);
  const setField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => setForm((prev) => ({ ...prev, [key]: value }));
  const submit = (event: React.FormEvent) => { event.preventDefault(); onSave({ ...form, price: Number(form.price), aisleNumber: Number(form.aisleNumber) }); };

  return (
    <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 space-y-4 animate-slide-down-in">
      <div className="flex items-center justify-between"><h3 className="font-black text-slate-800">{initial ? 'עריכת מוצר' : 'הוספת מוצר חדש'}</h3><button type="button" onClick={onCancel} className="text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-medium text-slate-700">שם מוצר<input required value={form.name} onChange={(e) => setField('name', e.target.value)} className="editor-input" placeholder="למשל: גבינה לבנה" /></label>
        <label className="text-sm font-medium text-slate-700">ברקוד<input required value={form.barcode} onChange={(e) => setField('barcode', e.target.value)} className="editor-input font-mono" dir="ltr" placeholder="7290000000000" /></label>
        <label className="text-sm font-medium text-slate-700">מיקום<input required value={form.location} onChange={(e) => setField('location', e.target.value)} className="editor-input" placeholder="מדף מוצרי חלב, מעבר 2" /></label>
        <label className="text-sm font-medium text-slate-700">הנחיית הליכה<input required value={form.instruction} onChange={(e) => setField('instruction', e.target.value)} className="editor-input" placeholder="המשך ישר למדף מימין" /></label>
        <label className="text-sm font-medium text-slate-700">מחיר<input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setField('price', Number(e.target.value))} className="editor-input" /></label>
        <label className="text-sm font-medium text-slate-700">כמות<input type="number" min="1" value={form.quantity} onChange={(e) => setField('quantity', Math.max(1, Number(e.target.value)))} className="editor-input" /></label>
        <label className="text-sm font-medium text-slate-700">מספר מעבר<input type="number" min="1" value={form.aisleNumber} onChange={(e) => setField('aisleNumber', Number(e.target.value))} className="editor-input" /></label>
        <label className="text-sm font-medium text-slate-700 sm:col-span-2">כתובת תמונה<input value={form.image} onChange={(e) => setField('image', e.target.value)} className="editor-input" dir="ltr" placeholder="https://..." /></label>
      </div>
      <button type="submit" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white hover:bg-brand-700 transition-colors"><Save className="w-4 h-4" /> שמור מוצר</button>
    </form>
  );
}

export function ShoppingListEditor({ items, onAdd, onUpdate, onDelete }: ShoppingListEditorProps) {
  const [editing, setEditing] = useState<Product | undefined>();
  const [showForm, setShowForm] = useState(false);

  const saveNew = (values: FormValues) => { onAdd({ ...values, id: `product-${Date.now()}`, isPermanent: true }); setShowForm(false); };
  const saveEdit = (values: FormValues) => { if (editing) onUpdate({ ...editing, ...values }); setEditing(undefined); };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-3xl bg-gradient-to-l from-brand-700 to-brand-600 p-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-brand-100 text-sm">הסל הקבוע שלך</p><h2 className="text-2xl font-black">עריכת סל הקניות</h2><p className="mt-1 text-sm text-brand-100">כל שינוי נשמר ומופיע מיד במסך הניווט.</p></div>
        <button onClick={() => { setShowForm(true); setEditing(undefined); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-brand-700 hover:bg-brand-50 transition-colors"><Plus className="w-5 h-5" /> הוסף מוצר</button>
      </div>
      {showForm && <ProductForm onSave={saveNew} onCancel={() => setShowForm(false)} />}
      {editing && <ProductForm initial={editing} onSave={saveEdit} onCancel={() => setEditing(undefined)} />}
      <div className="grid gap-3">
        {items.map((item) => (
          <div key={item.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 min-w-0 flex-1"><div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 flex items-center justify-center">{item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-cover" /> : <ImageIcon className="w-6 h-6 text-slate-400" />}</div><div className="min-w-0"><h3 className="font-bold text-slate-800 truncate">{item.name}</h3><p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin className="w-3 h-3" />{item.location}</p><p className="mt-1 flex items-center gap-1 text-xs font-mono text-slate-400" dir="ltr"><Barcode className="w-3 h-3" />{item.barcode}</p></div></div>
            <div className="flex items-center justify-between gap-4 sm:justify-end"><div className="text-left"><p className="text-xs text-slate-400">מחיר</p><p className="font-black text-slate-700">₪{(item.price * item.quantity).toFixed(2)}</p><p className="text-xs text-slate-400">כמות: {item.quantity}</p></div><div className="flex gap-2"><button onClick={() => setEditing(item)} className="inline-flex items-center gap-1.5 rounded-lg bg-info-50 px-3 py-2 text-xs font-bold text-info-700 hover:bg-info-100"><Pencil className="w-3.5 h-3.5" /> ערוך</button><button onClick={() => onDelete(item.id)} className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"><Trash2 className="w-3.5 h-3.5" /> מחק</button></div></div>
          </div>
        ))}
        {items.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500"><Package className="mx-auto mb-3 h-8 w-8" /><p className="font-bold">הסל ריק</p><p className="text-sm">הוסף את המוצר הראשון שלך.</p></div>}
      </div>
    </div>
  );
}
