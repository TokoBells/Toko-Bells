import React, { useMemo, useState } from 'react';
import {
  Menu,
  X,
  ArrowLeft,
  Code2,
  Gauge,
  ChevronDown,
  ChevronRight,
  Circle,
  LogOut,
  ArrowRightCircle,
  Printer,
  Download,
  FileDown,
  Search,
  Plus,
  Pencil,
  Trash2,
  Save,
  Store,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CompanyProfile, OWNER_NAME } from '../../data/purchasingTypes';
import { AuthUser } from '../LoginScreen';
import {
  createOfficialStampDataUrl,
  createOwnerSignatureDataUrl,
} from '../../utils/officialStamp';
import { SimpleMasterItem } from '../../data/erpIntegratedTypes';

export interface ErpMenuGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: { key: string; label: string }[];
}

interface AdminLteShellProps {
  moduleLabel: string;
  moduleSubtitle: string;
  user: AuthUser;
  menuGroups: ErpMenuGroup[];
  activePage: string;
  pageTitle: string;
  onNavigate: (page: string) => void;
  onBack: () => void;
  onOpenStorefront?: () => void;
  onOpenGas?: () => void;
  onLogout: () => void;
  toast?: string;
  children: React.ReactNode;
}

export function AdminLteShell({
  moduleLabel,
  moduleSubtitle,
  user,
  menuGroups,
  activePage,
  pageTitle,
  onNavigate,
  onBack,
  onOpenStorefront,
  onOpenGas,
  onLogout,
  toast,
  children,
}: AdminLteShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [menuQuery, setMenuQuery] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    menuGroups.forEach((g, idx) => {
      initial[g.id] = idx < 2;
    });
    return initial;
  });

  const navigate = (key: string) => {
    onNavigate(key);
    setMobileDrawer(false);
    const parent = menuGroups.find((g) => g.items.some((i) => i.key === key));
    if (parent) {
      setExpanded((prev) => ({ ...prev, [parent.id]: true }));
    }
  };

  const filteredMenuGroups = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    if (!q) return menuGroups;
    return menuGroups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) =>
            i.label.toLowerCase().includes(q) || g.label.toLowerCase().includes(q)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [menuGroups, menuQuery]);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#343a40] text-[#c2c7d0] select-none">
      {/* Brand */}
      <div className="h-[56px] px-4 flex items-center gap-3 border-b border-[#4b545c] shrink-0">
        <div className="w-8 h-8 rounded-full bg-white text-[#212529] font-display text-sm font-bold flex items-center justify-center shrink-0">
          B
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white leading-tight truncate">
            Toko Bells
          </p>
          <p className="text-[11px] text-[#adb5bd] leading-tight truncate">
            {moduleSubtitle}
          </p>
        </div>
      </div>

      {/* Menu search */}
      <div className="px-3 pt-3 pb-2 shrink-0">
        <div className="relative">
          <input
            type="text"
            value={menuQuery}
            onChange={(e) => setMenuQuery(e.target.value)}
            placeholder="Filter menu..."
            aria-label="Filter menu"
            className="w-full pl-3 pr-7 py-1.5 rounded text-xs bg-[#3f474e] border border-[#56606a] text-white placeholder:text-[#9aa5b1] focus:outline-none focus:border-[#0d6efd]"
          />
          {menuQuery && (
            <button
              type="button"
              onClick={() => setMenuQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#adb5bd] hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Nav list */}
      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-medium transition-colors ${
            activePage === 'dashboard'
              ? 'bg-[#0d6efd] text-white'
              : 'text-[#c2c7d0] hover:bg-[#494e53] hover:text-white'
          }`}
        >
          <Gauge className="w-4 h-4 shrink-0" />
          <span className="truncate">Dashboard</span>
        </button>

        {filteredMenuGroups.map((group) => {
          const Icon = group.icon;
          const isOpen = menuQuery.trim() ? true : Boolean(expanded[group.id]);
          const hasActive = group.items.some((i) => i.key === activePage);
          return (
            <div key={group.id} className="pt-1">
              <button
                type="button"
                onClick={() =>
                  setExpanded((prev) => ({ ...prev, [group.id]: !prev[group.id] }))
                }
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded text-xs font-semibold transition-colors ${
                  hasActive
                    ? 'bg-[#494e53] text-white'
                    : 'text-[#c2c7d0] hover:bg-[#494e53] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{group.label}</span>
                </span>
                {isOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="mt-1 space-y-0.5 pl-2">
                  {group.items.map((item) => {
                    const isActive = activePage === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => navigate(item.key)}
                        className={`w-full flex items-center gap-2 px-3 py-1.5 rounded text-xs transition-colors text-left ${
                          isActive
                            ? 'bg-white text-[#212529] font-semibold'
                            : 'text-[#c2c7d0] hover:bg-[#494e53] hover:text-white'
                        }`}
                      >
                        <Circle
                          className={`w-2 h-2 shrink-0 ${
                            isActive ? 'fill-[#0d6efd] text-[#0d6efd]' : ''
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f6f9] text-[#212529]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-[width] duration-200 overflow-hidden print:hidden ${
          sidebarOpen ? 'w-[258px]' : 'w-0'
        }`}
      >
        <div className="w-[258px] h-screen sticky top-0">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileDrawer && (
        <div className="fixed inset-0 z-50 md:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileDrawer(false)}
          />
          <div className="relative w-[262px] max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top White Navbar */}
        <header className="h-[56px] bg-white border-b border-[#dee2e6] px-4 flex items-center justify-between gap-3 sticky top-0 z-30 print:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((p) => !p)}
              aria-label="Toggle sidebar"
              className="hidden md:inline-flex p-2 rounded text-[#495057] hover:bg-[#e9ecef] transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileDrawer(true)}
              aria-label="Buka menu"
              className="md:hidden p-2 rounded text-[#495057] hover:bg-[#e9ecef] transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#495057] hover:text-[#212529] px-2 py-1.5 rounded hover:bg-[#e9ecef] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Semua Modul</span>
            </button>
            {onOpenStorefront && (
              <button
                type="button"
                onClick={onOpenStorefront}
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-medium text-[#C93B72] hover:bg-[#FCE8F0] px-2.5 py-1.5 rounded transition-colors whitespace-nowrap shrink-0"
              >
                <Store className="w-3.5 h-3.5" />
                <span>Toko Online</span>
              </button>
            )}
            {onOpenGas && (
              <button
                type="button"
                onClick={onOpenGas}
                className="hidden lg:inline-flex items-center gap-1.5 text-xs font-medium text-[#495057] hover:text-[#212529] px-2.5 py-1.5 rounded hover:bg-[#e9ecef] transition-colors whitespace-nowrap shrink-0"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Kode GAS</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline text-xs font-medium text-[#495057] truncate max-w-[180px]">
              {user.name}
            </span>
            <span className="w-8 h-8 rounded-full bg-[#343a40] text-white text-xs font-bold flex items-center justify-center shrink-0">
              {(user.name.trim().charAt(0) || 'A').toUpperCase()}
            </span>
            <button
              type="button"
              onClick={onLogout}
              title="Keluar dari sistem"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#dc3545] hover:bg-[#f8d7da]/50 px-2 py-1.5 rounded transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 p-4 sm:p-6 space-y-5 max-w-[1400px] w-full mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
            <h1 className="text-xl font-bold text-[#212529]">{pageTitle}</h1>
            <div className="text-xs text-[#6c757d]">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="text-[#0d6efd] hover:underline"
              >
                Home
              </button>
              <span className="mx-1.5">/</span>
              <span>{moduleLabel}</span>
              <span className="mx-1.5">/</span>
              <span className="text-[#495057]">{pageTitle}</span>
            </div>
          </div>

          {toast && (
            <div className="rounded-md bg-[#d1e7dd] border border-[#badbcc] text-[#0f5132] px-4 py-2.5 text-xs font-medium print:hidden">
              {toast}
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}

/* ==================== REUSABLE ADMINLTE KPI BOX ==================== */
export function SmallInfoBox({
  value,
  label,
  color,
  icon: Icon,
  onMoreInfo,
  darkText = false,
}: {
  value: string | number;
  label: string;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
  onMoreInfo?: () => void;
  darkText?: boolean;
}) {
  return (
    <div
      className="rounded-md overflow-hidden shadow-sm flex flex-col justify-between"
      style={{ backgroundColor: color, color: darkText ? '#212529' : '#ffffff' }}
    >
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-2xl sm:text-3xl font-bold tabular-nums leading-none truncate">
            {value}
          </p>
          <p
            className={`mt-2.5 text-xs sm:text-sm font-medium leading-snug ${
              darkText ? 'text-[#212529]/90' : 'text-white/95'
            }`}
          >
            {label}
          </p>
        </div>
        <Icon className="w-11 h-11 text-black/15 shrink-0" />
      </div>
      {onMoreInfo && (
        <button
          type="button"
          onClick={onMoreInfo}
          className="w-full py-1.5 px-4 bg-black/10 hover:bg-black/20 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
        >
          <span>More info</span>
          <ArrowRightCircle className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

/* ==================== COMPACT STAT STRIP ==================== */
export function MetricMiniCard({
  label,
  value,
  accentClass = 'text-[#212529]',
}: {
  label: string;
  value: string | number;
  accentClass?: string;
}) {
  return (
    <div className="bg-white border border-[#dee2e6] rounded-md px-4 py-3 shadow-sm">
      <p className="text-[11px] font-medium text-[#6c757d]">{label}</p>
      <p className={`text-base sm:text-lg font-bold tabular-nums mt-0.5 truncate ${accentClass}`}>
        {value}
      </p>
    </div>
  );
}

/* ==================== OFFICIAL REPORT VIEW WITH CSV / PDF / PRINT ==================== */
function formatLongIndoDate(date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function ErpReportCard({
  title,
  subtitle,
  company,
  headers,
  rows,
  totalLabel,
  totalValue,
  filterSlot,
}: {
  title: string;
  subtitle: string;
  company: CompanyProfile;
  headers: string[];
  rows: (string | number)[][];
  totalLabel?: string;
  totalValue?: string;
  filterSlot?: React.ReactNode;
}) {
  const storeName = company.name?.trim() || 'Toko Bells';
  const ownerName = company.ownerName?.trim() || OWNER_NAME;
  const todayLabel = useMemo(() => formatLongIndoDate(new Date()), []);
  const stampUrl = useMemo(
    () => (typeof document !== 'undefined' ? createOfficialStampDataUrl(storeName) : ''),
    [storeName]
  );
  const signatureUrl = useMemo(
    () => (typeof document !== 'undefined' ? createOwnerSignatureDataUrl() : ''),
    []
  );

  const handleCsv = () => {
    const escape = (val: string | number) => {
      const s = String(val ?? '');
      return s.includes(',') || s.includes('"') || s.includes('\n')
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    };
    const csv =
      '\uFEFF' +
      [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePdf = () => {
    const doc = new jsPDF({ orientation: headers.length > 6 ? 'landscape' : 'portrait' });
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(storeName, 14, 16);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(80);
    doc.text(`${company.address} · Telp: ${company.phone} · ${company.email}`, 14, 21);

    doc.setDrawColor(200);
    doc.line(14, 24, doc.internal.pageSize.getWidth() - 14, 24);

    doc.setTextColor(25);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(title, 14, 31);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(90);
    doc.text(subtitle, 14, 36);

    autoTable(doc, {
      startY: 41,
      head: [headers],
      body: rows.map((r) => r.map((c) => String(c ?? ''))),
      styles: { fontSize: 8, cellPadding: 2.5 },
      headStyles: { fillColor: [52, 58, 64], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 249, 250] },
    });

    const finalY =
      ((doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY || 90) +
      8;
    const pageW = doc.internal.pageSize.getWidth();
    doc.setFontSize(9);
    doc.setTextColor(33);
    if (totalLabel) {
      doc.setFont('helvetica', 'bold');
      doc.text(`${totalLabel}${totalValue ? ` · ${totalValue}` : ''}`, 14, finalY);
    }

    const signX = pageW - 72;
    const signY = Math.min(finalY + 8, doc.internal.pageSize.getHeight() - 52);
    doc.setFont('helvetica', 'normal');
    doc.text(`Tangerang, ${todayLabel}`, signX, signY);
    doc.text('Mengetahui,', signX, signY + 5);
    doc.text(`Pemilik ${storeName}`, signX, signY + 9);
    if (signatureUrl) {
      try {
        doc.addImage(signatureUrl, 'PNG', signX + 2, signY + 11, 34, 16);
      } catch {
        // ignore image error
      }
    }
    if (stampUrl) {
      try {
        doc.addImage(stampUrl, 'PNG', signX - 10, signY + 9, 22, 22);
      } catch {
        // ignore image error
      }
    }
    doc.setFont('helvetica', 'bold');
    doc.text(ownerName, signX, signY + 32);

    doc.save(`${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.pdf`);
  };

  return (
    <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">{filterSlot}</div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[#198754] hover:bg-[#157347] text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handlePdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[#dc3545] hover:bg-[#bb2d3b] text-white transition-colors"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Unduh PDF</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[#0d6efd] hover:bg-[#0b5ed7] text-white transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak</span>
          </button>
        </div>
      </div>

      {/* Printable Report Header */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="border-b border-[#dee2e6] pb-3 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#212529]">{title}</h2>
            <p className="text-xs text-[#6c757d] mt-0.5">{subtitle}</p>
          </div>
          <div className="text-xs text-[#6c757d] sm:text-right">
            <p className="font-semibold text-[#212529]">{storeName}</p>
            <p>{company.address}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-[#f8f9fa] border-y border-[#dee2e6] text-[#495057]">
              <tr>
                {headers.map((h) => (
                  <th key={h} className="px-3 py-2.5 font-semibold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e9ecef]">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={headers.length}
                    className="px-3 py-8 text-center text-[#6c757d]"
                  >
                    Tidak ada data pada filter ini.
                  </td>
                </tr>
              ) : (
                rows.map((r, i) => (
                  <tr key={i} className="hover:bg-[#f8f9fa]">
                    {r.map((cell, j) => (
                      <td key={j} className="px-3 py-2 text-[#343a40] whitespace-nowrap">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Summary & Official Signature + Stamp */}
        <div className="pt-4 border-t border-[#e9ecef] flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
          <div className="text-xs text-[#495057]">
            {totalLabel && (
              <p>
                Ringkasan: <strong className="text-[#212529]">{totalLabel}</strong>
                {totalValue && (
                  <>
                    {' · '}
                    <strong className="text-[#0d6efd] font-mono tabular-nums">
                      {totalValue}
                    </strong>
                  </>
                )}
              </p>
            )}
          </div>

          <div className="text-center text-xs text-[#343a40] min-w-[200px]">
            <p>Tangerang, {todayLabel}</p>
            <p className="mt-0.5">Mengetahui, Pemilik {storeName}</p>
            <div className="relative h-16 flex items-center justify-center my-1">
              {stampUrl && (
                <img
                  src={stampUrl}
                  alt="Stempel resmi Toko Bells"
                  className="w-16 h-16 object-contain opacity-85 -mr-5"
                />
              )}
              {signatureUrl && (
                <img
                  src={signatureUrl}
                  alt="Tanda tangan pemilik"
                  className="h-14 object-contain"
                />
              )}
            </div>
            <p className="font-bold underline">{ownerName}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== REUSABLE SIMPLE MASTER CRUD ==================== */
export function SimpleMasterCrud({
  title,
  items,
  codePrefix,
  onSave,
  onDelete,
  extraLabel,
}: {
  title: string;
  items: SimpleMasterItem[];
  codePrefix: string;
  onSave: (item: SimpleMasterItem) => void;
  onDelete: (id: string) => void;
  extraLabel?: string;
}) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<SimpleMasterItem | null>(null);
  const [openModal, setOpenModal] = useState(false);

  const filtered = items.filter((it) =>
    `${it.code} ${it.name} ${it.description || ''} ${it.extra || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const startNew = () => {
    setEditing({
      id: `${codePrefix.toLowerCase()}-${Date.now()}`,
      code: `${codePrefix}${String(items.length + 1).padStart(2, '0')}`,
      name: '',
      description: '',
      extra: '',
      status: 'Aktif',
    });
    setOpenModal(true);
  };

  return (
    <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#6c757d] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Cari ${title.toLowerCase()}...`}
            className="pl-8 pr-3 py-1.5 text-xs rounded border border-[#ced4da] w-56 focus:outline-none focus:border-[#0d6efd]"
          />
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-[#0d6efd] hover:bg-[#0b5ed7] text-white"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Tambah {title}</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#f8f9fa] border-b border-[#dee2e6] text-[#495057]">
            <tr>
              <th className="px-4 py-2.5 font-semibold w-12">No</th>
              <th className="px-4 py-2.5 font-semibold">Kode</th>
              <th className="px-4 py-2.5 font-semibold">Nama {title}</th>
              {extraLabel && <th className="px-4 py-2.5 font-semibold">{extraLabel}</th>}
              <th className="px-4 py-2.5 font-semibold">Keterangan</th>
              <th className="px-4 py-2.5 font-semibold">Status</th>
              <th className="px-4 py-2.5 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e9ecef]">
            {filtered.map((it, idx) => (
              <tr key={it.id} className="hover:bg-[#f8f9fa]">
                <td className="px-4 py-2.5 text-[#6c757d]">{idx + 1}</td>
                <td className="px-4 py-2.5 font-mono font-semibold text-[#212529]">
                  {it.code}
                </td>
                <td className="px-4 py-2.5 font-medium text-[#212529]">{it.name}</td>
                {extraLabel && (
                  <td className="px-4 py-2.5 text-[#495057]">{it.extra || '-'}</td>
                )}
                <td className="px-4 py-2.5 text-[#6c757d]">{it.description || '-'}</td>
                <td className="px-4 py-2.5">
                  <span
                    className={`font-semibold ${
                      it.status === 'Aktif' ? 'text-[#198754]' : 'text-[#6c757d]'
                    }`}
                  >
                    {it.status}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing({ ...it });
                      setOpenModal(true);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-[#ffc107] hover:bg-[#e0a800] text-[#212529] mr-1.5"
                  >
                    <Pencil className="w-3 h-3" />
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(it.id)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-[#dc3545] hover:bg-[#bb2d3b] text-white"
                  >
                    <Trash2 className="w-3 h-3" />
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {openModal && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-4 py-3 border-b border-[#dee2e6] flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#212529]">Form {title}</h3>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="text-[#6c757d] hover:text-[#212529]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!editing.name.trim()) return;
                onSave(editing);
                setOpenModal(false);
              }}
              className="p-4 space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="font-semibold text-[#495057]">Kode</span>
                  <input
                    required
                    value={editing.code}
                    onChange={(e) => setEditing({ ...editing, code: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#495057]">Status</span>
                  <select
                    value={editing.status}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value as 'Aktif' | 'Nonaktif',
                      })
                    }
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da] bg-white"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="font-semibold text-[#495057]">Nama {title}</span>
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                />
              </label>
              {extraLabel && (
                <label className="block">
                  <span className="font-semibold text-[#495057]">{extraLabel}</span>
                  <input
                    value={editing.extra || ''}
                    onChange={(e) => setEditing({ ...editing, extra: e.target.value })}
                    className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                  />
                </label>
              )}
              <label className="block">
                <span className="font-semibold text-[#495057]">Keterangan</span>
                <textarea
                  rows={2}
                  value={editing.description || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="mt-1 w-full px-2.5 py-1.5 rounded border border-[#ced4da]"
                />
              </label>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="px-3 py-1.5 rounded border border-[#ced4da] text-[#495057]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-[#0d6efd] hover:bg-[#0b5ed7] text-white font-semibold"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== SHARED COMPANY IDENTITY SETTINGS ==================== */
export function SharedCompanySettings({
  company,
  onSave,
}: {
  company: CompanyProfile;
  onSave: (next: CompanyProfile) => void;
}) {
  const [draft, setDraft] = useState<CompanyProfile>(company);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(draft);
      }}
      className="bg-white border border-[#dee2e6] rounded-lg shadow-sm p-5 max-w-2xl space-y-4 text-xs"
    >
      <div className="border-b border-[#e9ecef] pb-2">
        <h2 className="text-sm font-bold text-[#212529]">Identitas Perusahaan (Tersinkron Semua Modul)</h2>
        <p className="text-[#6c757d] mt-0.5">
          Perubahan otomatis dipakai pada seluruh kop laporan PDF, cetak, dan dokumen ERP Toko Bells.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <label className="block">
          <span className="font-semibold text-[#495057]">Nama Toko / Perusahaan</span>
          <input
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
          />
        </label>
        <label className="block">
          <span className="font-semibold text-[#495057]">Nama Pemilik Toko</span>
          <input
            value={draft.ownerName}
            onChange={(e) => setDraft({ ...draft, ownerName: e.target.value })}
            className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="font-semibold text-[#495057]">Alamat Lengkap</span>
          <textarea
            rows={2}
            value={draft.address}
            onChange={(e) => setDraft({ ...draft, address: e.target.value })}
            className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
          />
        </label>
        <label className="block">
          <span className="font-semibold text-[#495057]">Telepon</span>
          <input
            value={draft.phone}
            onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
            className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
          />
        </label>
        <label className="block">
          <span className="font-semibold text-[#495057]">Email</span>
          <input
            type="email"
            value={draft.email}
            onChange={(e) => setDraft({ ...draft, email: e.target.value })}
            className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
          />
        </label>
        <label className="block">
          <span className="font-semibold text-[#495057]">NPWP</span>
          <input
            value={draft.npwp}
            onChange={(e) => setDraft({ ...draft, npwp: e.target.value })}
            className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
          />
        </label>
        <label className="block">
          <span className="font-semibold text-[#495057]">Penandatangan</span>
          <input
            value={draft.purchasingHead}
            onChange={(e) => setDraft({ ...draft, purchasingHead: e.target.value })}
            className="mt-1 w-full px-3 py-2 rounded border border-[#ced4da]"
          />
        </label>
      </div>
      <div className="pt-2">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0d6efd] hover:bg-[#0b5ed7] text-white font-semibold"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Simpan Identitas</span>
        </button>
      </div>
    </form>
  );
}
