import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Loader2, Printer, X } from 'lucide-react';
import { formatRupiah } from '../data/purchasingTypes';
import {
  CloudOrder,
  CloudOrderItem,
  TOKO_BELLS_STORE,
  formatCloudTimestamp,
} from '../lib/storefrontTypes';
import { loadOrderItems } from '../lib/cloudStore';
import { printEcommerceResi } from '../lib/printDocuments';

interface ShippingResiModalProps {
  order: CloudOrder | null;
  initialItems?: CloudOrderItem[];
  storePhone?: string;
  onClose: () => void;
}

export function ShippingResiModal({
  order,
  initialItems,
  storePhone = '',
  onClose,
}: ShippingResiModalProps) {
  const [items, setItems] = useState<CloudOrderItem[]>(initialItems || []);
  const [loadingItems, setLoadingItems] = useState(false);
  const [qrUrl, setQrUrl] = useState('');
  const [format, setFormat] = useState<'thermal100' | 'a4'>('thermal100');
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    if (!order) return;
    QRCode.toDataURL(order.orderNumber, {
      width: 160,
      margin: 1,
      errorCorrectionLevel: 'M',
    })
      .then((u) => setQrUrl(u))
      .catch(() => setQrUrl(''));

    if (initialItems && initialItems.length > 0) {
      setItems(initialItems);
      return;
    }

    setLoadingItems(true);
    loadOrderItems(order.id)
      .then((loaded) => setItems(loaded))
      .catch(() => setItems([]))
      .finally(() => setLoadingItems(false));
  }, [order, initialItems]);

  if (!order) return null;

  const isPickup = order.deliveryMethod === 'Ambil di Toko';
  const isCod = order.paymentMethod === 'COD' && !isPickup;
  const totalQty = items.reduce((s, it) => s + it.qty, 0) || order.itemCount;

  const handlePrint = async () => {
    setPrinting(true);
    try {
      await printEcommerceResi(order, items, format, storePhone);
    } finally {
      setPrinting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Resi Pesanan ${order.orderNumber}`}
        className="w-full max-w-lg max-h-[92vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-[#e9ecef] flex items-center justify-between gap-3 bg-[#f8f9fa]">
          <div>
            <h2 className="text-sm font-bold text-[#212529]">
              {isPickup ? 'Bukti Ambil di Toko' : 'Resi Pengiriman E-Commerce'}
            </h2>
            <p className="text-[11px] text-[#6c757d]">
              {order.orderNumber} · Siap cetak ke printer resi 100×150mm atau A4
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded hover:bg-[#e9ecef]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-[#f1f3f5]">
          <div className="bg-white border-2 border-[#212529] p-4 space-y-3 text-xs text-[#111]">
            {/* Header Toko */}
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#212529] pb-2.5">
              <div>
                <p className="text-base font-extrabold tracking-tight">{TOKO_BELLS_STORE.name}</p>
                <p className="text-[10px] text-[#495057]">
                  {isPickup ? 'BUKTI PENGAMBILAN DI TOKO' : 'RESI PENGIRIMAN RESMI'} ·{' '}
                  {formatCloudTimestamp(order.createdAt)}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span
                  className={`inline-block px-2 py-0.5 text-[10px] font-extrabold border border-[#212529] ${
                    isCod ? 'bg-[#212529] text-white' : 'bg-white text-[#212529]'
                  }`}
                >
                  {isPickup ? 'AMBIL DI TOKO' : isCod ? 'COD' : 'NON-COD'}
                </span>
                <p className="text-[10px] text-[#495057] mt-0.5">{order.paymentMethod}</p>
              </div>
            </div>

            {/* Nomor Resi + QR */}
            <div className="flex items-center justify-between gap-3 border border-dashed border-[#212529] p-2.5 bg-[#f8f9fa]">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#6c757d]">
                  No. Resi / No. Pesanan
                </p>
                <p className="font-mono text-base font-extrabold tracking-wide">
                  {order.orderNumber}
                </p>
                <p className="text-[10px] text-[#495057]">
                  Status: <strong>{order.status}</strong> · Total Qty: <strong>{totalQty} pcs</strong>
                </p>
              </div>
              {qrUrl && (
                <img
                  src={qrUrl}
                  alt={`QR ${order.orderNumber}`}
                  className="w-16 h-16 shrink-0 border border-[#dee2e6] bg-white p-0.5"
                />
              )}
            </div>

            {/* Identitas Toko & Pembeli */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="border border-[#495057] p-2.5 space-y-0.5">
                <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#6c757d]">
                  Pengirim (Toko)
                </p>
                <p className="font-bold">{TOKO_BELLS_STORE.name}</p>
                <p className="text-[10px] text-[#495057] leading-snug">
                  {TOKO_BELLS_STORE.address}
                </p>
                <p className="text-[10px] text-[#495057]">
                  Pemilik: {TOKO_BELLS_STORE.owner}
                </p>
                {storePhone && (
                  <p className="text-[10px] text-[#495057]">Telp/WA: {storePhone}</p>
                )}
              </div>
              <div className="border border-[#495057] p-2.5 space-y-0.5">
                <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#6c757d]">
                  Penerima (Pembeli)
                </p>
                <p className="font-bold">{order.buyerName}</p>
                <p className="text-[10px] font-semibold">Telp/WA: {order.buyerPhone}</p>
                <p className="text-[10px] text-[#495057] leading-snug">
                  {order.shippingAddress}, {order.shippingCity} {order.postalCode || ''}
                </p>
                {isPickup && order.pickupSchedule && (
                  <p className="text-[10px] text-[#15803D] font-semibold">
                    Jadwal: {order.pickupSchedule}
                  </p>
                )}
              </div>
            </div>

            {/* Daftar Barang */}
            <div className="border-t border-[#dee2e6] pt-2">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#495057] mb-1.5">
                Rincian Barang ({totalQty} item)
              </p>
              {loadingItems ? (
                <div className="flex items-center gap-2 text-[11px] text-[#6c757d] py-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Memuat rincian barang...</span>
                </div>
              ) : items.length === 0 ? (
                <p className="text-[11px] text-[#6c757d]">
                  Total {order.itemCount} item pesanan.
                </p>
              ) : (
                <div className="divide-y divide-[#e9ecef] text-[11px]">
                  {items.map((it, idx) => (
                    <div key={it.id} className="py-1.5 flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">
                          {idx + 1}. {it.productName}
                        </p>
                        <p className="text-[10px] text-[#6c757d]">
                          {it.sku} · {it.qty} {it.unit} × {formatRupiah(it.unitPrice)}
                        </p>
                      </div>
                      <span className="font-mono font-semibold shrink-0 tabular-nums">
                        {formatRupiah(it.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Total Keseluruhan */}
            <div className="border-t-2 border-[#212529] pt-2 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>Subtotal Barang</span>
                <span className="font-mono tabular-nums">{formatRupiah(order.subtotal)}</span>
              </div>
              {(order.discountAmount || 0) > 0 && (
                <div className="flex justify-between text-[#C93B72] font-medium">
                  <span>Diskon {order.voucherCode || 'Promo'}</span>
                  <span className="font-mono tabular-nums">
                    -{formatRupiah(order.discountAmount || 0)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>
                  Ongkos Kirim
                  {typeof order.distanceKm === 'number' && order.distanceKm > 0
                    ? ` (±${order.distanceKm} km)`
                    : ''}
                </span>
                <span className="font-mono tabular-nums">
                  {order.shippingFee === 0 ? 'GRATIS' : formatRupiah(order.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-extrabold border-t border-dashed border-[#212529] pt-1.5">
                <span>TOTAL KESELURUHAN</span>
                <span className="font-mono tabular-nums">{formatRupiah(order.totalAmount)}</span>
              </div>
            </div>

            {isCod && (
              <div className="bg-[#212529] text-white text-center py-1.5 font-extrabold text-xs">
                TAGIH COD: {formatRupiah(order.totalAmount)}
              </div>
            )}

            {order.notes && (
              <div className="bg-[#f8f9fa] border border-[#ced4da] px-2.5 py-1.5 text-[10px]">
                <strong>Catatan:</strong> {order.notes}
              </div>
            )}
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-[#e9ecef] bg-white flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex rounded-lg border border-[#ced4da] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setFormat('thermal100')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                format === 'thermal100' ? 'bg-[#212529] text-white' : 'text-[#495057]'
              }`}
            >
              Label 100×150mm
            </button>
            <button
              type="button"
              onClick={() => setFormat('a4')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                format === 'a4' ? 'bg-[#212529] text-white' : 'text-[#495057]'
              }`}
            >
              Kertas A4
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-[#ced4da] text-xs font-semibold text-[#495057] hover:bg-[#f8f9fa]"
            >
              Tutup
            </button>
            <button
              type="button"
              disabled={printing}
              onClick={() => void handlePrint()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0d6efd] hover:bg-[#0b5ed7] text-white text-xs font-semibold disabled:opacity-50"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{printing ? 'Menyiapkan...' : 'Cetak Resi'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
