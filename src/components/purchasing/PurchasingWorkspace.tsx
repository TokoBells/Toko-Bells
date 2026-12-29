import { useEffect, useMemo, useState } from 'react';
import {
  Menu,
  X,
  ArrowLeft,
  Code2,
  Gauge,
  Database,
  ShoppingCart,
  FileBarChart2,
  Settings,
  ChevronDown,
  ChevronRight,
  Circle,
  Truck,
  ClipboardList,
  PackageCheck,
  RotateCcw,
  Plus,
  FileText,
  Search,
  ArrowRightCircle,
  Save,
  RefreshCw,
  LogOut,
} from 'lucide-react';
import {
  CompanyProfile,
  GoodsReceipt,
  GroupAuditLog,
  GroupStatus,
  INITIAL_PURCHASING_STATE,
  PoStatus,
  PurchaseOrder,
  PurchaseReturn,
  PurchasingState,
  STORE_NAME,
  Supplier,
  SupplierGroup,
  TOKO_BELLS_CATEGORIES,
  TokoBellsProduct,
  buildMonthlyChartSeries,
  calcPoTotals,
  calcReceiptTotal,
  calcReturnTotal,
  formatAuditTimestamp,
  formatRupiah,
  formatShortDate,
} from '../../data/purchasingTypes';
import { AuthUser } from '../LoginScreen';
import { BlueCardSparkline, PurchaseAreaChart } from './PurchasingCharts';
import {
  GroupFormModal,
  PoDocumentModal,
  PoFormModal,
  ProductFormModal,
  ReceiptFormModal,
  ReturnFormModal,
  SupplierFormModal,
} from './PurchasingForms';
import { User as FirebaseUser } from 'firebase/auth';
import {
  deleteProductFromCloud,
  isOwnerEmail,
  subscribeAllProductsAdmin,
  syncProductToCloud,
} from '../../lib/cloudStore';
import { PurchasingReports, ReportKind } from './PurchasingReports';

type PageKey =
  | 'dashboard'
  | 'kelompok-pemasok'
  | 'data-pemasok'
  | 'data-produk'
  | 'pesanan-pembelian'
  | 'penerimaan-barang'
  | 'retur-pembelian'
  | ReportKind
  | 'identitas-perusahaan';

interface MenuGroupDef {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: { key: PageKey; label: string }[];
}

const MENU_GROUPS: MenuGroupDef[] = [
  {
    id: 'master',
    label: 'Master',
    icon: Database,
    items: [
      { key: 'kelompok-pemasok', label: 'Kelompok pemasok' },
      { key: 'data-pemasok', label: 'Data pemasok' },
      { key: 'data-produk', label: 'Data produk' },
    ],
  },
  {
    id: 'transaksi',
    label: 'Transaksi',
    icon: ShoppingCart,
    items: [
      { key: 'pesanan-pembelian', label: 'Pesanan pembelian' },
      { key: 'penerimaan-barang', label: 'Penerimaan barang' },
      { key: 'retur-pembelian', label: 'Retur pembelian' },
    ],
  },
  {
    id: 'laporan',
    label: 'Laporan',
    icon: FileBarChart2,
    items: [
      { key: 'lap-pemasok', label: 'Laporan data pemasok' },
      { key: 'lap-po-periode', label: 'Laporan PO per-periode' },
      { key: 'lap-po-pemasok', label: 'Laporan PO per-pemasok' },
      { key: 'lap-terima-periode', label: 'Laporan penerimaan per-periode' },
      { key: 'lap-terima-pemasok', label: 'Laporan penerimaan per-pemasok' },
      { key: 'lap-retur-periode', label: 'Laporan retur per-periode' },
    ],
  },
  {
    id: 'pengaturan',
    label: 'Pengaturan',
    icon: Settings,
    items: [{ key: 'identitas-perusahaan', label: 'Identitas perusahaan' }],
  },
];

const PAGE_TITLES: Record<PageKey, string> = {
  dashboard: 'Dashboard',
  'kelompok-pemasok': 'Kelompok Pemasok',
  'data-pemasok': 'Data Pemasok',
  'data-produk': 'Data Produk Toko Bells',
  'pesanan-pembelian': 'Pesanan Pembelian',
  'penerimaan-barang': 'Penerimaan Barang',
  'retur-pembelian': 'Retur Pembelian',
  'lap-pemasok': 'Laporan Data Pemasok',
  'lap-po-periode': 'Laporan Pesanan Pembelian per-Periode',
  'lap-po-pemasok': 'Laporan Pesanan Pembelian per-Pemasok',
  'lap-terima-periode': 'Laporan Penerimaan Barang per-Periode',
  'lap-terima-pemasok': 'Laporan Penerimaan Barang per-Pemasok',
  'lap-retur-periode': 'Laporan Retur Barang per-Periode',
  'identitas-perusahaan': 'Identitas Perusahaan',
};

const STORAGE_KEY = 'erp_purchasing_toko_bells_v7';

interface PurchasingWorkspaceProps {
  user: AuthUser;
  fbUser?: FirebaseUser | null;
  onLogout: () => void;
  onBack: () => void;
  onOpenGasPurchasing: () => void;
}

function poStatusColor(status: PoStatus): string {
  switch (status) {
    case 'Draft':
      return 'text-[#6c757d] font-semibold';
    case 'Dipesan':
      return 'text-[#0d6efd] font-semibold';
    case 'Parsial':
      return 'text-[#b45309] font-semibold';
    case 'Diterima':
      return 'text-[#198754] font-semibold';
    case 'Lunas':
      return 'text-[#0f766e] font-semibold';
  }
}

