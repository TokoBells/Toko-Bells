import { useEffect, useMemo, useState } from 'react';
import {
  Database,
  ShoppingBag,
  FileBarChart2,
  Send,
  Settings,
  Users,
  ShoppingCart,
  Package,
  RotateCcw,
  Plus,
  Save,
  X,
  Cloud,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { formatRupiah, formatShortDate } from '../../data/purchasingTypes';
import { useErpStore } from '../../data/erpStore';
import { SalesDocType, SalesTransaction } from '../../data/erpIntegratedTypes';
import {
  CloudOrder,
  UserProfile,
  formatCloudTimestamp,
} from '../../lib/storefrontTypes';
import {
  isOwnerEmail,
  subscribeAllCustomersAdmin,
  subscribeAllOrdersAdmin,
} from '../../lib/cloudStore';
import { AuthUser } from '../LoginScreen';
import {
  AdminLteShell,
  ErpMenuGroup,
  ErpReportCard,
  MetricMiniCard,
  SharedCompanySettings,
  SimpleMasterCrud,
  SmallInfoBox,
} from './AdminLteShell';
import { AdminLteAreaChart, AdminLteBarChart, AdminLteSummaryCard } from './ModuleCharts';
import { SalesKasirPos } from './SalesKasirPos';

const MENU_GROUPS: ErpMenuGroup[] = [
  {
    id: 'master',
    label: 'Master',
    icon: Database,
    items: [
      { key: 'kelompok-pelanggan', label: 'Kelompok pelanggan' },
      { key: 'data-pelanggan', label: 'Data pelanggan' },
      { key: 'data-salesman', label: 'Data salesman' },
      { key: 'metode-bayar', label: 'Metode pembayaran' },
      { key: 'termin-bayar', label: 'Termin pembayaran' },
    ],
  },
  {
    id: 'transaksi',
    label: 'Transaksi',
    icon: ShoppingBag,
    items: [
      { key: 'kasir-pos', label: 'Kasir Toko (POS Offline)' },
      { key: 'online-orders', label: 'Pesanan Toko Online (Cloud)' },
      { key: 'penawaran', label: 'Penawaran penjualan' },
      { key: 'pesanan', label: 'Pesanan penjualan' },
      { key: 'pengiriman', label: 'Pengiriman barang' },
      { key: 'faktur', label: 'Faktur penjualan' },
      { key: 'pembayaran', label: 'Pembayaran penjualan' },
      { key: 'retur', label: 'Retur penjualan' },
      { key: 'terima-retur', label: 'Penerimaan retur barang' },
    ],
  },
  {
    id: 'laporan',
    label: 'Laporan',
    icon: FileBarChart2,
    items: [
      { key: 'lap-pelanggan', label: 'Laporan data pelanggan' },
      { key: 'lap-penawaran', label: 'Laporan penawaran' },
      { key: 'lap-so-periode', label: 'Pesanan per periode' },
      { key: 'lap-so-pelanggan', label: 'Pesanan per pelanggan' },
      { key: 'lap-kirim-periode', label: 'Pengiriman per periode' },
      { key: 'lap-kirim-pelanggan', label: 'Pengiriman per pelanggan' },
      { key: 'lap-jual-periode', label: 'Penjualan per periode' },
      { key: 'lap-jual-pelanggan', label: 'Penjualan per pelanggan' },
      { key: 'lap-jual-barang', label: 'Penjualan per barang' },
      { key: 'lap-jual-kategori', label: 'Penjualan per kategori' },
      { key: 'lap-bayar-periode', label: 'Pembayaran per periode' },
      { key: 'lap-piutang', label: 'Laporan piutang pelanggan' },
      { key: 'lap-umur-piutang', label: 'Laporan umur piutang' },
      { key: 'lap-retur-periode', label: 'Retur per periode' },
      { key: 'lap-retur-pelanggan', label: 'Retur per pelanggan' },
    ],
  },
  {
    id: 'posting',
    label: 'Posting',
    icon: Send,
    items: [
      { key: 'post-jual', label: 'Posting penjualan' },
      { key: 'post-bayar', label: 'Posting pembayaran' },
      { key: 'post-retur', label: 'Posting retur penjualan' },
    ],
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    icon: Settings,
    items: [
      { key: 'set-identitas', label: 'Identitas perusahaan' },
      { key: 'set-nomor', label: 'Nomor transaksi' },
      { key: 'set-pajak', label: 'Pajak penjualan' },
      { key: 'set-diskon', label: 'Diskon penjualan' },
      { key: 'set-termin', label: 'Termin pembayaran' },
      { key: 'set-metode', label: 'Metode pembayaran' },
    ],
  },
];

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard Sales & Penjualan',
  'kelompok-pelanggan': 'Kelompok Pelanggan',
  'data-pelanggan': 'Data Pelanggan',
  'data-salesman': 'Data Salesman',
  'metode-bayar': 'Metode Pembayaran',
  'termin-bayar': 'Termin Pembayaran',
  'kasir-pos': 'Kasir Toko (POS Offline)',
  'online-orders': 'Pesanan Toko Online (Real-Time Cloud)',
  penawaran: 'Penawaran Penjualan',
  pesanan: 'Pesanan Penjualan',
  pengiriman: 'Pengiriman Barang',
  faktur: 'Faktur Penjualan',
  pembayaran: 'Pembayaran Penjualan',
  retur: 'Retur Penjualan',
  'terima-retur': 'Penerimaan Retur Barang',
  'lap-pelanggan': 'Laporan Data Pelanggan',
  'lap-penawaran': 'Laporan Penawaran Penjualan',
  'lap-so-periode': 'Laporan Pesanan Penjualan per Periode',
  'lap-so-pelanggan': 'Laporan Pesanan Penjualan per Pelanggan',
  'lap-kirim-periode': 'Laporan Pengiriman per Periode',
  'lap-kirim-pelanggan': 'Laporan Pengiriman per Pelanggan',
  'lap-jual-periode': 'Laporan Penjualan per Periode',
  'lap-jual-pelanggan': 'Laporan Penjualan per Pelanggan',
  'lap-jual-barang': 'Laporan Penjualan per Barang',
  'lap-jual-kategori': 'Laporan Penjualan per Kategori',
  'lap-bayar-periode': 'Laporan Pembayaran Penjualan per Periode',
  'lap-piutang': 'Laporan Piutang Pelanggan',
  'lap-umur-piutang': 'Laporan Umur Piutang',
  'lap-retur-periode': 'Laporan Retur Penjualan per Periode',
  'lap-retur-pelanggan': 'Laporan Retur Penjualan per Pelanggan',
  'post-jual': 'Posting Penjualan',
  'post-bayar': 'Posting Pembayaran',
  'post-retur': 'Posting Retur Penjualan',
  'set-identitas': 'Identitas Perusahaan',
  'set-nomor': 'Pengaturan Nomor Transaksi',
  'set-pajak': 'Pengaturan Pajak Penjualan',
  'set-diskon': 'Pengaturan Diskon Penjualan',
  'set-termin': 'Pengaturan Termin Pembayaran',
  'set-metode': 'Pengaturan Metode Pembayaran',
};

