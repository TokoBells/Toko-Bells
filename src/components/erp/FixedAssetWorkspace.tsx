import { useMemo, useState } from 'react';
import {
  Database,
  ArrowLeftRight,
  FileBarChart2,
  Send,
  Settings,
  Building2,
  CheckCircle2,
  Tag,
  Trash2,
  Plus,
  Save,
  X,
} from 'lucide-react';
import { formatRupiah, formatShortDate } from '../../data/purchasingTypes';
import { useErpStore } from '../../data/erpStore';
import {
  AssetTrxType,
  FixedAsset,
  calcAssetDepreciation,
} from '../../data/erpIntegratedTypes';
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

const MENU_GROUPS: ErpMenuGroup[] = [
  {
    id: 'master',
    label: 'Master',
    icon: Database,
    items: [
      { key: 'kategori', label: 'Kategori aset' },
      { key: 'merek', label: 'Merek aset' },
      { key: 'data-aset', label: 'Data aset' },
      { key: 'lokasi', label: 'Lokasi aset' },
      { key: 'kondisi', label: 'Kondisi aset' },
      { key: 'metode', label: 'Metode penyusutan' },
      { key: 'pemasok-aset', label: 'Data pemasok aset (Purchasing)' },
    ],
  },
  {
    id: 'transaksi',
    label: 'Transaksi',
    icon: ArrowLeftRight,
    items: [
      { key: 'pembelian', label: 'Pembelian aset' },
      { key: 'penjualan', label: 'Penjualan aset' },
      { key: 'penghapusan', label: 'Penghapusan aset' },
      { key: 'pemindahan', label: 'Pemindahan lokasi aset' },
      { key: 'perubahan-kondisi', label: 'Perubahan kondisi aset' },
    ],
  },
  {
    id: 'laporan',
    label: 'Laporan',
    icon: FileBarChart2,
    items: [
      { key: 'lap-data', label: 'Laporan data aset' },
      { key: 'lap-beli', label: 'Laporan pembelian aset' },
      { key: 'lap-jual', label: 'Laporan penjualan aset' },
      { key: 'lap-hapus', label: 'Laporan penghapusan aset' },
      { key: 'lap-kategori', label: 'Aset per kategori' },
      { key: 'lap-perolehan', label: 'Laporan nilai perolehan' },
      { key: 'lap-akumulasi', label: 'Laporan akumulasi penyusutan' },
      { key: 'lap-nilai-buku', label: 'Laporan nilai buku aset' },
      { key: 'lap-riwayat', label: 'Laporan riwayat perubahan' },
    ],
  },
  {
    id: 'posting',
    label: 'Posting',
    icon: Send,
    items: [
      { key: 'post-beli', label: 'Posting pembelian aset' },
      { key: 'post-jual', label: 'Posting penjualan aset' },
      { key: 'post-hapus', label: 'Posting penghapusan aset' },
      { key: 'post-susut', label: 'Posting penyusutan aset' },
    ],
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    icon: Settings,
    items: [
      { key: 'set-identitas', label: 'Identitas perusahaan' },
      { key: 'set-nomor', label: 'Nomor transaksi' },
      { key: 'set-metode', label: 'Metode penyusutan' },
      { key: 'set-umur', label: 'Umur manfaat aset' },
      { key: 'set-residu', label: 'Nilai residu' },
      { key: 'set-periode', label: 'Periode penyusutan' },
    ],
  },
];

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard Aktiva Tetap',
  kategori: 'Kategori Aset',
  merek: 'Merek Aset',
  'data-aset': 'Data Aset Tetap',
  lokasi: 'Lokasi Aset',
  kondisi: 'Kondisi Aset',
  metode: 'Metode Penyusutan',
  'pemasok-aset': 'Data Pemasok Aset (Integrasi Purchasing)',
  pembelian: 'Pembelian Aset',
  penjualan: 'Penjualan Aset',
  penghapusan: 'Penghapusan Aset',
  pemindahan: 'Pemindahan Lokasi Aset',
  'perubahan-kondisi': 'Perubahan Kondisi Aset',
  'lap-data': 'Laporan Data Aset',
  'lap-beli': 'Laporan Pembelian Aset',
  'lap-jual': 'Laporan Penjualan Aset',
  'lap-hapus': 'Laporan Penghapusan Aset',
  'lap-kategori': 'Laporan Aset per Kategori',
  'lap-perolehan': 'Laporan Nilai Perolehan Aset',
  'lap-akumulasi': 'Laporan Akumulasi Penyusutan',
  'lap-nilai-buku': 'Laporan Nilai Buku Aset',
  'lap-riwayat': 'Laporan Riwayat Perubahan Aset',
  'post-beli': 'Posting Pembelian Aset',
  'post-jual': 'Posting Penjualan Aset',
  'post-hapus': 'Posting Penghapusan Aset',
  'post-susut': 'Posting Penyusutan Aset',
  'set-identitas': 'Identitas Perusahaan',
  'set-nomor': 'Pengaturan Nomor Transaksi',
  'set-metode': 'Pengaturan Metode Penyusutan',
  'set-umur': 'Pengaturan Umur Manfaat Aset',
  'set-residu': 'Pengaturan Nilai Residu',
  'set-periode': 'Pengaturan Periode Penyusutan',
};

