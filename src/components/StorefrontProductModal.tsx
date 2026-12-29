import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Link2, Loader2, PackagePlus, Trash2, X } from 'lucide-react';
import { InventoryItem } from '../data/erpIntegratedTypes';
import { useErpStore } from '../data/erpStore';
import { CloudProduct } from '../lib/storefrontTypes';
import { compressImageToDataUrl, syncProductToCloud } from '../lib/cloudStore';

const DEFAULT_CATEGORIES = [
  'Aksesori Rambut',
  'Alat Tulis',
  'Perlengkapan Pesta',
  'Kado & Bungkus',
  'Tumbler',
  'Mainan Anak',
  'Skincare',
];

const DEFAULT_UNITS = ['Pcs', 'Set', 'Pack', 'Box', 'Btl', 'Roll', 'Lembar'];

interface StorefrontProductModalProps {
  open: boolean;
  editingProduct: CloudProduct | null;
  actorEmail: string;
  isCloudOwner: boolean;
  onClose: () => void;
  onSaved: (message: string, savedItem: InventoryItem) => void;
}

export function StorefrontProductModal({
  open,
  editingProduct,
  actorEmail,
  isCloudOwner,
  onClose,
  onSaved,
}: StorefrontProductModalProps) {
  const { state, setState, addAuditLog } = useErpStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [subcategory, setSubcategory] = useState('Umum');
  const [unit, setUnit] = useState('Pcs');
  const [sellPrice, setSellPrice] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [minStock, setMinStock] = useState('5');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [showUrlField, setShowUrlField] = useState(false);
  const [status, setStatus] = useState<'Aktif' | 'Nonaktif'>('Aktif');
  const [saving, setSaving] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [error, setError] = useState('');

  const categories = Array.from(
    new Set([...DEFAULT_CATEGORIES, ...state.inventory.categories.map((c) => c.name)])
  );

  useEffect(() => {
    if (!open) return;
    setError('');
    setShowUrlField(false);
    setUrlInput('');
    if (editingProduct) {
      const matchedErp = state.inventory.items.find(
        (i) => i.id === editingProduct.id || i.sku === editingProduct.sku
      );
      setName(editingProduct.name);
      setSku(editingProduct.sku);
      setCategory(editingProduct.category || DEFAULT_CATEGORIES[0]);
      setSubcategory(editingProduct.subcategory || 'Umum');
      setUnit(editingProduct.unit || 'Pcs');
      setSellPrice(String(editingProduct.sellPrice));
      setBuyPrice(matchedErp ? String(matchedErp.buyPrice) : '0');
      setStock(String(editingProduct.stock));
      setMinStock(matchedErp ? String(matchedErp.minStock) : '5');
      setDescription(editingProduct.description || matchedErp?.description || '');
      setImageUrl(editingProduct.imageUrl || matchedErp?.imageUrl || '');
      setStatus(editingProduct.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif');
    } else {
      const nextNum = state.inventory.items.length + 1;
      setName('');
      setSku(`TB-${String(nextNum).padStart(3, '0')}`);
      setCategory(DEFAULT_CATEGORIES[0]);
      setSubcategory('Koleksi Baru');
      setUnit('Pcs');
      setSellPrice('');
      setBuyPrice('');
      setStock('10');
      setMinStock('5');
      setDescription('');
      setImageUrl('');
      setStatus('Aktif');
    }
  }, [open, editingProduct, state.inventory.items]);

  if (!open) return null;

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setImgLoading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setImageUrl(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memproses foto produk.');
    } finally {
      setImgLoading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleApplyUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    if (!clean.startsWith('https://') && !clean.startsWith('http://')) {
      setError('Link gambar harus diawali https:// atau http://');
      return;
    }
    setError('');
    setImageUrl(clean);
    setShowUrlField(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanName = name.trim();
    const cleanSku = (sku.trim() || `TB-${Date.now().toString().slice(-4)}`)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 40);
    const parsedSell = Math.max(0, Math.round(Number(sellPrice) || 0));
    const parsedBuy = Math.max(0, Math.round(Number(buyPrice) || Math.round(parsedSell * 0.65)));
    const parsedStock = Math.max(0, Math.round(Number(stock) || 0));
    const parsedMin = Math.max(0, Math.round(Number(minStock) || 5));

    if (!cleanName) {
      setError('Nama produk wajib diisi.');
      return;
    }
    if (parsedSell <= 0) {
      setError('Harga jual harus lebih dari Rp 0.');
      return;
    }

    setSaving(true);
    const itemId =
      editingProduct?.id || `prd-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;

    const nextItem: InventoryItem = {
      id: itemId,
      sku: cleanSku,
      name: cleanName,
      category,
      subCategory: subcategory.trim() || 'Umum',
      brand: 'Toko Bells',
      unit,
      location: state.inventory.locations[0]?.name || 'Etalase Toko Utama',
      buyPrice: parsedBuy,
      sellPrice: parsedSell,
      stock: parsedStock,
      minStock: parsedMin,
      status,
      description: description.trim(),
      imageUrl: imageUrl.trim(),
    };

    // 1. Langsung simpan ke state ERP Inventory (muncul seketika di Inventory, Kasir POS, dan Toko Online)
    setState((prev) => {
      const exists = prev.inventory.items.some(
        (i) => i.id === nextItem.id || i.sku === nextItem.sku
      );
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          items: exists
            ? prev.inventory.items.map((i) =>
                i.id === nextItem.id || i.sku === nextItem.sku ? { ...i, ...nextItem } : i
              )
            : [nextItem, ...prev.inventory.items],
        },
      };
    });

    addAuditLog(
      actorEmail || 'Administrator',
      'Inventory',
      editingProduct ? 'UBAH' : 'BUAT',
      `${editingProduct ? 'Perbarui' : 'Tambah'} barang dari Toko Online: ${nextItem.name} (Stok ${nextItem.stock}, Rp ${nextItem.sellPrice})`
    );

    // 2. Sinkronkan ke Cloud Firestore jika login sebagai Owner agar tampil juga di Vercel untuk semua pembeli
    let cloudSynced = false;
    if (isCloudOwner) {
      try {
        await syncProductToCloud({
          id: nextItem.id,
          sku: nextItem.sku,
          name: nextItem.name,
          category: nextItem.category,
          subcategory: nextItem.subCategory,
          unit: nextItem.unit,
          buyPrice: nextItem.buyPrice,
          sellPrice: nextItem.sellPrice,
          stock: nextItem.stock,
          status: nextItem.status,
          description: nextItem.description,
          imageUrl: nextItem.imageUrl,
        });
        cloudSynced = true;
      } catch {
        cloudSynced = false;
      }
    }

    setSaving(false);
    const msg = cloudSynced
      ? `"${nextItem.name}" tersimpan & langsung tampil di Toko Online, ERP Inventory, Kasir POS, dan Cloud!`
      : `"${nextItem.name}" tersimpan di Toko Online, ERP Inventory & Kasir POS! (Login Google Owner untuk publikasi ke pembeli Vercel.)`;
    onSaved(msg, nextItem);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3A1F2D]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={editingProduct ? 'Edit Barang Toko Bells' : 'Tambah Barang Baru'}
        className="w-full max-w-lg max-h-[92vh] bg-white rounded-3xl border border-[#F4D5E2] shadow-[0_24px_60px_rgba(201,59,114,0.2)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#FFF7FA] border-b border-[#FCE6EF] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <PackagePlus className="w-5 h-5 text-[#C93B72]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#3A1F2D]">
                {editingProduct ? 'Edit Barang' : 'Tambah Barang Baru'}
              </h2>
              <p className="text-[11px] text-[#785266]">
                Otomatis terhubung ke Inventory ERP, Kasir POS &amp; Toko Online
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="p-1.5 rounded-xl text-[#8B6076] hover:text-[#3A1F2D] hover:bg-[#FCE6EF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-4 text-xs">
          {error && (
            <div className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 rounded-xl">
              {error}
            </div>
          )}

          {/* Foto Produk */}
          <div className="space-y-2">
            <span className="block font-semibold text-[#6B3B52]">Gambar Produk</span>
            <div className="flex items-start gap-3">
              <div className="w-22 h-22 rounded-2xl border border-[#F0C9DA] bg-[#FFF0F6] overflow-hidden shrink-0 flex items-center justify-center">
                {imageUrl ? (
                  <img src={imageUrl} alt="Pratinjau produk" className="w-full h-full object-cover" />
                ) : (
                  <ImagePlus className="w-6 h-6 text-[#D893AE]" />
                )}
              </div>
              <div className="flex-1 space-y-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFilePick}
                  className="hidden"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={imgLoading}
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FCE8F0] hover:bg-[#F8D2E1] text-[#9A2756] font-semibold transition-colors"
                  >
                    {imgLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5" />}
                    <span>{imgLoading ? 'Memproses...' : 'Pilih Foto'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUrlField((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#F0C9DA] text-[#6B3B52] hover:bg-[#FFF7FA] font-semibold transition-colors"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>Link Gambar</span>
                  </button>
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-[#B91C1C] hover:bg-[#FEF2F2] font-medium"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
                {showUrlField && (
                  <div className="flex gap-1.5">
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://contoh.com/foto.jpg"
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
                    />
                    <button
                      type="button"
                      onClick={handleApplyUrl}
                      className="px-3 py-1.5 rounded-lg bg-[#C93B72] text-white font-semibold"
                    >
                      Pakai
                    </button>
                  </div>
                )}
                <p className="text-[10px] text-[#8B6076]">
                  Foto dari HP/laptop otomatis dikecilkan agar cepat dimuat pembeli.
                </p>
              </div>
            </div>
          </div>

          <label className="block">
            <span className="font-semibold text-[#6B3B52]">Nama Produk *</span>
            <input
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Scrunchie Organza Pita Pink"
              className="mt-1 w-full px-3 py-2 text-sm rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
            />
          </label>

          <label className="block">
            <span className="font-semibold text-[#6B3B52]">Deskripsi Produk</span>
            <textarea
              rows={3}
              maxLength={600}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan bahan, ukuran, warna, atau keunggulan produk..."
              className="mt-1 w-full px-3 py-2 text-sm rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="font-semibold text-[#6B3B52]">Harga Jual (Rp) *</span>
              <input
                type="number"
                required
                min={1}
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                placeholder="15000"
                className="mt-1 w-full px-3 py-2 text-sm font-mono rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
              />
            </label>
            <label>
              <span className="font-semibold text-[#6B3B52]">Stok *</span>
              <input
                type="number"
                required
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="mt-1 w-full px-3 py-2 text-sm font-mono rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="font-semibold text-[#6B3B52]">Kategori</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-[#F0C9DA] bg-white focus:outline-none focus:border-[#C93B72]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="font-semibold text-[#6B3B52]">Satuan</span>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-[#F0C9DA] bg-white focus:outline-none focus:border-[#C93B72]"
              >
                {DEFAULT_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-[#FCE6EF]">
            <label>
              <span className="font-semibold text-[#6B3B52]">Kode SKU</span>
              <input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="mt-1 w-full px-2.5 py-1.5 font-mono rounded-lg border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
              />
            </label>
            <label>
              <span className="font-semibold text-[#6B3B52]">Modal/Beli (Rp)</span>
              <input
                type="number"
                min={0}
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
                placeholder="Rahasia ERP"
                className="mt-1 w-full px-2.5 py-1.5 font-mono rounded-lg border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
              />
            </label>
            <label>
              <span className="font-semibold text-[#6B3B52]">Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'Aktif' | 'Nonaktif')}
                className="mt-1 w-full px-2.5 py-1.5 rounded-lg border border-[#F0C9DA] bg-white focus:outline-none focus:border-[#C93B72]"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </label>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#F0C9DA] text-[#6B3B52] hover:bg-[#FFF7FA] font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || imgLoading}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white font-semibold shadow-[0_6px_16px_rgba(201,59,114,0.22)] disabled:opacity-50"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingProduct ? 'Simpan Perubahan' : 'Simpan & Terbitkan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