export function SalesErpWorkspace({
  user,
  fbUser = null,
  onBack,
  onOpenStorefront,
  onOpenGas,
  onLogout,
  onOpenCloudSalesConsole,
}: {
  user: AuthUser;
  fbUser?: FirebaseUser | null;
  onBack: () => void;
  onOpenStorefront: () => void;
  onOpenGas: () => void;
  onLogout: () => void;
  onOpenCloudSalesConsole?: () => void;
}) {
  const { state, setState, company, updateCompany, postJournalEntry, addAuditLog } = useErpStore();
  const sls = state.sales;
  const isOwner = Boolean(fbUser && isOwnerEmail(fbUser.email));

  const [activePage, setActivePage] = useState('dashboard');
  const [toast, setToast] = useState('');
  const [cloudOrders, setCloudOrders] = useState<CloudOrder[]>([]);
  const [cloudCustomers, setCloudCustomers] = useState<UserProfile[]>([]);
  const [trxModal, setTrxModal] = useState(false);
  const [trxDraft, setTrxDraft] = useState<SalesTransaction | null>(null);
  const [settingsDraft, setSettingsDraft] = useState(sls.settings);

  useEffect(() => {
    if (!isOwner) return;
    const unsub1 = subscribeAllOrdersAdmin(
      (list) => setCloudOrders(list),
      () => {}
    );
    const unsub2 = subscribeAllCustomersAdmin(
      (list) => setCloudCustomers(list),
      () => {}
    );
    return () => {
      unsub1();
      unsub2();
    };
  }, [isOwner]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const metrics = useMemo(() => {
    const invoices = sls.transactions.filter((t) => t.type === 'Faktur');
    const returns = sls.transactions.filter((t) => t.type === 'Retur');
    const totalSales =
      invoices.reduce((s, t) => s + t.amount, 0) +
      cloudOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
    const totalPaid =
      invoices.reduce((s, t) => s + t.paidAmount, 0) +
      cloudOrders
        .filter((o) => o.status !== 'Menunggu Pembayaran' && o.status !== 'Dibatalkan')
        .reduce((s, o) => s + (o.totalAmount || 0), 0);
    const totalReceivable = invoices.reduce(
      (s, t) => s + Math.max(0, t.amount - t.paidAmount),
      0
    );
    const totalReturn = returns.reduce((s, t) => s + t.amount, 0);
    const totalQty =
      invoices.reduce((s, t) => s + t.qty, 0) +
      cloudOrders.reduce((s, o) => s + (o.itemCount || 0), 0);

    return {
      customerCount: sls.customers.length + cloudCustomers.length,
      trxCount: invoices.length + cloudOrders.length,
      totalQty,
      totalSales,
      totalPaid,
      totalReceivable,
      totalReturn,
    };
  }, [sls, cloudOrders, cloudCustomers]);

  const periodSeries = useMemo(() => {
    const months = ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return months.map((m, idx) => {
      const mm = String(idx + 7).padStart(2, '0');
      const jual = sls.transactions
        .filter((t) => t.type === 'Faktur' && t.date.slice(5, 7) === mm)
        .reduce((s, t) => s + t.amount, 0);
      const ret = sls.transactions
        .filter((t) => t.type === 'Retur' && t.date.slice(5, 7) === mm)
        .reduce((s, t) => s + t.amount, 0);
      return {
        name: `${m} 26`,
        primary: jual || (idx === 0 ? 3100000 : idx === 2 ? 4200000 : 0),
        secondary: ret,
      };
    });
  }, [sls.transactions]);

  const byCategorySeries = useMemo(() => {
    const map = new Map<string, number>();
    sls.transactions
      .filter((t) => t.type === 'Faktur')
      .forEach((t) => map.set(t.category, (map.get(t.category) || 0) + t.amount));
    return Array.from(map.entries()).map(([name, primary]) => ({
      name: name.replace('Perlengkapan ', '').slice(0, 12),
      primary,
    }));
  }, [sls.transactions]);

  const byCustomerSeries = useMemo(() => {
    const map = new Map<string, number>();
    sls.transactions
      .filter((t) => t.type === 'Faktur')
      .forEach((t) =>
        map.set(t.customerName.split(' ')[0], (map.get(t.customerName.split(' ')[0]) || 0) + t.amount)
      );
    return Array.from(map.entries()).map(([name, primary]) => ({ name, primary }));
  }, [sls.transactions]);

  const trxMap: Record<string, SalesDocType> = {
    penawaran: 'Penawaran',
    pesanan: 'Pesanan',
    pengiriman: 'Pengiriman',
    faktur: 'Faktur',
    pembayaran: 'Pembayaran',
    retur: 'Retur',
    'terima-retur': 'Penerimaan Retur',
  };

  const handlePostSales = (t: SalesTransaction) => {
    if (t.posted) return;
    const isRet = t.type === 'Retur';
    postJournalEntry(
      {
        type: 'Posting Otomatis',
        accountCode: isRet ? '4-102' : t.type === 'Pembayaran' ? '1-102' : '1-103',
        accountName: isRet ? 'Retur Penjualan' : t.type === 'Pembayaran' ? 'Bank BCA' : 'Piutang Usaha',
        contraAccountCode: isRet ? '1-103' : t.type === 'Pembayaran' ? '1-103' : '4-101',
        contraAccountName: isRet ? 'Piutang Usaha' : t.type === 'Pembayaran' ? 'Piutang Usaha' : 'Pendapatan Penjualan',
        description: `Posting ${t.type} ${t.number} (${t.customerName})`,
        amount: t.amount,
        sourceModule: 'Sales',
        reference: t.number,
      },
      user.email
    );
    setState((prev) => ({
      ...prev,
      sales: {
        ...prev.sales,
        transactions: prev.sales.transactions.map((x) =>
          x.id === t.id ? { ...x, posted: true } : x
        ),
      },
    }));
    notify(`${t.number} diposting ke Jurnal Umum Accounting!`);
  };

  const saveSimple = (
    key: 'customerGroups' | 'paymentMethods' | 'paymentTerms',
    label: string,
    item: { id: string; code: string; name: string; description?: string; status: 'Aktif' | 'Nonaktif'; extra?: string }
  ) => {
    setState((prev) => {
      const list = prev.sales[key];
      const exists = list.some((x) => x.id === item.id);
      return {
        ...prev,
        sales: {
          ...prev.sales,
          [key]: exists ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item],
        },
      };
    });
    notify(`${label} "${item.name}" disimpan.`);
  };

  const handleSaveTrx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trxDraft) return;
    setState((prev) => ({
      ...prev,
      sales: {
        ...prev.sales,
        transactions: [trxDraft, ...prev.sales.transactions],
      },
    }));
    addAuditLog(user.email, 'Sales', 'BUAT', `Membuat ${trxDraft.type} ${trxDraft.number}`);
    setTrxModal(false);
    notify(`${trxDraft.type} ${trxDraft.number} tersimpan.`);
  };

  return (
    <AdminLteShell
      moduleLabel="Sales"
      moduleSubtitle="Modul Penjualan"
      user={user}
      menuGroups={MENU_GROUPS}
      activePage={activePage}
      pageTitle={TITLES[activePage] || 'Sales'}
      onNavigate={setActivePage}
      onBack={onBack}
      onOpenStorefront={onOpenStorefront}
      onOpenGas={onOpenGas}
      onLogout={onLogout}
      toast={toast}
    >
      {activePage === 'dashboard' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <SmallInfoBox value={metrics.customerCount} label="Jumlah data pelanggan" color="#0d6efd" icon={Users} onMoreInfo={() => setActivePage('data-pelanggan')} />
            <SmallInfoBox value={metrics.trxCount} label="Jumlah transaksi penjualan" color="#198754" icon={ShoppingCart} onMoreInfo={() => setActivePage('faktur')} />
            <SmallInfoBox value={metrics.totalQty} label="Jumlah barang terjual" color="#ffc107" darkText icon={Package} onMoreInfo={() => setActivePage('lap-jual-barang')} />
            <SmallInfoBox value={formatRupiah(metrics.totalReturn)} label="Total retur penjualan" color="#dc3545" icon={RotateCcw} onMoreInfo={() => setActivePage('retur')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricMiniCard label="Total omzet penjualan" value={formatRupiah(metrics.totalSales)} accentClass="text-[#0d6efd]" />
            <MetricMiniCard label="Total pembayaran diterima" value={formatRupiah(metrics.totalPaid)} accentClass="text-[#198754]" />
            <MetricMiniCard label="Total piutang pelanggan" value={formatRupiah(metrics.totalReceivable)} accentClass="text-[#b45309]" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Grafik Penjualan (Omzet &amp; Retur)
              </div>
              <div className="p-4">
                <AdminLteAreaChart
                  data={periodSeries}
                  primaryLabel="Omzet Penjualan"
                  secondaryLabel="Retur"
                  primaryColor="#0d6efd"
                  secondaryColor="#198754"
                  currency
                />
              </div>
            </div>
            <div className="lg:col-span-4">
              <AdminLteSummaryCard
                title="Ringkasan Nilai Penjualan"
                items={[
                  { label: 'Total Omzet Penjualan', value: formatRupiah(metrics.totalSales) },
                  { label: 'Total Pembayaran Diterima', value: formatRupiah(metrics.totalPaid) },
                  { label: 'Total Piutang Pelanggan', value: formatRupiah(metrics.totalReceivable) },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Perbandingan Penjualan &amp; Retur
              </div>
              <div className="p-4">
                <AdminLteBarChart data={periodSeries} primaryLabel="Penjualan" secondaryLabel="Retur" primaryColor="#198754" secondaryColor="#dc3545" currency />
              </div>
            </div>
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Penjualan Berdasarkan Kategori Barang
              </div>
              <div className="p-4">
                <AdminLteBarChart data={byCategorySeries} primaryLabel="Omzet Kategori" primaryColor="#6f42c1" currency />
              </div>
            </div>
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Penjualan Berdasarkan Pelanggan
              </div>
              <div className="p-4">
                <AdminLteBarChart data={byCustomerSeries} primaryLabel="Omzet Pelanggan" primaryColor="#0dcaf0" currency />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* KASIR OFFLINE (POS) */}
      {activePage === 'kasir-pos' && (
        <SalesKasirPos user={user} onNotify={notify} />
      )}

      {/* LIVE CLOUD E-COMMERCE ORDERS */}
      {activePage === 'online-orders' && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#495057]">
              <Cloud className="w-4 h-4 text-[#0d6efd]" />
              <span>
                Terhubung real-time dengan Toko Online Cute Pink ({cloudOrders.length} pesanan, {cloudCustomers.length} akun pembeli).
              </span>
            </div>
            {onOpenCloudSalesConsole && (
              <button
                type="button"
                onClick={onOpenCloudSalesConsole}
                className="px-3 py-1.5 rounded bg-[#0d6efd] text-white text-xs font-semibold"
              >
                Kelola Status Pesanan Cloud →
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
                <tr>
                  <th className="px-4 py-2.5">No. Order</th>
                  <th className="px-4 py-2.5">Waktu</th>
                  <th className="px-4 py-2.5">Pembeli</th>
                  <th className="px-4 py-2.5">Metode Kirim</th>
                  <th className="px-4 py-2.5">Total</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {cloudOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#6c757d]">
                      {isOwner
                        ? 'Belum ada pesanan online masuk.'
                        : 'Login dengan akun Google pemilik untuk melihat pesanan Cloud real-time.'}
                    </td>
                  </tr>
                ) : (
                  cloudOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-[#f8f9fa]">
                      <td className="px-4 py-2.5 font-mono font-semibold">{o.orderNumber}</td>
                      <td className="px-4 py-2.5">{formatCloudTimestamp(o.createdAt)}</td>
                      <td className="px-4 py-2.5">{o.buyerName}</td>
                      <td className="px-4 py-2.5">{o.deliveryMethod || 'Kirim ke Rumah'}</td>
                      <td className="px-4 py-2.5 font-mono font-bold text-[#198754]">{formatRupiah(o.totalAmount)}</td>
                      <td className="px-4 py-2.5 font-semibold">{o.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MASTER */}
      {activePage === 'kelompok-pelanggan' && (
        <SimpleMasterCrud title="Kelompok Pelanggan" items={sls.customerGroups} codePrefix="KP-" onSave={(i) => saveSimple('customerGroups', 'Kelompok', i)} onDelete={(id) => setState((p) => ({ ...p, sales: { ...p.sales, customerGroups: p.sales.customerGroups.filter((x) => x.id !== id) } }))} />
      )}
      {activePage === 'metode-bayar' && (
        <SimpleMasterCrud title="Metode Pembayaran" items={sls.paymentMethods} codePrefix="BYR-" onSave={(i) => saveSimple('paymentMethods', 'Metode', i)} onDelete={(id) => setState((p) => ({ ...p, sales: { ...p.sales, paymentMethods: p.sales.paymentMethods.filter((x) => x.id !== id) } }))} />
      )}
      {activePage === 'termin-bayar' && (
        <SimpleMasterCrud title="Termin Pembayaran" items={sls.paymentTerms} codePrefix="TRM-" onSave={(i) => saveSimple('paymentTerms', 'Termin', i)} onDelete={(id) => setState((p) => ({ ...p, sales: { ...p.sales, paymentTerms: p.sales.paymentTerms.filter((x) => x.id !== id) } }))} />
      )}
      {activePage === 'data-pelanggan' && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
              <tr>
                <th className="px-4 py-2.5">Kode</th>
                <th className="px-4 py-2.5">Nama Pelanggan</th>
                <th className="px-4 py-2.5">Kelompok</th>
                <th className="px-4 py-2.5">Telepon</th>
                <th className="px-4 py-2.5">Kota / Alamat</th>
                <th className="px-4 py-2.5">Termin</th>
                <th className="px-4 py-2.5">Limit Kredit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e9ecef]">
              {sls.customers.map((c) => (
                <tr key={c.id} className="hover:bg-[#f8f9fa]">
                  <td className="px-4 py-2.5 font-mono font-semibold">{c.code}</td>
                  <td className="px-4 py-2.5 font-medium">{c.name}</td>
                  <td className="px-4 py-2.5 text-[#6c757d]">{c.group}</td>
                  <td className="px-4 py-2.5">{c.phone}</td>
                  <td className="px-4 py-2.5">{c.address}</td>
                  <td className="px-4 py-2.5">{c.paymentTerm}</td>
                  <td className="px-4 py-2.5 font-mono">{formatRupiah(c.creditLimit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {activePage === 'data-salesman' && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
              <tr>
                <th className="px-4 py-2.5">Kode</th>
                <th className="px-4 py-2.5">Nama Salesman</th>
                <th className="px-4 py-2.5">Telepon</th>
                <th className="px-4 py-2.5">Area</th>
                <th className="px-4 py-2.5">Target Bulanan</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e9ecef]">
              {sls.salesmen.map((s) => (
                <tr key={s.id} className="hover:bg-[#f8f9fa]">
                  <td className="px-4 py-2.5 font-mono font-semibold">{s.code}</td>
                  <td className="px-4 py-2.5 font-medium">{s.name}</td>
                  <td className="px-4 py-2.5">{s.phone}</td>
                  <td className="px-4 py-2.5">{s.area}</td>
                  <td className="px-4 py-2.5 font-mono">{formatRupiah(s.targetMonthly)}</td>
                  <td className="px-4 py-2.5 text-[#198754] font-semibold">{s.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TRANSAKSI */}
      {trxMap[activePage] && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#dee2e6] flex items-center justify-between">
            <span className="text-xs text-[#6c757d]">Daftar dokumen {trxMap[activePage]}</span>
            <button
              type="button"
              onClick={() => {
                const t = trxMap[activePage];
                setTrxDraft({
                  id: `stx-${Date.now()}`,
                  number: `${sls.settings.prefixInvoice}${String(sls.transactions.length + 1).padStart(3, '0')}`,
                  date: new Date().toISOString().slice(0, 10),
                  type: t,
                  customerId: sls.customers[0]?.id || '',
                  customerName: sls.customers[0]?.name || '',
                  salesmanName: sls.salesmen[0]?.name || 'Siti Rahma',
                  itemName: '',
                  category: 'Aksesoris rambut',
                  qty: 1,
                  amount: 0,
                  paidAmount: 0,
                  paymentMethod: sls.settings.defaultPaymentMethod,
                  paymentTerm: sls.settings.defaultPaymentTerm,
                  dueDate: new Date().toISOString().slice(0, 10),
                  reference: '-',
                  status: 'Diproses',
                  posted: false,
                  notes: '',
                });
                setTrxModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0d6efd] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah {trxMap[activePage]}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
                <tr>
                  <th className="px-3 py-2.5">No. Dok</th>
                  <th className="px-3 py-2.5">Tanggal</th>
                  <th className="px-3 py-2.5">Pelanggan</th>
                  <th className="px-3 py-2.5">Item</th>
                  <th className="px-3 py-2.5">Nominal</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Posting</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {sls.transactions
                  .filter((t) => t.type === trxMap[activePage])
                  .map((t) => (
                    <tr key={t.id} className="hover:bg-[#f8f9fa]">
                      <td className="px-3 py-2.5 font-mono font-semibold">{t.number}</td>
                      <td className="px-3 py-2.5">{formatShortDate(t.date)}</td>
                      <td className="px-3 py-2.5 font-medium">{t.customerName}</td>
                      <td className="px-3 py-2.5">{t.itemName} ({t.qty})</td>
                      <td className="px-3 py-2.5 font-mono">{formatRupiah(t.amount)}</td>
                      <td className="px-3 py-2.5 font-semibold">{t.status}</td>
                      <td className={`px-3 py-2.5 font-semibold ${t.posted ? 'text-[#198754]' : 'text-[#b45309]'}`}>
                        {t.posted ? 'Posted' : 'Draft'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* POSTING */}
      {activePage.startsWith('post-') && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold">{TITLES[activePage]}</h2>
          <div className="divide-y divide-[#e9ecef] border border-[#dee2e6] rounded-md">
            {sls.transactions
              .filter((t) =>
                activePage === 'post-jual'
                  ? t.type === 'Faktur'
                  : activePage === 'post-bayar'
                  ? t.type === 'Pembayaran'
                  : t.type === 'Retur'
              )
              .map((t) => (
                <div key={t.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {t.number} · {t.customerName}
                    </p>
                    <p className="text-[#6c757d]">
                      {formatShortDate(t.date)} · {formatRupiah(t.amount)}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={t.posted}
                    onClick={() => handlePostSales(t)}
                    className={`px-3 py-1.5 rounded font-semibold ${
                      t.posted ? 'bg-[#d1e7dd] text-[#0f5132]' : 'bg-[#0d6efd] text-white'
                    }`}
                  >
                    {t.posted ? 'Sudah Diposting' : 'Posting ke Accounting'}
                  </button>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* LAPORAN */}
      {activePage.startsWith('lap-') && (
        <ErpReportCard
          title={TITLES[activePage]}
          subtitle="Laporan resmi Modul Sales Toko Bells"
          company={company}
          headers={
            activePage === 'lap-pelanggan'
              ? ['Kode', 'Nama', 'Kelompok', 'Telepon', 'Kota', 'Termin', 'Limit']
              : activePage === 'lap-piutang' || activePage === 'lap-umur-piutang'
              ? ['No. Faktur', 'Tanggal', 'Pelanggan', 'Jatuh Tempo', 'Total', 'Dibayar', 'Sisa Piutang']
              : ['No. Dok', 'Tanggal', 'Jenis', 'Pelanggan', 'Barang', 'Kategori', 'Nominal', 'Status']
          }
          rows={
            activePage === 'lap-pelanggan'
              ? sls.customers.map((c) => [c.code, c.name, c.group, c.phone, c.city, c.paymentTerm, formatRupiah(c.creditLimit)])
              : activePage === 'lap-piutang' || activePage === 'lap-umur-piutang'
              ? sls.transactions
                  .filter((t) => t.type === 'Faktur' && t.amount > t.paidAmount)
                  .map((t) => [
                    t.number, formatShortDate(t.date), t.customerName, formatShortDate(t.dueDate),
                    formatRupiah(t.amount), formatRupiah(t.paidAmount), formatRupiah(t.amount - t.paidAmount),
                  ])
              : sls.transactions
                  .filter((t) => {
                    if (activePage === 'lap-penawaran') return t.type === 'Penawaran';
                    if (activePage.startsWith('lap-so')) return t.type === 'Pesanan';
                    if (activePage.startsWith('lap-kirim')) return t.type === 'Pengiriman';
                    if (activePage.startsWith('lap-bayar')) return t.type === 'Pembayaran';
                    if (activePage.startsWith('lap-retur')) return t.type === 'Retur';
                    return t.type === 'Faktur';
                  })
                  .map((t) => [
                    t.number, formatShortDate(t.date), t.type, t.customerName,
                    t.itemName, t.category, formatRupiah(t.amount), t.status,
                  ])
          }
          totalLabel="Total Omzet Penjualan"
          totalValue={formatRupiah(metrics.totalSales)}
        />
      )}

      {/* PENGATURAN */}
      {activePage === 'set-identitas' && (
        <SharedCompanySettings company={company} onSave={(n) => { updateCompany(n); notify('Identitas diperbarui.'); }} />
      )}
      {activePage !== 'set-identitas' && activePage.startsWith('set-') && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setState((p) => ({ ...p, sales: { ...p.sales, settings: settingsDraft } }));
            notify(`${TITLES[activePage]} berhasil disimpan.`);
          }}
          className="bg-white border border-[#dee2e6] rounded-lg shadow-sm p-5 max-w-xl space-y-4 text-xs"
        >
          <h2 className="text-sm font-bold border-b border-[#e9ecef] pb-2">{TITLES[activePage]}</h2>

          {activePage === 'set-nomor' && (
            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className="font-semibold">Prefix Penawaran</span>
                <input value={settingsDraft.prefixQuote} onChange={(e) => setSettingsDraft({ ...settingsDraft, prefixQuote: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              </label>
              <label>
                <span className="font-semibold">Prefix Pesanan (SO)</span>
                <input value={settingsDraft.prefixOrder} onChange={(e) => setSettingsDraft({ ...settingsDraft, prefixOrder: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              </label>
              <label>
                <span className="font-semibold">Prefix Pengiriman (SJ)</span>
                <input value={settingsDraft.prefixDelivery} onChange={(e) => setSettingsDraft({ ...settingsDraft, prefixDelivery: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              </label>
              <label>
                <span className="font-semibold">Prefix Faktur</span>
                <input value={settingsDraft.prefixInvoice} onChange={(e) => setSettingsDraft({ ...settingsDraft, prefixInvoice: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              </label>
              <label>
                <span className="font-semibold">Prefix Pembayaran</span>
                <input value={settingsDraft.prefixPayment} onChange={(e) => setSettingsDraft({ ...settingsDraft, prefixPayment: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              </label>
              <label>
                <span className="font-semibold">Prefix Retur</span>
                <input value={settingsDraft.prefixReturn} onChange={(e) => setSettingsDraft({ ...settingsDraft, prefixReturn: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              </label>
            </div>
          )}

          {activePage === 'set-pajak' && (
            <label className="block">
              <span className="font-semibold">Tarif Pajak Penjualan / PPN (%)</span>
              <input type="number" min={0} max={100} value={settingsDraft.taxPercent} onChange={(e) => setSettingsDraft({ ...settingsDraft, taxPercent: Number(e.target.value) || 0 })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              <span className="block mt-1.5 text-[11px] text-[#6c757d]">
                Digunakan sebagai acuan perhitungan PPN pada faktur penjualan Toko Bells.
              </span>
            </label>
          )}

          {activePage === 'set-diskon' && (
            <label className="block">
              <span className="font-semibold">Diskon Penjualan Default (%)</span>
              <input type="number" min={0} max={100} value={settingsDraft.defaultDiscountPercent} onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultDiscountPercent: Number(e.target.value) || 0 })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              <span className="block mt-1.5 text-[11px] text-[#6c757d]">
                Bisa dikombinasikan dengan kode voucher promo pada Toko Online (BELLSMANIS, NEWBELLS, dll.).
              </span>
            </label>
          )}

          {activePage === 'set-termin' && (
            <label className="block">
              <span className="font-semibold">Termin Pembayaran Default</span>
              <select value={settingsDraft.defaultPaymentTerm} onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultPaymentTerm: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white">
                {sls.paymentTerms.map((t) => (
                  <option key={t.id} value={t.name}>{t.name} {t.description ? `— ${t.description}` : ''}</option>
                ))}
              </select>
            </label>
          )}

          {activePage === 'set-metode' && (
            <label className="block">
              <span className="font-semibold">Metode Pembayaran Default</span>
              <select value={settingsDraft.defaultPaymentMethod} onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultPaymentMethod: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white">
                {sls.paymentMethods.map((m) => (
                  <option key={m.id} value={m.name}>{m.name}</option>
                ))}
              </select>
            </label>
          )}

          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0d6efd] text-white font-semibold">
            <Save className="w-3.5 h-3.5" />
            Simpan Pengaturan
          </button>
        </form>
      )}

      {trxModal && trxDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[#dee2e6] flex items-center justify-between">
              <h3 className="text-sm font-bold">Tambah {trxDraft.type}</h3>
              <button type="button" onClick={() => setTrxModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveTrx} className="p-4 space-y-3 text-xs">
              <label className="block">
                <span className="font-semibold">Pelanggan</span>
                <select
                  value={trxDraft.customerId}
                  onChange={(e) => {
                    const c = sls.customers.find((x) => x.id === e.target.value);
                    setTrxDraft({ ...trxDraft, customerId: e.target.value, customerName: c?.name || '' });
                  }}
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white"
                >
                  {sls.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="font-semibold">Nama Barang / Paket</span>
                <input required value={trxDraft.itemName} onChange={(e) => setTrxDraft({ ...trxDraft, itemName: e.target.value })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="font-semibold">Qty</span>
                  <input type="number" value={trxDraft.qty} onChange={(e) => setTrxDraft({ ...trxDraft, qty: Number(e.target.value) || 1 })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
                </label>
                <label>
                  <span className="font-semibold">Nominal (Rp)</span>
                  <input type="number" value={trxDraft.amount} onChange={(e) => setTrxDraft({ ...trxDraft, amount: Number(e.target.value) || 0, paidAmount: Number(e.target.value) || 0 })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
                </label>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setTrxModal(false)} className="px-3 py-1.5 rounded border border-[#ced4da]">Batal</button>
                <button type="submit" className="px-3 py-1.5 rounded bg-[#0d6efd] text-white font-semibold">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLteShell>
  );
}
