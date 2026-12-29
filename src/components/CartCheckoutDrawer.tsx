import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CloudUpload,
  ExternalLink,
  Loader2,
  LocateFixed,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { formatRupiah } from '../data/purchasingTypes';
import {
  CartEntry,
  DeliveryMethod,
  FREE_SHIPPING_THRESHOLD,
  PICKUP_TIME_SLOTS,
  PROMO_VOUCHERS,
  PaymentMethod,
  SHIPPING_ZONES,
  TOKO_BELLS_BANK_ACCOUNTS,
  TOKO_BELLS_STORE,
  UserProfile,
  calcHaversineKm,
  calcShippingFee,
  evaluateVoucher,
  getDistanceEta,
  getProductImage,
} from '../lib/storefrontTypes';
import { placeAuthorizedOrder, updateUserProfile } from '../lib/cloudStore';
import {
  TokoBellsBankTransferCard,
  TokoBellsQrisCard,
} from './PaymentInstructionCards';

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartEntry[];
  onUpdateQty: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  fbUser: FirebaseUser | null;
  profile: UserProfile | null;
  isCloudLive?: boolean;
  isOwner?: boolean;
  onSeedCatalog?: () => Promise<void>;
  seeding?: boolean;
  appliedVoucherCode: string;
  onVoucherChange: (code: string) => void;
  onSignInGoogle: () => Promise<void>;
  onProfileUpdated: (next: UserProfile) => void;
  onOpenMyOrders: () => void;
}