export function PurchasingWorkspace({
  user,
  fbUser = null,
  onLogout,
  onBack,
  onOpenGasPurchasing,
}: PurchasingWorkspaceProps) {
  const hasCloudAdmin = Boolean(fbUser && isOwnerEmail(fbUser.email));
  const [state, setState] = useState<PurchasingState>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PurchasingState>;
        return {
          ...INITIAL_PURCHASING_STATE,
          ...parsed,
          products: parsed.products ?? INITIAL_PURCHASING_STATE.products,
          company: {
            ...INITIAL_PURCHASING_STATE.company,
            ...(parsed.company ?? {}),
          },
        };
      }
    } catch {
      // Ignore storage error
    }
    return INITIAL_PURCHASING_STATE;
  });

  const [activePage, setActivePage] = useState<PageKey>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [menuQuery, setMenuQuery] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    master: true,
    transaksi: true,
    laporan: false,
    pengaturan: false,
  });

  const [tableSearch, setTableSearch] = useState('');
  const [groupStatusFilter, setGroupStatusFilter] = useState<'ALL' | GroupStatus>('ALL');
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [productCategoryFilter, setProductCategoryFilter] = useState('ALL');
  const [poStatusFilter, setPoStatusFilter] = useState<'ALL' | PoStatus>('ALL');
  const [toast, setToast] = useState('');

  // Modals
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState<SupplierGroup | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<TokoBellsProduct | null>(null);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [showPoModal, setShowPoModal] = useState(false);
  const [viewingPo, setViewingPo] = useState<PurchaseOrder | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);

  // Company form draft
  const [companyDraft, setCompanyDraft] = useState<CompanyProfile>(state.company);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota
    }
  }, [state]);

  useEffect(() => {
    setTableSearch('');
    if (activePage === 'identitas-perusahaan') {
      setCompanyDraft(state.company);
    }
  }, [activePage, state.company]);

  useEffect(() => {
    if (!hasCloudAdmin) return;
    const unsub = subscribeAllProductsAdmin(
      (cloudList) => {
        if (cloudList.length === 0) return;
        setState((prev) => {
          const buyPriceById = new Map(prev.products.map((p) => [p.id, p.buyPrice]));
          const merged: TokoBellsProduct[] = cloudList.map((cp) => ({
            id: cp.id,
            sku: cp.sku,
            name: cp.name,
            category: cp.category,
            subcategory: cp.subcategory,
            unit: cp.unit,
            buyPrice: buyPriceById.get(cp.id) ?? 0,
            sellPrice: cp.sellPrice,
            stock: cp.stock,
            status: cp.status,
          }));
          return { ...prev, products: merged };
        });
      },
      () => {
        // Keep local data silently if offline
      }
    );
    return () => unsub();
  }, [hasCloudAdmin]);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2500);
  };

  const navigate = (page: PageKey) => {
    setActivePage(page);
    setMobileDrawer(false);
    // Automatically expand parent group when jumping via Dashboard card
    const parent = MENU_GROUPS.find((g) => g.items.some((it) => it.key === page));
    if (parent) {
      setExpanded((prev) => ({ ...prev, [parent.id]: true }));
    }
  };

  const toggleGroup = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const chartSeries = useMemo(
    () => buildMonthlyChartSeries(state.pos, state.receipts),
    [state.pos, state.receipts]
  );

  const summary = useMemo(() => {
    const totalPoValue = state.pos.reduce((s, p) => s + calcPoTotals(p).grandTotal, 0);
    const totalReceiptValue = state.receipts.reduce((s, r) => s + calcReceiptTotal(r), 0);
    const totalReturnValue = state.returns.reduce((s, r) => s + calcReturnTotal(r), 0);
    const totalQtyPurchased = state.receipts.reduce(
      (s, r) => s + r.items.reduce((acc, it) => acc + it.qtyReceived, 0),
      0
    );
    const totalQtyReturned = state.returns.reduce((s, r) => s + r.qty, 0);
    return {
      supplierCount: state.suppliers.length,
      poCount: state.pos.length,
      totalPoValue,
      totalReceiptValue,
      totalReturnValue,
      totalQtyPurchased,
      totalQtyReturned,
      receiptCount: state.receipts.length,
      returnCount: state.returns.length,
    };
  }, [state]);

  const filteredMenuGroups = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    if (!q) return MENU_GROUPS;
    return MENU_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter(
        (it) =>
          it.label.toLowerCase().includes(q) || g.label.toLowerCase().includes(q)
      ),
    })).filter((g) => g.items.length > 0);
  }, [menuQuery]);

  const groupNameById = (id: string) =>
    state.groups.find((g) => g.id === id)?.name ?? 'Umum';

  /* ===== CRUD HANDLERS ===== */
  const handleSaveGroup = (
    payload: { name: string; status: GroupStatus; description: string },
    editId?: string
  ) => {
    const nowTs = formatAuditTimestamp();
    if (editId) {
      const target = state.groups.find((g) => g.id === editId);
      const newLog: GroupAuditLog = {
        id: `log-${Date.now()}`,
        timestamp: nowTs,
        user: user.email,
        action: 'UBAH',
        code: target?.code ?? '-',
        groupName: payload.name,
        status: payload.status,
        note: 'Data kelompok pemasok diperbarui.',
      };
      setState((prev) => ({
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === editId
            ? {
                ...g,
                name: payload.name,
                status: payload.status,
                description: payload.description,
                updatedBy: user.email,
              }
            : g
        ),
        groupLogs: [newLog, ...prev.groupLogs],
      }));
      notify(`Kelompok ${target?.code ?? ''} diperbarui.`);
    } else {
      const nextNum = state.groups.length + 1;
      const code = `KLP${String(nextNum).padStart(3, '0')}`;
      const newGroup: SupplierGroup = {
        id: `grp-${Date.now()}`,
        code,
        name: payload.name,
        status: payload.status,
        createdBy: user.email,
        updatedBy: '-',
        description: payload.description,
      };
      const newLog: GroupAuditLog = {
        id: `log-${Date.now()}`,
        timestamp: nowTs,
        user: user.email,
        action: 'BUAT',
        code,
        groupName: payload.name,
        status: payload.status,
        note: 'Data kelompok pemasok baru dibuat.',
      };
      setState((prev) => ({
        ...prev,
        groups: [...prev.groups, newGroup],
        groupLogs: [newLog, ...prev.groupLogs],
      }));
      notify(`Kelompok ${code} ditambahkan.`);
    }
    setEditingGroup(null);
  };

  const handleDeleteGroup = (id: string) => {
    const target = state.groups.find((g) => g.id === id);
    if (!target) return;
    const newLog: GroupAuditLog = {
      id: `log-${Date.now()}`,
      timestamp: formatAuditTimestamp(),
      user: user.email,
      action: 'HAPUS',
      code: target.code,
      groupName: target.name,
      status: target.status,
      note: 'Data kelompok pemasok dihapus.',
    };
    setState((prev) => ({
      ...prev,
      groups: prev.groups.filter((g) => g.id !== id),
      groupLogs: [newLog, ...prev.groupLogs],
    }));
    notify(`Kelompok ${target.code} dihapus.`);
  };

  const handleSaveProduct = (
    payload: Omit<TokoBellsProduct, 'id'>,
    editId?: string
  ) => {
    if (editId) {
      const existing = state.products.find((p) => p.id === editId);
      const saved: TokoBellsProduct = {
        id: editId,
        ...payload,
        sku: payload.sku || existing?.sku || editId,
      };
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === editId ? saved : p)),
      }));
      if (hasCloudAdmin) {
        void syncProductToCloud(saved)
          .then(() => notify('Produk diperbarui & tersinkron ke Toko Online.'))
          .catch(() => notify('Produk tersimpan lokal (gagal sinkron Cloud).'));
      } else {
        notify('Data produk Toko Bells diperbarui.');
      }
    } else {
      const autoSku =
        payload.sku || `TB-${String(state.products.length + 1).padStart(3, '0')}`;
      const saved: TokoBellsProduct = {
        ...payload,
        id: `prd-${Date.now()}`,
        sku: autoSku,
      };
      setState((prev) => ({
        ...prev,
        products: [...prev.products, saved],
      }));
      if (hasCloudAdmin) {
        void syncProductToCloud(saved)
          .then(() => notify(`Produk ${autoSku} ditambahkan & tayang di Cloud.`))
          .catch(() => notify(`Produk ${autoSku} tersimpan lokal.`));
      } else {
        notify(`Produk ${autoSku} ditambahkan.`);
      }
    }
    setEditingProduct(null);
  };

  const handleDeleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
    if (hasCloudAdmin) {
      void deleteProductFromCloud(id)
        .then(() => notify('Produk dihapus dari ERP & Toko Online.'))
        .catch(() => notify('Produk dihapus lokal (gagal hapus Cloud).'));
    } else {
      notify('Produk dihapus dari master data.');
    }
  };

  const handleSaveSupplier = (
    payload: Omit<Supplier, 'id' | 'code'>,
    editId?: string
  ) => {
    if (editId) {
      setState((prev) => ({
        ...prev,
        suppliers: prev.suppliers.map((s) => (s.id === editId ? { ...s, ...payload } : s)),
      }));
      notify('Data pemasok diperbarui.');
    } else {
      const code = `SUP-${String(state.suppliers.length + 1).padStart(3, '0')}`;
      setState((prev) => ({
        ...prev,
        suppliers: [...prev.suppliers, { id: `sup-${Date.now()}`, code, ...payload }],
      }));
      notify('Data pemasok ditambahkan.');
    }
    setEditingSupplier(null);
  };

  const handleDeleteSupplier = (id: string) => {
    setState((prev) => ({ ...prev, suppliers: prev.suppliers.filter((s) => s.id !== id) }));
    notify('Data pemasok dihapus.');
  };

  const handleCreatePo = (payload: Omit<PurchaseOrder, 'id' | 'number' | 'status'>) => {
    const number = `PO-2026-${String(state.pos.length + 1).padStart(3, '0')}`;
    const newPo: PurchaseOrder = {
      id: `po-${Date.now()}`,
      number,
      status: 'Dipesan',
      ...payload,
    };
    setState((prev) => ({ ...prev, pos: [newPo, ...prev.pos] }));
    notify(`${number} berhasil dibuat.`);
  };

  const handleUpdatePoStatus = (poId: string, status: PoStatus) => {
    setState((prev) => ({
      ...prev,
      pos: prev.pos.map((p) => (p.id === poId ? { ...p, status } : p)),
    }));
    notify(`Status P.O diubah menjadi ${status}.`);
  };

  const handleCreateReceipt = (payload: Omit<GoodsReceipt, 'id' | 'number'>) => {
    const number = `PB-2026-${String(state.receipts.length + 1).padStart(3, '0')}`;
    const newRec: GoodsReceipt = {
      id: `grn-${Date.now()}`,
      number,
      ...payload,
    };
    setState((prev) => ({
      ...prev,
      receipts: [newRec, ...prev.receipts],
      pos: prev.pos.map((p) =>
        p.id === payload.poId ? { ...p, status: 'Diterima' } : p
      ),
    }));
    notify(`${number} dicatat & status P.O menjadi Diterima.`);
  };

  const handleCreateReturn = (
    payload: Omit<PurchaseReturn, 'id' | 'number' | 'status'>
  ) => {
    const number = `RT-2026-${String(state.returns.length + 1).padStart(3, '0')}`;
    const newRet: PurchaseReturn = {
      id: `ret-${Date.now()}`,
      number,
      status: 'Diproses',
      ...payload,
    };
    setState((prev) => ({ ...prev, returns: [newRet, ...prev.returns] }));
    notify(`${number} berhasil disimpan.`);
  };

  const handleToggleReturnStatus = (retId: string) => {
    setState((prev) => ({
      ...prev,
      returns: prev.returns.map((r) =>
        r.id === retId
          ? { ...r, status: r.status === 'Diproses' ? 'Selesai' : 'Diproses' }
          : r
      ),
    }));
    notify('Status retur pembelian diperbarui.');
  };

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    setState((prev) => ({ ...prev, company: companyDraft }));
    notify('Identitas perusahaan berhasil disimpan.');
  };

  const isReportPage = activePage.startsWith('lap-');

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#343a40] text-[#c2c7d0] select-none">
      {/* Brand header matching AdminLTE 4 */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-[#4b545c]">
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-2.5 min-w-0 text-left"
        >
          <span className="w-7 h-7 rounded-full bg-white text-[#343a40] font-display font-bold text-xs flex items-center justify-center shrink-0">
            B
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block text-sm font-semibold text-white truncate">
              {STORE_NAME}
            </span>
            <span className="block text-[10px] text-[#adb5bd] truncate">
              Modul Purchasing
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileDrawer(false)}
          aria-label="Tutup menu"
          className="lg:hidden p-1 text-[#c2c7d0] hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Sidebar filter input */}
      <div className="p-3">
        <div className="relative">
          <input
            type="text"
            value={menuQuery}
            onChange={(e) => setMenuQuery(e.target.value)}
            placeholder="Filter menu..."
            aria-label="Filter menu sidebar"
            className="w-full px-3 py-1.5 text-xs rounded-full bg-[#3f474e] border border-[#4f5962] text-white placeholder:text-[#a8b0b8] focus:outline-none focus:border-[#0d6efd]"
          />
        </div>
      </div>

      {/* Navigation tree */}
      <nav className="flex-1 overflow-y-auto px-2 pb-6 space-y-0.5 text-[13px]">
        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded transition-colors ${
            activePage === 'dashboard'
              ? 'bg-[#0d6efd] text-white font-medium'
              : 'hover:bg-[#3f474e] hover:text-white'
          }`}
        >
          <Gauge className="w-4 h-4 shrink-0" />
          <span>Dashboard</span>
        </button>

        {filteredMenuGroups.map((group) => {
          const GroupIcon = group.icon;
          const isOpen = Boolean(menuQuery.trim()) || expanded[group.id];
          const hasActiveChild = group.items.some((it) => it.key === activePage);

          return (
            <div key={group.id} className="pt-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded transition-colors ${
                  hasActiveChild
                    ? 'bg-[#495057] text-white font-medium'
                    : 'hover:bg-[#3f474e] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <GroupIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{group.label}</span>
                </span>
                {isOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 shrink-0 opacity-80" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-80" />
                )}
              </button>

              {isOpen && (
                <div className="mt-0.5 space-y-0.5 pl-3">
                  {group.items.map((item) => {
                    const isActive = activePage === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => navigate(item.key)}
                        className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded text-xs transition-colors text-left ${
                          isActive
                            ? 'bg-white/15 text-white font-medium'
                            : 'text-[#c2c7d0] hover:bg-[#3f474e] hover:text-white'
                        }`}
                      >
                        <Circle
                          className={`w-2.5 h-2.5 shrink-0 ${
                            isActive ? 'fill-white text-white' : 'opacity-70'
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
      {sidebarOpen && (
        <aside className="hidden lg:block w-[256px] shrink-0 sticky top-0 h-screen print:hidden">
          {sidebarContent}
        </aside>
      )}

      {/* Mobile Drawer Sidebar */}
      {mobileDrawer && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/50 print:hidden"
          onClick={() => setMobileDrawer(false)}
        >
          <aside className="w-[260px] h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Right Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top White Navbar */}
        <header className="sticky top-0 z-20 h-14 bg-white border-b border-[#dee2e6] px-4 sm:px-6 flex items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 1024) setMobileDrawer(true);
                else setSidebarOpen((p) => !p);
              }}
              aria-label="Toggle sidebar"
              className="p-2 rounded text-[#495057] hover:bg-[#f1f3f5]"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#495057] hover:text-[#0d6efd] px-2 py-1.5 rounded hover:bg-[#f8f9fa] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Semua Modul</span>
            </button>

            <button
              type="button"
              onClick={onOpenGasPurchasing}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#495057] hover:text-[#0d6efd] px-2 py-1.5 rounded hover:bg-[#f8f9fa] whitespace-nowrap shrink-0"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Kode GAS</span>
            </button>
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

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 space-y-5 max-w-[1400px] w-full mx-auto">
          {/* Page Title & Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
            <h1 className="text-xl font-bold text-[#212529]">
              {PAGE_TITLES[activePage]}
            </h1>
            <div className="text-xs text-[#6c757d]">
              <button
                type="button"
                onClick={() => navigate('dashboard')}
                className="text-[#0d6efd] hover:underline"
              >
                Home
              </button>
              <span className="mx-1.5">/</span>
              <span>Purchasing</span>
              <span className="mx-1.5">/</span>
              <span className="text-[#495057]">{PAGE_TITLES[activePage]}</span>
            </div>
          </div>

          {/* ===== DASHBOARD ===== */}
          {activePage === 'dashboard' && (
            <div className="space-y-5">
              {/* 4 Bold AdminLTE Small Boxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* 1. Blue - Jumlah data pemasok */}
                <div className="rounded-md bg-[#0d6efd] text-white overflow-hidden shadow-sm">
                  <div className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-3xl font-bold tabular-nums leading-none">
                        {summary.supplierCount}
                      </p>
                      <p className="mt-2.5 text-sm font-medium text-white/95">
                        Jumlah data pemasok
                      </p>
                    </div>
                    <Truck className="w-12 h-12 text-black/15 shrink-0" />
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('data-pemasok')}
                    className="w-full py-1.5 px-4 bg-black/10 hover:bg-black/20 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>More info</span>
                    <ArrowRightCircle className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 2. Green - Jumlah P.O */}
                <div className="rounded-md bg-[#198754] text-white overflow-hidden shadow-sm">
                  <div className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-3xl font-bold tabular-nums leading-none">
                        {summary.poCount}
                      </p>
                      <p className="mt-2.5 text-sm font-medium text-white/95">
                        Jumlah P.O
                      </p>
                    </div>
                    <ClipboardList className="w-12 h-12 text-black/15 shrink-0" />
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('pesanan-pembelian')}
                    className="w-full py-1.5 px-4 bg-black/10 hover:bg-black/20 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>More info</span>
                    <ArrowRightCircle className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 3. Yellow - Jumlah pembelian barang (dark text for WCAG contrast) */}
                <div className="rounded-md bg-[#ffc107] text-[#212529] overflow-hidden shadow-sm">
                  <div className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-3xl font-bold tabular-nums leading-none">
                        {summary.totalQtyPurchased.toLocaleString('id-ID')}
                      </p>
                      <p className="mt-2.5 text-sm font-medium text-[#212529]/90">
                        Jumlah pembelian barang
                      </p>
                    </div>
                    <PackageCheck className="w-12 h-12 text-black/15 shrink-0" />
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('penerimaan-barang')}
                    className="w-full py-1.5 px-4 bg-black/10 hover:bg-black/15 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>More info</span>
                    <ArrowRightCircle className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 4. Red - Jumlah retur pembelian */}
                <div className="rounded-md bg-[#dc3545] text-white overflow-hidden shadow-sm">
                  <div className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-3xl font-bold tabular-nums leading-none">
                        {summary.returnCount}
                      </p>
                      <p className="mt-2.5 text-sm font-medium text-white/95">
                        Jumlah retur pembelian
                      </p>
                    </div>
                    <RotateCcw className="w-12 h-12 text-black/15 shrink-0" />
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('retur-pembelian')}
                    className="w-full py-1.5 px-4 bg-black/10 hover:bg-black/20 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>More info</span>
                    <ArrowRightCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Charts Row matching AdminLTE 4 split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Left White Area Chart Card */}
                <div className="lg:col-span-8 bg-white border border-[#dee2e6] rounded-lg shadow-sm flex flex-col">
                  <div className="px-5 py-3.5 border-b border-[#e9ecef] flex items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold text-[#212529]">
                      Grafik Pembelian (Penerimaan Barang)
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigate('lap-terima-periode')}
                      className="text-xs font-medium text-[#0d6efd] hover:underline whitespace-nowrap"
                    >
                      Lihat Laporan
                    </button>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-center">
                    <PurchaseAreaChart data={chartSeries} />
                  </div>
                </div>

                {/* Right AdminLTE Signature Blue Summary Panel */}
                <div className="lg:col-span-4 rounded-lg bg-[#0d6efd] text-white shadow-sm flex flex-col overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-white/15">
                    <h2 className="text-sm font-semibold">Ringkasan Nilai Pembelian</h2>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3.5">
                      <div className="pb-3 border-b border-white/15">
                        <p className="text-xs text-white/80">Total Pesanan Pembelian (P.O)</p>
                        <p className="text-xl font-bold tabular-nums mt-0.5">
                          {formatRupiah(summary.totalPoValue)}
                        </p>
                      </div>
                      <div className="pb-3 border-b border-white/15">
                        <p className="text-xs text-white/80">Total Penerimaan Barang</p>
                        <p className="text-xl font-bold tabular-nums mt-0.5">
                          {formatRupiah(summary.totalReceiptValue)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-white/80">Total Nilai Retur</p>
                        <p className="text-lg font-bold tabular-nums mt-0.5">
                          {formatRupiah(summary.totalReturnValue)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/15">
                      <BlueCardSparkline
                        values={chartSeries.map((c) => c.poValue)}
                        label="P.O"
                        valueText={`${summary.poCount} dok`}
                      />
                      <BlueCardSparkline
                        values={chartSeries.map((c) => c.receiptValue)}
                        label="Terima"
                        valueText={`${summary.receiptCount} dok`}
                      />
                      <BlueCardSparkline
                        values={[1, 0, 2, 1, 0, 1]}
                        label="Retur"
                        valueText={`${summary.totalQtyReturned} pcs`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===== MASTER: KELOMPOK PEMASOK ===== */}
          {activePage === 'kelompok-pemasok' && (() => {
            const filteredGroups = state.groups.filter((g) => {
              if (groupStatusFilter !== 'ALL' && g.status !== groupStatusFilter) {
                return false;
              }
              if (!tableSearch.trim()) return true;
              return `${g.code} ${g.name} ${g.description} ${g.createdBy} ${g.updatedBy}`
                .toLowerCase()
                .includes(tableSearch.toLowerCase());
            });

            return (
              <div className="space-y-5">
                {/* Tabel Daftar Kelompok Pemasok */}
                <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
                  <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[#6c757d] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={tableSearch}
                          onChange={(e) => setTableSearch(e.target.value)}
                          placeholder="Cari kode / nama kelompok..."
                          className="pl-8 pr-3 py-1.5 text-xs rounded border border-[#ced4da] w-56 focus:outline-none focus:border-[#0d6efd]"
                        />
                      </div>
                      <select
                        value={groupStatusFilter}
                        onChange={(e) => setGroupStatusFilter(e.target.value as 'ALL' | GroupStatus)}
                        aria-label="Filter status kelompok pemasok"
                        className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da] bg-white"
                      >
                        <option value="ALL">Semua Status</option>
                        <option value="Aktif">Aktif</option>
                        <option value="Nonaktif">Nonaktif</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGroup(null);
                        setShowGroupModal(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded bg-[#0d6efd] text-white hover:bg-[#0b5ed7]"
                    >
                      <Plus className="w-3.5 h-3.5" /> Tambah Kelompok
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-[#f8f9fa] text-[#495057] border-b border-[#dee2e6]">
                        <tr>
                          <th className="py-2.5 px-4 text-left font-semibold w-12">No.</th>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Kode Kelompok Pemasok</th>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Nama Kelompok Pemasok</th>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Status Aktif</th>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Dibuat Oleh</th>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Diubah Oleh</th>
                          <th className="py-2.5 px-4 text-right font-semibold whitespace-nowrap">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e9ecef] text-[#212529]">
                        {filteredGroups.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-8 text-center text-[#6c757d]">
                              Belum ada data kelompok pemasok yang cocok.
                            </td>
                          </tr>
                        ) : (
                          filteredGroups.map((g, idx) => {
                            const supplierCount = state.suppliers.filter(
                              (s) => s.groupId === g.id
                            ).length;
                            return (
                              <tr key={g.id} className="hover:bg-[#f8f9fa]">
                                <td className="py-2.5 px-4 tabular-nums text-[#495057]">{idx + 1}</td>
                                <td className="py-2.5 px-4 font-mono font-semibold text-[#212529] whitespace-nowrap">{g.code}</td>
                                <td className="py-2.5 px-4">
                                  <p className="font-semibold text-[#212529]">{g.name}</p>
                                  <p className="text-[11px] text-[#6c757d]">
                                    {g.description ? `${g.description} · ` : ''}
                                    <span className="tabular-nums">{supplierCount} pemasok</span>
                                  </p>
                                </td>
                                <td className="py-2.5 px-4 whitespace-nowrap">
                                  <span
                                    className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                                      g.status === 'Aktif'
                                        ? 'bg-[#d1f5e3] text-[#0f5132]'
                                        : 'bg-[#f8d7da] text-[#842029]'
                                    }`}
                                  >
                                    {g.status}
                                  </span>
                                </td>
                                <td className="py-2.5 px-4 text-[#495057] whitespace-nowrap">{g.createdBy}</td>
                                <td className="py-2.5 px-4 text-[#495057] whitespace-nowrap">{g.updatedBy}</td>
                                <td className="py-2.5 px-4 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingGroup(g);
                                        setShowGroupModal(true);
                                      }}
                                      className="px-2.5 py-1 text-[11px] font-semibold rounded bg-[#e8a838] text-white hover:bg-[#d39528] transition-colors"
                                    >
                                      Ubah
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteGroup(g.id)}
                                      className="px-2.5 py-1 text-[11px] font-semibold rounded bg-[#dc3545] text-white hover:bg-[#bb2d3b] transition-colors"
                                    >
                                      Hapus
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Panel Audit Trail / Log History */}
                <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
                  <div className="px-4 py-3.5 border-b border-[#dee2e6] flex items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold text-[#212529]">
                      Audit Trail / Log History
                    </h2>
                    <button
                      type="button"
                      onClick={() => notify('Riwayat aktivitas berhasil dimuat ulang.')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[#ced4da] bg-white text-[#495057] hover:bg-[#f8f9fa] transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Refresh
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-[#f8f9fa] text-[#495057] border-b border-[#dee2e6]">
                        <tr>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Waktu</th>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Pengguna</th>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Aktivitas</th>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Kode</th>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Nama Kelompok</th>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Status</th>
                          <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Keterangan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e9ecef] text-[#212529]">
                        {state.groupLogs.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-8 text-center text-[#6c757d]">
                              Belum ada riwayat aktivitas.
                            </td>
                          </tr>
                        ) : (
                          state.groupLogs.map((log) => (
                            <tr key={log.id} className="hover:bg-[#f8f9fa]">
                              <td className="py-2.5 px-4 tabular-nums whitespace-nowrap text-[#495057]">
                                {log.timestamp}
                              </td>
                              <td className="py-2.5 px-4 whitespace-nowrap text-[#495057]">
                                {log.user}
                              </td>
                              <td className="py-2.5 px-4 whitespace-nowrap">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                                    log.action === 'BUAT'
                                      ? 'bg-[#d1f5e3] text-[#0f5132]'
                                      : log.action === 'UBAH'
                                        ? 'bg-[#fff3cd] text-[#664d03]'
                                        : 'bg-[#f8d7da] text-[#842029]'
                                  }`}
                                >
                                  {log.action}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 font-mono font-semibold whitespace-nowrap">{log.code}</td>
                              <td className="py-2.5 px-4 font-medium whitespace-nowrap">{log.groupName}</td>
                              <td className="py-2.5 px-4 whitespace-nowrap">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                                    log.status === 'Aktif'
                                      ? 'bg-[#d1f5e3] text-[#0f5132]'
                                      : 'bg-[#f8d7da] text-[#842029]'
                                  }`}
                                >
                                  {log.status}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 text-[#495057]">{log.note}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ===== MASTER: DATA PRODUK TOKO BELLS ===== */}
          {activePage === 'data-produk' && (
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
              <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#6c757d] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Cari SKU / nama produk..."
                      className="pl-8 pr-3 py-1.5 text-xs rounded border border-[#ced4da] w-56 focus:outline-none focus:border-[#0d6efd]"
                    />
                  </div>
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => setProductCategoryFilter(e.target.value)}
                    aria-label="Filter kategori produk"
                    className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da] bg-white"
                  >
                    <option value="ALL">Semua Kategori (7)</option>
                    {TOKO_BELLS_CATEGORIES.map((c) => (
                      <option key={c.category} value={c.category}>
                        {c.category}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setShowProductModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded bg-[#0d6efd] text-white hover:bg-[#0b5ed7]"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Produk
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#f8f9fa] text-[#343a40] border-b border-[#dee2e6]">
                    <tr>
                      <th className="py-2.5 px-4 text-left font-semibold w-12">No.</th>
                      <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">SKU</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Nama Produk</th>
                      <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Kategori & Sub-kategori</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Satuan</th>
                      <th className="py-2.5 px-4 text-right font-semibold whitespace-nowrap">Harga Beli</th>
                      <th className="py-2.5 px-4 text-right font-semibold whitespace-nowrap">Harga Jual</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Stok</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Status</th>
                      <th className="py-2.5 px-4 text-right font-semibold whitespace-nowrap">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9ecef] text-[#212529]">
                    {state.products
                      .filter((p) => {
                        if (productCategoryFilter !== 'ALL' && p.category !== productCategoryFilter) {
                          return false;
                        }
                        if (!tableSearch.trim()) return true;
                        return `${p.sku} ${p.name} ${p.category} ${p.subcategory}`
                          .toLowerCase()
                          .includes(tableSearch.toLowerCase());
                      })
                      .map((p, idx) => (
                        <tr key={p.id} className="hover:bg-[#f8f9fa]">
                          <td className="py-2.5 px-4 tabular-nums text-[#495057]">{idx + 1}</td>
                          <td className="py-2.5 px-4 font-mono font-semibold whitespace-nowrap">{p.sku}</td>
                          <td className="py-2.5 px-4 font-medium text-[#212529]">{p.name}</td>
                          <td className="py-2.5 px-4 whitespace-nowrap">
                            <p className="font-medium text-[#343a40]">{p.category}</p>
                            <p className="text-[11px] text-[#6c757d]">{p.subcategory}</p>
                          </td>
                          <td className="py-2.5 px-4 whitespace-nowrap">{p.unit}</td>
                          <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap">{formatRupiah(p.buyPrice)}</td>
                          <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap font-medium">{formatRupiah(p.sellPrice)}</td>
                          <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap">{p.stock.toLocaleString('id-ID')}</td>
                          <td className="py-2.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${
                                p.status === 'Aktif'
                                  ? 'bg-[#d1f5e3] text-[#0f5132]'
                                  : 'bg-[#f8d7da] text-[#842029]'
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct(p);
                                  setShowProductModal(true);
                                }}
                                className="px-2.5 py-1 text-[11px] font-semibold rounded bg-[#e8a838] text-white hover:bg-[#d39528] transition-colors"
                              >
                                Ubah
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p.id)}
                                className="px-2.5 py-1 text-[11px] font-semibold rounded bg-[#dc3545] text-white hover:bg-[#bb2d3b] transition-colors"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== MASTER: DATA PEMASOK ===== */}
          {activePage === 'data-pemasok' && (() => {
            const filteredSuppliers = state.suppliers.filter((s) => {
              if (groupFilter !== 'ALL' && s.groupId !== groupFilter) return false;
              if (!tableSearch.trim()) return true;
              return `${s.code} ${s.name} ${s.pic} ${s.phone} ${s.email} ${s.address}`
                .toLowerCase()
                .includes(tableSearch.toLowerCase());
            });

            return (
              <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#6c757d] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={tableSearch}
                        onChange={(e) => setTableSearch(e.target.value)}
                        placeholder="Cari pemasok / PIC / email / alamat..."
                        className="pl-8 pr-3 py-1.5 text-xs rounded border border-[#ced4da] w-64 focus:outline-none focus:border-[#0d6efd]"
                      />
                    </div>
                    <select
                      value={groupFilter}
                      onChange={(e) => setGroupFilter(e.target.value)}
                      aria-label="Filter kelompok pemasok"
                      className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da] bg-white"
                    >
                      <option value="ALL">Semua Kelompok</option>
                      {state.groups.map((g) => (
                        <option key={g.id} value={g.id}>{g.name}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSupplier(null);
                      setShowSupplierModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded bg-[#0d6efd] text-white hover:bg-[#0b5ed7]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Pemasok
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-[#f8f9fa] text-[#495057] border-b border-[#dee2e6]">
                      <tr>
                        <th className="py-2.5 px-4 text-left font-semibold w-12">No.</th>
                        <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Kode</th>
                        <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Nama Pemasok</th>
                        <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Kelompok</th>
                        <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">PIC</th>
                        <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Telepon</th>
                        <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Email</th>
                        <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Alamat</th>
                        <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Termin</th>
                        <th className="py-2.5 px-4 text-right font-semibold whitespace-nowrap">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e9ecef] text-[#212529]">
                      {filteredSuppliers.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="py-8 text-center text-[#6c757d]">
                            Belum ada data pemasok yang cocok.
                          </td>
                        </tr>
                      ) : (
                        filteredSuppliers.map((s, idx) => (
                          <tr key={s.id} className="hover:bg-[#f8f9fa]">
                            <td className="py-2.5 px-4 tabular-nums text-[#495057]">{idx + 1}</td>
                            <td className="py-2.5 px-4 font-mono font-semibold whitespace-nowrap">{s.code}</td>
                            <td className="py-2.5 px-4 font-semibold text-[#212529] whitespace-nowrap">{s.name}</td>
                            <td className="py-2.5 px-4 whitespace-nowrap">{groupNameById(s.groupId)}</td>
                            <td className="py-2.5 px-4 whitespace-nowrap">{s.pic || '-'}</td>
                            <td className="py-2.5 px-4 tabular-nums whitespace-nowrap">{s.phone || '-'}</td>
                            <td className="py-2.5 px-4 text-[#0d6efd] whitespace-nowrap">{s.email || '-'}</td>
                            <td className="py-2.5 px-4 text-[#495057] min-w-[200px]">{s.address || '-'}</td>
                            <td className="py-2.5 px-4 font-mono whitespace-nowrap">{s.paymentTerms}</td>
                            <td className="py-2.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingSupplier(s);
                                    setShowSupplierModal(true);
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-semibold rounded bg-[#e8a838] text-white hover:bg-[#d39528] transition-colors"
                                >
                                  Ubah
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSupplier(s.id)}
                                  className="px-2.5 py-1 text-[11px] font-semibold rounded bg-[#dc3545] text-white hover:bg-[#bb2d3b] transition-colors"
                                >
                                  Hapus
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {/* ===== TRANSAKSI: PESANAN PEMBELIAN ===== */}
          {activePage === 'pesanan-pembelian' && (
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
              <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#6c757d] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={tableSearch}
                      onChange={(e) => setTableSearch(e.target.value)}
                      placeholder="Cari No. P.O / pemasok..."
                      className="pl-8 pr-3 py-1.5 text-xs rounded border border-[#ced4da] w-56 focus:outline-none focus:border-[#0d6efd]"
                    />
                  </div>
                  <select
                    value={poStatusFilter}
                    onChange={(e) => setPoStatusFilter(e.target.value as 'ALL' | PoStatus)}
                    aria-label="Filter status PO"
                    className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da] bg-white"
                  >
                    <option value="ALL">Semua Status</option>
                    <option value="Draft">Draft</option>
                    <option value="Dipesan">Dipesan</option>
                    <option value="Parsial">Parsial</option>
                    <option value="Diterima">Diterima</option>
                    <option value="Lunas">Lunas</option>
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPoModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded bg-[#0d6efd] text-white hover:bg-[#0b5ed7]"
                >
                  <Plus className="w-3.5 h-3.5" /> Buat P.O Baru
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#f8f9fa] text-[#495057] border-b border-[#dee2e6]">
                    <tr>
                      <th className="py-2.5 px-4 text-left font-semibold">No. P.O</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Tanggal</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Pemasok</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Item</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Grand Total</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Status</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9ecef]">
                    {state.pos
                      .filter((po) => {
                        if (poStatusFilter !== 'ALL' && po.status !== poStatusFilter) return false;
                        if (!tableSearch.trim()) return true;
                        return `${po.number} ${po.supplierName}`.toLowerCase().includes(tableSearch.toLowerCase());
                      })
                      .map((po) => (
                        <tr key={po.id} className="hover:bg-[#f8f9fa]">
                          <td className="py-2.5 px-4 font-mono font-semibold whitespace-nowrap">{po.number}</td>
                          <td className="py-2.5 px-4 tabular-nums whitespace-nowrap">{formatShortDate(po.date)}</td>
                          <td className="py-2.5 px-4">{po.supplierName}</td>
                          <td className="py-2.5 px-4 text-[#6c757d]">
                            {po.items[0]?.itemName}
                            {po.items.length > 1 && ` (+${po.items.length - 1})`}
                          </td>
                          <td className="py-2.5 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                            {formatRupiah(calcPoTotals(po).grandTotal)}
                          </td>
                          <td className={`py-2.5 px-4 whitespace-nowrap ${poStatusColor(po.status)}`}>
                            {po.status}
                          </td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            {po.status === 'Diterima' && (
                              <button
                                type="button"
                                onClick={() => handleUpdatePoStatus(po.id, 'Lunas')}
                                className="text-xs font-medium text-[#198754] hover:underline mr-3"
                              >
                                Tandai Lunas
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setViewingPo(po)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#0d6efd] hover:underline"
                            >
                              <FileText className="w-3.5 h-3.5" /> Dokumen
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== TRANSAKSI: PENERIMAAN BARANG ===== */}
          {activePage === 'penerimaan-barang' && (
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
              <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#6c757d] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="Cari No. penerimaan / PO..."
                    className="pl-8 pr-3 py-1.5 text-xs rounded border border-[#ced4da] w-60 focus:outline-none focus:border-[#0d6efd]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowReceiptModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded bg-[#198754] text-white hover:bg-[#157347]"
                >
                  <Plus className="w-3.5 h-3.5" /> Catat Penerimaan
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#f8f9fa] text-[#495057] border-b border-[#dee2e6]">
                    <tr>
                      <th className="py-2.5 px-4 text-left font-semibold">No. Penerimaan</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Tanggal</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Ref. P.O</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Pemasok</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Gudang & Penerima</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Total Qty</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Total Nilai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9ecef]">
                    {state.receipts
                      .filter(
                        (r) =>
                          !tableSearch.trim() ||
                          `${r.number} ${r.poNumber} ${r.supplierName}`
                            .toLowerCase()
                            .includes(tableSearch.toLowerCase())
                      )
                      .map((r) => {
                        const qtySum = r.items.reduce((s, it) => s + it.qtyReceived, 0);
                        return (
                          <tr key={r.id} className="hover:bg-[#f8f9fa]">
                            <td className="py-2.5 px-4 font-mono font-semibold whitespace-nowrap">{r.number}</td>
                            <td className="py-2.5 px-4 tabular-nums whitespace-nowrap">{formatShortDate(r.date)}</td>
                            <td className="py-2.5 px-4 font-mono text-[#0d6efd] whitespace-nowrap">{r.poNumber}</td>
                            <td className="py-2.5 px-4">{r.supplierName}</td>
                            <td className="py-2.5 px-4">
                              <p>{r.warehouse}</p>
                              <p className="text-[11px] text-[#6c757d]">Oleh: {r.receiver}</p>
                            </td>
                            <td className="py-2.5 px-4 text-right tabular-nums">{qtySum.toLocaleString('id-ID')}</td>
                            <td className="py-2.5 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                              {formatRupiah(calcReceiptTotal(r))}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== TRANSAKSI: RETUR PEMBELIAN ===== */}
          {activePage === 'retur-pembelian' && (
            <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
              <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#6c757d] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="Cari No. retur / barang..."
                    className="pl-8 pr-3 py-1.5 text-xs rounded border border-[#ced4da] w-60 focus:outline-none focus:border-[#0d6efd]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setShowReturnModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded bg-[#dc3545] text-white hover:bg-[#bb2d3b]"
                >
                  <Plus className="w-3.5 h-3.5" /> Buat Retur
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#f8f9fa] text-[#495057] border-b border-[#dee2e6]">
                    <tr>
                      <th className="py-2.5 px-4 text-left font-semibold">No. Retur</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Tanggal</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Pemasok</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Barang & Alasan</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Qty</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Nilai Retur</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Status</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e9ecef]">
                    {state.returns
                      .filter(
                        (r) =>
                          !tableSearch.trim() ||
                          `${r.number} ${r.itemName} ${r.supplierName}`
                            .toLowerCase()
                            .includes(tableSearch.toLowerCase())
                      )
                      .map((r) => (
                        <tr key={r.id} className="hover:bg-[#f8f9fa]">
                          <td className="py-2.5 px-4 font-mono font-semibold whitespace-nowrap">{r.number}</td>
                          <td className="py-2.5 px-4 tabular-nums whitespace-nowrap">{formatShortDate(r.date)}</td>
                          <td className="py-2.5 px-4">{r.supplierName}</td>
                          <td className="py-2.5 px-4 max-w-[260px]">
                            <p className="font-semibold text-[#212529]">{r.itemName}</p>
                            <p className="text-[11px] text-[#6c757d]">{r.reason}</p>
                          </td>
                          <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap">{r.qty} {r.unit}</td>
                          <td className="py-2.5 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                            {formatRupiah(calcReturnTotal(r))}
                          </td>
                          <td className={`py-2.5 px-4 font-semibold whitespace-nowrap ${r.status === 'Selesai' ? 'text-[#198754]' : 'text-[#b45309]'}`}>
                            {r.status}
                          </td>
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleReturnStatus(r.id)}
                              className="text-xs font-medium text-[#0d6efd] hover:underline"
                            >
                              {r.status === 'Diproses' ? 'Tandai Selesai' : 'Buka Lagi'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ===== LAPORAN (ALL 6) ===== */}
          {isReportPage && (
            <PurchasingReports kind={activePage as ReportKind} state={state} />
          )}

          {/* ===== PENGATURAN: IDENTITAS PERUSAHAAN ===== */}
          {activePage === 'identitas-perusahaan' && (
            <form
              onSubmit={handleSaveCompany}
              className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden max-w-2xl"
            >
              <div className="px-5 py-3.5 border-b border-[#dee2e6]">
                <h2 className="text-sm font-semibold text-[#212529]">
                  Identitas Perusahaan (Digunakan pada Kop Dokumen P.O & Laporan)
                </h2>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="block text-xs font-medium text-[#495057] mb-1">Nama Toko / Perusahaan</span>
                    <input
                      type="text"
                      value={companyDraft.name}
                      onChange={(e) => setCompanyDraft((p) => ({ ...p, name: e.target.value }))}
                      className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd]"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs font-medium text-[#495057] mb-1">Nama Pemilik Toko</span>
                    <input
                      type="text"
                      value={companyDraft.ownerName}
                      onChange={(e) => setCompanyDraft((p) => ({ ...p, ownerName: e.target.value }))}
                      className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] focus:outline-none focus:border-[#0d6efd]"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="block text-xs font-medium text-[#495057] mb-1">Alamat Lengkap</span>
                  <textarea
                    rows={2}
                    value={companyDraft.address}
                    onChange={(e) => setCompanyDraft((p) => ({ ...p, address: e.target.value }))}
                    className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] resize-none focus:outline-none focus:border-[#0d6efd]"
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="block text-xs font-medium text-[#495057] mb-1">Telepon</span>
                    <input
                      type="text"
                      value={companyDraft.phone}
                      onChange={(e) => setCompanyDraft((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] tabular-nums"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs font-medium text-[#495057] mb-1">Email Purchasing</span>
                    <input
                      type="email"
                      value={companyDraft.email}
                      onChange={(e) => setCompanyDraft((p) => ({ ...p, email: e.target.value }))}
                      className="w-full px-3 py-2 text-sm rounded border border-[#ced4da]"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="block text-xs font-medium text-[#495057] mb-1">NPWP Perusahaan</span>
                    <input
                      type="text"
                      value={companyDraft.npwp}
                      onChange={(e) => setCompanyDraft((p) => ({ ...p, npwp: e.target.value }))}
                      className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] font-mono"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-xs font-medium text-[#495057] mb-1">Penandatangan P.O</span>
                    <input
                      type="text"
                      value={companyDraft.purchasingHead}
                      onChange={(e) => setCompanyDraft((p) => ({ ...p, purchasingHead: e.target.value }))}
                      className="w-full px-3 py-2 text-sm rounded border border-[#ced4da]"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="block text-xs font-medium text-[#495057] mb-1">Catatan Kaki Dokumen P.O</span>
                  <textarea
                    rows={2}
                    value={companyDraft.poFooter}
                    onChange={(e) => setCompanyDraft((p) => ({ ...p, poFooter: e.target.value }))}
                    className="w-full px-3 py-2 text-sm rounded border border-[#ced4da] resize-none"
                  />
                </label>
              </div>
              <div className="px-5 py-3.5 bg-[#f8f9fa] border-t border-[#dee2e6] flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded bg-[#0d6efd] text-white hover:bg-[#0b5ed7]"
                >
                  <Save className="w-3.5 h-3.5" /> Simpan Identitas
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Modals */}
      <GroupFormModal
        open={showGroupModal}
        onClose={() => {
          setShowGroupModal(false);
          setEditingGroup(null);
        }}
        editing={editingGroup}
        onSubmit={handleSaveGroup}
      />

      <ProductFormModal
        open={showProductModal}
        onClose={() => {
          setShowProductModal(false);
          setEditingProduct(null);
        }}
        editing={editingProduct}
        onSubmit={handleSaveProduct}
      />

      <SupplierFormModal
        open={showSupplierModal}
        onClose={() => {
          setShowSupplierModal(false);
          setEditingSupplier(null);
        }}
        groups={state.groups}
        editing={editingSupplier}
        onSubmit={handleSaveSupplier}
      />

      <PoFormModal
        open={showPoModal}
        onClose={() => setShowPoModal(false)}
        suppliers={state.suppliers}
        products={state.products}
        onSubmit={handleCreatePo}
      />

      <ReceiptFormModal
        open={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        pos={state.pos}
        onSubmit={handleCreateReceipt}
      />

      <ReturnFormModal
        open={showReturnModal}
        onClose={() => setShowReturnModal(false)}
        receipts={state.receipts}
        suppliers={state.suppliers}
        onSubmit={handleCreateReturn}
      />

      <PoDocumentModal
        po={viewingPo}
        supplier={viewingPo ? state.suppliers.find((s) => s.id === viewingPo.supplierId) : undefined}
        company={state.company}
        onClose={() => setViewingPo(null)}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-[#212529] text-white text-xs font-medium shadow-lg print:hidden"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
