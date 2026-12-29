import { useMemo, useState } from 'react';
import {
  Database,
  Clock,
  FileBarChart2,
  Send,
  Settings,
  Users,
  UserCheck,
  UserX,
  Wallet,
  Plus,
  Save,
  X,
} from 'lucide-react';
import { formatRupiah, formatShortDate } from '../../data/purchasingTypes';
import { useErpStore } from '../../data/erpStore';
import { EmployeeRecord, HrisTrxType } from '../../data/erpIntegratedTypes';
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
      { key: 'departemen', label: 'Data departemen' },
      { key: 'jabatan', label: 'Data jabatan' },
      { key: 'karyawan', label: 'Data karyawan' },
      { key: 'status', label: 'Status karyawan' },
      { key: 'komponen-gaji', label: 'Komponen gaji' },
      { key: 'tunjangan', label: 'Data tunjangan' },
      { key: 'potongan', label: 'Data potongan' },
      { key: 'rekening', label: 'Data rekening karyawan' },
      { key: 'jadwal', label: 'Jadwal kerja' },
    ],
  },
  {
    id: 'transaksi',
    label: 'Transaksi',
    icon: Clock,
    items: [
      { key: 'kehadiran', label: 'Pencatatan kehadiran' },
      { key: 'izin', label: 'Pengajuan izin' },
      { key: 'cuti', label: 'Pengajuan cuti' },
      { key: 'lembur', label: 'Pencatatan lembur' },
      { key: 'penggajian', label: 'Perhitungan gaji' },
      { key: 'bayar-gaji', label: 'Pembayaran gaji' },
      { key: 'kasbon', label: 'Kasbon karyawan' },
      { key: 'penyesuaian-gaji', label: 'Penyesuaian gaji' },
    ],
  },
  {
    id: 'laporan',
    label: 'Laporan',
    icon: FileBarChart2,
    items: [
      { key: 'lap-karyawan', label: 'Laporan data karyawan' },
      { key: 'lap-jabatan', label: 'Karyawan per jabatan' },
      { key: 'lap-kehadiran', label: 'Kehadiran per periode' },
      { key: 'lap-terlambat', label: 'Laporan keterlambatan' },
      { key: 'lap-izin-cuti', label: 'Laporan izin dan cuti' },
      { key: 'lap-lembur', label: 'Laporan lembur' },
      { key: 'lap-gaji', label: 'Penggajian per periode' },
      { key: 'lap-slip', label: 'Slip gaji per karyawan' },
      { key: 'lap-tunjangan-pot', label: 'Tunjangan & potongan' },
      { key: 'lap-kasbon', label: 'Laporan kasbon karyawan' },
      { key: 'lap-biaya-tk', label: 'Biaya tenaga kerja' },
    ],
  },
  {
    id: 'posting',
    label: 'Posting',
    icon: Send,
    items: [
      { key: 'post-gaji', label: 'Posting penggajian' },
      { key: 'post-bayar', label: 'Posting pembayaran gaji' },
      { key: 'post-tunjangan', label: 'Posting tunjangan & potongan' },
      { key: 'post-kasbon', label: 'Posting kasbon karyawan' },
    ],
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    icon: Settings,
    items: [
      { key: 'set-identitas', label: 'Identitas perusahaan' },
      { key: 'set-periode', label: 'Periode penggajian' },
      { key: 'set-komponen', label: 'Komponen gaji' },
      { key: 'set-tunjangan', label: 'Tunjangan' },
      { key: 'set-potongan', label: 'Potongan' },
      { key: 'set-jam', label: 'Jam kerja' },
      { key: 'set-libur', label: 'Hari libur' },
      { key: 'set-metode', label: 'Metode pembayaran gaji' },
      { key: 'set-nomor', label: 'Nomor transaksi penggajian' },
    ],
  },
];

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard HRIS / Payroll',
  departemen: 'Data Departemen / Bagian',
  jabatan: 'Data Jabatan',
  karyawan: 'Data Karyawan',
  status: 'Status Karyawan',
  'komponen-gaji': 'Komponen Gaji',
  tunjangan: 'Data Tunjangan',
  potongan: 'Data Potongan',
  rekening: 'Data Rekening Karyawan',
  jadwal: 'Jadwal Kerja',
  kehadiran: 'Pencatatan Kehadiran',
  izin: 'Pengajuan Izin',
  cuti: 'Pengajuan Cuti',
  lembur: 'Pencatatan Lembur',
  penggajian: 'Perhitungan Gaji',
  'bayar-gaji': 'Pembayaran Gaji',
  kasbon: 'Kasbon Karyawan',
  'penyesuaian-gaji': 'Penyesuaian Gaji',
  'lap-karyawan': 'Laporan Data Karyawan',
  'lap-jabatan': 'Laporan Karyawan per Jabatan',
  'lap-kehadiran': 'Laporan Kehadiran per Periode',
  'lap-terlambat': 'Laporan Keterlambatan Karyawan',
  'lap-izin-cuti': 'Laporan Izin dan Cuti',
  'lap-lembur': 'Laporan Lembur',
  'lap-gaji': 'Laporan Penggajian per Periode',
  'lap-slip': 'Laporan Slip Gaji per Karyawan',
  'lap-tunjangan-pot': 'Laporan Tunjangan & Potongan',
  'lap-kasbon': 'Laporan Kasbon Karyawan',
  'lap-biaya-tk': 'Laporan Biaya Tenaga Kerja',
  'post-gaji': 'Posting Penggajian',
  'post-bayar': 'Posting Pembayaran Gaji',
  'post-tunjangan': 'Posting Tunjangan & Potongan',
  'post-kasbon': 'Posting Kasbon Karyawan',
  'set-identitas': 'Identitas Perusahaan',
  'set-periode': 'Periode Penggajian',
  'set-komponen': 'Pengaturan Komponen Gaji',
  'set-tunjangan': 'Pengaturan Tunjangan',
  'set-potongan': 'Pengaturan Potongan',
  'set-jam': 'Pengaturan Jam Kerja',
  'set-libur': 'Pengaturan Hari Libur',
  'set-metode': 'Metode Pembayaran Gaji',
  'set-nomor': 'Nomor Transaksi Penggajian',
};