export function FixedAssetWorkspace({
  user,
  onBack,
  onOpenStorefront,
  onOpenGas,
  onLogout,
}: {
  user: AuthUser;
  onBack: () => void;
  onOpenStorefront: () => void;
  onOpenGas: () => void;
  onLogout: () => void;
}) {
  const { state, setState, purchasing, company, updateCompany, postJournalEntry, addAuditLog } =
    useErpStore();
  const fa = state.fixedAsset;

  const [activePage, setActivePage] = useState('dashboard');
  const [toast, setToast] = useState('');
  const [assetModal, setAssetModal] = useState(false);
  const [assetDraft, setAssetDraft] = useState<FixedAsset | null>(null);
  const [settingsDraft, setSettingsDraft] = useState(fa.settings);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const summary = useMemo(() => {
    let totalCost = 0;
    let totalAcc = 0;
    let totalBook = 0;
    let monthlyTotal = 0;
    const nearing: (FixedAsset & { remainingMonths: number; bookValue: number })[] = [];

    fa.assets.forEach((a) => {
      const d = calcAssetDepreciation(a);
      if (a.status !== 'Dihapuskan') {
        totalCost += a.acquireCost;
        totalAcc += d.accumulated;
        totalBook += d.bookValue;
      }
      if (a.status === 'Aktif') monthlyTotal += d.monthlyDep;
      if (d.nearingEnd) nearing.push({ ...a, remainingMonths: d.remainingMonths, bookValue: d.bookValue });
    });

    return {
      total: fa.assets.length,
      active: fa.assets.filter((a) => a.status === 'Aktif').length,
      sold: fa.assets.filter((a) => a.status === 'Dijual').length,
      disposed: fa.assets.filter((a) => a.status === 'Dihapuskan').length,
      totalCost,
      totalAcc,
      totalBook,
      monthlyTotal,
      nearing,
    };
  }, [fa.assets]);

  const purchaseChart = useMemo(
    () => [
      { name: 'Jul 26', primary: 2400000 },
      { name: 'Agu 26', primary: 0 },
      { name: 'Sep 26', primary: 3500000 },
      { name: 'Okt 26', primary: 0 },
      { name: 'Nov 26', primary: 1800000 },
      { name: 'Des 26', primary: 0 },
    ],
    []
  );

  const depChart = useMemo(
    () =>
      ['Jul 26', 'Agu 26', 'Sep 26', 'Okt 26', 'Nov 26', 'Des 26'].map((name) => ({
        name,
        primary: summary.monthlyTotal,
      })),
    [summary.monthlyTotal]
  );

  const saveSimple = (
    key: 'categories' | 'brands' | 'locations' | 'conditions' | 'methods',
    label: string,
    item: { id: string; code: string; name: string; description?: string; status: 'Aktif' | 'Nonaktif'; extra?: string }
  ) => {
    setState((prev) => {
      const list = prev.fixedAsset[key];
      const exists = list.some((x) => x.id === item.id);
      return {
        ...prev,
        fixedAsset: {
          ...prev.fixedAsset,
          [key]: exists ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item],
        },
      };
    });
    notify(`${label} "${item.name}" tersimpan.`);
  };

  const handleSaveAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetDraft || !assetDraft.name.trim()) return;
    setState((prev) => {
      const exists = prev.fixedAsset.assets.some((a) => a.id === assetDraft.id);
      return {
        ...prev,
        fixedAsset: {
          ...prev.fixedAsset,
          assets: exists
            ? prev.fixedAsset.assets.map((a) => (a.id === assetDraft.id ? assetDraft : a))
            : [assetDraft, ...prev.fixedAsset.assets],
        },
      };
    });
    addAuditLog(user.email, 'Fixed Asset', 'UBAH', `Simpan data aset ${assetDraft.name}`);
    setAssetModal(false);
    notify(`Aset "${assetDraft.name}" berhasil disimpan.`);
  };

  const handlePostTrx = (trxId: string) => {
    const trx = fa.transactions.find((t) => t.id === trxId);
    if (!trx || trx.posted) return;
    const isBuy = trx.type === 'Pembelian';
    postJournalEntry(
      {
        type: 'Posting Otomatis',
        accountCode: isBuy ? '1-201' : '1-102',
        accountName: isBuy ? 'Aktiva Tetap' : 'Bank BCA Toko Bells',
        contraAccountCode: isBuy ? '1-102' : '1-201',
        contraAccountName: isBuy ? 'Bank BCA Toko Bells' : 'Aktiva Tetap',
        description: `Posting ${trx.type} Aset: ${trx.assetName} (${trx.number})`,
        amount: trx.amount || 0,
        sourceModule: 'Fixed Asset',
        reference: trx.number,
      },
      user.email
    );
    setState((prev) => ({
      ...prev,
      fixedAsset: {
        ...prev.fixedAsset,
        transactions: prev.fixedAsset.transactions.map((t) =>
          t.id === trxId ? { ...t, posted: true } : t
        ),
      },
    }));
    notify(`${trx.number} berhasil diposting ke Jurnal Umum Accounting.`);
  };

  const handlePostMonthlyDepreciation = () => {
    const period = state.accounting.settings.activePeriod;
    if (fa.depreciationPostedPeriods.includes(period)) {
      notify(`Penyusutan periode ${period} sudah pernah diposting.`);
      return;
    }
    postJournalEntry(
      {
        type: 'Posting Otomatis',
        accountCode: '5-103',
        accountName: 'Beban Penyusutan Aktiva Tetap',
        contraAccountCode: '1-202',
        contraAccountName: 'Akumulasi Penyusutan Aktiva Tetap',
        description: `Penyusutan Aktiva Tetap Periode ${period}`,
        amount: summary.monthlyTotal,
        sourceModule: 'Fixed Asset',
        reference: `DEP-${period}`,
      },
      user.email
    );
    setState((prev) => ({
      ...prev,
      fixedAsset: {
        ...prev.fixedAsset,
        depreciationPostedPeriods: [...prev.fixedAsset.depreciationPostedPeriods, period],
      },
    }));
    notify(`Penyusutan ${period} (${formatRupiah(summary.monthlyTotal)}) diposting ke Accounting!`);
  };

  const trxMap: Record<string, AssetTrxType> = {
    pembelian: 'Pembelian',
    penjualan: 'Penjualan',
    penghapusan: 'Penghapusan',
    pemindahan: 'Pemindahan Lokasi',
    'perubahan-kondisi': 'Perubahan Kondisi',
  };

  return (
    <AdminLteShell
      moduleLabel="Fixed Asset"
      moduleSubtitle="Modul Aktiva Tetap"
      user={user}
      menuGroups={MENU_GROUPS}
      activePage={activePage}
      pageTitle={TITLES[activePage] || 'Fixed Asset'}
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
            <SmallInfoBox value={summary.total} label="Jumlah data aset tetap" color="#0d6efd" icon={Building2} onMoreInfo={() => setActivePage('data-aset')} />
            <SmallInfoBox value={summary.active} label="Jumlah aset aktif" color="#198754" icon={CheckCircle2} onMoreInfo={() => setActivePage('data-aset')} />
            <SmallInfoBox value={summary.sold} label="Aset sudah dijual" color="#ffc107" darkText icon={Tag} onMoreInfo={() => setActivePage('penjualan')} />
            <SmallInfoBox value={summary.disposed} label="Aset sudah dihapuskan" color="#dc3545" icon={Trash2} onMoreInfo={() => setActivePage('penghapusan')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricMiniCard label="Total nilai perolehan aset" value={formatRupiah(summary.totalCost)} accentClass="text-[#0d6efd]" />
            <MetricMiniCard label="Total akumulasi penyusutan" value={formatRupiah(summary.totalAcc)} accentClass="text-[#dc3545]" />
            <MetricMiniCard label="Total nilai buku aset" value={formatRupiah(summary.totalBook)} accentClass="text-[#198754]" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Grafik Pembelian &amp; Penyusutan Aset per Periode
              </div>
              <div className="p-4">
                <AdminLteAreaChart
                  data={depChart.map((d, i) => ({
                    name: d.name,
                    primary: purchaseChart[i]?.primary || 0,
                    secondary: d.primary,
                  }))}
                  primaryLabel="Pembelian Aset"
                  secondaryLabel="Penyusutan"
                  primaryColor="#0d6efd"
                  secondaryColor="#198754"
                  currency
                />
              </div>
            </div>
            <div className="lg:col-span-4">
              <AdminLteSummaryCard
                title="Ringkasan Nilai Aset Tetap"
                items={[
                  { label: 'Total Nilai Perolehan', value: formatRupiah(summary.totalCost) },
                  { label: 'Total Akumulasi Penyusutan', value: formatRupiah(summary.totalAcc) },
                  { label: 'Total Nilai Buku Aset', value: formatRupiah(summary.totalBook) },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Grafik Pembelian Aset per Periode
              </div>
              <div className="p-4">
                <AdminLteBarChart data={purchaseChart} primaryLabel="Pembelian Aset" primaryColor="#0d6efd" currency />
              </div>
            </div>
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Grafik Penyusutan Aset per Periode
              </div>
              <div className="p-4">
                <AdminLteAreaChart data={depChart} primaryLabel="Beban Penyusutan" primaryColor="#dc3545" currency />
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
              Daftar Aset Mendekati Akhir Masa Manfaat (≤ 6 bulan)
            </div>
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
                <tr>
                  <th className="px-4 py-2.5">Kode</th>
                  <th className="px-4 py-2.5">Nama Aset</th>
                  <th className="px-4 py-2.5">Lokasi</th>
                  <th className="px-4 py-2.5">Sisa Umur</th>
                  <th className="px-4 py-2.5">Nilai Buku</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {summary.nearing.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-[#6c757d]">
                      Tidak ada aset yang mendekati akhir masa manfaat.
                    </td>
                  </tr>
                ) : (
                  summary.nearing.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-2.5 font-mono font-semibold">{a.code}</td>
                      <td className="px-4 py-2.5 font-medium">{a.name}</td>
                      <td className="px-4 py-2.5 text-[#6c757d]">{a.location}</td>
                      <td className="px-4 py-2.5 text-[#dc3545] font-semibold">{a.remainingMonths} bulan</td>
                      <td className="px-4 py-2.5 font-mono">{formatRupiah(a.bookValue)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MASTER */}
      {activePage === 'kategori' && (
        <SimpleMasterCrud title="Kategori Aset" items={fa.categories} codePrefix="KAT-A" onSave={(i) => saveSimple('categories', 'Kategori Aset', i)} onDelete={(id) => setState((p) => ({ ...p, fixedAsset: { ...p.fixedAsset, categories: p.fixedAsset.categories.filter((x) => x.id !== id) } }))} />
      )}
      {activePage === 'merek' && (
        <SimpleMasterCrud title="Merek Aset" items={fa.brands} codePrefix="MRK-A" onSave={(i) => saveSimple('brands', 'Merek Aset', i)} onDelete={(id) => setState((p) => ({ ...p, fixedAsset: { ...p.fixedAsset, brands: p.fixedAsset.brands.filter((x) => x.id !== id) } }))} />
      )}
      {activePage === 'lokasi' && (
        <SimpleMasterCrud title="Lokasi Aset" items={fa.locations} codePrefix="LOK-A" onSave={(i) => saveSimple('locations', 'Lokasi Aset', i)} onDelete={(id) => setState((p) => ({ ...p, fixedAsset: { ...p.fixedAsset, locations: p.fixedAsset.locations.filter((x) => x.id !== id) } }))} />
      )}
      {activePage === 'kondisi' && (
        <SimpleMasterCrud title="Kondisi Aset" items={fa.conditions} codePrefix="KND-" onSave={(i) => saveSimple('conditions', 'Kondisi Aset', i)} onDelete={(id) => setState((p) => ({ ...p, fixedAsset: { ...p.fixedAsset, conditions: p.fixedAsset.conditions.filter((x) => x.id !== id) } }))} />
      )}
      {activePage === 'metode' && (
        <SimpleMasterCrud title="Metode Penyusutan" items={fa.methods} codePrefix="MTD-" onSave={(i) => saveSimple('methods', 'Metode', i)} onDelete={(id) => setState((p) => ({ ...p, fixedAsset: { ...p.fixedAsset, methods: p.fixedAsset.methods.filter((x) => x.id !== id) } }))} />
      )}
      {activePage === 'pemasok-aset' && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#dee2e6] text-xs text-[#6c757d]">
            Terintegrasi langsung dengan <strong className="text-[#212529]">Data Pemasok Modul Purchasing</strong> ({purchasing.suppliers.length} pemasok aktif).
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
                <tr>
                  <th className="px-4 py-2.5">Kode</th>
                  <th className="px-4 py-2.5">Nama Pemasok</th>
                  <th className="px-4 py-2.5">PIC</th>
                  <th className="px-4 py-2.5">Telepon</th>
                  <th className="px-4 py-2.5">Email</th>
                  <th className="px-4 py-2.5">Termin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {purchasing.suppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-[#f8f9fa]">
                    <td className="px-4 py-2.5 font-mono font-semibold">{s.code}</td>
                    <td className="px-4 py-2.5 font-medium">{s.name}</td>
                    <td className="px-4 py-2.5">{s.pic}</td>
                    <td className="px-4 py-2.5">{s.phone}</td>
                    <td className="px-4 py-2.5">{s.email}</td>
                    <td className="px-4 py-2.5">{s.paymentTerms}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {activePage === 'data-aset' && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#dee2e6] flex items-center justify-between">
            <span className="text-xs text-[#6c757d]">{fa.assets.length} aset terdaftar</span>
            <button
              type="button"
              onClick={() => {
                setAssetDraft({
                  id: `ast-${Date.now()}`,
                  code: `AST-2026-${String(fa.assets.length + 1).padStart(3, '0')}`,
                  name: '',
                  category: fa.categories[0]?.name || 'Perlengkapan Toko',
                  brand: fa.brands[0]?.name || 'Lenovo',
                  location: fa.locations[0]?.name || 'Area Display Utama',
                  condition: 'Baik',
                  method: fa.settings.defaultMethod,
                  supplierName: purchasing.suppliers[0]?.name || '-',
                  acquireDate: new Date().toISOString().slice(0, 10),
                  acquireCost: 0,
                  residualValue: 0,
                  usefulLifeMonths: fa.settings.defaultUsefulLifeMonths,
                  elapsedMonths: 0,
                  status: 'Aktif',
                });
                setAssetModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[#0d6efd] text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Aset
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
                <tr>
                  <th className="px-3 py-2.5">Kode</th>
                  <th className="px-3 py-2.5">Nama Aset</th>
                  <th className="px-3 py-2.5">Kategori</th>
                  <th className="px-3 py-2.5">Lokasi</th>
                  <th className="px-3 py-2.5">Nilai Perolehan</th>
                  <th className="px-3 py-2.5">Nilai Buku</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {fa.assets.map((a) => {
                  const d = calcAssetDepreciation(a);
                  return (
                    <tr key={a.id} className="hover:bg-[#f8f9fa]">
                      <td className="px-3 py-2.5 font-mono font-semibold">{a.code}</td>
                      <td className="px-3 py-2.5 font-medium">{a.name}</td>
                      <td className="px-3 py-2.5 text-[#6c757d]">{a.category}</td>
                      <td className="px-3 py-2.5 text-[#6c757d]">{a.location}</td>
                      <td className="px-3 py-2.5 font-mono">{formatRupiah(a.acquireCost)}</td>
                      <td className="px-3 py-2.5 font-mono font-semibold text-[#198754]">{formatRupiah(d.bookValue)}</td>
                      <td className="px-3 py-2.5 font-semibold">{a.status}</td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setAssetDraft({ ...a });
                            setAssetModal(true);
                          }}
                          className="px-2 py-1 text-[11px] rounded bg-[#ffc107] text-[#212529] font-medium"
                        >
                          Ubah
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TRANSAKSI */}
      {trxMap[activePage] && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
                <tr>
                  <th className="px-4 py-2.5">No. Dokumen</th>
                  <th className="px-4 py-2.5">Tanggal</th>
                  <th className="px-4 py-2.5">Aset</th>
                  <th className="px-4 py-2.5">Nilai</th>
                  <th className="px-4 py-2.5">Perubahan</th>
                  <th className="px-4 py-2.5">Status Posting</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {fa.transactions.filter((t) => t.type === trxMap[activePage]).length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#6c757d]">
                      Belum ada transaksi {trxMap[activePage].toLowerCase()}.
                    </td>
                  </tr>
                ) : (
                  fa.transactions
                    .filter((t) => t.type === trxMap[activePage])
                    .map((t) => (
                      <tr key={t.id} className="hover:bg-[#f8f9fa]">
                        <td className="px-4 py-2.5 font-mono font-semibold">{t.number}</td>
                        <td className="px-4 py-2.5">{formatShortDate(t.date)}</td>
                        <td className="px-4 py-2.5 font-medium">{t.assetName}</td>
                        <td className="px-4 py-2.5 font-mono">{t.amount > 0 ? formatRupiah(t.amount) : '-'}</td>
                        <td className="px-4 py-2.5 text-[#6c757d]">{t.fromValue} → {t.toValue}</td>
                        <td className={`px-4 py-2.5 font-semibold ${t.posted ? 'text-[#198754]' : 'text-[#b45309]'}`}>
                          {t.posted ? 'Posted' : 'Belum Posting'}
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* POSTING */}
      {activePage.startsWith('post-') && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm p-5 space-y-4 text-xs">
          <h2 className="text-sm font-bold text-[#212529]">{TITLES[activePage]}</h2>
          {activePage === 'post-susut' ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-md bg-[#f8f9fa] border border-[#dee2e6] p-4">
              <div>
                <p className="font-semibold text-[#212529]">
                  Periode Aktif: {state.accounting.settings.activePeriod}
                </p>
                <p className="text-[#6c757d] mt-0.5">
                  Total beban penyusutan bulanan: <strong className="font-mono text-[#dc3545]">{formatRupiah(summary.monthlyTotal)}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={handlePostMonthlyDepreciation}
                className="px-4 py-2 rounded bg-[#0d6efd] hover:bg-[#0b5ed7] text-white font-semibold"
              >
                Posting Penyusutan ke Accounting
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#e9ecef] border border-[#dee2e6] rounded-md">
              {fa.transactions
                .filter((t) =>
                  activePage === 'post-beli'
                    ? t.type === 'Pembelian'
                    : activePage === 'post-jual'
                    ? t.type === 'Penjualan'
                    : t.type === 'Penghapusan'
                )
                .map((t) => (
                  <div key={t.id} className="p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#212529]">
                        {t.number} · {t.assetName}
                      </p>
                      <p className="text-[#6c757d]">
                        {formatShortDate(t.date)} · {formatRupiah(t.amount)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={t.posted}
                      onClick={() => handlePostTrx(t.id)}
                      className={`px-3 py-1.5 rounded font-semibold ${
                        t.posted
                          ? 'bg-[#d1e7dd] text-[#0f5132]'
                          : 'bg-[#0d6efd] hover:bg-[#0b5ed7] text-white'
                      }`}
                    >
                      {t.posted ? 'Sudah Diposting' : 'Posting Sekarang'}
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* LAPORAN */}
      {activePage.startsWith('lap-') && (
        <ErpReportCard
          title={TITLES[activePage]}
          subtitle="Laporan resmi Aktiva Tetap Toko Bells"
          company={company}
          headers={
            activePage === 'lap-riwayat'
              ? ['No. Dok', 'Tanggal', 'Jenis', 'Aset', 'Perubahan', 'Nilai', 'Status Posting']
              : ['Kode', 'Nama Aset', 'Kategori', 'Tgl Perolehan', 'Nilai Perolehan', 'Akum. Penyusutan', 'Nilai Buku', 'Status']
          }
          rows={
            activePage === 'lap-riwayat'
              ? fa.transactions.map((t) => [
                  t.number, formatShortDate(t.date), t.type, t.assetName,
                  `${t.fromValue} → ${t.toValue}`, formatRupiah(t.amount), t.posted ? 'Posted' : 'Draft',
                ])
              : fa.assets.map((a) => {
                  const d = calcAssetDepreciation(a);
                  return [
                    a.code, a.name, a.category, formatShortDate(a.acquireDate),
                    formatRupiah(a.acquireCost), formatRupiah(d.accumulated), formatRupiah(d.bookValue), a.status,
                  ];
                })
          }
          totalLabel={`Total Nilai Buku`}
          totalValue={formatRupiah(summary.totalBook)}
        />
      )}

      {/* PENGATURAN */}
      {activePage === 'set-identitas' && (
        <SharedCompanySettings
          company={company}
          onSave={(next) => {
            updateCompany(next);
            notify('Identitas perusahaan diperbarui.');
          }}
        />
      )}
      {activePage !== 'set-identitas' && activePage.startsWith('set-') && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setState((p) => ({ ...p, fixedAsset: { ...p.fixedAsset, settings: settingsDraft } }));
            notify(`${TITLES[activePage]} berhasil disimpan.`);
          }}
          className="bg-white border border-[#dee2e6] rounded-lg shadow-sm p-5 max-w-xl space-y-4 text-xs"
        >
          <h2 className="text-sm font-bold border-b border-[#e9ecef] pb-2">{TITLES[activePage]}</h2>

          {activePage === 'set-nomor' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label>
                <span className="font-semibold">Prefix Pembelian</span>
                <input value={settingsDraft.trxPrefixBuy} onChange={(e) => setSettingsDraft({ ...settingsDraft, trxPrefixBuy: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              </label>
              <label>
                <span className="font-semibold">Prefix Penjualan</span>
                <input value={settingsDraft.trxPrefixSell} onChange={(e) => setSettingsDraft({ ...settingsDraft, trxPrefixSell: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              </label>
              <label>
                <span className="font-semibold">Prefix Penghapusan</span>
                <input value={settingsDraft.trxPrefixDisp} onChange={(e) => setSettingsDraft({ ...settingsDraft, trxPrefixDisp: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              </label>
            </div>
          )}

          {activePage === 'set-metode' && (
            <label className="block">
              <span className="font-semibold">Metode Penyusutan Default</span>
              <select value={settingsDraft.defaultMethod} onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultMethod: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white">
                {fa.methods.map((m) => (
                  <option key={m.id} value={m.name}>{m.name}</option>
                ))}
              </select>
              <span className="block mt-1.5 text-[11px] text-[#6c757d]">
                Metode ini otomatis dipakai saat mendaftarkan aset tetap baru Toko Bells.
              </span>
            </label>
          )}

          {activePage === 'set-umur' && (
            <label className="block">
              <span className="font-semibold">Umur Manfaat Default (bulan)</span>
              <input type="number" min={1} value={settingsDraft.defaultUsefulLifeMonths} onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultUsefulLifeMonths: Number(e.target.value) || 12 })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              <span className="block mt-1.5 text-[11px] text-[#6c757d]">
                Setara dengan {(settingsDraft.defaultUsefulLifeMonths / 12).toFixed(1)} tahun masa pakai.
              </span>
            </label>
          )}

          {activePage === 'set-residu' && (
            <label className="block">
              <span className="font-semibold">Nilai Residu Default (%)</span>
              <input type="number" min={0} max={100} value={settingsDraft.defaultResidualPercent} onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultResidualPercent: Number(e.target.value) || 0 })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              <span className="block mt-1.5 text-[11px] text-[#6c757d]">
                Persentase nilai sisa dari harga perolehan saat masa manfaat aset selesai.
              </span>
            </label>
          )}

          {activePage === 'set-periode' && (
            <label className="block">
              <span className="font-semibold">Periode Perhitungan Penyusutan</span>
              <select value={settingsDraft.depreciationPeriod} onChange={(e) => setSettingsDraft({ ...settingsDraft, depreciationPeriod: e.target.value as 'Bulanan' | 'Tahunan' })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white">
                <option value="Bulanan">Bulanan (Otomatis tiap akhir bulan)</option>
                <option value="Tahunan">Tahunan (Sekali tiap akhir tahun buku)</option>
              </select>
            </label>
          )}

          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0d6efd] text-white font-semibold">
            <Save className="w-3.5 h-3.5" />
            Simpan Pengaturan
          </button>
        </form>
      )}

      {assetModal && assetDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-4 py-3 border-b border-[#dee2e6] flex items-center justify-between">
              <h3 className="text-sm font-bold">Form Data Aset</h3>
              <button type="button" onClick={() => setAssetModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveAsset} className="p-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="font-semibold">Kode Aset</span>
                  <input required value={assetDraft.code} onChange={(e) => setAssetDraft({ ...assetDraft, code: e.target.value })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
                </label>
                <label>
                  <span className="font-semibold">Status</span>
                  <select value={assetDraft.status} onChange={(e) => setAssetDraft({ ...assetDraft, status: e.target.value as FixedAsset['status'] })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white">
                    <option value="Aktif">Aktif</option>
                    <option value="Dijual">Dijual</option>
                    <option value="Dihapuskan">Dihapuskan</option>
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="font-semibold">Nama Aset</span>
                <input required value={assetDraft.name} onChange={(e) => setAssetDraft({ ...assetDraft, name: e.target.value })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="font-semibold">Nilai Perolehan (Rp)</span>
                  <input type="number" value={assetDraft.acquireCost} onChange={(e) => setAssetDraft({ ...assetDraft, acquireCost: Number(e.target.value) || 0 })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
                </label>
                <label>
                  <span className="font-semibold">Nilai Residu (Rp)</span>
                  <input type="number" value={assetDraft.residualValue} onChange={(e) => setAssetDraft({ ...assetDraft, residualValue: Number(e.target.value) || 0 })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
                </label>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setAssetModal(false)} className="px-3 py-1.5 rounded border border-[#ced4da]">Batal</button>
                <button type="submit" className="px-3 py-1.5 rounded bg-[#0d6efd] text-white font-semibold">Simpan Aset</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLteShell>
  );
}
