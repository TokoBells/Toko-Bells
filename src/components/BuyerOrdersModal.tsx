import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, LogOut, Package, Printer, Save, X } from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { ShippingResiModal } from './ShippingResiModal';
import { formatRupiah } from '../data/purchasingTypes';
import {
  CloudOrder,
  CloudOrderItem,
  UserProfile,
  formatCloudTimestamp,
  orderStatusMeta,
} from '../lib/storefrontTypes';
import {
  cancelBuyerOrder,
  loadOrderItems,
  subscribeBuyerOrders,
  updateUserProfile,
} from '../lib/cloudStore';

interface BuyerOrdersModalProps {
  open: boolean;
  onClose: () => void;
  fbUser: FirebaseUser | null;
  profile: UserProfile | null;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onProfileUpdated: (next: UserProfile) => void;
}

export function BuyerOrdersModal({
  open,
  onClose,
  fbUser,
  profile,
  onSignInGoogle,
  onSignOut,
  onProfileUpdated,
}: BuyerOrdersModalProps) {
  const [tab, setTab] = useState<'orders' | 'profile'>('orders');
  const [orders, setOrders] = useState<CloudOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [itemsByOrder, setItemsByOrder] = useState<Record<string, CloudOrderItem[]>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [resiOrder, setResiOrder] = useState<CloudOrder | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!open || !fbUser) return;
    setLoading(true);
    const unsub = subscribeBuyerOrders(
      fbUser.uid,
      (list) => {
        setOrders(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );
    return unsub;
  }, [open, fbUser]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setPhone(profile.phone || '');
      setAddress(profile.address || '');
      setCity(profile.city || '');
      setPostalCode(profile.postalCode || '');
    }
  }, [profile]);

  if (!open) return null;

  const toggleExpand = async (orderId: string) => {
    if (expandedId === orderId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(orderId);
    if (!itemsByOrder[orderId]) {
      try {
        const items = await loadOrderItems(orderId);
        setItemsByOrder((prev) => ({ ...prev, [orderId]: items }));
      } catch {
        // Silently ignore expand load error
      }
    }
  };

  const handleCancel = async (order: CloudOrder) => {
    if (!fbUser) return;
    setBusyId(order.id);
    try {
      await cancelBuyerOrder(order, fbUser.uid, fbUser.email || '');
      setNotice(`Pesanan ${order.orderNumber} dibatalkan.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbUser) return;
    setSavingProfile(true);
    setNotice('');
    try {
      await updateUserProfile(fbUser.uid, {
        displayName,
        phone,
        address,
        city,
        postalCode,
      });
      if (profile) {
        onProfileUpdated({
          ...profile,
          displayName,
          phone,
          address,
          city,
          postalCode,
        });
      }
      setNotice('Profil pengiriman berhasil disimpan.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3A1F2D]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pesanan Saya dan Akun Pembeli"
        className="w-full max-w-2xl max-h-[86vh] bg-white rounded-3xl border border-[#F4D5E2] shadow-[0_24px_60px_rgba(201,59,114,0.18)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#FCE6EF] bg-[#FFF7FA] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#3A1F2D]">
              Akun &amp; Pesanan Saya
            </h2>
            {fbUser && (
              <p className="text-xs text-[#785266] mt-0.5">
                {profile?.displayName || fbUser.displayName} · {fbUser.email}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup akun"
            className="p-1.5 rounded-xl text-[#8B6076] hover:text-[#3A1F2D] hover:bg-[#FCE6EF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!fbUser ? (
          <div className="p-10 text-center space-y-4">
            <Package className="w-10 h-10 text-[#E5A3BE] mx-auto" />
            <h3 className="font-display text-base font-semibold text-[#3A1F2D]">
              Masuk untuk Melihat Pesanan Anda
            </h3>
            <p className="text-sm text-[#785266] max-w-sm mx-auto leading-relaxed">
              Setiap riwayat belanja dilindungi secara pribadi agar hanya Anda dan admin Toko Bells yang dapat melihatnya.
            </p>
            <button
              type="button"
              onClick={() => void onSignInGoogle()}
              className="inline-flex items-center justify-center py-2.5 px-6 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-sm font-semibold transition-colors shadow-[0_6px_16px_rgba(201,59,114,0.22)]"
            >
              Masuk dengan Google
            </button>
          </div>
        ) : (
          <>
            <div className="px-6 py-3 border-b border-[#FCE6EF] flex items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#FFF0F6] rounded-xl">
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    tab === 'orders'
                      ? 'bg-white text-[#C93B72] shadow-xs'
                      : 'text-[#785266] hover:text-[#3A1F2D]'
                  }`}
                >
                  Riwayat Pesanan ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab('profile')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    tab === 'profile'
                      ? 'bg-white text-[#C93B72] shadow-xs'
                      : 'text-[#785266] hover:text-[#3A1F2D]'
                  }`}
                >
                  Alamat &amp; Profil
                </button>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await onSignOut();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B91C1C] hover:underline whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {notice && (
                <div className="text-xs text-[#15803D] bg-[#ECF8F1] border border-[#BBF7D0] px-3 py-2 rounded-xl">
                  {notice}
                </div>
              )}

              {tab === 'orders' ? (
                loading ? (
                  <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#785266]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#C93B72]" />
                    <span>Memuat pesanan Anda...</span>
                  </div>
                ) : orders.length === 0 ? (
                  <div className="py-12 text-center space-y-2">
                    <p className="text-sm font-medium text-[#6B3B52]">
                      Belum ada pesanan online
                    </p>
                    <p className="text-xs text-[#9B7287]">
                      Pesanan yang Anda buat akan tampil secara real-time di sini.
                    </p>
                  </div>
                ) : (
                  orders.map((order) => {
                    const meta = orderStatusMeta(order.status);
                    const isOpen = expandedId === order.id;
                    const items = itemsByOrder[order.id] || [];
                    return (
                      <div
                        key={order.id}
                        className="rounded-2xl border border-[#F4D5E2] bg-white overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => void toggleExpand(order.id)}
                          className="w-full px-4 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#FFF7FA] transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#3A1F2D] flex items-center gap-2 flex-wrap">
                              <span className="font-mono">{order.orderNumber}</span>
                              <span className="text-[#E5B8CB]" aria-hidden="true">·</span>
                              <span className={`text-xs font-semibold ${meta.textClass}`}>
                                {meta.label}
                              </span>
                            </p>
                            <p className="text-xs text-[#785266] mt-0.5">
                              {formatCloudTimestamp(order.createdAt)} · {order.itemCount} item ·{' '}
                              {order.paymentMethod}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="font-mono text-sm font-semibold text-[#C93B72] tabular-nums">
                              {formatRupiah(order.totalAmount)}
                            </span>
                            {isOpen ? (
                              <ChevronUp className="w-4 h-4 text-[#8B6076]" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-[#8B6076]" />
                            )}
                          </div>
                        </button>

                        {isOpen && (
                          <div className="px-4 pb-4 pt-2 border-t border-[#FCE6EF] bg-[#FFF7FA] space-y-3 text-xs">
                            <p className="text-[#785266]">{meta.hint}</p>
                            <div className="text-[#3A1F2D] space-y-1">
                              <p>
                                <span className="font-semibold">Pengambilan:</span>{' '}
                                {order.deliveryMethod || 'Kirim ke Rumah'}
                                {order.deliveryMethod === 'Ambil di Toko' && order.pickupSchedule
                                  ? ` · ${order.pickupSchedule}`
                                  : typeof order.distanceKm === 'number' && order.distanceKm > 0
                                    ? ` · ±${order.distanceKm} km`
                                    : ''}
                              </p>
                              <p>
                                <span className="font-semibold">Alamat:</span> {order.shippingAddress},{' '}
                                {order.shippingCity} {order.postalCode || ''} · {order.buyerPhone}
                              </p>
                              {(order.discountAmount || 0) > 0 && (
                                <p className="text-[#15803D] font-medium">
                                  Diskon {order.voucherCode || 'Promo'}: -{formatRupiah(order.discountAmount || 0)}
                                </p>
                              )}
                            </div>

                            {items.length > 0 && (
                              <div className="pt-2 border-t border-[#F4D5E2] space-y-1.5">
                                {items.map((it) => (
                                  <div
                                    key={it.id}
                                    className="flex items-center justify-between gap-2 text-[#3A1F2D]"
                                  >
                                    <span>
                                      {it.productName} ({it.qty} {it.unit})
                                    </span>
                                    <span className="font-mono tabular-nums">
                                      {formatRupiah(it.lineTotal)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="pt-2 flex flex-wrap justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setResiOrder(order)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#F0C9DA] bg-white text-[#9A2756] hover:bg-[#FFF0F6] font-semibold transition-colors"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>Lihat / Cetak Resi</span>
                              </button>
                              {order.status === 'Menunggu Pembayaran' && (
                                <button
                                  type="button"
                                  disabled={busyId === order.id}
                                  onClick={() => void handleCancel(order)}
                                  className="px-3 py-1.5 rounded-lg border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2] font-medium transition-colors disabled:opacity-50"
                                >
                                  {busyId === order.id ? 'Membatalkan...' : 'Batalkan Pesanan'}
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )
              ) : (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <label className="block">
                    <span className="block text-xs font-medium text-[#6B3B52] mb-1">
                      Nama Lengkap
                    </span>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs font-medium text-[#6B3B52] mb-1">
                      Nomor Telepon / WhatsApp
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-xl border border-[#F0C9DA] bg-[#FFF7FA] focus:bg-white focus:outline-none focus:border-[#C93B72]"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs font-medium text-[#6B3B52] mb-1">
                      Alamat Pengiriman
                    </span>
                    <textarea
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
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
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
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
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-sm font-semibold transition-colors disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>{savingProfile ? 'Menyimpan...' : 'Simpan Profil'}</span>
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </div>

      <ShippingResiModal
        order={resiOrder}
        initialItems={resiOrder ? itemsByOrder[resiOrder.id] : undefined}
        onClose={() => setResiOrder(null)}
      />
    </div>
  );
}
