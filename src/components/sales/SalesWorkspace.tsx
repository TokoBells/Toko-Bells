import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  CloudUpload,
  Loader2,
  LogOut,
  Package,
  Printer,
  RefreshCw,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { ShippingResiModal } from '../ShippingResiModal';
import { STORE_NAME, formatRupiah } from '../../data/purchasingTypes';
import { AuthUser } from '../LoginScreen';
import {
  CloudAuditLog,
  CloudOrder,
  CloudOrderItem,
  CloudProduct,
  NEXT_ADMIN_STATUSES,
  OrderStatus,
  UserProfile,
  formatCloudTimestamp,
  orderStatusMeta,
} from '../../lib/storefrontTypes';
import {
  isOwnerEmail,
  loadOrderItems,
  seedInitialCatalogToCloud,
  subscribeAllCustomersAdmin,
  subscribeAllOrdersAdmin,
  subscribeAllProductsAdmin,
  subscribeAuditLogsAdmin,
  updateOrderStatusAdmin,
} from '../../lib/cloudStore';

interface SalesWorkspaceProps {
  user: AuthUser;
  fbUser: FirebaseUser | null;
  onSignInGoogle: () => Promise<void>;
  onLogout: () => void;
  onBack: () => void;
  onOpenStorefront: () => void;
}

