import { useEffect, useState } from 'react';
import { X, Plus, Trash2, Printer } from 'lucide-react';
import {
  CompanyProfile,
  GoodsReceipt,
  GoodsReceiptItem,
  GroupStatus,
  PoLineItem,
  PurchaseOrder,
  PurchaseReturn,
  Supplier,
  SupplierGroup,
  TOKO_BELLS_CATEGORIES,
  TokoBellsProduct,
  calcPoTotals,
  formatRupiah,
  formatShortDate,
} from '../../data/purchasingTypes';

function useEscapeClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
}

/* ============ 1. KELOMPOK PEMASOK MODAL ============ */
interface GroupFormModalProps {
  open: boolean;
  onClose: () => void;
  editing?: SupplierGroup | null;
  onSubmit: (
    data: { name: string; status: GroupStatus; description: string },
    editId?: string
  ) => void;
}

export function GroupFormModal({ open, onClose, editing, onSubmit }: GroupFormModalProps) {
  const [name, setName] = useState('');
  const [status, setStatus] = useState<GroupStatus>('Aktif');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  useEscapeClose(open, onClose);

  useEffect(() => {
    if (!open) return;
    setError('');
    setName(editing?.name ?? '');
    setStatus(editing?.status ?? 'Aktif');
    setDescription(editing?.description ?? '');
  }, [open, editing]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama kelompok pemasok wajib diisi.');
      return;
    }
    onSubmit(
      { name: name.trim(), status, description: description.trim() },
      editing?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-lg bg-white border border-[#dee2e6] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#dee2e6]">
          <h3 className="text-sm font-bold text-[#212529]">
            {editing ? `Ubah Kelompok ${editing.code}` : 'Tambah Kelompok Pemasok'}
          </h3>
          <button type="button" onClick={onClose} aria-label="Tutup" className="p-1 text-[#6c757d] hover:text-[#212529]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <p className="text-xs text-[#dc3545] bg-[#f8d7da]/40 border border-[#f5c2c7] px-3 py-2 rounded">{error}</p>}
          <label className="block">
            <span className="block text-xs font-medium text-[#495057] mb-1">Nama Kelompok Pemasok</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Distributor, Agen, Grosir"
              className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd]"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-[#495057] mb-1">Status Aktif</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as GroupStatus)}
              className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] bg-white focus:outline-none focus:border-[#0d6efd]"
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-[#495057] mb-1">Keterangan (Opsional)</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Deskripsi singkat kategori pemasok..."
              className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd] resize-none"
            />
          </label>
          {editing && (
            <div className="pt-2 border-t border-[#e9ecef] text-[11px] text-[#6c757d] space-y-0.5">
              <p>Dibuat oleh: <span className="text-[#212529]">{editing.createdBy}</span></p>
              <p>Diubah terakhir oleh: <span className="text-[#212529]">{editing.updatedBy}</span></p>
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2 border-t border-[#dee2e6]">
            <button type="button" onClick={onClose} className="px-3.5 py-2 text-xs font-medium rounded border border-[#ced4da] text-[#495057] hover:bg-[#f8f9fa]">Batal</button>
            <button type="submit" className="px-4 py-2 text-xs font-medium rounded bg-[#0d6efd] text-white hover:bg-[#0b5ed7]">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============ 1B. DATA PRODUK TOKO BELLS MODAL ============ */
interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  editing?: TokoBellsProduct | null;
  onSubmit: (data: Omit<TokoBellsProduct, 'id'>, editId?: string) => void;
}

export function ProductFormModal({ open, onClose, editing, onSubmit }: ProductFormModalProps) {
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState(TOKO_BELLS_CATEGORIES[0].category);
  const [subcategory, setSubcategory] = useState(TOKO_BELLS_CATEGORIES[0].subcategories[0]);
  const [unit, setUnit] = useState('Pcs');
  const [buyPrice, setBuyPrice] = useState('0');
  const [sellPrice, setSellPrice] = useState('0');
  const [stock, setStock] = useState('0');
  const [status, setStatus] = useState<GroupStatus>('Aktif');
  const [error, setError] = useState('');
  useEscapeClose(open, onClose);

  const subOptions =
    TOKO_BELLS_CATEGORIES.find((c) => c.category === category)?.subcategories ?? [];

  useEffect(() => {
    if (!open) return;
    setError('');
    setSku(editing?.sku ?? '');
    setName(editing?.name ?? '');
    const nextCat = editing?.category ?? TOKO_BELLS_CATEGORIES[0].category;
    setCategory(nextCat);
    const subs = TOKO_BELLS_CATEGORIES.find((c) => c.category === nextCat)?.subcategories ?? [];
    setSubcategory(editing?.subcategory ?? subs[0] ?? '');
    setUnit(editing?.unit ?? 'Pcs');
    setBuyPrice(String(editing?.buyPrice ?? 0));
    setSellPrice(String(editing?.sellPrice ?? 0));
    setStock(String(editing?.stock ?? 0));
    setStatus(editing?.status ?? 'Aktif');
  }, [open, editing]);

  if (!open) return null;

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    const subs = TOKO_BELLS_CATEGORIES.find((c) => c.category === nextCategory)?.subcategories ?? [];
    setSubcategory(subs[0] ?? '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama produk wajib diisi.');
      return;
    }
    onSubmit(
      {
        sku: sku.trim(),
        name: name.trim(),
        category,
        subcategory: subcategory || subOptions[0] || '',
        unit: unit.trim() || 'Pcs',
        buyPrice: Math.max(0, Number(buyPrice) || 0),
        sellPrice: Math.max(0, Number(sellPrice) || 0),
        stock: Math.max(0, Number(stock) || 0),
        status,
      },
      editing?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-lg bg-white border border-[#dee2e6] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#dee2e6]">
          <h3 className="text-sm font-bold text-[#212529]">
            {editing ? `Ubah Produk ${editing.sku}` : 'Tambah Produk Toko Bells'}
          </h3>
          <button type="button" onClick={onClose} aria-label="Tutup" className="p-1 text-[#6c757d] hover:text-[#212529]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {error && <p className="text-xs text-[#dc3545] bg-[#f8d7da]/40 border border-[#f5c2c7] px-3 py-2 rounded">{error}</p>}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-1">
              <span className="block text-xs font-medium text-[#495057] mb-1">Kode SKU (Opsional)</span>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="Otomatis jika kosong"
                className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] font-mono focus:outline-none focus:border-[#0d6efd]"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="block text-xs font-medium text-[#495057] mb-1">Nama Produk</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Jepitan Rambut Pita Velvet"
                className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Kategori Produk</span>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] bg-white focus:outline-none focus:border-[#0d6efd]"
              >
                {TOKO_BELLS_CATEGORIES.map((c) => (
                  <option key={c.category} value={c.category}>{c.category}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Sub-kategori</span>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] bg-white focus:outline-none focus:border-[#0d6efd]"
              >
                {subOptions.map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Satuan</span>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="Pcs"
                className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd]"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Harga Beli</span>
              <input
                type="number"
                min="0"
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] tabular-nums focus:outline-none focus:border-[#0d6efd]"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Harga Jual</span>
              <input
                type="number"
                min="0"
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] tabular-nums focus:outline-none focus:border-[#0d6efd]"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Stok</span>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] tabular-nums focus:outline-none focus:border-[#0d6efd]"
              />
            </label>
          </div>

          <label className="block">
            <span className="block text-xs font-medium text-[#495057] mb-1">Status Produk</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as GroupStatus)}
              className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] bg-white focus:outline-none focus:border-[#0d6efd]"
            >
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#dee2e6]">
            <button type="button" onClick={onClose} className="px-3.5 py-2 text-xs font-medium rounded border border-[#ced4da] text-[#495057] hover:bg-[#f8f9fa]">Batal</button>
            <button type="submit" className="px-4 py-2 text-xs font-medium rounded bg-[#0d6efd] text-white hover:bg-[#0b5ed7]">Simpan Produk</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============ 2. DATA PEMASOK MODAL ============ */
interface SupplierFormModalProps {
  open: boolean;
  onClose: () => void;
  groups: SupplierGroup[];
  editing?: Supplier | null;
  onSubmit: (data: Omit<Supplier, 'id' | 'code'>, editId?: string) => void;
}

export function SupplierFormModal({ open, onClose, groups, editing, onSubmit }: SupplierFormModalProps) {
  const [name, setName] = useState('');
  const [groupId, setGroupId] = useState('');
  const [pic, setPic] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('NET 30');
  const [error, setError] = useState('');
  useEscapeClose(open, onClose);

  useEffect(() => {
    if (!open) return;
    setError('');
    setName(editing?.name ?? '');
    setGroupId(editing?.groupId ?? groups[0]?.id ?? '');
    setPic(editing?.pic ?? '');
    setPhone(editing?.phone ?? '');
    setEmail(editing?.email ?? '');
    setAddress(editing?.address ?? '');
    setPaymentTerms(editing?.paymentTerms ?? 'NET 30');
  }, [open, editing, groups]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Nama pemasok wajib diisi.');
      return;
    }
    onSubmit(
      {
        name: name.trim(),
        groupId,
        pic: pic.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        paymentTerms,
      },
      editing?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg bg-white border border-[#dee2e6] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#dee2e6]">
          <h3 className="text-sm font-bold text-[#212529]">
            {editing ? 'Edit Data Pemasok' : 'Tambah Data Pemasok'}
          </h3>
          <button type="button" onClick={onClose} aria-label="Tutup" className="p-1 text-[#6c757d] hover:text-[#212529]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {error && <p className="text-xs text-[#dc3545] bg-[#f8d7da]/40 border border-[#f5c2c7] px-3 py-2 rounded">{error}</p>}
          <label className="block">
            <span className="block text-xs font-medium text-[#495057] mb-1">Nama Pemasok</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="PT / CV / UD ..."
              className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd]"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Kelompok Pemasok</span>
              <select
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] bg-white focus:outline-none focus:border-[#0d6efd]"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Termin Pembayaran</span>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] bg-white focus:outline-none focus:border-[#0d6efd]"
              >
                <option value="COD">COD</option>
                <option value="NET 7">NET 7</option>
                <option value="NET 14">NET 14</option>
                <option value="NET 30">NET 30</option>
                <option value="NET 45">NET 45</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Nama PIC</span>
              <input type="text" value={pic} onChange={(e) => setPic(e.target.value)} className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd]" />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Telepon</span>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] tabular-nums focus:outline-none focus:border-[#0d6efd]" />
            </label>
          </div>
          <label className="block">
            <span className="block text-xs font-medium text-[#495057] mb-1">Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd]" />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-[#495057] mb-1">Alamat</span>
            <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd] resize-none" />
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-[#dee2e6]">
            <button type="button" onClick={onClose} className="px-3.5 py-2 text-xs font-medium rounded border border-[#ced4da] text-[#495057] hover:bg-[#f8f9fa]">Batal</button>
            <button type="submit" className="px-4 py-2 text-xs font-medium rounded bg-[#0d6efd] text-white hover:bg-[#0b5ed7]">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============ 3. PESANAN PEMBELIAN (P.O) MODAL ============ */
interface PoFormModalProps {
  open: boolean;
  onClose: () => void;
  suppliers: Supplier[];
  products?: TokoBellsProduct[];
  onSubmit: (data: Omit<PurchaseOrder, 'id' | 'number' | 'status'>) => void;
}

export function PoFormModal({ open, onClose, suppliers, products = [], onSubmit }: PoFormModalProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [expectedDate, setExpectedDate] = useState(today);
  const [supplierId, setSupplierId] = useState('');
  const [applyPpn, setApplyPpn] = useState(true);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<PoLineItem[]>([{ itemName: '', qty: 1, unit: 'Pcs', unitPrice: 0 }]);
  const [error, setError] = useState('');
  useEscapeClose(open, onClose);

  useEffect(() => {
    if (!open) return;
    setDate(new Date().toISOString().slice(0, 10));
    setExpectedDate(new Date().toISOString().slice(0, 10));
    setSupplierId(suppliers[0]?.id ?? '');
    setApplyPpn(true);
    setNotes('');
    setItems([{ itemName: '', qty: 1, unit: 'Pcs', unitPrice: 0 }]);
    setError('');
  }, [open, suppliers]);

  if (!open) return null;

  const totals = calcPoTotals({ items, applyPpn });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sup = suppliers.find((s) => s.id === supplierId);
    if (!sup) {
      setError('Tambahkan dan pilih pemasok terlebih dahulu.');
      return;
    }
    const valid = items.filter((it) => it.itemName.trim() && it.qty > 0);
    if (valid.length === 0) {
      setError('Minimal satu baris item dengan nama barang dan qty > 0 wajib diisi.');
      return;
    }
    onSubmit({
      date,
      expectedDate,
      supplierId: sup.id,
      supplierName: sup.name,
      items: valid.map((it) => ({
        itemName: it.itemName.trim(),
        qty: Number(it.qty),
        unit: it.unit.trim() || 'Pcs',
        unitPrice: Math.max(0, Number(it.unitPrice || 0)),
      })),
      applyPpn,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="flex flex-col w-full max-w-2xl max-h-[88vh] rounded-lg bg-white border border-[#dee2e6] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#dee2e6]">
          <h3 className="text-sm font-bold text-[#212529]">Buat Pesanan Pembelian (P.O)</h3>
          <button type="button" onClick={onClose} aria-label="Tutup" className="p-1 text-[#6c757d] hover:text-[#212529]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && <p className="text-xs text-[#dc3545] bg-[#f8d7da]/40 border border-[#f5c2c7] px-3 py-2 rounded">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-1">
              <span className="block text-xs font-medium text-[#495057] mb-1">Tanggal P.O</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] tabular-nums focus:outline-none focus:border-[#0d6efd]" />
            </label>
            <label className="block sm:col-span-1">
              <span className="block text-xs font-medium text-[#495057] mb-1">Pemasok</span>
              <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] bg-white focus:outline-none focus:border-[#0d6efd]">
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </label>
            <label className="block sm:col-span-1">
              <span className="block text-xs font-medium text-[#495057] mb-1">Est. Kirim</span>
              <input type="date" value={expectedDate} onChange={(e) => setExpectedDate(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] tabular-nums focus:outline-none focus:border-[#0d6efd]" />
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#212529]">Item Barang</span>
              <button
                type="button"
                onClick={() => setItems((p) => [...p, { itemName: '', qty: 1, unit: 'Pcs', unitPrice: 0 }])}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#0d6efd] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Baris
              </button>
            </div>
            {products.length > 0 && (
              <datalist id="toko-bells-products">
                {products.map((prd) => (
                  <option key={prd.id} value={prd.name}>
                    {prd.sku} · {prd.category}
                  </option>
                ))}
              </datalist>
            )}
            {items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  list={products.length > 0 ? 'toko-bells-products' : undefined}
                  placeholder="Pilih / ketik produk Toko Bells"
                  value={it.itemName}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    const match = products.find(
                      (prd) => prd.name.toLowerCase() === nextName.trim().toLowerCase()
                    );
                    setItems((p) =>
                      p.map((r, i) =>
                        i === idx
                          ? {
                              ...r,
                              itemName: nextName,
                              unit: match ? match.unit : r.unit,
                              unitPrice: match ? match.buyPrice : r.unitPrice,
                            }
                          : r
                      )
                    );
                  }}
                  className="col-span-5 px-2.5 py-2 text-xs rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd]"
                />
                <input
                  type="number"
                  min="1"
                  value={it.qty}
                  onChange={(e) => setItems((p) => p.map((r, i) => (i === idx ? { ...r, qty: Number(e.target.value) } : r)))}
                  className="col-span-2 px-2 py-2 text-xs rounded border border-[#ced4da] text-right tabular-nums"
                />
                <input
                  type="text"
                  value={it.unit}
                  placeholder="Unit"
                  onChange={(e) => setItems((p) => p.map((r, i) => (i === idx ? { ...r, unit: e.target.value } : r)))}
                  className="col-span-2 px-2 py-2 text-xs rounded border border-[#ced4da]"
                />
                <input
                  type="number"
                  min="0"
                  value={it.unitPrice}
                  onChange={(e) => setItems((p) => p.map((r, i) => (i === idx ? { ...r, unitPrice: Number(e.target.value) } : r)))}
                  className="col-span-2 px-2 py-2 text-xs rounded border border-[#ced4da] text-right tabular-nums"
                />
                <div className="col-span-1 flex justify-end">
                  <button
                    type="button"
                    disabled={items.length <= 1}
                    onClick={() => setItems((p) => p.filter((_, i) => i !== idx))}
                    className="p-1 text-[#dc3545] disabled:opacity-30"
                    aria-label="Hapus baris"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-4 pt-3 border-t border-[#dee2e6]">
            <label className="inline-flex items-center gap-2 text-xs text-[#212529] cursor-pointer">
              <input type="checkbox" checked={applyPpn} onChange={(e) => setApplyPpn(e.target.checked)} className="accent-[#0d6efd]" />
              Kenakan PPN 11%
            </label>
            <div className="w-full sm:w-60 space-y-1 text-xs">
              <div className="flex justify-between text-[#6c757d]"><span>Subtotal</span><span className="tabular-nums">{formatRupiah(totals.subtotal)}</span></div>
              <div className="flex justify-between text-[#6c757d]"><span>PPN 11%</span><span className="tabular-nums">{formatRupiah(totals.ppn)}</span></div>
              <div className="flex justify-between pt-1.5 border-t border-[#dee2e6] text-sm font-bold text-[#212529]"><span>Total</span><span className="tabular-nums">{formatRupiah(totals.grandTotal)}</span></div>
            </div>
          </div>

          <label className="block">
            <span className="block text-xs font-medium text-[#495057] mb-1">Catatan</span>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] resize-none focus:outline-none focus:border-[#0d6efd]" />
          </label>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#dee2e6]">
            <button type="button" onClick={onClose} className="px-3.5 py-2 text-xs font-medium rounded border border-[#ced4da] text-[#495057] hover:bg-[#f8f9fa]">Batal</button>
            <button type="submit" className="px-4 py-2 text-xs font-medium rounded bg-[#0d6efd] text-white hover:bg-[#0b5ed7]">Simpan P.O</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============ 4. PENERIMAAN BARANG MODAL ============ */
interface ReceiptFormModalProps {
  open: boolean;
  onClose: () => void;
  pos: PurchaseOrder[];
  onSubmit: (data: Omit<GoodsReceipt, 'id' | 'number'>) => void;
}

export function ReceiptFormModal({ open, onClose, pos, onSubmit }: ReceiptFormModalProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [poId, setPoId] = useState('');
  const [date, setDate] = useState(today);
  const [warehouse, setWarehouse] = useState('Gudang Utama');
  const [receiver, setReceiver] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<GoodsReceiptItem[]>([]);
  const [error, setError] = useState('');
  useEscapeClose(open, onClose);

  useEffect(() => {
    if (!open) return;
    setError('');
    setDate(new Date().toISOString().slice(0, 10));
    setWarehouse('Gudang Utama');
    setReceiver('');
    setNotes('');
    const candidate = pos.find((p) => p.status === 'Dipesan' || p.status === 'Parsial') ?? pos[0];
    setPoId(candidate?.id ?? '');
    setItems(
      candidate
        ? candidate.items.map((it) => ({
            itemName: it.itemName,
            qtyReceived: it.qty,
            unit: it.unit,
            unitPrice: it.unitPrice,
          }))
        : []
    );
  }, [open, pos]);

  const handleSelectPo = (nextPoId: string) => {
    setPoId(nextPoId);
    const chosen = pos.find((p) => p.id === nextPoId);
    setItems(
      chosen
        ? chosen.items.map((it) => ({
            itemName: it.itemName,
            qtyReceived: it.qty,
            unit: it.unit,
            unitPrice: it.unitPrice,
          }))
        : []
    );
  };

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const po = pos.find((p) => p.id === poId);
    if (!po) {
      setError('Pilih nomor P.O yang diterima.');
      return;
    }
    if (!receiver.trim()) {
      setError('Nama penerima barang wajib diisi.');
      return;
    }
    onSubmit({
      date,
      poId: po.id,
      poNumber: po.number,
      supplierId: po.supplierId,
      supplierName: po.supplierName,
      warehouse: warehouse.trim() || 'Gudang Utama',
      receiver: receiver.trim(),
      items: items.filter((it) => it.qtyReceived > 0),
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-lg bg-white border border-[#dee2e6] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#dee2e6]">
          <h3 className="text-sm font-bold text-[#212529]">Catat Penerimaan Barang</h3>
          <button type="button" onClick={onClose} aria-label="Tutup" className="p-1 text-[#6c757d] hover:text-[#212529]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && <p className="text-xs text-[#dc3545] bg-[#f8d7da]/40 border border-[#f5c2c7] px-3 py-2 rounded">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Referensi P.O</span>
              <select value={poId} onChange={(e) => handleSelectPo(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] bg-white focus:outline-none focus:border-[#0d6efd]">
                {pos.map((p) => (
                  <option key={p.id} value={p.id}>{p.number} · {p.supplierName}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Tanggal Terima</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] tabular-nums" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Gudang Tujuan</span>
              <input type="text" value={warehouse} onChange={(e) => setWarehouse(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da]" />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Nama Penerima</span>
              <input type="text" value={receiver} onChange={(e) => setReceiver(e.target.value)} placeholder="Petugas gudang" className="w-full px-3 py-2 text-xs rounded border border-[#ced4da]" />
            </label>
          </div>

          <div className="border border-[#dee2e6] rounded overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-[#f8f9fa] text-[#495057] border-b border-[#dee2e6]">
                <tr>
                  <th className="py-2 px-3 text-left font-semibold">Nama Barang</th>
                  <th className="py-2 px-3 text-right font-semibold w-28">Qty Diterima</th>
                  <th className="py-2 px-3 text-left font-semibold w-16">Unit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {items.map((it, idx) => (
                  <tr key={idx}>
                    <td className="py-2 px-3">{it.itemName}</td>
                    <td className="py-1.5 px-3 text-right">
                      <input
                        type="number"
                        min="0"
                        value={it.qtyReceived}
                        onChange={(e) => setItems((p) => p.map((r, i) => (i === idx ? { ...r, qtyReceived: Number(e.target.value) } : r)))}
                        className="w-20 px-2 py-1 text-xs rounded border border-[#ced4da] text-right tabular-nums"
                      />
                    </td>
                    <td className="py-2 px-3 text-[#6c757d]">{it.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <label className="block">
            <span className="block text-xs font-medium text-[#495057] mb-1">Catatan QC / Surat Jalan</span>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] resize-none" />
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-[#dee2e6]">
            <button type="button" onClick={onClose} className="px-3.5 py-2 text-xs font-medium rounded border border-[#ced4da] text-[#495057] hover:bg-[#f8f9fa]">Batal</button>
            <button type="submit" className="px-4 py-2 text-xs font-medium rounded bg-[#198754] text-white hover:bg-[#157347]">Simpan Penerimaan</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============ 5. RETUR PEMBELIAN MODAL ============ */
interface ReturnFormModalProps {
  open: boolean;
  onClose: () => void;
  receipts: GoodsReceipt[];
  suppliers: Supplier[];
  onSubmit: (data: Omit<PurchaseReturn, 'id' | 'number' | 'status'>) => void;
}

export function ReturnFormModal({ open, onClose, receipts, suppliers, onSubmit }: ReturnFormModalProps) {
  const today = new Date().toISOString().slice(0, 10);
  const [receiptId, setReceiptId] = useState('');
  const [date, setDate] = useState(today);
  const [itemName, setItemName] = useState('');
  const [qty, setQty] = useState('1');
  const [unit, setUnit] = useState('Pcs');
  const [unitPrice, setUnitPrice] = useState('0');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  useEscapeClose(open, onClose);

  useEffect(() => {
    if (!open) return;
    setError('');
    setDate(new Date().toISOString().slice(0, 10));
    const firstRec = receipts[0];
    setReceiptId(firstRec?.id ?? '');
    if (firstRec && firstRec.items[0]) {
      setItemName(firstRec.items[0].itemName);
      setUnit(firstRec.items[0].unit);
      setUnitPrice(String(firstRec.items[0].unitPrice));
    } else {
      setItemName('');
      setUnit('Pcs');
      setUnitPrice('0');
    }
    setQty('1');
    setReason('');
  }, [open, receipts]);

  const handleSelectReceipt = (id: string) => {
    setReceiptId(id);
    const rec = receipts.find((r) => r.id === id);
    if (rec && rec.items[0]) {
      setItemName(rec.items[0].itemName);
      setUnit(rec.items[0].unit);
      setUnitPrice(String(rec.items[0].unitPrice));
    }
  };

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rec = receipts.find((r) => r.id === receiptId);
    const sup = rec
      ? suppliers.find((s) => s.id === rec.supplierId)
      : suppliers[0];
    if (!sup || !itemName.trim() || !reason.trim()) {
      setError('Pilih dokumen penerimaan, isi nama barang, dan alasan retur.');
      return;
    }
    onSubmit({
      date,
      receiptId: rec?.id,
      receiptNumber: rec?.number,
      poNumber: rec?.poNumber,
      supplierId: sup.id,
      supplierName: rec?.supplierName ?? sup.name,
      itemName: itemName.trim(),
      qty: Math.max(1, Number(qty)),
      unit: unit.trim() || 'Pcs',
      unitPrice: Math.max(0, Number(unitPrice)),
      reason: reason.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-lg bg-white border border-[#dee2e6] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#dee2e6]">
          <h3 className="text-sm font-bold text-[#212529]">Buat Retur Pembelian</h3>
          <button type="button" onClick={onClose} aria-label="Tutup" className="p-1 text-[#6c757d] hover:text-[#212529]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {error && <p className="text-xs text-[#dc3545] bg-[#f8d7da]/40 border border-[#f5c2c7] px-3 py-2 rounded">{error}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Ref. Penerimaan Barang</span>
              <select value={receiptId} onChange={(e) => handleSelectReceipt(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] bg-white">
                {receipts.map((r) => (
                  <option key={r.id} value={r.id}>{r.number} · {r.supplierName}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Tanggal Retur</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] tabular-nums" />
            </label>
          </div>
          <label className="block">
            <span className="block text-xs font-medium text-[#495057] mb-1">Nama Barang</span>
            <input type="text" value={itemName} onChange={(e) => setItemName(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da]" />
          </label>
          <div className="grid grid-cols-3 gap-3">
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Qty Retur</span>
              <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] tabular-nums" />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Satuan</span>
              <input type="text" value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da]" />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[#495057] mb-1">Harga Satuan</span>
              <input type="number" min="0" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] tabular-nums" />
            </label>
          </div>
          <label className="block">
            <span className="block text-xs font-medium text-[#495057] mb-1">Alasan Retur</span>
            <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Misal: barang rusak / tidak sesuai spesifikasi..." className="w-full px-3 py-2 text-xs rounded border border-[#ced4da] resize-none" />
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-[#dee2e6]">
            <button type="button" onClick={onClose} className="px-3.5 py-2 text-xs font-medium rounded border border-[#ced4da] text-[#495057] hover:bg-[#f8f9fa]">Batal</button>
            <button type="submit" className="px-4 py-2 text-xs font-medium rounded bg-[#dc3545] text-white hover:bg-[#bb2d3b]">Simpan Retur</button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============ 6. PRINTABLE PO DOCUMENT ============ */
interface PoDocumentModalProps {
  po: PurchaseOrder | null;
  supplier?: Supplier;
  company: CompanyProfile;
  onClose: () => void;
}

export function PoDocumentModal({ po, supplier, company, onClose }: PoDocumentModalProps) {
  useEscapeClose(Boolean(po), onClose);
  if (!po) return null;
  const totals = calcPoTotals(po);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-white border border-[#dee2e6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-[#dee2e6] print:hidden">
          <h3 className="text-sm font-bold text-[#212529]">Pratinjau Dokumen {po.number}</h3>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-[#0d6efd] text-white hover:bg-[#0b5ed7]">
              <Printer className="w-3.5 h-3.5" /> Cetak
            </button>
            <button type="button" onClick={onClose} aria-label="Tutup" className="p-1.5 text-[#6c757d] hover:text-[#212529]">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="flex flex-wrap justify-between gap-4 pb-5 border-b border-[#dee2e6]">
            <div>
              <p className="text-lg font-bold text-[#212529]">{company.name}</p>
              {company.ownerName && (
                <p className="text-xs font-medium text-[#495057]">Pemilik: {company.ownerName}</p>
              )}
              <p className="text-xs text-[#6c757d] mt-0.5 max-w-xs">{company.address}</p>
              <p className="text-xs text-[#6c757d] tabular-nums">{company.phone} · {company.email}</p>
            </div>
            <div className="sm:text-right text-xs text-[#495057]">
              <p className="text-base font-bold text-[#0d6efd]">PURCHASE ORDER</p>
              <p className="font-mono font-semibold text-sm text-[#212529]">{po.number}</p>
              <p className="tabular-nums">Tanggal: {formatShortDate(po.date)}</p>
              <p className="tabular-nums">Est. Kirim: {formatShortDate(po.expectedDate)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[#6c757d] mb-1">Kepada Pemasok</p>
              <p className="text-sm font-bold text-[#212529]">{po.supplierName}</p>
              {supplier && (
                <div className="text-[#495057] mt-0.5 space-y-0.5">
                  <p>PIC: {supplier.pic || '-'}</p>
                  <p className="tabular-nums">{supplier.phone || '-'}</p>
                  <p>{supplier.address || '-'}</p>
                </div>
              )}
            </div>
            <div className="sm:text-right">
              <p className="text-[#6c757d] mb-1">Status & Termin</p>
              <p className="text-sm font-bold text-[#212529]">{po.status}</p>
              <p className="text-[#495057]">Termin: {supplier?.paymentTerms || 'NET 30'}</p>
            </div>
          </div>

          <div className="border border-[#dee2e6] rounded overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-[#f8f9fa] text-[#495057] border-b border-[#dee2e6]">
                <tr>
                  <th className="py-2 px-3 text-left font-semibold">Nama Barang</th>
                  <th className="py-2 px-3 text-right font-semibold">Qty</th>
                  <th className="py-2 px-3 text-left font-semibold">Satuan</th>
                  <th className="py-2 px-3 text-right font-semibold">Harga Satuan</th>
                  <th className="py-2 px-3 text-right font-semibold">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {po.items.map((it, i) => (
                  <tr key={i}>
                    <td className="py-2 px-3">{it.itemName}</td>
                    <td className="py-2 px-3 text-right tabular-nums">{it.qty}</td>
                    <td className="py-2 px-3">{it.unit}</td>
                    <td className="py-2 px-3 text-right tabular-nums">{formatRupiah(it.unitPrice)}</td>
                    <td className="py-2 px-3 text-right font-medium tabular-nums">{formatRupiah(it.qty * it.unitPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-6">
            <div className="text-xs text-[#495057] max-w-xs space-y-2">
              <div>
                <p className="font-semibold text-[#212529]">Catatan</p>
                <p>{po.notes || company.poFooter}</p>
              </div>
              <p className="text-[11px] text-[#6c757d]">NPWP: {company.npwp}</p>
            </div>
            <div className="w-full sm:w-60 space-y-1 text-xs">
              <div className="flex justify-between text-[#6c757d]"><span>Subtotal</span><span className="tabular-nums">{formatRupiah(totals.subtotal)}</span></div>
              <div className="flex justify-between text-[#6c757d]"><span>PPN 11%</span><span className="tabular-nums">{formatRupiah(totals.ppn)}</span></div>
              <div className="flex justify-between pt-1.5 border-t border-[#adb5bd] text-sm font-bold text-[#212529]"><span>Grand Total</span><span className="tabular-nums">{formatRupiah(totals.grandTotal)}</span></div>
            </div>
          </div>

          <div className="pt-8 text-xs text-right">
            <p className="text-[#6c757d] mb-12">Disetujui oleh,</p>
            <p className="font-semibold text-[#212529]">{company.purchasingHead}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
