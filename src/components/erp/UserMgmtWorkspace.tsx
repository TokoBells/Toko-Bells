import { useMemo, useState } from 'react';
import {
  Database,
  ShieldCheck,
  FileBarChart2,
  Settings,
  Users,
  UserCheck,
  Shield,
  Activity,
  Plus,
  Lock,
  Unlock,
  KeyRound,
  Save,
  X,
} from 'lucide-react';
import { useErpStore } from '../../data/erpStore';
import { SystemUserRecord } from '../../data/erpIntegratedTypes';
import { AuthUser } from '../LoginScreen';
import { ERP_MODULES } from '../../data/modules';
import { getAllowedModulesForRole } from '../../lib/accessControl';
import {
  AdminLteShell,
  ErpMenuGroup,
  ErpReportCard,
  MetricMiniCard,
  SimpleMasterCrud,
  SmallInfoBox,
} from './AdminLteShell';
import { AdminLteAreaChart, AdminLteSummaryCard } from './ModuleCharts';

const MENU_GROUPS: ErpMenuGroup[] = [
  {
    id: 'master',
    label: 'Master',
    icon: Database,
    items: [
      { key: 'data-pengguna', label: 'Data pengguna' },
      { key: 'role', label: 'Peran pengguna (Role)' },
      { key: 'permission', label: 'Hak akses (Permission)' },
      { key: 'kelompok', label: 'Kelompok pengguna' },
      { key: 'menu', label: 'Data menu sistem' },
      { key: 'modul', label: 'Data modul ERP' },
    ],
  },
  {
    id: 'kelola',
    label: 'Pengelolaan',
    icon: ShieldCheck,
    items: [
      { key: 'kelola-akun', label: 'Kelola status & reset sandi' },
      { key: 'sesi-login', label: 'Pengelolaan sesi login' },
      { key: 'audit-log', label: 'Audit Log aktivitas' },
    ],
  },
  {
    id: 'laporan',
    label: 'Laporan',
    icon: FileBarChart2,
    items: [
      { key: 'lap-pengguna', label: 'Laporan data pengguna' },
      { key: 'lap-aktif', label: 'Pengguna aktif & nonaktif' },
      { key: 'lap-role', label: 'Pengguna berdasarkan peran' },
      { key: 'lap-aktivitas', label: 'Laporan aktivitas pengguna' },
      { key: 'lap-login', label: 'Laporan riwayat login' },
      { key: 'lap-perubahan', label: 'Laporan perubahan data' },
      { key: 'lap-akses', label: 'Laporan hak akses pengguna' },
    ],
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    icon: Settings,
    items: [
      { key: 'set-identitas', label: 'Identitas sistem' },
      { key: 'set-menu', label: 'Hak akses menu' },
      { key: 'set-password', label: 'Keamanan password' },
      { key: 'set-percobaan', label: 'Batas percobaan login' },
      { key: 'set-sesi', label: 'Sesi login' },
      { key: 'set-auth', label: 'Autentikasi pengguna' },
      { key: 'set-keamanan', label: 'Kebijakan keamanan akun' },
    ],
  },
];

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard User Management',
  'data-pengguna': 'Data Pengguna',
  role: 'Peran Pengguna (Role)',
  permission: 'Hak Akses (Permission)',
  kelompok: 'Kelompok Pengguna',
  menu: 'Data Menu Sistem',
  modul: 'Data Modul ERP',
  'kelola-akun': 'Kelola Akun, Kunci & Reset Password',
  'sesi-login': 'Pengelolaan Sesi Login',
  'audit-log': 'Pencatatan Aktivitas Pengguna (Audit Log)',
  'lap-pengguna': 'Laporan Data Pengguna',
  'lap-aktif': 'Laporan Pengguna Aktif & Tidak Aktif',
  'lap-role': 'Laporan Pengguna Berdasarkan Peran',
  'lap-aktivitas': 'Laporan Aktivitas Pengguna',
  'lap-login': 'Laporan Riwayat Login',
  'lap-perubahan': 'Laporan Perubahan Data',
  'lap-akses': 'Laporan Hak Akses Pengguna',
  'set-identitas': 'Identitas Sistem',
  'set-menu': 'Pengaturan Hak Akses Menu',
  'set-password': 'Keamanan Password',
  'set-percobaan': 'Batas Percobaan Login',
  'set-sesi': 'Pengaturan Sesi Login',
  'set-auth': 'Autentikasi Pengguna',
  'set-keamanan': 'Kebijakan Keamanan Akun',
};

