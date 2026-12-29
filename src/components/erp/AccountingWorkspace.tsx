import { useMemo, useState } from 'react';
import {
  Database,
  BookOpen,
  FileBarChart2,
  Send,
  Settings,
  Wallet,
  TrendingUp,
  TrendingDown,
  Scale,
  Plus,
  Save,
  X,
} from 'lucide-react';
import {
  calcPoTotals,
  calcReceiptTotal,
  calcReturnTotal,
  formatRupiah,
  formatShortDate,
} from '../../data/purchasingTypes';
import { useErpStore } from '../../data/erpStore';
import { JournalType, calcAssetDepreciation } from '../../data/erpIntegratedTypes';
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
      { key: 'kelompok-akun', label: 'Kelompok akun' },
      { key: 'coa', label: 'Data akun (COA)' },
      { key: 'kas', label: 'Data kas' },
      { key: 'bank', label: 'Data bank' },
      { key: 'pajak', label: 'Data pajak' },
      { key: 'mata-uang', label: 'Data mata uang' },
      { key: 'periode', label: 'Periode akuntansi' },
      { key: 'cost-center', label: 'Pusat biaya (Cost Center)' },
    ],
  },
  {
    id: 'transaksi',
    label: 'Transaksi',
    icon: BookOpen,
    items: [
      { key: 'jurnal-umum', label: 'Jurnal umum' },
      { key: 'kas-masuk', label: 'Penerimaan kas' },
      { key: 'kas-keluar', label: 'Pengeluaran kas' },
      { key: 'transfer-kas', label: 'Transfer kas & bank' },
      { key: 'bayar-utang', label: 'Pembayaran utang pemasok' },
      { key: 'terima-piutang', label: 'Penerimaan piutang' },
      { key: 'penyesuaian', label: 'Penyesuaian jurnal' },
      { key: 'rekonsiliasi', label: 'Rekonsiliasi bank' },
      { key: 'saldo-awal', label: 'Pencatatan saldo awal' },
    ],
  },
  {
    id: 'laporan',
    label: 'Laporan',
    icon: FileBarChart2,
    items: [
      { key: 'lap-coa', label: 'Daftar akun perkiraan' },
      { key: 'lap-jurnal', label: 'Jurnal umum per periode' },
      { key: 'lap-buku-besar', label: 'Buku besar per akun' },
      { key: 'lap-neraca-saldo', label: 'Neraca saldo' },
      { key: 'lap-laba-rugi', label: 'Laporan laba rugi' },
      { key: 'lap-neraca', label: 'Posisi keuangan (Neraca)' },
      { key: 'lap-arus-kas', label: 'Laporan arus kas' },
      { key: 'lap-piutang', label: 'Laporan piutang pelanggan' },
      { key: 'lap-utang', label: 'Laporan utang pemasok' },
      { key: 'lap-kas-masuk', label: 'Laporan penerimaan kas' },
      { key: 'lap-kas-keluar', label: 'Laporan pengeluaran kas' },
      { key: 'lap-modal', label: 'Laporan perubahan modal' },
      { key: 'lap-biaya', label: 'Laporan biaya operasional' },
      { key: 'lap-saldo-kas', label: 'Saldo kas & bank' },
    ],
  },
  {
    id: 'posting',
    label: 'Posting',
    icon: Send,
    items: [
      { key: 'post-beli', label: 'Posting pembelian' },
      { key: 'post-jual', label: 'Posting penjualan' },
      { key: 'post-terima-jual', label: 'Posting penerimaan penjualan' },
      { key: 'post-bayar-beli', label: 'Posting pembayaran pembelian' },
      { key: 'post-retur-beli', label: 'Posting retur pembelian' },
      { key: 'post-retur-jual', label: 'Posting retur penjualan' },
      { key: 'post-susut', label: 'Posting penyusutan aset' },
      { key: 'post-gaji', label: 'Posting penggajian' },
      { key: 'post-sesuai', label: 'Posting jurnal penyesuaian' },
    ],
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    icon: Settings,
    items: [
      { key: 'set-identitas', label: 'Identitas perusahaan' },
      { key: 'set-nomor', label: 'Nomor jurnal' },
      { key: 'set-periode', label: 'Periode akuntansi' },
      { key: 'set-akun-auto', label: 'Akun otomatis' },
      { key: 'set-saldo-awal', label: 'Saldo awal' },
      { key: 'set-metode', label: 'Metode akuntansi' },
      { key: 'set-pajak', label: 'Pajak' },
      { key: 'set-tutup-buku', label: 'Tutup buku' },
    ],
  },
];

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard Akuntansi',
  'kelompok-akun': 'Kelompok Akun',
  coa: 'Chart of Accounts (COA)',
  kas: 'Data Kas',
  bank: 'Data Bank',
  pajak: 'Data Pajak',
  'mata-uang': 'Data Mata Uang',
  periode: 'Periode Akuntansi',
  'cost-center': 'Pusat Biaya (Cost Center)',
  'jurnal-umum': 'Jurnal Umum',
  'kas-masuk': 'Penerimaan Kas',
  'kas-keluar': 'Pengeluaran Kas',
  'transfer-kas': 'Transfer Kas & Bank',
  'bayar-utang': 'Pembayaran Utang Pemasok',
  'terima-piutang': 'Penerimaan Piutang Pelanggan',
  penyesuaian: 'Penyesuaian Jurnal',
  rekonsiliasi: 'Rekonsiliasi Bank',
  'saldo-awal': 'Pencatatan Saldo Awal',
  'lap-coa': 'Laporan Daftar Akun Perkiraan',
  'lap-jurnal': 'Laporan Jurnal Umum per Periode',
  'lap-buku-besar': 'Laporan Buku Besar per Akun',
  'lap-neraca-saldo': 'Laporan Neraca Saldo',
  'lap-laba-rugi': 'Laporan Laba Rugi',
  'lap-neraca': 'Laporan Posisi Keuangan (Neraca)',
  'lap-arus-kas': 'Laporan Arus Kas',
  'lap-piutang': 'Laporan Piutang Pelanggan',
  'lap-utang': 'Laporan Utang Pemasok',
  'lap-kas-masuk': 'Laporan Penerimaan Kas',
  'lap-kas-keluar': 'Laporan Pengeluaran Kas',
  'lap-modal': 'Laporan Perubahan Modal',
  'lap-biaya': 'Laporan Biaya Operasional',
  'lap-saldo-kas': 'Laporan Saldo Kas & Bank',
  'post-beli': 'Posting Pembelian',
  'post-jual': 'Posting Penjualan',
  'post-terima-jual': 'Posting Penerimaan Pembayaran Penjualan',
  'post-bayar-beli': 'Posting Pembayaran Pembelian',
  'post-retur-beli': 'Posting Retur Pembelian',
  'post-retur-jual': 'Posting Retur Penjualan',
  'post-susut': 'Posting Penyusutan Aktiva Tetap',
  'post-gaji': 'Posting Penggajian',
  'post-sesuai': 'Posting Jurnal Penyesuaian',
  'set-identitas': 'Identitas Perusahaan',
  'set-nomor': 'Pengaturan Nomor Jurnal',
  'set-periode': 'Pengaturan Periode Akuntansi',
  'set-akun-auto': 'Pengaturan Akun Otomatis',
  'set-saldo-awal': 'Pengaturan Saldo Awal',
  'set-metode': 'Metode Pencatatan Akuntansi',
  'set-pajak': 'Pengaturan Pajak',
  'set-tutup-buku': 'Pengaturan Tutup Buku',
};