export function CartCheckoutDrawer({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  fbUser,
  profile,
  isCloudLive = true,
  isOwner = false,
  onSeedCatalog,
  seeding = false,
  appliedVoucherCode,
  onVoucherChange,
  onSignInGoogle,
  onProfileUpdated,
  onOpenMyOrders,
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('Kirim ke Rumah');
  const [selectedZoneId, setSelectedZoneId] = useState<string>(SHIPPING_ZONES[0].id);
  const [distanceKm, setDistanceKm] = useState<number>(SHIPPING_ZONES[0].distanceKm);
  const [gpsStatus, setGpsStatus] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [pickupSchedule, setPickupSchedule] = useState<string>(PICKUP_TIME_SLOTS[0]);

  const [voucherInput, setVoucherInput] = useState(appliedVoucherCode);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCity, setShippingCity] = useState('Kab. Tangerang');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transfer Bank');
  const [selectedBankId, setSelectedBankId] = useState<string>(TOKO_BELLS_BANK_ACCOUNTS[0].id);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{
    orderNumber: string;
    totalAmount: number;
    deliveryMethod: DeliveryMethod;
    pickupSchedule: string;
    paymentMethod: PaymentMethod;
    bankId: string;
  } | null>(null);

  useEffect(() => {
    setVoucherInput(appliedVoucherCode);
  }, [appliedVoucherCode]);

  useEffect(() => {
    if (!open) return;
    if (step === 'success' && cart.length > 0) {
      setStep('cart');
    }
  }, [open, cart.length, step]);

  useEffect(() => {
    if (profile) {
      setBuyerName((cur) => cur || profile.displayName || '');
      setBuyerPhone((cur) => cur || profile.phone || '');
      setShippingAddress((cur) => cur || profile.address || '');
      setShippingCity((cur) => cur || profile.city || 'Kab. Tangerang');
      setPostalCode((cur) => cur || profile.postalCode || '');
    } else if (fbUser) {
      setBuyerName((cur) => cur || fbUser.displayName || '');
    }
  }, [profile, fbUser]);

  if (!open) return null;

  const isPickup = deliveryMethod === 'Ambil di Toko';
  const subtotal = cart.reduce(
    (sum, item) => sum + item.product.sellPrice * item.qty,
    0
  );
  const rawShippingFee = calcShippingFee(subtotal, deliveryMethod, distanceKm);
  const voucherEval = evaluateVoucher(
    appliedVoucherCode,
    subtotal,
    rawShippingFee,
    deliveryMethod
  );
  const productDiscount = voucherEval.valid ? voucherEval.productDiscount : 0;
  const shippingDiscount = voucherEval.valid ? voucherEval.shippingDiscount : 0;
  const finalShippingFee = isPickup ? 0 : Math.max(0, rawShippingFee - shippingDiscount);
  const totalAmount = Math.max(0, subtotal - productDiscount + finalShippingFee);
  const remainingFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleSelectZone = (zoneId: string) => {
    setSelectedZoneId(zoneId);
    setGpsStatus('');
    if (zoneId === 'custom-manual') return;
    const zone = SHIPPING_ZONES.find((z) => z.id === zoneId);
    if (zone) {
      setDistanceKm(zone.distanceKm);
    }
  };

  const handleManualKmChange = (val: string) => {
    const parsed = Math.max(1, Math.min(999, Number(val) || 1));
    setDistanceKm(parsed);
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Browser tidak mendukung GPS. Pilih wilayah di atas atau isi jarak km.');
      return;
    }
    setGpsLoading(true);
    setGpsStatus('Mengukur jarak dari Toko Bells...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const km = calcHaversineKm(
          TOKO_BELLS_STORE.lat,
          TOKO_BELLS_STORE.lng,
          pos.coords.latitude,
          pos.coords.longitude
        );
        setDistanceKm(km);
        setSelectedZoneId('custom-gps');
        setGpsStatus(`Jarak terdeteksi: ±${km} km dari Toko Bells.`);
        setGpsLoading(false);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsStatus(
            'Izin lokasi belum aktif di browser/pratinjau. Izinkan lokasi di ikon gembok/alamat browser (atau buka di tab baru), lalu coba lagi—bisa juga pilih wilayah di atas.'
          );
        } else if (err.code === err.TIMEOUT) {
          setGpsStatus(
            'Waktu deteksi GPS habis. Coba lagi atau pilih wilayah pengiriman di atas.'
          );
        } else {
          setGpsStatus(
            'Sinyal lokasi tidak tersedia saat ini. Pilih wilayah pengiriman di atas atau isi jarak km.'
          );
        }
        setGpsLoading(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleApplyVoucher = (codeToApply?: string) => {
    const clean = (codeToApply ?? voucherInput).trim().toUpperCase();
    setVoucherInput(clean);
    onVoucherChange(clean);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isCloudLive) {
      setError(
        isOwner
          ? 'Terbitkan katalog ke Cloud terlebih dahulu agar pesanan bisa diproses.'
          : 'Checkout online sedang menunggu aktivasi katalog oleh pemilik Toko Bells.'
      );
      return;
    }
    if (!fbUser) {
      setError('Silakan masuk dengan akun Google terlebih dahulu.');
      return;
    }
    if (buyerName.trim().length < 2 || buyerPhone.trim().length < 6) {
      setError('Mohon lengkapi nama penerima dan nomor telepon / WhatsApp.');
      return;
    }
    if (
      !isPickup &&
      (shippingAddress.trim().length < 5 || shippingCity.trim().length < 2)
    ) {
      setError('Mohon lengkapi alamat pengiriman dan kota tujuan.');
      return;
    }

    setSubmitting(true);
    const chosenBank =
      TOKO_BELLS_BANK_ACCOUNTS.find((b) => b.id === selectedBankId) ||
      TOKO_BELLS_BANK_ACCOUNTS[0];
    const paymentTag =
      paymentMethod === 'Transfer Bank'
        ? `[Transfer ${chosenBank.shortName} - ${chosenBank.accountNumber}]`
        : paymentMethod === 'QRIS'
          ? '[QRIS Toko Bells]'
          : isPickup
            ? '[Bayar di Toko]'
            : '[COD]';
    const combinedNotes = [paymentTag, notes.trim()].filter(Boolean).join(' ').slice(0, 300);

    try {
      const res = await placeAuthorizedOrder({
        buyerUid: fbUser.uid,
        buyerEmail: fbUser.email || '',
        buyerName: buyerName.trim(),
        buyerPhone: buyerPhone.trim(),
        shippingAddress: isPickup
          ? `Ambil di ${TOKO_BELLS_STORE.name} - ${TOKO_BELLS_STORE.address}`
          : shippingAddress.trim(),
        shippingCity: isPickup ? 'Kab. Tangerang' : shippingCity.trim(),
        postalCode: postalCode.trim(),
        paymentMethod,
        deliveryMethod,
        distanceKm: isPickup ? 0 : distanceKm,
        pickupSchedule: isPickup ? pickupSchedule : '',
        voucherCode: voucherEval.valid && voucherEval.voucher ? voucherEval.voucher.code : '',
        notes: combinedNotes,
        cart,
      });

      const gasWebhookUrl = import.meta.env.VITE_GAS_WEBHOOK_URL as string | undefined;
      if (gasWebhookUrl && gasWebhookUrl.startsWith('https://script.google.com/')) {
        void fetch(gasWebhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'online_order',
            orderNumber: res.orderNumber,
            buyerName: buyerName.trim(),
            buyerEmail: fbUser.email || '',
            buyerPhone: buyerPhone.trim(),
            deliveryMethod,
            shippingAddress: isPickup ? 'Ambil di TokoBells Belimbing Kosambi' : `${shippingAddress.trim()}, ${shippingCity.trim()}`,
            paymentMethod:
              paymentMethod === 'Transfer Bank'
                ? `Transfer Bank ${chosenBank.shortName}`
                : paymentMethod,
            totalAmount: res.totalAmount,
            itemCount: cart.reduce((s, c) => s + c.qty, 0),
            items: cart.map((c) => ({ sku: c.product.sku, name: c.product.name, qty: c.qty, price: c.product.sellPrice })),
            notes: combinedNotes,
          }),
        }).catch(() => {});
      }

      try {
        await updateUserProfile(fbUser.uid, {
          displayName: buyerName.trim(),
          phone: buyerPhone.trim(),
          address: isPickup ? profile?.address || '' : shippingAddress.trim(),
          city: isPickup ? profile?.city || '' : shippingCity.trim(),
          postalCode: postalCode.trim(),
        });
        if (profile) {
          onProfileUpdated({
            ...profile,
            displayName: buyerName.trim(),
            phone: buyerPhone.trim(),
            address: isPickup ? profile.address : shippingAddress.trim(),
            city: isPickup ? profile.city : shippingCity.trim(),
            postalCode: postalCode.trim(),
          });
        }
      } catch {
        // Non-blocking profile save
      }

      setReceipt({
        orderNumber: res.orderNumber,
        totalAmount: res.totalAmount,
        deliveryMethod,
        pickupSchedule,
        paymentMethod,
        bankId: selectedBankId,
      });
      onClearCart();
      onVoucherChange('');
      setNotes('');
      setStep('success');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal membuat pesanan. Silakan coba lagi.';
      if (msg.startsWith('{')) {
        setError('Transaksi belum diizinkan atau stok berubah. Muat ulang halaman lalu coba lagi.');
      } else {
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3A1F2D]/40 backdrop-blur-[2px] flex justify-end"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Keranjang Belanja Toko Bells"
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#F4D5E2] shadow-[-16px_0_48px_rgba(201,59,114,0.14)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#FCE6EF] flex items-center justify-between gap-4 bg-[#FFF7FA]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C93B72]" />
            <h2 className="font-display text-base font-bold text-[#3A1F2D]">
              {step === 'cart'
                ? 'Keranjang Belanja'
                : step === 'checkout'
                  ? 'Pengiriman, Diskon & Bayar'
                  : 'Pesanan Terkonfirmasi'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setError('');
              setStep('cart');
              onClose();
            }}
            aria-label="Tutup keranjang"
            className="p-1.5 rounded-xl text-[#8B6076] hover:text-[#3A1F2D] hover:bg-[#FCE6EF] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'success' && receipt ? (
            <div className="py-8 text-center space-y-4">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#ECF8F1] flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7 text-[#15803D]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#3A1F2D]">
                Pesanan Berhasil Dibuat!
              </h3>
              <p className="text-sm text-[#785266] leading-relaxed">
                Nomor pesanan{' '}
                <span className="font-mono font-semibold text-[#3A1F2D]">
                  {receipt.orderNumber}
                </span>{' '}
                otomatis masuk ke ERP Toko Bells &amp; stok telah diperbarui.
              </p>
              <div className="rounded-2xl bg-[#FFF0F6] border border-[#F4CFE0] p-4 text-left space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#785266]">Pengambilan</span>
                  <span className="font-semibold text-[#3A1F2D]">{receipt.deliveryMethod}</span>
                </div>
                {receipt.deliveryMethod === 'Ambil di Toko' && (
                  <div className="flex justify-between gap-3">
                    <span className="text-[#785266] shrink-0">Jadwal</span>
                    <span className="text-right text-xs font-medium text-[#3A1F2D]">
                      {receipt.pickupSchedule}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#785266]">Total Tagihan</span>
                  <span className="font-mono font-bold text-[#C93B72] tabular-nums">
                    {formatRupiah(receipt.totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#785266]">Metode Bayar</span>
                  <span className="font-medium text-[#3A1F2D]">
                    {receipt.paymentMethod === 'COD' && receipt.deliveryMethod === 'Ambil di Toko'
                      ? 'Bayar di Toko'
                      : receipt.paymentMethod === 'Transfer Bank'
                        ? `Transfer Bank ${
                            (
                              TOKO_BELLS_BANK_ACCOUNTS.find((b) => b.id === receipt.bankId) ||
                              TOKO_BELLS_BANK_ACCOUNTS[0]
                            ).shortName
                          }`
                        : receipt.paymentMethod}
                  </span>
                </div>
              </div>

              {receipt.paymentMethod === 'QRIS' && (
                <div className="text-left">
                  <TokoBellsQrisCard
                    amount={receipt.totalAmount}
                    orderRef={receipt.orderNumber}
                    showDeadline
                  />
                </div>
              )}

              {receipt.paymentMethod === 'Transfer Bank' && (
                <div className="text-left">
                  <TokoBellsBankTransferCard
                    selectedBankId={receipt.bankId}
                    amount={receipt.totalAmount}
                    locked
                    showDeadline
                  />
                </div>
              )}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep('cart');
                    onClose();
                    onOpenMyOrders();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-sm font-semibold transition-colors"
                >
                  Lihat Pesanan Saya
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('cart');
                    onClose();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#F0C9DA] text-[#6B3B52] hover:bg-[#FFF0F6] text-sm font-medium transition-colors"
                >
                  Lanjut Belanja
                </button>
              </div>
            </div>
          ) : step === 'cart' ? (
            cart.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <ShoppingBag className="w-10 h-10 text-[#E5A3BE] mx-auto" />
                <p className="text-sm font-medium text-[#6B3B52]">
                  Keranjang belanja masih kosong
                </p>
                <p className="text-xs text-[#9B7287]">
                  Pilih produk lucu Toko Bells untuk mulai berbelanja.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {!isPickup && remainingFreeShip > 0 ? (
                  <p className="text-xs text-[#785266] pb-3 border-b border-[#FCE6EF]">
                    Tambah{' '}
                    <span className="font-mono font-semibold text-[#C93B72] tabular-nums">
                      {formatRupiah(remainingFreeShip)}
                    </span>{' '}
                    lagi untuk gratis ongkir, atau pilih <strong>Ambil di Toko (Gratis!)</strong>.
                  </p>
                ) : (
                  <p className="text-xs font-semibold text-[#15803D] pb-3 border-b border-[#FCE6EF]">
                    Yeay! Ongkos kirim sudah gratis untuk pesanan ini.
                  </p>
                )}

                {cart.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    className="flex gap-3.5 pb-4 border-b border-[#FCE6EF]"
                  >
                    <img
                      src={getProductImage(product)}
                      alt={product.name}
                      className="w-18 h-18 rounded-xl object-cover bg-[#FFF0F6] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-[#3A1F2D] leading-snug line-clamp-2">
                          {product.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Hapus ${product.name}`}
                          className="p-1 text-[#B4899E] hover:text-[#B91C1C] transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="mt-1 font-mono text-xs font-medium text-[#C93B72] tabular-nums">
                        {formatRupiah(product.sellPrice)}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#F0C9DA] rounded-lg overflow-hidden bg-[#FFF7FA]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, qty - 1)}
                            aria-label="Kurangi"
                            className="w-7 h-7 flex items-center justify-center text-[#6B3B52] hover:bg-[#FCE6EF]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={qty >= product.stock}
                            onClick={() => onUpdateQty(product.id, qty + 1)}
                            aria-label="Tambah"
                            className="w-7 h-7 flex items-center justify-center text-[#6B3B52] hover:bg-[#FCE6EF] disabled:opacity-40"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-xs font-mono font-semibold text-[#3A1F2D] tabular-nums">
                          {formatRupiah(product.sellPrice * qty)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {!isCloudLive && (
                <div className="rounded-2xl bg-[#FFF0F6] border border-[#F4CFE0] p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-[#3A1F2D]">
                    Katalog Cloud Belum Diaktifkan
                  </p>
                  <p className="text-xs text-[#785266] leading-relaxed">
                    {isOwner
                      ? 'Terbitkan 34 produk awal ke Cloud agar stok & pesanan pembeli bisa langsung diproses.'
                      : 'Checkout online aktif segera setelah pemilik toko menerbitkan katalog ke Cloud.'}
                  </p>
                  {isOwner && onSeedCatalog && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void onSeedCatalog()}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      {seeding ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CloudUpload className="w-3.5 h-3.5" />
                      )}
                      <span>{seeding ? 'Menerbitkan...' : 'Terbitkan 34 Produk ke Cloud'}</span>
                    </button>
                  )}
                </div>
              )}

              {!fbUser && (
                <div className="rounded-2xl bg-[#FFF0F6] border border-[#F4CFE0] p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-[#3A1F2D]">
                    Masuk Diperlukan untuk Otorisasi Pesanan
                  </p>
                  <p className="text-xs text-[#785266] leading-relaxed">
                    Masuk dengan akun Google agar pesanan terlindungi dan langsung masuk ke sistem Toko Bells.
                  </p>
                  <button
                    type="button"
                    onClick={() => void onSignInGoogle()}
                    className="w-full py-2 px-3 rounded-xl bg-[#3A1F2D] hover:bg-[#522D40] text-white text-xs font-semibold transition-colors"
                  >
                    Masuk dengan Google
                  </button>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2.5 rounded-xl"
                >
                  {error}
                </div>
              )}

              {/* Delivery Method Toggle */}
              <div>
                <span className="block text-xs font-semibold text-[#6B3B52] mb-1.5">
                  Cara Terima Pesanan
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('Kirim ke Rumah')}
                    className={`p-3 rounded-2xl border text-left transition-colors ${
                      deliveryMethod === 'Kirim ke Rumah'
                        ? 'bg-[#FFF0F6] border-[#C93B72] text-[#3A1F2D]'
                        : 'bg-white border-[#F0C9DA] text-[#785266] hover:bg-[#FFF7FA]'
                    }`}
                  >
                    <Truck className="w-4 h-4 text-[#C93B72] mb-1" />
                    <p className="text-xs font-bold leading-tight">Kirim ke Rumah</p>
                    <p className="text-[10px] text-[#8B6076] mt-0.5">Ongkir sesuai jarak</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('Ambil di Toko')}
                    className={`p-3 rounded-2xl border text-left transition-colors ${
                      deliveryMethod === 'Ambil di Toko'
                        ? 'bg-[#FFF0F6] border-[#C93B72] text-[#3A1F2D]'
                        : 'bg-white border-[#F0C9DA] text-[#785266] hover:bg-[#FFF7FA]'
                    }`}
                  >
                    <Store className="w-4 h-4 text-[#C93B72] mb-1" />
                    <p className="text-xs font-bold leading-tight">Ambil di Toko</p>
                    <p className="text-[10px] font-semibold text-[#15803D] mt-0.5">
                      Pasti Gratis Ongkir
                    </p>
                  </button>
                </div>
              </div>

              {isPickup ? (
                <div className="rounded-2xl bg-[#FFF0F6] border border-[#F4CFE0] p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-start gap-2 text-[#3A1F2D]">
                    <MapPin className="w-4 h-4 text-[#C93B72] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">{TOKO_BELLS_STORE.name}</p>
                      <p className="text-[#6B3B52]">{TOKO_BELLS_STORE.address}</p>
                      <p className="text-[11px] text-[#8B6076]">{TOKO_BELLS_STORE.hours}</p>
                      <a
                        href={TOKO_BELLS_STORE.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold text-[#C93B72] hover:text-[#B02E61] underline underline-offset-2"
                      >
                        <span>Lihat rute di Google Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                  <label className="block">
                    <span className="block text-[11px] font-semibold text-[#6B3B52] mb-1">
                      Pilih Jadwal Pengambilan
                    </span>
                    <select
                      value={pickupSchedule}
                      onChange={(e) => setPickupSchedule(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-[#F0C9DA] bg-white focus:outline-none focus:border-[#C93B72]"
                    >
                      {PICKUP_TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#FFF7FA] border border-[#F0C9DA] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#6B3B52]">
                      Hitung Ongkir dari Jarak Toko
                    </span>
                    <button
                      type="button"
                      disabled={gpsLoading}
                      onClick={handleDetectGps}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FCE8F0] hover:bg-[#F8D2E1] text-[#9A2756] text-[11px] font-semibold transition-colors whitespace-nowrap"
                    >
                      <LocateFixed className="w-3 h-3" />
                      <span>{gpsLoading ? 'Mencari...' : 'Gunakan GPS'}</span>
                    </button>
                  </div>

                  <select
                    value={selectedZoneId}
                    onChange={(e) => handleSelectZone(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#F0C9DA] bg-white focus:outline-none focus:border-[#C93B72]"
                  >
                    {selectedZoneId === 'custom-gps' && (
                      <option value="custom-gps">
                        Lokasi GPS Anda (±{distanceKm} km dari Toko Bells)
                      </option>
                    )}
                    {SHIPPING_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.label} (~{z.distanceKm} km · {z.eta})
                      </option>
                    ))}
                    <option value="custom-manual">
                      Isi jarak sendiri (km dari Google Maps)
                    </option>
                  </select>

                  {selectedZoneId === 'custom-manual' && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[#6B3B52] shrink-0">Jarak dari toko:</span>
                      <input
                        type="number"
                        min={1}
                        max={999}
                        value={distanceKm}
                        onChange={(e) => handleManualKmChange(e.target.value)}
                        className="w-20 px-2.5 py-1.5 text-xs font-mono rounded-lg border border-[#F0C9DA] bg-white focus:outline-none focus:border-[#C93B72]"
                      />
                      <span className="text-[#785266]">km</span>
                      <a
                        href={TOKO_BELLS_STORE.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-[#C93B72] hover:text-[#B02E61] underline underline-offset-2"
                      >
                        <span>Cek Maps</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-[#785266]">
                    <span>
                      Estimasi jarak: <strong className="text-[#3A1F2D] tabular-nums">{distanceKm} km</strong> · {getDistanceEta(distanceKm)}
                    </span>
                    <span className="font-mono font-semibold text-[#C93B72] tabular-nums">
                      {rawShippingFee === 0 ? 'Gratis' : formatRupiah(rawShippingFee)}
                    </span>
                  </div>
                  {gpsStatus && (
                    <p className="text-[11px] text-[#9A2756]">{gpsStatus}</p>
                  )}
                </div>
              )}

              <label className="block">
                <span className="block text-xs font-medium text-[#6B3B52] mb-1">
                  Nama Lengkap Penerima / Pengambil
                </span>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-[#6B3B52] mb-1">
                  Nomor Telepon / WhatsApp
                </span>
                <input
                  type="tel"
                  required
                  placeholder="08xxxxxxxxxx"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
                />
              </label>

              {!isPickup && (
                <>
                  <label className="block">
                    <span className="block text-xs font-medium text-[#6B3B52] mb-1">
                      Alamat Pengiriman Lengkap
                    </span>
                    <textarea
                      rows={2}
                      required
                      placeholder="Nama jalan, nomor rumah, RT/RW, patokan"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="block text-xs font-medium text-[#6B3B52] mb-1">
                        Kota / Kabupaten
                      </span>
                      <input
                        type="text"
                        required
                        value={shippingCity}
                        onChange={(e) => setShippingCity(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
                      />
                    </label>
                    <label className="block">
                      <span className="block text-xs font-medium text-[#6B3B52] mb-1">
                        Kode Pos
                      </span>
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
                      />
                    </label>
                  </div>
                </>
              )}

              {/* Quick voucher picker */}
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-[#6B3B52]">
                  Voucher Diskon
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    placeholder="Kode voucher..."
                    className="flex-1 px-3 py-2 text-xs font-mono rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] uppercase focus:bg-white focus:outline-none focus:border-[#C93B72]"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyVoucher()}
                    className="px-3.5 py-2 rounded-xl bg-[#FCE8F0] hover:bg-[#F8D2E1] text-[#9A2756] text-xs font-semibold"
                  >
                    Pakai
                  </button>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {PROMO_VOUCHERS.map((v) => (
                    <button
                      key={v.code}
                      type="button"
                      onClick={() => handleApplyVoucher(v.code)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold border whitespace-nowrap shrink-0 transition-colors ${
                        appliedVoucherCode === v.code && voucherEval.valid
                          ? 'bg-[#C93B72] text-white border-[#C93B72]'
                          : 'bg-white text-[#9A2756] border-[#F0C9DA] hover:bg-[#FFF0F6]'
                      }`}
                    >
                      {v.code}
                    </button>
                  ))}
                </div>
                {appliedVoucherCode && (
                  <p
                    className={`text-[11px] font-medium ${
                      voucherEval.valid ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {voucherEval.valid && voucherEval.voucher
                      ? `Hemat dari voucher ${voucherEval.voucher.code}!`
                      : voucherEval.reason}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <span className="block text-xs font-medium text-[#6B3B52]">
                  Metode Pembayaran
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Transfer Bank', 'QRIS', 'COD'] as PaymentMethod[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPaymentMethod(m)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                        paymentMethod === m
                          ? 'bg-[#C93B72] text-white border-[#C93B72]'
                          : 'bg-white text-[#6B3B52] border-[#F0C9DA] hover:bg-[#FFF0F6]'
                      }`}
                    >
                      {m === 'COD' && isPickup ? 'Bayar di Toko' : m}
                    </button>
                  ))}
                </div>

                {paymentMethod === 'Transfer Bank' && (
                  <TokoBellsBankTransferCard
                    selectedBankId={selectedBankId}
                    onSelectBank={setSelectedBankId}
                    amount={totalAmount}
                  />
                )}

                {paymentMethod === 'QRIS' && (
                  <TokoBellsQrisCard amount={totalAmount} compact />
                )}

                {paymentMethod === 'COD' && (
                  <div className="rounded-xl bg-[#FFF7FA] border border-[#F0C9DA] px-3.5 py-2.5 text-xs text-[#6B3B52] leading-relaxed">
                    {isPickup ? (
                      <>
                        Bayar langsung di kasir <strong>TokoBells Belimbing, Kosambi</strong> saat mengambil pesanan sebesar{' '}
                        <strong className="font-mono text-[#C93B72] tabular-nums">
                          {formatRupiah(totalAmount)}
                        </strong>
                        .
                      </>
                    ) : (
                      <>
                        Siapkan uang pas sebesar{' '}
                        <strong className="font-mono text-[#C93B72] tabular-nums">
                          {formatRupiah(totalAmount)}
                        </strong>{' '}
                        untuk dibayarkan kepada kurir saat paket tiba.
                      </>
                    )}
                  </div>
                )}
              </div>

              <label className="block">
                <span className="block text-xs font-medium text-[#6B3B52] mb-1">
                  Catatan Pesanan (Opsional)
                </span>
                <input
                  type="text"
                  placeholder="Contoh: bungkus kado pita pink"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
                />
              </label>
            </form>
          )}
        </div>

        {/* Footer totals & CTA */}
        {step !== 'success' && cart.length > 0 && (
          <div className="px-6 py-4 border-t border-[#FCE6EF] bg-[#FFF7FA] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#785266]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatRupiah(subtotal)}</span>
              </div>
              {productDiscount > 0 && (
                <div className="flex justify-between text-[#15803D] font-medium">
                  <span>Diskon ({voucherEval.voucher?.code})</span>
                  <span className="font-mono tabular-nums">-{formatRupiah(productDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#785266]">
                <span>
                  {isPickup ? 'Ambil di Toko' : `Ongkir (${distanceKm} km)`}
                </span>
                <span className="font-mono tabular-nums">
                  {finalShippingFee === 0 ? (
                    <span className="text-[#15803D] font-semibold">Gratis</span>
                  ) : (
                    formatRupiah(finalShippingFee)
                  )}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#F4D5E2] font-semibold text-[#3A1F2D]">
                <span>Total Bayar</span>
                <span className="font-mono text-[#C93B72] tabular-nums">
                  {formatRupiah(totalAmount)}
                </span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 px-4 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-sm font-semibold transition-colors shadow-[0_6px_16px_rgba(201,59,114,0.22)]"
              >
                Lanjut ke Pengiriman &amp; Bayar
              </button>
            ) : (
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep('cart');
                  }}
                  className="px-4 py-3 rounded-xl border border-[#F0C9DA] text-[#6B3B52] hover:bg-white text-sm font-medium transition-colors"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting || !fbUser || !isCloudLive}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memproses...</span>
                    </>
                  ) : (
                    <span>Buat Pesanan</span>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