export function UserMgmtWorkspace({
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
  const { state, setState, company, addAuditLog } = useErpStore();
  const um = state.userMgmt;

  const [activePage, setActivePage] = useState('dashboard');
  const [toast, setToast] = useState('');
  const [userModal, setUserModal] = useState(false);
  const [userDraft, setUserDraft] = useState<SystemUserRecord | null>(null);
  const [passTarget, setPassTarget] = useState<SystemUserRecord | null>(null);
  const [newPassValue, setNewPassValue] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState(um.settings);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const metrics = useMemo(() => ({
    total: um.users.length,
    active: um.users.filter((u) => u.status === 'Aktif').length,
    inactive: um.users.filter((u) => u.status !== 'Aktif').length,
    admins: um.users.filter((u) => u.role === 'Administrator').length,
    logs: um.auditLogs.length,
    sessions: um.users.filter((u) => u.sessionActive).length,
  }), [um]);

  const activitySeries = [
    { name: 'Jul 26', primary: 28 },
    { name: 'Agu 26', primary: 35 },
    { name: 'Sep 26', primary: 42 },
    { name: 'Okt 26', primary: 51 },
    { name: 'Nov 26', primary: 48 },
    { name: 'Des 26', primary: Math.max(54, um.auditLogs.length * 6) },
  ];

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userDraft || !userDraft.name.trim()) return;
    setState((p) => {
      const exists = p.userMgmt.users.some((u) => u.id === userDraft.id);
      return {
        ...p,
        userMgmt: {
          ...p.userMgmt,
          users: exists
            ? p.userMgmt.users.map((u) => (u.id === userDraft.id ? userDraft : u))
            : [userDraft, ...p.userMgmt.users],
        },
      };
    });
    addAuditLog(user.email, 'User Management', 'UBAH', `Menyimpan akun ${userDraft.email} (${userDraft.role})`);
    setUserModal(false);
    notify(`Pengguna ${userDraft.name} tersimpan.`);
  };

  const handleSaveResetPass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passTarget || !newPassValue.trim()) return;
    if (newPassValue.trim().length < 4) {
      notify('Kata sandi minimal 4 karakter.');
      return;
    }
    setState((p) => ({
      ...p,
      userMgmt: {
        ...p.userMgmt,
        users: p.userMgmt.users.map((u) =>
          u.id === passTarget.id
            ? { ...u, password: newPassValue.trim(), failedAttempts: 0 }
            : u
        ),
      },
    }));
    addAuditLog(
      user.email,
      'User Management',
      'KEAMANAN',
      `Mengganti kata sandi unik untuk akun ${passTarget.email}`
    );
    notify(`Kata sandi ${passTarget.name} berhasil diperbarui.`);
    setPassTarget(null);
    setNewPassValue('');
    setShowNewPass(false);
  };

  const toggleUserStatus = (u: SystemUserRecord, nextStatus: SystemUserRecord['status']) => {
    setState((p) => ({
      ...p,
      userMgmt: {
        ...p.userMgmt,
        users: p.userMgmt.users.map((x) =>
          x.id === u.id ? { ...x, status: nextStatus, sessionActive: nextStatus === 'Aktif' ? x.sessionActive : false } : x
        ),
      },
    }));
    addAuditLog(user.email, 'User Management', 'KEAMANAN', `Ubah status ${u.email} → ${nextStatus}`);
    notify(`Status ${u.name} diubah menjadi ${nextStatus}.`);
  };

  const simpleMap: Record<string, { key: 'permissions' | 'userGroups' | 'systemMenus' | 'erpModules'; title: string; prefix: string; extra?: string }> = {
    permission: { key: 'permissions', title: 'Permission', prefix: 'PRM-' },
    kelompok: { key: 'userGroups', title: 'Kelompok Pengguna', prefix: 'UG-' },
    menu: { key: 'systemMenus', title: 'Menu Sistem', prefix: 'MNU-', extra: 'Cakupan' },
    modul: { key: 'erpModules', title: 'Modul ERP', prefix: 'MOD-' },
  };

  return (
    <AdminLteShell
      moduleLabel="User Management"
      moduleSubtitle="Manajemen Pengguna"
      user={user}
      menuGroups={MENU_GROUPS}
      activePage={activePage}
      pageTitle={TITLES[activePage] || 'User Management'}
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
            <SmallInfoBox value={metrics.total} label="Jumlah seluruh pengguna" color="#0d6efd" icon={Users} onMoreInfo={() => setActivePage('data-pengguna')} />
            <SmallInfoBox value={metrics.active} label="Pengguna aktif" color="#198754" icon={UserCheck} onMoreInfo={() => setActivePage('kelola-akun')} />
            <SmallInfoBox value={metrics.admins} label="Jumlah administrator" color="#ffc107" darkText icon={Shield} onMoreInfo={() => setActivePage('role')} />
            <SmallInfoBox value={metrics.logs} label="Total aktivitas (Audit Log)" color="#dc3545" icon={Activity} onMoreInfo={() => setActivePage('audit-log')} />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            <MetricMiniCard label="Pengguna tidak aktif / terkunci" value={metrics.inactive} />
            <MetricMiniCard label="Sesi login aktif" value={metrics.sessions} accentClass="text-[#198754]" />
            <MetricMiniCard label="Total peran (Role)" value={um.roles.length} accentClass="text-[#0d6efd]" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 bg-white border border-[#dee2e6] rounded-lg shadow-sm">
              <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
                Grafik Aktivitas Pengguna &amp; Login
              </div>
              <div className="p-4">
                <AdminLteAreaChart
                  data={activitySeries.map((d) => ({
                    name: d.name,
                    primary: d.primary,
                    secondary: Math.round(d.primary * 0.65),
                  }))}
                  primaryLabel="Aktivitas Sistem"
                  secondaryLabel="Login Berhasil"
                  primaryColor="#0d6efd"
                  secondaryColor="#198754"
                />
              </div>
            </div>
            <div className="lg:col-span-4">
              <AdminLteSummaryCard
                title="Ringkasan Keamanan Sistem"
                items={[
                  { label: 'Pengguna Aktif', value: `${metrics.active} / ${metrics.total} akun` },
                  { label: 'Total Peran (Role)', value: `${um.roles.length} peran` },
                  { label: 'Total Catatan Audit Log', value: `${metrics.logs} aktivitas` },
                ]}
              />
            </div>
          </div>

          <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#e9ecef] text-sm font-semibold">
              Riwayat Login Terakhir
            </div>
            <div className="divide-y divide-[#e9ecef] text-xs">
              {um.users.map((u) => (
                <div key={u.id} className="px-4 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#212529] truncate">{u.name}</p>
                    <p className="text-[11px] text-[#6c757d] truncate">{u.role} · {u.email}</p>
                  </div>
                  <span className="text-[11px] text-[#495057] whitespace-nowrap">{u.lastLogin}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {simpleMap[activePage] && (() => {
        const cfg = simpleMap[activePage];
        return (
          <SimpleMasterCrud
            title={cfg.title}
            items={um[cfg.key]}
            codePrefix={cfg.prefix}
            extraLabel={cfg.extra}
            onSave={(item) => {
              setState((p) => {
                const list = p.userMgmt[cfg.key];
                const exists = list.some((x) => x.id === item.id);
                return { ...p, userMgmt: { ...p.userMgmt, [cfg.key]: exists ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item] } };
              });
              notify(`${cfg.title} disimpan.`);
            }}
            onDelete={(id) =>
              setState((p) => ({ ...p, userMgmt: { ...p.userMgmt, [cfg.key]: p.userMgmt[cfg.key].filter((x) => x.id !== id) } }))
            }
          />
        );
      })()}

      {activePage === 'role' && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
              <tr>
                <th className="px-4 py-2.5">Kode</th>
                <th className="px-4 py-2.5">Peran</th>
                <th className="px-4 py-2.5">Deskripsi</th>
                <th className="px-4 py-2.5">Hak Akses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e9ecef]">
              {um.roles.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2.5 font-mono font-semibold">{r.code}</td>
                  <td className="px-4 py-2.5 font-medium">{r.name}</td>
                  <td className="px-4 py-2.5 text-[#6c757d]">{r.description}</td>
                  <td className="px-4 py-2.5 text-[#0d6efd] font-medium">{r.permissions.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(activePage === 'data-pengguna' || activePage === 'kelola-akun' || activePage === 'sesi-login') && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#dee2e6] flex items-center justify-between">
            <span className="text-xs text-[#6c757d]">{um.users.length} akun pengguna terdaftar</span>
            <button
              type="button"
              onClick={() => {
                setUserDraft({
                  id: `usr-${Date.now()}`,
                  name: '',
                  email: '',
                  role: um.roles[1]?.name || 'Admin Purchasing',
                  group: 'Operasional Toko',
                  status: 'Aktif',
                  lastLogin: '-',
                  failedAttempts: 0,
                  sessionActive: false,
                  password: '',
                });
                setUserModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0d6efd] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambah Pengguna
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
                <tr>
                  <th className="px-4 py-2.5">Nama</th>
                  <th className="px-4 py-2.5">Email</th>
                  <th className="px-4 py-2.5">Peran</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Sesi</th>
                  <th className="px-4 py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e9ecef]">
                {um.users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#f8f9fa]">
                    <td className="px-4 py-2.5 font-medium">{u.name}</td>
                    <td className="px-4 py-2.5 text-[#495057]">{u.email}</td>
                    <td className="px-4 py-2.5">{u.role}</td>
                    <td className={`px-4 py-2.5 font-semibold ${u.status === 'Aktif' ? 'text-[#198754]' : 'text-[#dc3545]'}`}>{u.status}</td>
                    <td className="px-4 py-2.5">{u.sessionActive ? 'Online' : 'Offline'}</td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap space-x-1">
                      <button
                        type="button"
                        onClick={() => {
                          setPassTarget(u);
                          setNewPassValue('');
                          setShowNewPass(false);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] rounded bg-[#0d6efd] text-white"
                      >
                        <KeyRound className="w-3 h-3" /> Ganti Sandi
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(u, u.status === 'Aktif' ? 'Terkunci' : 'Aktif')}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] rounded bg-[#ffc107] text-[#212529]"
                      >
                        {u.status === 'Aktif' ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        {u.status === 'Aktif' ? 'Kunci' : 'Aktifkan'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activePage === 'audit-log' && (
        <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
              <tr>
                <th className="px-4 py-2.5">Waktu</th>
                <th className="px-4 py-2.5">Pengguna</th>
                <th className="px-4 py-2.5">Modul</th>
                <th className="px-4 py-2.5">Aksi</th>
                <th className="px-4 py-2.5">Ringkasan Aktivitas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e9ecef]">
              {um.auditLogs.map((l) => (
                <tr key={l.id} className="hover:bg-[#f8f9fa]">
                  <td className="px-4 py-2.5 whitespace-nowrap text-[#6c757d]">{l.timestamp}</td>
                  <td className="px-4 py-2.5 font-medium">{l.user}</td>
                  <td className="px-4 py-2.5 text-[#0d6efd] font-semibold">{l.module}</td>
                  <td className="px-4 py-2.5 font-mono font-bold">{l.action}</td>
                  <td className="px-4 py-2.5">{l.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activePage.startsWith('lap-') && (
        <ErpReportCard
          title={TITLES[activePage]}
          subtitle="Laporan resmi User Management & Keamanan Sistem"
          company={company}
          headers={
            activePage === 'lap-aktivitas' || activePage === 'lap-login' || activePage === 'lap-perubahan'
              ? ['Waktu', 'Pengguna', 'Modul', 'Aksi', 'Ringkasan']
              : ['Nama', 'Email', 'Peran', 'Kelompok', 'Status', 'Login Terakhir']
          }
          rows={
            activePage === 'lap-aktivitas' || activePage === 'lap-login' || activePage === 'lap-perubahan'
              ? um.auditLogs.map((l) => [l.timestamp, l.user, l.module, l.action, l.summary])
              : um.users.map((u) => [u.name, u.email, u.role, u.group, u.status, u.lastLogin])
          }
          totalLabel={`${um.users.length} Pengguna · ${um.auditLogs.length} Log`}
        />
      )}

      {activePage.startsWith('set-') && (() => {
        const MENU_COLUMNS = ['Dashboard', 'Master', 'Transaksi', 'Laporan', 'Posting', 'Pengaturan'];
        const getDefaultMenusForRole = (roleName: string): string[] => {
          const lower = roleName.toLowerCase();
          if (lower.includes('admin') && !lower.includes('purchasing') && !lower.includes('gudang')) return MENU_COLUMNS;
          if (lower.includes('owner') || lower.includes('pemilik')) return MENU_COLUMNS;
          if (lower.includes('gudang') || lower.includes('inventory')) return ['Dashboard', 'Master', 'Transaksi', 'Laporan'];
          if (lower.includes('kasir') || lower.includes('sales')) return ['Dashboard', 'Transaksi', 'Laporan'];
          if (lower.includes('akuntan') || lower.includes('finance')) return ['Dashboard', 'Master', 'Transaksi', 'Laporan', 'Posting'];
          return ['Dashboard', 'Master', 'Transaksi', 'Laporan'];
        };
        const getRoleMenus = (roleName: string) =>
          settingsDraft.roleMenuAccess?.[roleName] ?? getDefaultMenusForRole(roleName);
        const toggleRoleMenu = (roleName: string, menuCol: string) => {
          const current = getRoleMenus(roleName);
          const next = current.includes(menuCol)
            ? current.filter((m) => m !== menuCol)
            : [...current, menuCol];
          setSettingsDraft({
            ...settingsDraft,
            roleMenuAccess: {
              ...(settingsDraft.roleMenuAccess || {}),
              [roleName]: next,
            },
          });
        };
        const getRoleModules = (roleName: string) =>
          getAllowedModulesForRole(roleName, settingsDraft.roleModuleAccess);
        const toggleRoleModule = (roleName: string, moduleId: string) => {
          const current = getRoleModules(roleName) as string[];
          const next = current.includes(moduleId)
            ? current.filter((m) => m !== moduleId)
            : [...current, moduleId];
          setSettingsDraft({
            ...settingsDraft,
            roleModuleAccess: {
              ...(settingsDraft.roleModuleAccess || {}),
              [roleName]: next,
            },
          });
        };

        return (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setState((p) => ({ ...p, userMgmt: { ...p.userMgmt, settings: settingsDraft } }));
              addAuditLog(user.email, 'User Management', 'KEAMANAN', `Memperbarui ${TITLES[activePage]}`);
              notify(`${TITLES[activePage]} berhasil disimpan.`);
            }}
            className={`bg-white border border-[#dee2e6] rounded-lg shadow-sm p-5 space-y-4 text-xs ${
              activePage === 'set-menu' ? 'max-w-3xl' : 'max-w-xl'
            }`}
          >
            <h2 className="text-sm font-bold border-b border-[#e9ecef] pb-2">{TITLES[activePage]}</h2>

            {activePage === 'set-identitas' && (
              <div className="space-y-4">
                <p className="text-[#6c757d]">
                  Atur nama dan informasi tampilan sistem ERP yang muncul pada halaman login dan tajuk aplikasi.
                </p>
                <label className="block">
                  <span className="font-semibold">Nama Sistem</span>
                  <input
                    value={settingsDraft.systemName}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, systemName: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="font-semibold">Versi Sistem</span>
                    <input
                      value={settingsDraft.systemVersion ?? 'v2.0'}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, systemVersion: e.target.value })}
                      placeholder="v2.0"
                      className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold">Subjudul Halaman Login</span>
                    <input
                      value={settingsDraft.loginSubtitle ?? 'Sistem ERP Full Integrated Toko Bells'}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, loginSubtitle: e.target.value })}
                      className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                    />
                  </label>
                </div>
                <div className="p-3 rounded bg-[#f8f9fa] border border-[#e9ecef] space-y-1 text-[#495057]">
                  <p className="font-semibold text-[#212529]">Terhubung dengan Identitas Perusahaan</p>
                  <p>Nama Usaha: <span className="font-medium">{company.name}</span></p>
                  <p>Alamat: <span className="font-medium">{company.address}</span></p>
                </div>
              </div>
            )}

            {activePage === 'set-menu' && (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-xs font-bold text-[#212529]">Hak Akses Modul ERP per Jobdesk</h3>
                    <p className="text-[#6c757d]">
                      Centang modul yang boleh dibuka oleh masing-masing peran (Role). Modul yang tidak dicentang akan otomatis terkunci pada halaman Launcher.
                    </p>
                  </div>
                  <div className="overflow-x-auto border border-[#dee2e6] rounded">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Peran (Role)</th>
                          {ERP_MODULES.map((m) => (
                            <th key={m.id} className="px-2 py-2.5 text-center font-semibold whitespace-nowrap">
                              {m.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e9ecef]">
                        {um.roles.map((r) => {
                          const allowedMods = getRoleModules(r.name);
                          return (
                            <tr key={r.id} className="hover:bg-[#f8f9fa]">
                              <td className="px-3 py-2.5 whitespace-nowrap">
                                <div className="font-semibold text-[#212529]">{r.name}</div>
                                <div className="text-[11px] text-[#6c757d]">{allowedMods.length}/7 modul</div>
                              </td>
                              {ERP_MODULES.map((m) => (
                                <td key={m.id} className="px-2 py-2.5 text-center">
                                  <input
                                    type="checkbox"
                                    checked={allowedMods.includes(m.id)}
                                    onChange={() => toggleRoleModule(r.name, m.id)}
                                    className="w-4 h-4 accent-[#0d6efd] cursor-pointer"
                                    aria-label={`Akses modul ${m.label} untuk ${r.name}`}
                                  />
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-xs font-bold text-[#212529]">Hak Akses Kelompok Menu</h3>
                    <p className="text-[#6c757d]">
                      Tentukan kelompok menu yang dapat diakses oleh setiap peran (Role) di dalam modul ERP Toko Bells.
                    </p>
                  </div>
                  <div className="overflow-x-auto border border-[#dee2e6] rounded">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#f8f9fa] border-b border-[#dee2e6]">
                        <tr>
                          <th className="px-3 py-2.5 font-semibold">Peran (Role)</th>
                          {MENU_COLUMNS.map((col) => (
                            <th key={col} className="px-2.5 py-2.5 text-center font-semibold whitespace-nowrap">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e9ecef]">
                        {um.roles.map((r) => {
                          const allowed = getRoleMenus(r.name);
                          return (
                            <tr key={r.id} className="hover:bg-[#f8f9fa]">
                              <td className="px-3 py-2.5">
                                <div className="font-semibold text-[#212529]">{r.name}</div>
                                <div className="text-[11px] text-[#6c757d]">{r.code}</div>
                              </td>
                              {MENU_COLUMNS.map((col) => (
                                <td key={col} className="px-2.5 py-2.5 text-center">
                                  <input
                                    type="checkbox"
                                    checked={allowed.includes(col)}
                                    onChange={() => toggleRoleMenu(r.name, col)}
                                    className="w-4 h-4 accent-[#0d6efd] cursor-pointer"
                                    aria-label={`Akses ${col} untuk ${r.name}`}
                                  />
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activePage === 'set-password' && (
              <div className="space-y-4">
                <p className="text-[#6c757d]">
                  Tetapkan standar kekuatan kata sandi untuk seluruh akun staf dan pengelola Toko Bells.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="font-semibold">Panjang Minimum Password</span>
                    <input
                      type="number"
                      min={6}
                      max={32}
                      value={settingsDraft.minPasswordLength}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, minPasswordLength: Number(e.target.value) || 6 })}
                      className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold">Masa Berlaku Password (hari)</span>
                    <input
                      type="number"
                      min={0}
                      max={365}
                      value={settingsDraft.passwordExpiryDays ?? 90}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, passwordExpiryDays: Number(e.target.value) || 0 })}
                      className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                    />
                    <span className="block mt-1 text-[11px] text-[#6c757d]">Isi 0 bila tidak pernah kedaluwarsa.</span>
                  </label>
                </div>
                <div className="space-y-2.5 pt-1">
                  <label className="flex items-start gap-2.5 p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.requireUppercase}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, requireUppercase: e.target.checked })}
                      className="mt-0.5 w-4 h-4 accent-[#0d6efd]"
                    />
                    <div>
                      <span className="font-semibold text-[#212529] block">Wajib huruf besar (A–Z)</span>
                      <span className="text-[11px] text-[#6c757d]">Kata sandi harus mengandung minimal satu huruf kapital.</span>
                    </div>
                  </label>
                  <label className="flex items-start gap-2.5 p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.requireNumberSymbol ?? true}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, requireNumberSymbol: e.target.checked })}
                      className="mt-0.5 w-4 h-4 accent-[#0d6efd]"
                    />
                    <div>
                      <span className="font-semibold text-[#212529] block">Wajib angka atau simbol</span>
                      <span className="text-[11px] text-[#6c757d]">Menambahkan perlindungan ekstra agar kata sandi tidak mudah ditebak.</span>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {activePage === 'set-percobaan' && (
              <div className="space-y-4">
                <p className="text-[#6c757d]">
                  Lindungi akun dari percobaan masuk berulang kali yang gagal atau tidak sah.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="font-semibold">Batas Maksimal Percobaan Login</span>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={settingsDraft.maxLoginAttempts}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, maxLoginAttempts: Number(e.target.value) || 3 })}
                      className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                    />
                  </label>
                  <label className="block">
                    <span className="font-semibold">Durasi Penguncian (menit)</span>
                    <input
                      type="number"
                      min={5}
                      max={1440}
                      value={settingsDraft.lockoutDurationMinutes ?? 30}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, lockoutDurationMinutes: Number(e.target.value) || 15 })}
                      className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                    />
                  </label>
                </div>
                <label className="flex items-start gap-2.5 p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.enforceLockout}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, enforceLockout: e.target.checked })}
                    className="mt-0.5 w-4 h-4 accent-[#0d6efd]"
                  />
                  <div>
                    <span className="font-semibold text-[#212529] block">Kunci akun otomatis saat melebihi batas</span>
                    <span className="text-[11px] text-[#6c757d]">
                      Akun akan terkunci sementara selama {settingsDraft.lockoutDurationMinutes ?? 30} menit setelah {settingsDraft.maxLoginAttempts} kali salah sandi berturut-turut.
                    </span>
                  </div>
                </label>
              </div>
            )}

            {activePage === 'set-sesi' && (
              <div className="space-y-4">
                <p className="text-[#6c757d]">
                  Atur masa aktif login pengguna dan perilaku sesi pada perangkat komputer atau ponsel.
                </p>
                <label className="block max-w-xs">
                  <span className="font-semibold">Timeout Sesi Otomatis (menit)</span>
                  <input
                    type="number"
                    min={5}
                    max={1440}
                    value={settingsDraft.sessionTimeoutMinutes}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, sessionTimeoutMinutes: Number(e.target.value) || 30 })}
                    className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                  />
                  <span className="block mt-1 text-[11px] text-[#6c757d]">Pengguna keluar otomatis bila tidak aktif selama durasi ini.</span>
                </label>
                <div className="space-y-2.5">
                  <label className="flex items-start gap-2.5 p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.allowMultiDevice ?? true}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, allowMultiDevice: e.target.checked })}
                      className="mt-0.5 w-4 h-4 accent-[#0d6efd]"
                    />
                    <div>
                      <span className="font-semibold text-[#212529] block">Izinkan login di banyak perangkat</span>
                      <span className="text-[11px] text-[#6c757d]">Satu akun dapat aktif bersamaan di laptop dan HP toko.</span>
                    </div>
                  </label>
                  <label className="flex items-start gap-2.5 p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.forceLogoutOnClose ?? false}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, forceLogoutOnClose: e.target.checked })}
                      className="mt-0.5 w-4 h-4 accent-[#0d6efd]"
                    />
                    <div>
                      <span className="font-semibold text-[#212529] block">Logout otomatis saat browser ditutup</span>
                      <span className="text-[11px] text-[#6c757d]">Disarankan untuk komputer bersama di area kasir atau gudang.</span>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {activePage === 'set-auth' && (
              <div className="space-y-4">
                <p className="text-[#6c757d]">
                  Pilih metode masuk yang diizinkan serta pembatasan domain email pengguna sistem.
                </p>
                <label className="block">
                  <span className="font-semibold">Mode Autentikasi</span>
                  <select
                    value={settingsDraft.authMode}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, authMode: e.target.value as 'Email & Sandi + Google' | 'Google OAuth Only' })}
                    className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da] bg-white"
                  >
                    <option value="Email & Sandi + Google">Email &amp; Sandi + Google</option>
                    <option value="Google OAuth Only">Google OAuth Only</option>
                  </select>
                </label>
                <label className="block">
                  <span className="font-semibold">Batasan Domain Email (opsional)</span>
                  <input
                    value={settingsDraft.allowedEmailDomain ?? ''}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, allowedEmailDomain: e.target.value })}
                    placeholder="Kosongkan agar semua email diizinkan (mis. @tokobells.id)"
                    className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
                  />
                </label>
                <label className="flex items-start gap-2.5 p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.requireEmailVerification ?? false}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, requireEmailVerification: e.target.checked })}
                    className="mt-0.5 w-4 h-4 accent-[#0d6efd]"
                  />
                  <div>
                    <span className="font-semibold text-[#212529] block">Wajib verifikasi email sebelum masuk</span>
                    <span className="text-[11px] text-[#6c757d]">Pengguna baru perlu memverifikasi alamat emailnya terlebih dahulu.</span>
                  </div>
                </label>
              </div>
            )}

            {activePage === 'set-keamanan' && (
              <div className="space-y-4">
                <p className="text-[#6c757d]">
                  Ringkasan seluruh aturan keamanan akun yang aktif saat ini beserta pengaturan pencatatan dan notifikasi keamanan.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button type="button" onClick={() => setActivePage('set-password')} className="text-left p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] hover:border-[#0d6efd] transition-colors">
                    <span className="block text-[11px] text-[#6c757d]">Keamanan Password</span>
                    <span className="font-semibold text-[#212529]">
                      Min. {settingsDraft.minPasswordLength} karakter
                      {settingsDraft.requireUppercase ? ' · Huruf besar' : ''}
                      {(settingsDraft.requireNumberSymbol ?? true) ? ' · Angka/simbol' : ''}
                    </span>
                  </button>
                  <button type="button" onClick={() => setActivePage('set-percobaan')} className="text-left p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] hover:border-[#0d6efd] transition-colors">
                    <span className="block text-[11px] text-[#6c757d]">Batas Percobaan Login</span>
                    <span className="font-semibold text-[#212529]">
                      Maks. {settingsDraft.maxLoginAttempts}x · Kunci {settingsDraft.enforceLockout ? `${settingsDraft.lockoutDurationMinutes ?? 30} mnt` : 'Nonaktif'}
                    </span>
                  </button>
                  <button type="button" onClick={() => setActivePage('set-sesi')} className="text-left p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] hover:border-[#0d6efd] transition-colors">
                    <span className="block text-[11px] text-[#6c757d]">Sesi Login</span>
                    <span className="font-semibold text-[#212529]">
                      Timeout {settingsDraft.sessionTimeoutMinutes} mnt · {(settingsDraft.allowMultiDevice ?? true) ? 'Multi-perangkat' : '1 perangkat'}
                    </span>
                  </button>
                  <button type="button" onClick={() => setActivePage('set-auth')} className="text-left p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] hover:border-[#0d6efd] transition-colors">
                    <span className="block text-[11px] text-[#6c757d]">Autentikasi</span>
                    <span className="font-semibold text-[#212529]">{settingsDraft.authMode}</span>
                  </button>
                </div>
                <div className="space-y-2.5 pt-1">
                  <label className="flex items-start gap-2.5 p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.logFailedLogins ?? true}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, logFailedLogins: e.target.checked })}
                      className="mt-0.5 w-4 h-4 accent-[#0d6efd]"
                    />
                    <div>
                      <span className="font-semibold text-[#212529] block">Catat percobaan login gagal ke Audit Log</span>
                      <span className="text-[11px] text-[#6c757d]">Memudahkan pemilik toko memantau aktivitas masuk yang mencurigakan.</span>
                    </div>
                  </label>
                  <label className="flex items-start gap-2.5 p-3 rounded border border-[#e9ecef] bg-[#f8f9fa] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsDraft.notifyNewLogin ?? true}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, notifyNewLogin: e.target.checked })}
                      className="mt-0.5 w-4 h-4 accent-[#0d6efd]"
                    />
                    <div>
                      <span className="font-semibold text-[#212529] block">Peringatan saat login dari perangkat baru</span>
                      <span className="text-[11px] text-[#6c757d]">Menandai sesi baru pada dasbor keamanan agar segera terpantau.</span>
                    </div>
                  </label>
                </div>
              </div>
            )}

            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0d6efd] text-white font-semibold hover:bg-[#0b5ed7]">
              <Save className="w-3.5 h-3.5" />
              Simpan Pengaturan
            </button>
          </form>
        );
      })()}

      {userModal && userDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[#dee2e6] flex items-center justify-between">
              <h3 className="text-sm font-bold">Form Pengguna</h3>
              <button type="button" onClick={() => setUserModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveUser} className="p-4 space-y-3 text-xs">
              <label className="block">
                <span className="font-semibold">Nama Lengkap</span>
                <input required value={userDraft.name} onChange={(e) => setUserDraft({ ...userDraft, name: e.target.value })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
              </label>
              <label className="block">
                <span className="font-semibold">Email</span>
                <input type="email" required value={userDraft.email} onChange={(e) => setUserDraft({ ...userDraft, email: e.target.value })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]" />
              </label>
              <label className="block">
                <span className="font-semibold">Peran (Role)</span>
                <select value={userDraft.role} onChange={(e) => setUserDraft({ ...userDraft, role: e.target.value })} className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white">
                  {um.roles.map((r) => <option key={r.id} value={r.name}>{r.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="font-semibold">Kata Sandi Unik Akun</span>
                <input
                  type="password"
                  required
                  minLength={4}
                  placeholder="Minimal 4 karakter (rahasia pengguna ini)"
                  value={userDraft.password || ''}
                  onChange={(e) => setUserDraft({ ...userDraft, password: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                />
                <span className="block text-[10px] text-[#6c757d] mt-1">
                  Setiap karyawan memakai kata sandi sendiri agar hanya bisa mengakses modul sesuai jobdesknya.
                </span>
              </label>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setUserModal(false)} className="px-3 py-1.5 rounded border border-[#ced4da]">Batal</button>
                <button type="submit" className="px-3 py-1.5 rounded bg-[#0d6efd] text-white font-semibold">Simpan Pengguna</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {passTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-[#dee2e6] flex items-center justify-between">
              <h3 className="text-sm font-bold">Ganti Kata Sandi Unik</h3>
              <button type="button" onClick={() => setPassTarget(null)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveResetPass} className="p-4 space-y-3 text-xs">
              <p className="text-[#495057] leading-relaxed">
                Atur kata sandi baru untuk <strong>{passTarget.name}</strong> ({passTarget.role}) — <span className="text-[#6c757d]">{passTarget.email}</span>.
              </p>
              <label className="block">
                <span className="font-semibold">Kata Sandi Baru</span>
                <input
                  type={showNewPass ? 'text' : 'password'}
                  required
                  minLength={4}
                  autoFocus
                  placeholder="Minimal 4 karakter"
                  value={newPassValue}
                  onChange={(e) => setNewPassValue(e.target.value)}
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                />
              </label>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-[#495057] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showNewPass}
                  onChange={(e) => setShowNewPass(e.target.checked)}
                />
                <span>Tampilkan kata sandi</span>
              </label>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setPassTarget(null)} className="px-3 py-1.5 rounded border border-[#ced4da]">Batal</button>
                <button type="submit" className="px-3 py-1.5 rounded bg-[#0d6efd] text-white font-semibold">Simpan Sandi</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLteShell>
  );
}