export function SalesWorkspace({
  user,
  fbUser,
  onSignInGoogle,
  onLogout,
  onBack,
  onOpenStorefront,
}: SalesWorkspaceProps) {
  const [tab, setTab] = useState<'orders' | 'customers' | 'audit'>('orders');
  const [orders, setOrders] = useState<CloudOrder[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [products, setProducts] = useState<CloudProduct[]>([]);
  const [logs, setLogs] = useState<CloudAuditLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [itemsByOrder, setItemsByOrder] = useState<Record<string, CloudOrderItem[]>>({});
  const [statusBusyId, setStatusBusyId] = useState<string | null>(null);
  const [resiOrder, setResiOrder] = useState<CloudOrder | null>(null);
  const [toast, setToast] = useState('');

  const hasCloudAdmin = Boolean(fbUser && isOwnerEmail(fbUser.email));

  useEffect(() => {
    if (!hasCloudAdmin) return;
    setLoading(true);
    const unsubOrders = subscribeAllOrdersAdmin(
      (list) => {
        setOrders(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    const unsubCustomers = subscribeAllCustomersAdmin(
      (list) => setCustomers(list),
      () => {}
    );
    const unsubProducts = subscribeAllProductsAdmin(
      (list) => setProducts(list),
      () => {}
    );
    const unsubLogs = subscribeAuditLogsAdmin(
      (list) => setLogs(list),
      () => {}
    );
    return () => {
      unsubOrders();
      unsubCustomers();
      unsubProducts();
      unsubLogs();
    };
  }, [hasCloudAdmin]);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2800);
  };

  const kpi = useMemo(() => {
    const waitingCount = orders.filter((o) => o.status === 'Menunggu Pembayaran').length;
    const revenue = orders
      .filter((o) => o.status !== 'Dibatalkan')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return {
      totalOrders: orders.length,
      waitingCount,
      revenue,
      customerCount: customers.length,
      productCount: products.length,
    };
  }, [orders, customers, products]);

  const handleSeedCatalog = async () => {
    if (!fbUser || !hasCloudAdmin) return;
    setSeeding(true);
    try {
      const count = await seedInitialCatalogToCloud(fbUser.uid, fbUser.email || '');
      notify(`${count} SKU produk berhasil disinkronkan ke Database Cloud.`);
    } catch {
      notify('Gagal menyinkronkan katalog ke Cloud.');
    } finally {
      setSeeding(false);
    }
  };

  const toggleOrder = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    if (!itemsByOrder[orderId]) {
      try {
        const items = await loadOrderItems(orderId);
        setItemsByOrder((prev) => ({ ...prev, [orderId]: items }));
      } catch {
        notify('Gagal memuat detail item pesanan.');
      }
    }
  };

  const handleChangeStatus = async (order: CloudOrder, nextStatus: OrderStatus) => {
    if (!fbUser || order.status === nextStatus) return;
    setStatusBusyId(order.id);
    try {
      await updateOrderStatusAdmin(order, nextStatus, fbUser.uid, fbUser.email || '');
      notify(`Status ${order.orderNumber} diperbarui ke ${nextStatus}.`);
    } catch {
      notify('Gagal memperbarui status pesanan.');
    } finally {
      setStatusBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] flex flex-col text-[#212529]">
      {/* AdminLTE-compatible Top Bar */}
      <header className="h-14 bg-white border-b border-[#dee2e6] px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#495057] hover:text-[#212529] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Semua Modul</span>
          </button>
          <span className="text-[#ced4da]" aria-hidden="true">
            |
          </span>
          <h1 className="font-display text-sm font-bold text-[#212529] truncate">
            {STORE_NAME} · Modul Sales &amp; E-Commerce
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenStorefront}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#dee2e6] bg-white hover:bg-[#f8f9fa] text-xs font-medium text-[#212529] whitespace-nowrap"
          >
            <Store className="w-3.5 h-3.5 text-[#6E3867]" />
            <span>Lihat Toko Online</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#dc3545] hover:bg-[#bb2d3b] text-white text-xs font-medium whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {!hasCloudAdmin ? (
          <div className="bg-white border border-[#dee2e6] rounded-xl p-8 max-w-xl mx-auto text-center space-y-4">
            <ShoppingBag className="w-10 h-10 text-[#6E3867] mx-auto" />
            <h2 className="font-display text-lg font-bold text-[#212529]">
              Verifikasi Akun Pemilik untuk Data Cloud
            </h2>
            <p className="text-sm text-[#495057] leading-relaxed">
              Demi keamanan data pembeli, silakan masuk dengan akun Google pemilik{' '}
              <span className="font-semibold">auliamiftahazzahra966@gmail.com</span> agar pesanan online dan daftar pelanggan dapat dibuka secara real-time.
            </p>
            <button
              type="button"
              onClick={onSignInGoogle}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#6E3867] hover:bg-[#5B2D55] text-white text-sm font-semibold transition-colors"
            >
              <span>Masuk dengan Google (Pemilik)</span>
            </button>
          </div>
        ) : (
          <>
            {/* Top Action Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#212529]">
                  Pesanan Online &amp; Sinkronisasi Real-Time
                </h2>
                <p className="text-xs text-[#6c757d] mt-0.5">
                  Terhubung sebagai {fbUser?.email || user.email} · {kpi.productCount} SKU aktif di Database Cloud
                </p>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedCatalog}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0d6efd] hover:bg-[#0b5ed7] text-white text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-60"
              >
                {seeding ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CloudUpload className="w-3.5 h-3.5" />
                )}
                <span>
                  {seeding
                    ? 'Menyinkronkan...'
                    : kpi.productCount === 0
                      ? 'Terbitkan 34 Produk Awal ke Cloud'
                      : 'Sinkronkan Ulang 34 SKU ke Cloud'}
                </span>
              </button>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#dee2e6] rounded-lg p-4">
                <p className="text-xs text-[#6c757d]">Total Pesanan Online</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#0d6efd] tabular-nums">
                  {kpi.totalOrders}
                </p>
              </div>
              <div className="bg-white border border-[#dee2e6] rounded-lg p-4">
                <p className="text-xs text-[#6c757d]">Menunggu Pembayaran</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#b45309] tabular-nums">
                  {kpi.waitingCount}
                </p>
              </div>
              <div className="bg-white border border-[#dee2e6] rounded-lg p-4">
                <p className="text-xs text-[#6c757d]">Omzet Pesanan Aktif</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#198754] tabular-nums">
                  {formatRupiah(kpi.revenue)}
                </p>
              </div>
              <div className="bg-white border border-[#dee2e6] rounded-lg p-4">
                <p className="text-xs text-[#6c757d]">Akun Pembeli Terdaftar</p>
                <p className="mt-1 font-mono text-2xl font-bold text-[#6E3867] tabular-nums">
                  {kpi.customerCount}
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white border border-[#dee2e6] rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-[#dee2e6] flex items-center gap-1.5 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                    tab === 'orders'
                      ? 'bg-[#212529] text-white'
                      : 'text-[#495057] hover:bg-[#f1f3f5]'
                  }`}
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>Pesanan Masuk ({orders.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('customers')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                    tab === 'customers'
                      ? 'bg-[#212529] text-white'
                      : 'text-[#495057] hover:bg-[#f1f3f5]'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Data Pembeli ({customers.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('audit')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                    tab === 'audit'
                      ? 'bg-[#212529] text-white'
                      : 'text-[#495057] hover:bg-[#f1f3f5]'
                  }`}
                >
                  <span>Log Aktivitas Cloud ({logs.length})</span>
                </button>
              </div>

              {loading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#6c757d]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memuat data real-time...</span>
                </div>
              ) : tab === 'orders' ? (
                orders.length === 0 ? (
                  <div className="py-12 text-center text-sm text-[#6c757d]">
                    Belum ada pesanan online masuk. Pembelian dari Toko Online akan langsung muncul di sini.
                  </div>
                ) : (
                  <div className="divide-y divide-[#dee2e6]">
                    {orders.map((order) => {
                      const isOpen = expandedOrderId === order.id;
                      const items = itemsByOrder[order.id] || [];
                      const meta = orderStatusMeta(order.status);
                      return (
                        <div key={order.id} className="p-4">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => toggleOrder(order.id)}
                              className="flex-1 text-left min-w-0"
                            >
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono text-sm font-bold text-[#212529]">
                                  {order.orderNumber}
                                </span>
                                <span className="text-[#adb5bd]" aria-hidden="true">·</span>
                                <span className="text-sm font-medium text-[#212529]">
                                  {order.buyerName}
                                </span>
                                <span className="text-[#adb5bd]" aria-hidden="true">·</span>
                                <span className={`text-xs font-semibold ${meta.textClass}`}>
                                  {meta.label}
                                </span>
                                {isOpen ? (
                                  <ChevronUp className="w-4 h-4 text-[#6c757d]" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-[#6c757d]" />
                                )}
                              </div>
                              <p className="text-xs text-[#6c757d] mt-1">
                                {formatCloudTimestamp(order.createdAt)} · {order.buyerEmail} ·{' '}
                                {order.itemCount} item · {order.paymentMethod}
                                {' · '}
                                {order.deliveryMethod === 'Ambil di Toko'
                                  ? 'Ambil di Toko (Gratis Ongkir)'
                                  : `Kirim${typeof order.distanceKm === 'number' ? ` (${order.distanceKm} km)` : ''}`}
                                {order.voucherCode ? ` · Voucher ${order.voucherCode}` : ''}
                              </p>
                            </button>

                            <div className="flex items-center gap-2 shrink-0 flex-wrap">
                              <span className="font-mono text-sm font-bold text-[#198754] tabular-nums">
                                {formatRupiah(order.totalAmount)}
                              </span>
                              <button
                                type="button"
                                onClick={() => setResiOrder(order)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md border border-[#0d6efd] text-[#0d6efd] hover:bg-[#e7f1ff] transition-colors whitespace-nowrap"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>Resi</span>
                              </button>
                              <select
                                aria-label={`Ubah status ${order.orderNumber}`}
                                disabled={statusBusyId === order.id}
                                value={order.status}
                                onChange={(e) =>
                                  handleChangeStatus(order, e.target.value as OrderStatus)
                                }
                                className="px-2.5 py-1.5 text-xs rounded-md border border-[#ced4da] bg-white focus:outline-none focus:border-[#0d6efd]"
                              >
                                {NEXT_ADMIN_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {isOpen && (
                            <div className="mt-3 pt-3 border-t border-[#e9ecef] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                              <div className="space-y-1 text-[#495057]">
                                <p>
                                  <span className="font-semibold text-[#212529]">Telepon:</span>{' '}
                                  {order.buyerPhone}
                                </p>
                                <p>
                                  <span className="font-semibold text-[#212529]">Pengiriman:</span>{' '}
                                  {order.deliveryMethod === 'Ambil di Toko'
                                    ? `Ambil di Toko (Gratis Ongkir)${order.pickupSchedule ? ` · Jadwal: ${order.pickupSchedule}` : ''}`
                                    : `Kirim ke Rumah${typeof order.distanceKm === 'number' ? ` (±${order.distanceKm} km dari Toko Bells)` : ''}`}
                                </p>
                                <p>
                                  <span className="font-semibold text-[#212529]">
                                    {order.deliveryMethod === 'Ambil di Toko' ? 'Lokasi Ambil:' : 'Alamat:'}
                                  </span>{' '}
                                  {order.shippingAddress}, {order.shippingCity}{' '}
                                  {order.postalCode || ''}
                                </p>
                                {order.notes && (
                                  <p>
                                    <span className="font-semibold text-[#212529]">Catatan:</span>{' '}
                                    {order.notes}
                                  </p>
                                )}
                              </div>
                              <div className="space-y-1">
                                <p className="font-semibold text-[#212529]">Item Pesanan:</p>
                                {items.length === 0 ? (
                                  <p className="text-[#6c757d]">Memuat rincian item...</p>
                                ) : (
                                  items.map((it) => (
                                    <div
                                      key={it.id}
                                      className="flex justify-between gap-2 text-[#495057]"
                                    >
                                      <span>
                                        {it.sku} · {it.productName} × {it.qty}
                                      </span>
                                      <span className="font-mono tabular-nums">
                                        {formatRupiah(it.lineTotal)}
                                      </span>
                                    </div>
                                  ))
                                )}
                                <div className="pt-2 mt-2 border-t border-[#e9ecef] space-y-0.5 text-[#495057]">
                                  <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span className="font-mono tabular-nums">
                                      {formatRupiah(order.subtotal)}
                                    </span>
                                  </div>
                                  {typeof order.discountAmount === 'number' && order.discountAmount > 0 && (
                                    <div className="flex justify-between text-[#C93B72] font-medium">
                                      <span>
                                        Diskon Voucher{order.voucherCode ? ` (${order.voucherCode})` : ''}
                                      </span>
                                      <span className="font-mono tabular-nums">
                                        -{formatRupiah(order.discountAmount)}
                                      </span>
                                    </div>
                                  )}
                                  <div className="flex justify-between">
                                    <span>Ongkos Kirim</span>
                                    <span className="font-mono tabular-nums">
                                      {order.shippingFee === 0 ? 'GRATIS' : formatRupiah(order.shippingFee)}
                                    </span>
                                  </div>
                                  <div className="flex justify-between font-bold text-[#212529]">
                                    <span>Total</span>
                                    <span className="font-mono tabular-nums text-[#198754]">
                                      {formatRupiah(order.totalAmount)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )
              ) : tab === 'customers' ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#f8f9fa] border-b border-[#dee2e6] text-[#495057]">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">Nama</th>
                        <th className="px-4 py-2.5 font-semibold">Email</th>
                        <th className="px-4 py-2.5 font-semibold">Telepon</th>
                        <th className="px-4 py-2.5 font-semibold">Kota / Alamat</th>
                        <th className="px-4 py-2.5 font-semibold">Peran</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e9ecef]">
                      {customers.map((c) => (
                        <tr key={c.uid} className="hover:bg-[#f8f9fa]">
                          <td className="px-4 py-2.5 font-medium text-[#212529]">
                            {c.displayName}
                          </td>
                          <td className="px-4 py-2.5 text-[#495057]">{c.email}</td>
                          <td className="px-4 py-2.5 text-[#495057]">{c.phone || '-'}</td>
                          <td className="px-4 py-2.5 text-[#495057]">
                            {[c.address, c.city].filter(Boolean).join(', ') || '-'}
                          </td>
                          <td className="px-4 py-2.5 text-[#495057] capitalize">{c.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#f8f9fa] border-b border-[#dee2e6] text-[#495057]">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">Waktu</th>
                        <th className="px-4 py-2.5 font-semibold">Aktor</th>
                        <th className="px-4 py-2.5 font-semibold">Aktivitas</th>
                        <th className="px-4 py-2.5 font-semibold">Ringkasan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e9ecef]">
                      {logs.map((l) => (
                        <tr key={l.id} className="hover:bg-[#f8f9fa]">
                          <td className="px-4 py-2.5 font-mono text-[11px] text-[#6c757d] whitespace-nowrap">
                            {formatCloudTimestamp(l.createdAt)}
                          </td>
                          <td className="px-4 py-2.5 text-[#495057]">{l.actorEmail}</td>
                          <td className="px-4 py-2.5 font-semibold text-[#212529]">
                            {l.action}
                          </td>
                          <td className="px-4 py-2.5 text-[#495057]">{l.summary}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <ShippingResiModal
        order={resiOrder}
        initialItems={resiOrder ? itemsByOrder[resiOrder.id] : undefined}
        onClose={() => setResiOrder(null)}
      />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-[#212529] text-white text-xs font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