export function HrisWorkspace({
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
  const { state, setState, company, updateCompany, postJournalEntry, addAuditLog } = useErpStore();
  const hr = state.hris;

  const [activePage, setActivePage] = useState('dashboard');
  const [toast, setToast] = useState('');
  const [empModal, setEmpModal] = useState(false);
  const [empDraft, setEmpDraft] = useState<EmployeeRecord | null>(null);
  const [selectedEmpId, setSelectedEmpId] = useState(hr.employees[0]?.id || '');
  const [settingsDraft, setSettingsDraft] = useState(hr.settings);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const metrics = useMemo(() => {
    const active = hr.employees.filter((e) => e.status === 'Aktif');
    const inactive = hr.employees.filter((e) => e.status !== 'Aktif');
    const hadir = hr.transactions.filter((t) => t.attendanceStatus === 'Hadir').length;
    const izin = hr.transactions.filter((t) => t.attendanceStatus === 'Izin').length;
    const alpa = hr.transactions.filter((t) => t.attendanceStatus === 'Alpa').length;
    const totalAllowance = active.reduce((s, e) => s + e.allowance, 0);
    const totalDeduction = active.reduce((s, e) => s + e.deduction, 0);
    const totalSalary = active.reduce((s, e) => s + e.basicSalary + e.allowance - e.deduction, 0);
    return {
      total: hr.employees.length,
      active: active.length,
      inactive: inactive.length,
      hadir,
      izin,
      alpa,
      totalAllowance,
      totalDeduction,
      totalSalary,
    };
  }, [hr]);

  const attSeries = [
    { name: 'Sen', primary: 4, secondary: 0 },
    { name: 'Sel', primary: 3, secondary: 1 },
    { name: 'Rab', primary: 4, secondary: 0 },
    { name: 'Kam', primary: 4, secondary: 0 },
    { name: 'Jum', primary: 3, secondary: 1 },
    { name: 'Sab', primary: 4, secondary: 0 },
  ];

  const payrollSeries = [
    { name: 'Jul 26', primary: 14200000 },
    { name: 'Agu 26', primary: 14200000 },
    { name: 'Sep 26', primary: 14600000 },
    { name: 'Okt 26', primary: 14800000 },
    { name: 'Nov 26', primary: 15100000 },
    { name: 'Des 26', primary: metrics.totalSalary },
  ];

  const trxMap: Record<string, HrisTrxType> = {
    kehadiran: 'Kehadiran',
    izin: 'Izin',
    cuti: 'Cuti',
    lembur: 'Lembur',
    penggajian: 'Penggajian',
    'bayar-gaji': 'Pembayaran Gaji',
    kasbon: 'Kasbon',
    'penyesuaian-gaji': 'Penyesuaian Gaji',
  };

  const simpleMap: Record<string, { key: 'departments' | 'positions' | 'employmentStatuses' | 'salaryComponents' | 'allowances' | 'deductions' | 'workSchedules'; title: string; prefix: string; extra?: string }> = {
    departemen: { key: 'departments', title: 'Departemen', prefix: 'DEP-' },
    jabatan: { key: 'positions', title: 'Jabatan', prefix: 'JBT-' },
    status: { key: 'employmentStatuses', title: 'Status Karyawan', prefix: 'STS-' },
    'komponen-gaji': { key: 'salaryComponents', title: 'Komponen Gaji', prefix: 'KG-', extra: 'Jenis' },
    tunjangan: { key: 'allowances', title: 'Tunjangan', prefix: 'TNJ-', extra: 'Nominal' },
    potongan: { key: 'deductions', title: 'Potongan', prefix: 'POT-', extra: 'Nominal' },
    jadwal: { key: 'workSchedules', title: 'Jadwal Kerja', prefix: 'JDW-' },
  };

  const handleSaveEmp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empDraft || !empDraft.name.trim()) return;
    setState((prev) => {
      const exists = prev.hris.employees.some((x) => x.id === empDraft.id);
      return {
        ...prev,
        hris: {
          ...prev.hris,
          employees: exists
            ? prev.hris.employees.map((x) => (x.id === empDraft.id ? empDraft : x))
            : [empDraft, ...prev.hris.employees],
        },
      };
    });
    addAuditLog(user.email, 'HRIS / Payroll', 'UBAH', `Simpan data karyawan ${empDraft.name}`);
    setEmpModal(false);
    notify(`Data karyawan "${empDraft.name}" tersimpan.`);
  };

  const handlePostPayroll = (label: string, amount: number, accA: [string, string], accB: [string, string]) => {
    postJournalEntry(
      {
        type: 'Posting Otomatis',
        accountCode: accA[0],
        accountName: accA[1],
        contraAccountCode: accB[0],
        contraAccountName: accB[1],
        description: `${label} Periode ${hr.settings.payrollPeriod}`,
        amount,
        sourceModule: 'HRIS / Payroll',
        reference: `HRP-${hr.settings.payrollPeriod}`,
      },
      user.email
    );
    notify(`${label} (${formatRupiah(amount)}) diposting ke Accounting!`);
  };

  return (
    <AdminLteShell
      moduleLabel="HRIS / Payroll"
      moduleSubtitle="Modul SDM & Gaji"
      user={user}
      menuGroups={MENU_GROUPS}
      activePage={activePage}
      pageTitle={TITLES[activePage] || 'HRIS / Payroll'}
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
            <SmallInfoBox value={metrics.total} label="Jumlah seluruh karyawan" color="#0d6efd" icon={Users} onMoreInfo={() => setActivePage('karyawan')} />
            <SmallInfoBox value={metrics.active} label="Jumlah karyawan aktif" color="#198754" icon={UserCheck} onMoreInfo={() => setActivePage('karyawan')} />
            <SmallInfoBox value={metrics.hadir} label="Kehadiran hari ini" color="#ffc107" darkText icon={Clock} onMoreInfo={() => setActivePage('kehadiran')} />
            <SmallInfoBox value={metrics.inactive} label="Karyawan tidak aktif" color="#dc3545" icon={UserX} onMoreInfo={() => setActivePage('karyawan')} />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <MetricMiniCard label="Izin / Alpa hari ini" value={`${metrics.izin} izin · ${metrics.alpa} alpa`} />
            <MetricMiniCard label="Total gaji bulan berjalan" value={formatRupiah(metrics.totalSalary)} accentClass="text-[#0d6efd]" />
            <MetricMiniCard label="Total tunjangan" value={formatRupiah(metrics.totalAllowance)} accentClass="text-[#198754]" />
            <MetricMiniCard label="Total potongan" value={formatRupiah(metrics.totalDeduction)} accentClass="text-[#dc3545]" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Grafik Pengeluaran Gaji &amp; Tunjangan per Periode
              </div>
              <div className="p-4">
                <AdminLteAreaChart
                  data={payrollSeries.map((d) => ({
                    name: d.name,
                    primary: d.primary,
                    secondary: Math.round(d.primary * 0.16),
                  }))}
                  primaryLabel="Total Penggajian"
                  secondaryLabel="Tunjangan"
                  primaryColor="#0d6efd"
                  secondaryColor="#198754"
                  currency
                />
              </div>
            </div>
            <div className="lg:col-span-4">
              <AdminLteSummaryCard
                title="Ringkasan Penggajian"
                items={[
                  { label: 'Total Gaji Bulan Berjalan', value: formatRupiah(metrics.totalSalary) },
                  { label: 'Total Tunjangan', value: formatRupiah(metrics.totalAllowance) },
                  { label: 'Total Potongan', value: formatRupiah(metrics.totalDeduction) },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Grafik Kehadiran Karyawan Mingguan
              </div>
              <div className="p-4">
                <AdminLteBarChart data={attSeries} primaryLabel="Hadir" secondaryLabel="Izin/Terlambat" primaryColor="#198754" secondaryColor="#ffc107" />
              </div>
            </div>
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Tren Total Penggajian per Periode
              </div>
              <div className="p-4">
                <AdminLteAreaChart data={payrollSeries} primaryLabel="Total Penggajian" primaryColor="#0d6efd" currency />
              </div>
            </div>
          </div>
        </div>
      )}

      {simpleMap[activePage] && (() => {
        const cfg = simpleMap[activePage];
        return (
          <SimpleMasterCrud
            title={cfg.title}
            items={hr[cfg.key]}
            codePrefix={cfg.prefix}
            extraLabel={cfg.extra}
            onSave={(item) => {
              setState((p) => {
                const list = p.hris[cfg.key];
                const exists = list.some((x) => x.id === item.id);
                return { ...p, hris: { ...p.hris, [cfg.key]: exists ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item] } };
              });
              notify(`${cfg.title} disimpan.`);
            }}
            onDelete={(id) =>
              setState((p) => ({ ...p, hris: { ...p.hris, [cfg.key]: p.hris[cfg.key].filter((x) => x.id !== id) } }))
            }
          />
        );
      })()}

      {(activePage === 'karyawan' || activePage === 'rekening') && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
          {activePage === 'karyawan' && (
            <div className="p-4 border-b border-[#dee2e6] flex items-center justify-between">
              <span className="text-xs text-[#6c757d]">{hr.employees.length} karyawan terdaftar</span>
              <button
                type="button"
                onClick={() => {
                  setEmpDraft({
                    id: `emp-${Date.now()}`,
                    nik: `TB-EMP-${String(hr.employees.length + 1).padStart(3, '0')}`,
                    name: '',
                    department: hr.departments[0]?.name || 'Penjualan',
                    position: hr.positions[0]?.name || 'Kasir',
                    employmentStatus: 'Kontrak',
                    phone: '',
                    email: '',
                    bankName: 'BCA',
                    bankAccount: '',
                    schedule: 'Shift Pagi (09.00–17.00)',
                    basicSalary: 3200000,
                    allowance: 350000,
                    deduction: 100000,
                    status: 'Aktif',
                    joinDate: new Date().toISOString().slice(0, 10),
                  });
                  setEmpModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0d6efd] text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Karyawan
              </button>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
                <tr>
                  <th className="px-4 py-2.5">NIK</th>
                  <th className="px-4 py-2.5">Nama</th>
                  <th className="px-4 py-2.5">Departemen / Jabatan</th>
                  <th className="px-4 py-2.5">{activePage === 'rekening' ? 'Bank & Rekening' : 'Gaji Bersih'}</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {hr.employees.map((e) => (
                  <tr key={e.id} className="hover:bg-[#f8f9fa]">
                    <td className="px-4 py-2.5 font-mono font-semibold">{e.nik}</td>
                    <td className="px-4 py-2.5 font-medium">{e.name}</td>
                    <td className="px-4 py-2.5 text-[#6c757d]">{e.department} · {e.position}</td>
                    <td className="px-4 py-2.5 font-mono">
                      {activePage === 'rekening'
                        ? `${e.bankName} · ${e.bankAccount}`
                        : formatRupiah(e.basicSalary + e.allowance - e.deduction)}
                    </td>
                    <td className={`px-4 py-2.5 font-semibold ${e.status === 'Aktif' ? 'text-[#198754]' : 'text-[#6c757d]'}`}>{e.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {trxMap[activePage] && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
              <tr>
                <th className="px-4 py-2.5">No. Dok</th>
                <th className="px-4 py-2.5">Tanggal</th>
                <th className="px-4 py-2.5">Karyawan</th>
                <th className="px-4 py-2.5">Keterangan</th>
                <th className="px-4 py-2.5">Nominal</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e9ecef]">
              {hr.transactions.filter((t) => t.type === trxMap[activePage]).length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#6c757d]">
                    Belum ada catatan {trxMap[activePage].toLowerCase()}.
                  </td>
                </tr>
              ) : (
                hr.transactions
                  .filter((t) => t.type === trxMap[activePage])
                  .map((t) => (
                    <tr key={t.id} className="hover:bg-[#f8f9fa]">
                      <td className="px-4 py-2.5 font-mono font-semibold">{t.number}</td>
                      <td className="px-4 py-2.5">{formatShortDate(t.date)}</td>
                      <td className="px-4 py-2.5 font-medium">{t.employeeName}</td>
                      <td className="px-4 py-2.5 text-[#6c757d]">{t.attendanceStatus || t.notes}</td>
                      <td className="px-4 py-2.5 font-mono">{t.amount > 0 ? formatRupiah(t.amount) : '-'}</td>
                      <td className="px-4 py-2.5 font-semibold text-[#198754]">{t.status}</td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activePage.startsWith('post-') && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm p-5 space-y-4 text-xs">
          <h2 className="text-sm font-bold">{TITLES[activePage]}</h2>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-[#f8f9fa] border border-[#dee2e6] p-4">
            <div className="flex items-center gap-2.5">
              <Wallet className="w-5 h-5 text-[#0d6efd]" />
              <div>
                <p className="font-semibold text-[#212529]">Periode Gaji: {hr.settings.payrollPeriod}</p>
                <p className="text-[#6c757d]">Estimasi beban gaji: <strong className="font-mono text-[#0d6efd]">{formatRupiah(metrics.totalSalary)}</strong></p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                handlePostPayroll(
                  TITLES[activePage],
                  activePage === 'post-kasbon' ? 500000 : metrics.totalSalary,
                  activePage === 'post-kasbon' ? ['1-103', 'Piutang Karyawan'] : ['5-102', 'Beban Gaji & Tunjangan'],
                  ['1-102', 'Bank BCA Toko Bells']
                )
              }
              className="px-4 py-2 rounded bg-[#0d6efd] hover:bg-[#0b5ed7] text-white font-semibold"
            >
              Posting ke Accounting
            </button>
          </div>
        </div>
      )}

      {activePage.startsWith('lap-') && (
        <ErpReportCard
          title={TITLES[activePage]}
          subtitle={`Periode ${hr.settings.payrollPeriod}`}
          company={company}
          filterSlot={
            activePage === 'lap-slip' ? (
              <select
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da] bg-white"
              >
                {hr.employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            ) : undefined
          }
          headers={
            activePage === 'lap-slip'
              ? ['Komponen Slip Gaji', 'Nominal']
              : ['NIK', 'Nama Karyawan', 'Departemen', 'Jabatan', 'Gaji Pokok', 'Tunjangan', 'Potongan', 'Gaji Bersih']
          }
          rows={
            activePage === 'lap-slip'
              ? (() => {
                  const e = hr.employees.find((x) => x.id === selectedEmpId) || hr.employees[0];
                  return [
                    ['Nama Karyawan', e.name],
                    ['Jabatan / Dept', `${e.position} (${e.department})`],
                    ['Gaji Pokok', formatRupiah(e.basicSalary)],
                    ['Tunjangan', formatRupiah(e.allowance)],
                    ['Potongan', `-${formatRupiah(e.deduction)}`],
                    ['Total Diterima (Take Home Pay)', formatRupiah(e.basicSalary + e.allowance - e.deduction)],
                  ];
                })()
              : hr.employees.map((e) => [
                  e.nik, e.name, e.department, e.position,
                  formatRupiah(e.basicSalary), formatRupiah(e.allowance),
                  formatRupiah(e.deduction), formatRupiah(e.basicSalary + e.allowance - e.deduction),
                ])
          }
          totalLabel="Total Biaya Tenaga Kerja"
          totalValue={formatRupiah(metrics.totalSalary)}
        />
      )}

      {activePage === 'set-identitas' && (
        <SharedCompanySettings company={company} onSave={(n) => { updateCompany(n); notify('Identitas diperbarui.'); }} />
      )}
      {activePage !== 'set-identitas' && activePage.startsWith('set-') && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setState((p) => ({ ...p, hris: { ...p.hris, settings: settingsDraft } }));
            notify(`${TITLES[activePage]} berhasil disimpan.`);
          }}
          className="bg-white border border-[#dee2e6] rounded-lg shadow-sm p-5 max-w-xl space-y-4 text-xs"
        >
          <h2 className="text-sm font-bold border-b border-[#e9ecef] pb-2">{TITLES[activePage]}</h2>

          {activePage === 'set-periode' && (
            <label className="block">
              <span className="font-semibold">Periode Penggajian Aktif</span>
              <input value={settingsDraft.payrollPeriod} onChange={(e) => setSettingsDraft({ ...settingsDraft, payrollPeriod: e.target.value })} placeholder="YYYY-MM" className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
            </label>
          )}
          {activePage === 'set-komponen' && (
            <div className="space-y-2">
              <p className="text-[#495057]">Komponen aktif: <strong>{hr.salaryComponents.map((c) => c.name).join(', ')}</strong></p>
              <button type="button" onClick={() => setActivePage('komponen-gaji')} className="px-3 py-1.5 rounded border border-[#0d6efd] text-[#0d6efd] font-semibold">
                Kelola Master Komponen Gaji →
              </button>
            </div>
          )}
          {activePage === 'set-tunjangan' && (
            <label className="block">
              <span className="font-semibold">Tunjangan Default per Karyawan (Rp)</span>
              <input type="number" value={settingsDraft.defaultAllowance} onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultAllowance: Number(e.target.value) || 0 })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
            </label>
          )}
          {activePage === 'set-potongan' && (
            <label className="block">
              <span className="font-semibold">Potongan Default per Karyawan (Rp)</span>
              <input type="number" value={settingsDraft.defaultDeduction} onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultDeduction: Number(e.target.value) || 0 })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
            </label>
          )}
          {activePage === 'set-jam' && (
            <label className="block">
              <span className="font-semibold">Jam Kerja Operasional Toko Bells</span>
              <input value={settingsDraft.workHours} onChange={(e) => setSettingsDraft({ ...settingsDraft, workHours: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
            </label>
          )}
          {activePage === 'set-libur' && (
            <label className="block">
              <span className="font-semibold">Catatan Hari Libur &amp; Cuti Bersama</span>
              <textarea rows={3} value={settingsDraft.holidayNotes} onChange={(e) => setSettingsDraft({ ...settingsDraft, holidayNotes: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
            </label>
          )}
          {activePage === 'set-metode' && (
            <label className="block">
              <span className="font-semibold">Metode Pembayaran Gaji</span>
              <select value={settingsDraft.salaryMethod} onChange={(e) => setSettingsDraft({ ...settingsDraft, salaryMethod: e.target.value as 'Transfer Bank' | 'Tunai' })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white">
                <option value="Transfer Bank">Transfer Bank (Rekening Karyawan)</option>
                <option value="Tunai">Tunai</option>
              </select>
            </label>
          )}
          {activePage === 'set-nomor' && (
            <label className="block">
              <span className="font-semibold">Prefix Nomor Transaksi Penggajian</span>
              <input value={settingsDraft.payrollPrefix} onChange={(e) => setSettingsDraft({ ...settingsDraft, payrollPrefix: e.target.value })} className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]" />
              <span className="block mt-1.5 text-[11px] text-[#6c757d]">Contoh hasil: {settingsDraft.payrollPrefix}12-01</span>
            </label>
          )}

          {activePage !== 'set-komponen' && (
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0d6efd] text-white font-semibold">
              <Save className="w-3.5 h-3.5" />
              Simpan Pengaturan
            </button>
          )}
        </form>
      )}

      {empModal && empDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[#dee2e6] flex items-center justify-between">
              <h3 className="text-sm font-bold">Form Karyawan</h3>
              <button type="button" onClick={() => setEmpModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveEmp} className="p-4 space-y-3 text-xs">
              <label className="block">
                <span className="font-semibold">Nama Lengkap</span>
                <input required value={empDraft.name} onChange={(e) => setEmpDraft({ ...empDraft, name: e.target.value })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="font-semibold">Gaji Pokok</span>
                  <input type="number" value={empDraft.basicSalary} onChange={(e) => setEmpDraft({ ...empDraft, basicSalary: Number(e.target.value) || 0 })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
                </label>
                <label>
                  <span className="font-semibold">Tunjangan</span>
                  <input type="number" value={empDraft.allowance} onChange={(e) => setEmpDraft({ ...empDraft, allowance: Number(e.target.value) || 0 })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
                </label>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setEmpModal(false)} className="px-3 py-1.5 rounded border border-[#ced4da]">Batal</button>
                <button type="submit" className="px-3 py-1.5 rounded bg-[#0d6efd] text-white font-semibold">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLteShell>
  );
}
