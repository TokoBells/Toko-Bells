import { useMemo, useState } from 'react';
import {
  Banknote,
  CreditCard,
  Minus,
  Plus,
  Printer,
  QrCode,
  Search,
  ShoppingCart,
  Store,
  Trash2,
  X,
  CheckCircle2,
} from 'lucide-react';
import { formatAuditTimestamp, formatRupiah } from '../../data/purchasingTypes';
import { useErpStore } from '../../data/erpStore';
import { InventoryItem, SalesTransaction, StockMovement } from '../../data/erpIntegratedTypes';
import { AuthUser } from '../LoginScreen';
import { printThermalPosReceipt } from '../../lib/printDocuments';

interface PosCartLine {
  item: InventoryItem;
  qty: number;
}

interface PosReceipt {
  number: string;
  dateTime: string;
  cashier: string;
  customerName: string;
  paymentMethod: string;
  lines: { name: string; sku: string; qty: number; price: number; lineTotal: number }[];
  subtotal: number;
  discount: number;
  total: number;
  paidAmount: number;
  change: number;
}

export function SalesKasirPos({
  user,
  onNotify,
}: {
  user: AuthUser;
  onNotify: (msg: string) => void;
}) {
  const { state, setState, postJournalEntry, addAuditLog, company } = useErpStore();
  const items = state.inventory.items.filter((it) => it.status === 'Aktif');

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');
  const [cart, setCart] = useState<PosCartLine[]>([]);
  const [customerName, setCustomerName] = useState('Pelanggan Walk-In');
  const [paymentMethod, setPaymentMethod] = useState<'Tunai' | 'QRIS' | 'Transfer Bank' | 'Debit'>('Tunai');
  const [discountRp, setDiscountRp] = useState(0);
  const [cashGiven, setCashGiven] = useState<number>(0);
  const [postToAccounting, setPostToAccounting] = useState(true);
  const [paperWidth, setPaperWidth] = useState<'58mm' | '80mm'>('58mm');
  const [autoPrint, setAutoPrint] = useState(false);
  const [receipt, setReceipt] = useState<PosReceipt | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((it) => set.add(it.category));
    return ['ALL', ...Array.from(set)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (category !== 'ALL' && it.category !== category) return false;
      if (!q) return true;
      return (
        it.name.toLowerCase().includes(q) ||
        it.sku.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q)
      );
    });
  }, [items, category, query]);

  const subtotal = useMemo(
    () => cart.reduce((s, line) => s + line.item.sellPrice * line.qty, 0),
    [cart]
  );
  const safeDiscount = Math.min(subtotal, Math.max(0, Number(discountRp) || 0));
  const grandTotal = Math.max(0, subtotal - safeDiscount);
  const paidAmount = paymentMethod === 'Tunai' ? Math.max(0, Number(cashGiven) || 0) : grandTotal;
  const changeAmount = paymentMethod === 'Tunai' ? Math.max(0, paidAmount - grandTotal) : 0;

  const addToCart = (item: InventoryItem) => {
    if (item.stock <= 0) {
      onNotify(`Stok ${item.name} sedang habis.`);
      return;
    }
    setCart((prev) => {
      const found = prev.find((l) => l.item.id === item.id);
      if (found) {
        if (found.qty >= item.stock) {
          onNotify(`Stok maksimal ${item.name} tersedia ${item.stock} ${item.unit}.`);
          return prev;
        }
        return prev.map((l) => (l.item.id === item.id ? { ...l, qty: l.qty + 1 } : l));
      }
      return [...prev, { item, qty: 1 }];
    });
  };

  const updateQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) => {
          if (l.item.id !== itemId) return l;
          const next = l.qty + delta;
          if (next > l.item.stock) {
            onNotify(`Stok maksimal ${l.item.name} hanya ${l.item.stock}.`);
            return l;
          }
          return { ...l, qty: next };
        })
        .filter((l) => l.qty > 0)
    );
  };

  const removeLine = (itemId: string) => {
    setCart((prev) => prev.filter((l) => l.item.id !== itemId));
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      onNotify('Keranjang kasir masih kosong.');
      return;
    }
    if (paymentMethod === 'Tunai' && paidAmount < grandTotal) {
      onNotify('Uang diterima kurang dari total belanja.');
      return;
    }

    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const refNumber = `POS-${today.replace(/-/g, '')}-${String(Date.now()).slice(-4)}`;
    const totalQty = cart.reduce((s, l) => s + l.qty, 0);
    const cleanCustomer = customerName.trim() || 'Pelanggan Walk-In';
    const itemSummary =
      cart.length === 1
        ? `${cart[0].item.name} (${cart[0].qty} ${cart[0].item.unit})`
        : `${cart[0].item.name} + ${cart.length - 1} barang lain`;

    const salesTx: SalesTransaction = {
      id: `pos-${Date.now()}`,
      number: refNumber,
      date: today,
      type: 'Faktur',
      customerId: 'WALK-IN',
      customerName: `${cleanCustomer} (Offline)`,
      salesmanName: user.name,
      itemName: itemSummary,
      category: cart[0].item.category,
      qty: totalQty,
      amount: grandTotal,
      paidAmount: grandTotal,
      paymentMethod,
      paymentTerm: 'Tunai / Langsung',
      dueDate: today,
      reference: 'Kasir Offline Store',
      status: 'Lunas',
      posted: postToAccounting,
      notes: `Transaksi kasir offline (${paymentMethod})${safeDiscount > 0 ? ` · Diskon ${formatRupiah(safeDiscount)}` : ''}`,
    };

    const newMovements: StockMovement[] = cart.map((line, idx) => ({
      id: `mov-pos-${Date.now()}-${idx}`,
      number: `OUT-${refNumber.slice(4)}-${idx + 1}`,
      date: today,
      type: 'Stok Keluar',
      itemId: line.item.id,
      itemSku: line.item.sku,
      itemName: line.item.name,
      qty: line.qty,
      fromLocation: line.item.location || 'Rak Display Depan',
      toLocation: 'Pelanggan Offline (Kasir)',
      reference: refNumber,
      notes: `Terjual lewat Kasir POS (${cleanCustomer})`,
      operator: user.name,
    }));

    const deductMap = new Map<string, number>();
    cart.forEach((l) => deductMap.set(l.item.id, l.qty));

    setState((prev) => ({
      ...prev,
      sales: {
        ...prev.sales,
        transactions: [salesTx, ...prev.sales.transactions],
      },
      inventory: {
        ...prev.inventory,
        items: prev.inventory.items.map((it) => {
          const d = deductMap.get(it.id);
          return d ? { ...it, stock: Math.max(0, it.stock - d) } : it;
        }),
        movements: [...newMovements, ...prev.inventory.movements],
      },
    }));

    if (postToAccounting) {
      postJournalEntry(
        {
          date: today,
          type: 'Posting Otomatis',
          accountCode: paymentMethod === 'Tunai' ? '1-101' : '1-102',
          accountName: paymentMethod === 'Tunai' ? 'Kas Toko' : 'Bank / QRIS',
          contraAccountCode: '4-101',
          contraAccountName: 'Pendapatan Penjualan',
          description: `Kasir Offline ${refNumber} (${cleanCustomer} · ${paymentMethod})`,
          amount: grandTotal,
          sourceModule: 'Sales',
          reference: refNumber,
        },
        user.email
      );
    }

    addAuditLog(
      user.email,
      'Sales',
      'BUAT',
      `Transaksi Kasir Offline ${refNumber}: ${totalQty} item · ${formatRupiah(grandTotal)} (${paymentMethod})`
    );

    const nextReceipt: PosReceipt = {
      number: refNumber,
      dateTime: formatAuditTimestamp(now),
      cashier: user.name,
      customerName: cleanCustomer,
      paymentMethod,
      lines: cart.map((l) => ({
        name: l.item.name,
        sku: l.item.sku,
        qty: l.qty,
        price: l.item.sellPrice,
        lineTotal: l.item.sellPrice * l.qty,
      })),
      subtotal,
      discount: safeDiscount,
      total: grandTotal,
      paidAmount,
      change: changeAmount,
    };
    setReceipt(nextReceipt);

    if (autoPrint) {
      printThermalPosReceipt(
        {
          storeName: company.name || 'Toko Bells',
          storeAddress: company.address || 'Belimbing, Kosambi, Kab. Tangerang 15212',
          storePhone: company.phone || '',
          ...nextReceipt,
        },
        paperWidth
      );
    }

    setCart([]);
    setDiscountRp(0);
    setCashGiven(0);
    setCustomerName('Pelanggan Walk-In');
    onNotify(`Transaksi ${refNumber} tersimpan & stok otomatis berkurang!`);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Product Catalog */}
        <div className="xl:col-span-7 bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#e9ecef] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-[#0d6efd]" />
                <h2 className="text-sm font-bold text-[#212529]">Katalog Kasir Offline (POS)</h2>
              </div>
              <span className="text-[11px] text-[#6c757d]">
                Stok otomatis terhubung ke Inventory &amp; Laporan Sales
              </span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#6c757d] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama barang atau SKU..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd]"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                    category === cat
                      ? 'bg-[#0d6efd] text-white'
                      : 'bg-[#f1f3f5] text-[#495057] hover:bg-[#e9ecef]'
                  }`}
                >
                  {cat === 'ALL' ? 'Semua' : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 max-h-[540px] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredItems.length === 0 ? (
              <div className="col-span-full py-10 text-center text-xs text-[#6c757d]">
                Barang tidak ditemukan.
              </div>
            ) : (
              filteredItems.map((it) => {
                const inCart = cart.find((l) => l.item.id === it.id);
                const empty = it.stock <= 0;
                return (
                  <button
                    key={it.id}
                    type="button"
                    disabled={empty}
                    onClick={() => addToCart(it)}
                    className={`text-left p-3 rounded-lg border transition-all flex flex-col justify-between gap-2 ${
                      inCart
                        ? 'border-[#0d6efd] bg-[#f0f6ff]'
                        : empty
                          ? 'border-[#e9ecef] bg-[#f8f9fa] opacity-60 cursor-not-allowed'
                          : 'border-[#dee2e6] bg-white hover:border-[#0d6efd] hover:shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 text-[10px] text-[#6c757d]">
                        <span className="font-mono truncate">{it.sku}</span>
                        <span className={it.stock <= it.minStock ? 'text-[#dc3545] font-semibold' : ''}>
                          Stok {it.stock}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#212529] line-clamp-2 leading-snug">
                        {it.name}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#e9ecef]">
                      <span className="font-mono text-xs font-bold text-[#0d6efd]">
                        {formatRupiah(it.sellPrice)}
                      </span>
                      {inCart && (
                        <span className="px-1.5 py-0.5 rounded bg-[#0d6efd] text-white text-[10px] font-bold">
                          x{inCart.qty}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active Cart & Checkout */}
        <div className="xl:col-span-5 bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden sticky top-4">
          <div className="px-4 py-3 border-b border-[#e9ecef] bg-[#f8f9fa] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-[#198754]" />
              <h3 className="text-sm font-bold text-[#212529]">
                Keranjang Kasir ({cart.reduce((s, l) => s + l.qty, 0)})
              </h3>
            </div>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-[11px] font-medium text-[#dc3545] hover:underline"
              >
                Kosongkan
              </button>
            )}
          </div>

          <div className="p-4 space-y-4 text-xs">
            {/* Cart Lines */}
            <div className="max-h-56 overflow-y-auto divide-y divide-[#e9ecef] border border-[#e9ecef] rounded-lg">
              {cart.length === 0 ? (
                <div className="py-8 text-center text-[#6c757d]">
                  Klik barang di sebelah kiri untuk menambahkan ke transaksi.
                </div>
              ) : (
                cart.map((line) => (
                  <div key={line.item.id} className="p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#212529] truncate">{line.item.name}</p>
                      <p className="text-[11px] text-[#6c757d] font-mono">
                        {formatRupiah(line.item.sellPrice)} × {line.qty}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(line.item.id, -1)}
                        className="w-6 h-6 rounded border border-[#ced4da] flex items-center justify-center hover:bg-[#f1f3f5]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center font-mono font-semibold">{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(line.item.id, 1)}
                        className="w-6 h-6 rounded border border-[#ced4da] flex items-center justify-center hover:bg-[#f1f3f5]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeLine(line.item.id)}
                        className="ml-1 p-1 text-[#dc3545] hover:bg-[#f8d7da]/50 rounded"
                        aria-label="Hapus item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="font-semibold text-[#495057]">Nama Pelanggan</span>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-[#495057]">Diskon (Rp)</span>
                <input
                  type="number"
                  min={0}
                  max={subtotal}
                  value={discountRp || ''}
                  placeholder="0"
                  onChange={(e) => setDiscountRp(Number(e.target.value) || 0)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] font-mono"
                />
              </label>
            </div>

            {/* Payment Method */}
            <div>
              <span className="block font-semibold text-[#495057] mb-1.5">Metode Pembayaran</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {[
                  { id: 'Tunai', icon: Banknote },
                  { id: 'QRIS', icon: QrCode },
                  { id: 'Transfer Bank', icon: CreditCard },
                  { id: 'Debit', icon: CreditCard },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(m.id as typeof paymentMethod);
                        if (m.id === 'Tunai' && cashGiven === 0) setCashGiven(grandTotal);
                      }}
                      className={`py-2 px-2 rounded border text-[11px] font-semibold flex flex-col items-center gap-1 transition-colors ${
                        active
                          ? 'bg-[#0d6efd] text-white border-[#0d6efd]'
                          : 'bg-white text-[#495057] border-[#ced4da] hover:bg-[#f8f9fa]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate">{m.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {paymentMethod === 'Tunai' && (
              <div className="space-y-2 p-3 rounded-lg bg-[#f8f9fa] border border-[#e9ecef]">
                <label className="block">
                  <span className="font-semibold text-[#495057]">Uang Diterima (Rp)</span>
                  <input
                    type="number"
                    min={0}
                    value={cashGiven || ''}
                    placeholder={String(grandTotal)}
                    onChange={(e) => setCashGiven(Number(e.target.value) || 0)}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white font-mono font-bold text-sm"
                  />
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: 'Uang Pas', val: grandTotal },
                    { label: '20 rb', val: 20000 },
                    { label: '50 rb', val: 50000 },
                    { label: '100 rb', val: 100000 },
                  ].map((b) => (
                    <button
                      key={b.label}
                      type="button"
                      onClick={() => setCashGiven(b.val)}
                      className="px-2.5 py-1 rounded bg-white border border-[#ced4da] text-[11px] font-medium hover:border-[#0d6efd]"
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between pt-1 border-t border-[#dee2e6] text-xs">
                  <span className="text-[#495057]">Kembalian</span>
                  <span className="font-mono font-bold text-[#198754]">
                    {formatRupiah(changeAmount)}
                  </span>
                </div>
              </div>
            )}

            <label className="flex items-center gap-2 text-[11px] text-[#495057] cursor-pointer">
              <input
                type="checkbox"
                checked={postToAccounting}
                onChange={(e) => setPostToAccounting(e.target.checked)}
                className="accent-[#0d6efd]"
              />
              <span>Otomatis catat ke Jurnal Umum Accounting &amp; kurangi stok Inventory</span>
            </label>

            <div className="flex items-center justify-between gap-2 text-[11px] text-[#495057]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoPrint}
                  onChange={(e) => setAutoPrint(e.target.checked)}
                  className="accent-[#198754]"
                />
                <span>Langsung buka print struk setelah bayar</span>
              </label>
              <div className="inline-flex rounded border border-[#ced4da] overflow-hidden text-[10px] font-semibold">
                {(['58mm', '80mm'] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setPaperWidth(w)}
                    className={`px-2 py-0.5 ${paperWidth === w ? 'bg-[#212529] text-white' : 'bg-white text-[#495057]'}`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-1.5 pt-2 border-t border-[#dee2e6]">
              <div className="flex justify-between text-[#495057]">
                <span>Subtotal</span>
                <span className="font-mono">{formatRupiah(subtotal)}</span>
              </div>
              {safeDiscount > 0 && (
                <div className="flex justify-between text-[#dc3545]">
                  <span>Diskon</span>
                  <span className="font-mono">-{formatRupiah(safeDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#212529] pt-1">
                <span>Total Bayar</span>
                <span className="font-mono text-[#0d6efd]">{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={cart.length === 0}
              onClick={handleCheckout}
              className="w-full py-2.5 px-4 rounded-lg bg-[#198754] hover:bg-[#157347] text-white text-sm font-bold disabled:opacity-50 transition-colors"
            >
              Bayar &amp; Simpan Transaksi
            </button>
          </div>
        </div>
      </div>

      {/* Printable Receipt Modal */}
      {receipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
          onClick={() => setReceipt(null)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[#dee2e6] flex items-center justify-between no-print">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#198754]">
                <CheckCircle2 className="w-4 h-4" />
                Transaksi Berhasil
              </span>
              <button type="button" onClick={() => setReceipt(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 font-mono text-[11px] text-[#212529] space-y-2.5">
              <div className="text-center border-b border-dashed border-[#adb5bd] pb-2.5">
                <p className="font-bold text-sm">{company.name || 'Toko Bells'}</p>
                <p className="text-[10px] text-[#495057]">Belimbing, Kosambi, Kab. Tangerang 15212</p>
                <p className="text-[10px] text-[#495057]">No. Struk: {receipt.number}</p>
                <p className="text-[10px] text-[#495057]">{receipt.dateTime}</p>
              </div>
              <div className="text-[10px] flex justify-between">
                <span>Kasir: {receipt.cashier}</span>
                <span>{receipt.customerName}</span>
              </div>
              <div className="border-t border-b border-dashed border-[#adb5bd] py-2 space-y-1.5">
                {receipt.lines.map((l) => (
                  <div key={l.sku}>
                    <p className="font-semibold">{l.name}</p>
                    <div className="flex justify-between text-[#495057]">
                      <span>{l.qty} × {formatRupiah(l.price)}</span>
                      <span>{formatRupiah(l.lineTotal)}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatRupiah(receipt.subtotal)}</span>
                </div>
                {receipt.discount > 0 && (
                  <div className="flex justify-between">
                    <span>Diskon</span>
                    <span>-{formatRupiah(receipt.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-xs pt-1">
                  <span>TOTAL</span>
                  <span>{formatRupiah(receipt.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bayar ({receipt.paymentMethod})</span>
                  <span>{formatRupiah(receipt.paidAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kembalian</span>
                  <span>{formatRupiah(receipt.change)}</span>
                </div>
              </div>
              <p className="text-center text-[10px] text-[#6c757d] pt-2 border-t border-dashed border-[#adb5bd]">
                Terima kasih telah berbelanja di Toko Bells!
              </p>
            </div>

            <div className="px-4 py-3 border-t border-[#dee2e6] bg-[#f8f9fa] space-y-2.5 no-print">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#495057]">Ukuran Kertas Struk Thermal:</span>
                <div className="inline-flex rounded-md border border-[#ced4da] bg-white p-0.5 font-semibold">
                  {(['58mm', '80mm'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setPaperWidth(w)}
                      className={`px-2.5 py-0.5 rounded ${
                        paperWidth === w ? 'bg-[#212529] text-white' : 'text-[#495057]'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    printThermalPosReceipt(
                      {
                        storeName: company.name || 'Toko Bells',
                        storeAddress: company.address || 'Belimbing, Kosambi, Kab. Tangerang 15212',
                        storePhone: company.phone || '',
                        ...receipt,
                      },
                      paperWidth
                    )
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded bg-[#0d6efd] hover:bg-[#0b5ed7] text-white text-xs font-semibold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak Struk ({paperWidth})
                </button>
                <button
                  type="button"
                  onClick={() => setReceipt(null)}
                  className="px-4 py-2 rounded border border-[#ced4da] bg-white text-xs font-semibold"
                >
                  Selesai
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