export function AccountingWorkspace({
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
  const { state, setState, purchasing, company, updateCompany, postJournalEntry } = useErpStore();
  const acc = state.accounting;

  const [activePage, setActivePage] = useState('dashboard');
  const [toast, setToast] = useState('');
  const [jrnModal, setJrnModal] = useState(false);
  const [jrnType, setJrnType] = useState<JournalType>('Jurnal Umum');
  const [jrnAcc, setJrnAcc] = useState(acc.coa[0]?.code || '1-101');
  const [jrnContra, setJrnContra] = useState(acc.coa[9]?.code || '4-101');
  const [jrnDesc, setJrnDesc] = useState('');
  const [jrnAmt, setJrnAmt] = useState(0);
  const [settingsDraft, setSettingsDraft] = useState(acc.settings);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const metrics = useMemo(() => {
    const totalSales = acc.journals
      .filter((j) => j.contraAccountCode === '4-101' || j.accountCode === '4-101')
      .reduce((s, j) => s + j.credit, 0);
    const totalPurchase = purchasing.receipts.reduce((s, r) => s + calcReceiptTotal(r), 0);
    const totalPo = purchasing.pos.reduce((s, p) => s + calcPoTotals(p).grandTotal, 0);
    const totalExpense = acc.journals
      .filter((j) => j.accountCode.startsWith('5-'))
      .reduce((s, j) => s + j.debit, 0);
    const cashIn = acc.journals
      .filter((j) => j.accountCode === '1-101' || j.accountCode === '1-102')
      .reduce((s, j) => s + j.debit, 0);
    const cashOut = acc.journals
      .filter((j) => j.contraAccountCode === '1-101' || j.contraAccountCode === '1-102')
      .reduce((s, j) => s + j.credit, 0);
    const ar = state.sales.transactions
      .filter((t) => t.type === 'Faktur')
      .reduce((s, t) => s + Math.max(0, t.amount - t.paidAmount), 0);
    const ap = Math.max(0, totalPo - 18200000);
    const cashBank = 18500000 + 64200000;
    const profitLoss = totalSales - totalExpense;

    return { totalSales, totalPurchase, totalExpense, cashIn, cashOut, ar, ap, cashBank, profitLoss };
  }, [acc.journals, purchasing, state.sales.transactions]);

  const revExpSeries = useMemo(
    () => [
      { name: 'Jul 26', primary: 8500000, secondary: 6200000 },
      { name: 'Agu 26', primary: 9650000, secondary: 7100000 },
      { name: 'Sep 26', primary: 11200000, secondary: 8400000 },
      { name: 'Okt 26', primary: 14850000, secondary: 9800000 },
      { name: 'Nov 26', primary: 12900000, secondary: 10300000 },
      { name: 'Des 26', primary: 19410000, secondary: 11900000 },
    ],
    []
  );

  const profitSeries = useMemo(
    () => revExpSeries.map((r) => ({ name: r.name, primary: r.primary - r.secondary })),
    [revExpSeries]
  );

  const handleSaveJournal = (e: React.FormEvent) => {
    e.preventDefault();
    const a1 = acc.coa.find((c) => c.code === jrnAcc);
    const a2 = acc.coa.find((c) => c.code === jrnContra);
    if (!a1 || !a2 || jrnAmt <= 0) return;
    postJournalEntry(
      {
        type: jrnType,
        accountCode: a1.code,
        accountName: a1.name,
        contraAccountCode: a2.code,
        contraAccountName: a2.name,
        description: jrnDesc || `${jrnType} Toko Bells`,
        amount: jrnAmt,
        sourceModule: 'Accounting',
        reference: `MAN-${Date.now().toString().slice(-4)}`,
      },
      user.email
    );
    setJrnModal(false);
    notify(`${jrnType} sebesar ${formatRupiah(jrnAmt)} berhasil diposting.`);
  };

  const handleCrossPost = (key: string) => {
    const dep = state.fixedAsset.assets
      .filter((a) => a.status === 'Aktif')
      .reduce((s, a) => s + calcAssetDepreciation(a).monthlyDep, 0);
    const retPur = purchasing.returns.reduce((s, r) => s + calcReturnTotal(r), 0);
    const payroll = state.hris.employees
      .filter((e) => e.status === 'Aktif')
      .reduce((s, e) => s + e.basicSalary + e.allowance - e.deduction, 0);

    const map: Record<string, { desc: string; a: [string, string]; b: [string, string]; amt: number; mod: string }> = {
      'post-beli': { desc: 'Rekap Pembelian dari Purchasing', a: ['5-101', 'Beban Pembelian / HPP'], b: ['2-101', 'Utang Usaha'], amt: metrics.totalPurchase, mod: 'Purchasing' },
      'post-jual': { desc: 'Rekap Penjualan dari Sales', a: ['1-103', 'Piutang Usaha'], b: ['4-101', 'Pendapatan Penjualan'], amt: 6750000, mod: 'Sales' },
      'post-terima-jual': { desc: 'Penerimaan Pembayaran Penjualan', a: ['1-102', 'Bank BCA'], b: ['1-103', 'Piutang Usaha'], amt: 3000000, mod: 'Sales' },
      'post-bayar-beli': { desc: 'Pembayaran Utang Pemasok', a: ['2-101', 'Utang Usaha'], b: ['1-102', 'Bank BCA'], amt: 5000000, mod: 'Purchasing' },
      'post-retur-beli': { desc: 'Retur Pembelian ke Pemasok', a: ['2-101', 'Utang Usaha'], b: ['5-101', 'Beban Pembelian / HPP'], amt: retPur, mod: 'Purchasing' },
      'post-retur-jual': { desc: 'Retur Penjualan Pelanggan', a: ['4-102', 'Retur Penjualan'], b: ['1-103', 'Piutang Usaha'], amt: 240000, mod: 'Sales' },
      'post-susut': { desc: 'Penyusutan Aktiva Tetap Bulanan', a: ['5-103', 'Beban Penyusutan'], b: ['1-202', 'Akumulasi Penyusutan'], amt: dep, mod: 'Fixed Asset' },
      'post-gaji': { desc: 'Gaji & Tunjangan Karyawan', a: ['5-102', 'Beban Gaji'], b: ['1-102', 'Bank BCA'], amt: payroll, mod: 'HRIS' },
      'post-sesuai': { desc: 'Penyesuaian Perlengkapan Kemasan', a: ['5-104', 'Beban Operasional'], b: ['1-101', 'Kas Toko Bells'], amt: 350000, mod: 'Accounting' },
    };
    const spec = map[key];
    if (!spec) return;
    postJournalEntry(
      {
        type: 'Posting Otomatis',
        accountCode: spec.a[0],
        accountName: spec.a[1],
        contraAccountCode: spec.b[0],
        contraAccountName: spec.b[1],
        description: spec.desc,
        amount: spec.amt,
        sourceModule: spec.mod,
        reference: `${key.toUpperCase()}-${acc.settings.activePeriod}`,
      },
      user.email
    );
    notify(`${spec.desc} (${formatRupiah(spec.amt)}) berhasil diposting ke Jurnal Umum!`);
  };

  const trxLabels: Record<string, JournalType> = {
    'jurnal-umum': 'Jurnal Umum',
    'kas-masuk': 'Penerimaan Kas',
    'kas-keluar': 'Pengeluaran Kas',
    'transfer-kas': 'Transfer Kas & Bank',
    'bayar-utang': 'Pembayaran Utang',
    'terima-piutang': 'Penerimaan Piutang',
    penyesuaian: 'Penyesuaian',
    rekonsiliasi: 'Rekonsiliasi Bank',
    'saldo-awal': 'Saldo Awal',
  };

  const simpleKeys: Record<string, { field: 'accountGroups' | 'cashAccounts' | 'bankAccounts' | 'taxes' | 'currencies' | 'periods' | 'costCenters'; title: string; prefix: string; extra?: string }> = {
    'kelompok-akun': { field: 'accountGroups', title: 'Kelompok Akun', prefix: 'AG-' },
    kas: { field: 'cashAccounts', title: 'Akun Kas', prefix: 'KAS-', extra: 'Saldo' },
    bank: { field: 'bankAccounts', title: 'Akun Bank', prefix: 'BNK-', extra: 'Saldo' },
    pajak: { field: 'taxes', title: 'Pajak', prefix: 'TAX-', extra: 'Tarif' },
    'mata-uang': { field: 'currencies', title: 'Mata Uang', prefix: 'CUR-', extra: 'Kurs' },
    periode: { field: 'periods', title: 'Periode Akuntansi', prefix: 'PER-' },
    'cost-center': { field: 'costCenters', title: 'Pusat Biaya', prefix: 'CC-' },
  };

  return (
    <AdminLteShell
      moduleLabel="Accounting"
      moduleSubtitle="Modul Akuntansi"
      user={user}
      menuGroups={MENU_GROUPS}
      activePage={activePage}
      pageTitle={TITLES[activePage] || 'Accounting'}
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
            <SmallInfoBox value={formatRupiah(metrics.totalSales)} label="Total pendapatan / penjualan" color="#0d6efd" icon={TrendingUp} onMoreInfo={() => setActivePage('lap-laba-rugi')} />
            <SmallInfoBox value={formatRupiah(metrics.cashBank)} label="Total saldo kas & bank" color="#198754" icon={Wallet} onMoreInfo={() => setActivePage('lap-saldo-kas')} />
            <SmallInfoBox value={formatRupiah(metrics.totalExpense)} label="Total pengeluaran & beban" color="#ffc107" darkText icon={TrendingDown} onMoreInfo={() => setActivePage('lap-biaya')} />
            <SmallInfoBox value={formatRupiah(metrics.profitLoss)} label="Estimasi laba / rugi" color="#dc3545" icon={Scale} onMoreInfo={() => setActivePage('lap-laba-rugi')} />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <MetricMiniCard label="Total pembelian" value={formatRupiah(metrics.totalPurchase)} />
            <MetricMiniCard label="Penerimaan kas" value={formatRupiah(metrics.cashIn)} accentClass="text-[#198754]" />
            <MetricMiniCard label="Pengeluaran kas" value={formatRupiah(metrics.cashOut)} accentClass="text-[#dc3545]" />
            <MetricMiniCard label="Piutang pelanggan" value={formatRupiah(metrics.ar)} accentClass="text-[#0d6efd]" />
            <MetricMiniCard label="Utang pemasok" value={formatRupiah(metrics.ap)} accentClass="text-[#b45309]" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Grafik Pendapatan &amp; Pengeluaran per Periode
              </div>
              <div className="p-4">
                <AdminLteAreaChart
                  data={revExpSeries}
                  primaryLabel="Pendapatan"
                  secondaryLabel="Pengeluaran"
                  primaryColor="#0d6efd"
                  secondaryColor="#198754"
                  currency
                />
              </div>
            </div>
            <div className="lg:col-span-4">
              <AdminLteSummaryCard
                title="Ringkasan Keuangan"
                items={[
                  { label: 'Total Pendapatan / Penjualan', value: formatRupiah(metrics.totalSales) },
                  { label: 'Saldo Kas & Bank', value: formatRupiah(metrics.cashBank) },
                  { label: 'Estimasi Laba / Rugi', value: formatRupiah(metrics.profitLoss) },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Perbandingan Pendapatan &amp; Pengeluaran
              </div>
              <div className="p-4">
                <AdminLteBarChart data={revExpSeries} primaryLabel="Pendapatan" secondaryLabel="Pengeluaran" primaryColor="#198754" secondaryColor="#dc3545" currency />
              </div>
            </div>
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Grafik Laba Rugi &amp; Arus Kas Bersih
              </div>
              <div className="p-4">
                <AdminLteAreaChart data={profitSeries} primaryLabel="Laba Bersih" primaryColor="#0d6efd" currency />
              </div>
            </div>
          </div>
        </div>
      )}

      {simpleKeys[activePage] && (() => {
        const cfg = simpleKeys[activePage];
        return (
          <SimpleMasterCrud
            title={cfg.title}
            items={acc[cfg.field]}
            codePrefix={cfg.prefix}
            extraLabel={cfg.extra}
            onSave={(item) => {
              setState((prev) => {
                const list = prev.accounting[cfg.field];
                const exists = list.some((x) => x.id === item.id);
                return {
                  ...prev,
                  accounting: {
                    ...prev.accounting,
                    [cfg.field]: exists ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item],
                  },
                };
              });
              notify(`${cfg.title} disimpan.`);
            }}
            onDelete={(id) =>
              setState((prev) => ({
                ...prev,
                accounting: {
                  ...prev.accounting,
                  [cfg.field]: prev.accounting[cfg.field].filter((x) => x.id !== id),
                },
              }))
            }
          />
        );
      })()}

      {activePage === 'coa' && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
              <tr>
                <th className="px-4 py-2.5">Kode</th>
                <th className="px-4 py-2.5">Nama Akun</th>
                <th className="px-4 py-2.5">Kelompok</th>
                <th className="px-4 py-2.5">Saldo Normal</th>
                <th className="px-4 py-2.5">Saldo Awal</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e9ecef]">
              {acc.coa.map((c) => (
                <tr key={c.id} className="hover:bg-[#f8f9fa]">
                  <td className="px-4 py-2.5 font-mono font-semibold">{c.code}</td>
                  <td className="px-4 py-2.5 font-medium">{c.name}</td>
                  <td className="px-4 py-2.5 text-[#6c757d]">{c.group}</td>
                  <td className="px-4 py-2.5">{c.normalBalance}</td>
                  <td className="px-4 py-2.5 font-mono">{formatRupiah(c.openingBalance)}</td>
                  <td className="px-4 py-2.5 text-[#198754] font-semibold">{c.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {trxLabels[activePage] && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#dee2e6] flex items-center justify-between">
            <span className="text-xs text-[#6c757d]">{acc.journals.length} baris jurnal tercatat</span>
            <button
              type="button"
              onClick={() => {
                setJrnType(trxLabels[activePage]);
                setJrnDesc('');
                setJrnAmt(0);
                setJrnModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0d6efd] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Catat {trxLabels[activePage]}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
                <tr>
                  <th className="px-3 py-2.5">No. Jurnal</th>
                  <th className="px-3 py-2.5">Tanggal</th>
                  <th className="px-3 py-2.5">Debit</th>
                  <th className="px-3 py-2.5">Kredit</th>
                  <th className="px-3 py-2.5">Keterangan</th>
                  <th className="px-3 py-2.5">Sumber</th>
                  <th className="px-3 py-2.5">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {acc.journals.map((j) => (
                  <tr key={j.id} className="hover:bg-[#f8f9fa]">
                    <td className="px-3 py-2.5 font-mono font-semibold">{j.number}</td>
                    <td className="px-3 py-2.5">{formatShortDate(j.date)}</td>
                    <td className="px-3 py-2.5">{j.accountCode} · {j.accountName}</td>
                    <td className="px-3 py-2.5">{j.contraAccountCode} · {j.contraAccountName}</td>
                    <td className="px-3 py-2.5 text-[#495057]">{j.description}</td>
                    <td className="px-3 py-2.5 text-[#0d6efd] font-semibold">{j.sourceModule}</td>
                    <td className="px-3 py-2.5 font-mono font-bold">{formatRupiah(j.debit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activePage.startsWith('post-') && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm p-5 space-y-4 text-xs">
          <h2 className="text-sm font-bold">{TITLES[activePage]}</h2>
          <div className="rounded-md bg-[#f8f9fa] border border-[#dee2e6] p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[#495057]">
              Posting otomatis lintas modul ke Jurnal Umum periode <strong className="text-[#212529]">{acc.settings.activePeriod}</strong>.
            </p>
            <button
              type="button"
              onClick={() => handleCrossPost(activePage)}
              className="px-4 py-2 rounded bg-[#0d6efd] hover:bg-[#0b5ed7] text-white font-semibold"
            >
              Posting Sekarang
            </button>
          </div>
        </div>
      )}

      {activePage.startsWith('lap-') && (
        <ErpReportCard
          title={TITLES[activePage]}
          subtitle={`Periode ${acc.settings.activePeriod} · Metode ${acc.settings.accountingMethod}`}
          company={company}
          headers={
            activePage === 'lap-coa'
              ? ['Kode Akun', 'Nama Akun', 'Kelompok', 'Saldo Normal', 'Saldo Awal']
              : activePage === 'lap-laba-rugi'
              ? ['Pos Laporan', 'Nominal']
              : ['No. Jurnal', 'Tanggal', 'Akun Debit', 'Akun Kredit', 'Keterangan', 'Sumber', 'Nominal']
          }
          rows={
            activePage === 'lap-coa'
              ? acc.coa.map((c) => [c.code, c.name, c.group, c.normalBalance, formatRupiah(c.openingBalance)])
              : activePage === 'lap-laba-rugi'
              ? [
                  ['Pendapatan Penjualan', formatRupiah(metrics.totalSales)],
                  ['Total Beban & HPP', formatRupiah(metrics.totalExpense)],
                  ['Laba / (Rugi) Bersih', formatRupiah(metrics.profitLoss)],
                ]
              : acc.journals.map((j) => [
                  j.number, formatShortDate(j.date), `${j.accountCode} ${j.accountName}`,
                  `${j.contraAccountCode} ${j.contraAccountName}`, j.description, j.sourceModule, formatRupiah(j.debit),
                ])
          }
          totalLabel="Saldo Kas & Bank"
          totalValue={formatRupiah(metrics.cashBank)}
        />
      )}

      {activePage === 'set-identitas' && (
        <SharedCompanySettings company={company} onSave={(n) => { updateCompany(n); notify('Identitas diperbarui.'); }} />
      )}
      {activePage !== 'set-identitas' && activePage.startsWith('set-') && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setState((p) => ({ ...p, accounting: { ...p.accounting, settings: settingsDraft } }));
            notify(`${TITLES[activePage]} berhasil disimpan.`);
          }}
          className="bg-white border border-[#dee2e6] rounded-lg shadow-sm p-5 max-w-xl space-y-4 text-xs"
        >
          <h2 className="text-sm font-bold border-b border-[#e9ecef] pb-2">{TITLES[activePage]}</h2>

          {activePage === 'set-nomor' && (
            <label className="block">
              <span className="font-semibold">Format Prefix Nomor Jurnal</span>
              <input value={settingsDraft.journalPrefix} onChange={(e) => setSettingsDraft({ ...settingsDraft, journalPrefix: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              <span className="block mt-1.5 text-[11px] text-[#6c757d]">Contoh hasil: {settingsDraft.journalPrefix}010</span>
            </label>
          )}

          {activePage === 'set-periode' && (
            <label className="block">
              <span className="font-semibold">Periode Akuntansi Aktif</span>
              <input value={settingsDraft.activePeriod} onChange={(e) => setSettingsDraft({ ...settingsDraft, activePeriod: e.target.value })} placeholder="YYYY-MM" className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
            </label>
          )}

          {activePage === 'set-akun-auto' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label>
                <span className="font-semibold">Akun Kas/Bank Default</span>
                <select value={settingsDraft.autoCashAccount} onChange={(e) => setSettingsDraft({ ...settingsDraft, autoCashAccount: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white">
                  {acc.coa.map((c) => <option key={c.id} value={c.code}>{c.code} · {c.name}</option>)}
                </select>
              </label>
              <label>
                <span className="font-semibold">Akun Penjualan</span>
                <select value={settingsDraft.autoSalesAccount} onChange={(e) => setSettingsDraft({ ...settingsDraft, autoSalesAccount: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white">
                  {acc.coa.map((c) => <option key={c.id} value={c.code}>{c.code} · {c.name}</option>)}
                </select>
              </label>
              <label>
                <span className="font-semibold">Akun Pembelian / HPP</span>
                <select value={settingsDraft.autoPurchaseAccount} onChange={(e) => setSettingsDraft({ ...settingsDraft, autoPurchaseAccount: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white">
                  {acc.coa.map((c) => <option key={c.id} value={c.code}>{c.code} · {c.name}</option>)}
                </select>
              </label>
              <label>
                <span className="font-semibold">Akun Beban Gaji</span>
                <select value={settingsDraft.autoPayrollAccount} onChange={(e) => setSettingsDraft({ ...settingsDraft, autoPayrollAccount: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white">
                  {acc.coa.map((c) => <option key={c.id} value={c.code}>{c.code} · {c.name}</option>)}
                </select>
              </label>
            </div>
          )}

          {activePage === 'set-saldo-awal' && (
            <div className="space-y-2">
              <p className="text-[#495057]">Total Saldo Awal Aset, Kewajiban &amp; Modal saat ini terambil otomatis dari Chart of Accounts (COA).</p>
              <button type="button" onClick={() => setActivePage('saldo-awal')} className="px-3 py-1.5 rounded border border-[#0d6efd] text-[#0d6efd] font-semibold">
                Buka Transaksi Pencatatan Saldo Awal →
              </button>
            </div>
          )}

          {activePage === 'set-metode' && (
            <label className="block">
              <span className="font-semibold">Metode Pencatatan Akuntansi</span>
              <select value={settingsDraft.accountingMethod} onChange={(e) => setSettingsDraft({ ...settingsDraft, accountingMethod: e.target.value as 'Accrual Basis' | 'Cash Basis' })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white">
                <option value="Accrual Basis">Accrual Basis (Diakui saat transaksi terjadi)</option>
                <option value="Cash Basis">Cash Basis (Diakui saat kas diterima/dibayar)</option>
              </select>
            </label>
          )}

          {activePage === 'set-pajak' && (
            <label className="block">
              <span className="font-semibold">Tarif PPN Default (%)</span>
              <input type="number" min={0} max={100} value={settingsDraft.defaultTaxRate} onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultTaxRate: Number(e.target.value) || 0 })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
            </label>
          )}

          {activePage === 'set-tutup-buku' && (
            <div className="space-y-3">
              <p className="text-[#495057]">
                Periode sudah ditutup: <strong>{settingsDraft.closedPeriods.join(', ') || '-'}</strong>
              </p>
              <button
                type="button"
                onClick={() => {
                  const p = settingsDraft.activePeriod;
                  if (settingsDraft.closedPeriods.includes(p)) {
                    notify(`Periode ${p} sudah ditutup.`);
                    return;
                  }
                  const updated = { ...settingsDraft, closedPeriods: [...settingsDraft.closedPeriods, p] };
                  setSettingsDraft(updated);
                  setState((prev) => ({ ...prev, accounting: { ...prev.accounting, settings: updated } }));
                  notify(`Tutup buku periode ${p} berhasil dilakukan.`);
                }}
                className="px-3 py-2 rounded bg-[#dc3545] hover:bg-[#bb2d3b] text-white font-semibold"
              >
                Tutup Buku Periode {settingsDraft.activePeriod}
              </button>
            </div>
          )}

          {activePage !== 'set-saldo-awal' && activePage !== 'set-tutup-buku' && (
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0d6efd] text-white font-semibold">
              <Save className="w-3.5 h-3.5" />
              Simpan Pengaturan
            </button>
          )}
        </form>
      )}

      {jrnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[#dee2e6] flex items-center justify-between">
              <h3 className="text-sm font-bold">Catat {jrnType}</h3>
              <button type="button" onClick={() => setJrnModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveJournal} className="p-4 space-y-3 text-xs">
              <label className="block">
                <span className="font-semibold">Akun Debit</span>
                <select value={jrnAcc} onChange={(e) => setJrnAcc(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white">
                  {acc.coa.map((c) => <option key={c.id} value={c.code}>{c.code} · {c.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="font-semibold">Akun Kredit</span>
                <select value={jrnContra} onChange={(e) => setJrnContra(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white">
                  {acc.coa.map((c) => <option key={c.id} value={c.code}>{c.code} · {c.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="font-semibold">Nominal (Rp)</span>
                <input type="number" required value={jrnAmt} onChange={(e) => setJrnAmt(Number(e.target.value) || 0)} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
              </label>
              <label className="block">
                <span className="font-semibold">Keterangan</span>
                <textarea rows={2} value={jrnDesc} onChange={(e) => setJrnDesc(e.target.value)} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
              </label>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setJrnModal(false)} className="px-3 py-1.5 rounded border border-[#ced4da]">Batal</button>
                <button type="submit" className="px-3 py-1.5 rounded bg-[#0d6efd] text-white font-semibold">Posting Jurnal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLteShell>
  );
}
