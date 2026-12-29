import {
  CompanyProfile,
  INITIAL_PURCHASING_STATE,
  OWNER_NAME,
  DEFAULT_USER_EMAIL,
  PurchasingState,
  calcPoTotals,
  calcReceiptTotal,
  calcReturnTotal,
} from './purchasingTypes';

export interface SimpleMasterItem {
  id: string;
  code: string;
  name: string;
  description?: string;
  status: 'Aktif' | 'Nonaktif';
  extra?: string;
}

/* ==================== INVENTORY ==================== */
export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  subCategory: string;
  brand: string;
  unit: string;
  location: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  minStock: number;
  status: 'Aktif' | 'Nonaktif';
  description?: string;
  imageUrl?: string;
}

export type StockMovementType =
  | 'Stok Masuk'
  | 'Stok Keluar'
  | 'Penyesuaian'
  | 'Transfer'
  | 'Stock Opname';

export interface StockMovement {
  id: string;
  number: string;
  date: string;
  type: StockMovementType;
  itemId: string;
  itemSku: string;
  itemName: string;
  qty: number;
  systemQty?: number;
  physicalQty?: number;
  fromLocation: string;
  toLocation: string;
  reference: string;
  notes: string;
  operator: string;
}

export interface InventorySettings {
  trxPrefixIn: string;
  trxPrefixOut: string;
  trxPrefixAdj: string;
  trxPrefixTrf: string;
  trxPrefixOpn: string;
  defaultMinStock: number;
  defaultUnit: string;
  valuationMethod: 'FIFO' | 'Average' | 'LIFO';
}

export interface InventoryState {
  categories: SimpleMasterItem[];
  brands: SimpleMasterItem[];
  units: SimpleMasterItem[];
  locations: SimpleMasterItem[];
  items: InventoryItem[];
  movements: StockMovement[];
  settings: InventorySettings;
}

/* ==================== FIXED ASSET ==================== */
export interface FixedAsset {
  id: string;
  code: string;
  name: string;
  category: string;
  brand: string;
  location: string;
  condition: string;
  method: string;
  supplierName: string;
  acquireDate: string;
  acquireCost: number;
  residualValue: number;
  usefulLifeMonths: number;
  elapsedMonths: number;
  status: 'Aktif' | 'Dijual' | 'Dihapuskan';
}

export type AssetTrxType =
  | 'Pembelian'
  | 'Penjualan'
  | 'Penghapusan'
  | 'Pemindahan Lokasi'
  | 'Perubahan Kondisi';

export interface AssetTransaction {
  id: string;
  number: string;
  date: string;
  type: AssetTrxType;
  assetId: string;
  assetCode: string;
  assetName: string;
  amount: number;
  fromValue: string;
  toValue: string;
  notes: string;
  posted: boolean;
}

export interface FixedAssetSettings {
  trxPrefixBuy: string;
  trxPrefixSell: string;
  trxPrefixDisp: string;
  defaultMethod: string;
  defaultUsefulLifeMonths: number;
  defaultResidualPercent: number;
  depreciationPeriod: 'Bulanan' | 'Tahunan';
}

export interface FixedAssetState {
  categories: SimpleMasterItem[];
  brands: SimpleMasterItem[];
  locations: SimpleMasterItem[];
  conditions: SimpleMasterItem[];
  methods: SimpleMasterItem[];
  assets: FixedAsset[];
  transactions: AssetTransaction[];
  depreciationPostedPeriods: string[];
  settings: FixedAssetSettings;
}

export function calcAssetDepreciation(asset: FixedAsset) {
  const depreciable = Math.max(0, asset.acquireCost - asset.residualValue);
  const monthlyDep =
    asset.usefulLifeMonths > 0 ? depreciable / asset.usefulLifeMonths : 0;
  const elapsed = Math.min(asset.elapsedMonths, asset.usefulLifeMonths);
  const accumulated =
    asset.status === 'Dihapuskan'
      ? asset.acquireCost - asset.residualValue
      : Math.round(monthlyDep * elapsed);
  const bookValue = Math.max(asset.residualValue, asset.acquireCost - accumulated);
  const remainingMonths = Math.max(0, asset.usefulLifeMonths - asset.elapsedMonths);
  return {
    monthlyDep: Math.round(monthlyDep),
    accumulated,
    bookValue,
    remainingMonths,
    nearingEnd: asset.status === 'Aktif' && remainingMonths <= 6,
  };
}

/* ==================== SALES ERP ==================== */
export interface CustomerRecord {
  id: string;
  code: string;
  name: string;
  group: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  paymentTerm: string;
  creditLimit: number;
  status: 'Aktif' | 'Nonaktif';
}

export interface SalesmanRecord {
  id: string;
  code: string;
  name: string;
  phone: string;
  area: string;
  targetMonthly: number;
  status: 'Aktif' | 'Nonaktif';
}

export type SalesDocType =
  | 'Penawaran'
  | 'Pesanan'
  | 'Pengiriman'
  | 'Faktur'
  | 'Pembayaran'
  | 'Retur'
  | 'Penerimaan Retur';

export interface SalesTransaction {
  id: string;
  number: string;
  date: string;
  type: SalesDocType;
  customerId: string;
  customerName: string;
  salesmanName: string;
  itemName: string;
  category: string;
  qty: number;
  amount: number;
  paidAmount: number;
  paymentMethod: string;
  paymentTerm: string;
  dueDate: string;
  reference: string;
  status: 'Draft' | 'Diproses' | 'Dikirim' | 'Lunas' | 'Selesai' | 'Menunggu';
  posted: boolean;
  notes: string;
}

export interface SalesErpSettings {
  prefixQuote: string;
  prefixOrder: string;
  prefixDelivery: string;
  prefixInvoice: string;
  prefixPayment: string;
  prefixReturn: string;
  taxPercent: number;
  defaultDiscountPercent: number;
  defaultPaymentTerm: string;
  defaultPaymentMethod: string;
}

export interface SalesErpState {
  customerGroups: SimpleMasterItem[];
  customers: CustomerRecord[];
  salesmen: SalesmanRecord[];
  paymentMethods: SimpleMasterItem[];
  paymentTerms: SimpleMasterItem[];
  transactions: SalesTransaction[];
  settings: SalesErpSettings;
}

/* ==================== ACCOUNTING ==================== */
export interface CoaAccount {
  id: string;
  code: string;
  name: string;
  group: 'Aset' | 'Kewajiban' | 'Modal' | 'Pendapatan' | 'Beban';
  normalBalance: 'Debit' | 'Kredit';
  openingBalance: number;
  status: 'Aktif' | 'Nonaktif';
}

export type JournalType =
  | 'Jurnal Umum'
  | 'Penerimaan Kas'
  | 'Pengeluaran Kas'
  | 'Transfer Kas & Bank'
  | 'Pembayaran Utang'
  | 'Penerimaan Piutang'
  | 'Penyesuaian'
  | 'Rekonsiliasi Bank'
  | 'Saldo Awal'
  | 'Posting Otomatis';

export interface JournalEntry {
  id: string;
  number: string;
  date: string;
  type: JournalType;
  accountCode: string;
  accountName: string;
  contraAccountCode: string;
  contraAccountName: string;
  description: string;
  debit: number;
  credit: number;
  sourceModule: string;
  reference: string;
  costCenter: string;
  status: 'Posted' | 'Draft';
}

export interface AccountingSettings {
  journalPrefix: string;
  activePeriod: string;
  accountingMethod: 'Accrual Basis' | 'Cash Basis';
  defaultTaxRate: number;
  autoCashAccount: string;
  autoSalesAccount: string;
  autoPurchaseAccount: string;
  autoPayrollAccount: string;
  closedPeriods: string[];
}

export interface AccountingState {
  accountGroups: SimpleMasterItem[];
  coa: CoaAccount[];
  cashAccounts: SimpleMasterItem[];
  bankAccounts: SimpleMasterItem[];
  taxes: SimpleMasterItem[];
  currencies: SimpleMasterItem[];
  periods: SimpleMasterItem[];
  costCenters: SimpleMasterItem[];
  journals: JournalEntry[];
  postedSources: string[];
  settings: AccountingSettings;
}

/* ==================== HRIS / PAYROLL ==================== */
export interface EmployeeRecord {
  id: string;
  nik: string;
  name: string;
  department: string;
  position: string;
  employmentStatus: string;
  phone: string;
  email: string;
  bankName: string;
  bankAccount: string;
  schedule: string;
  basicSalary: number;
  allowance: number;
  deduction: number;
  status: 'Aktif' | 'Tidak Aktif';
  joinDate: string;
}

export type HrisTrxType =
  | 'Kehadiran'
  | 'Izin'
  | 'Cuti'
  | 'Lembur'
  | 'Penggajian'
  | 'Pembayaran Gaji'
  | 'Kasbon'
  | 'Penyesuaian Gaji';

export interface HrisTransaction {
  id: string;
  number: string;
  date: string;
  type: HrisTrxType;
  employeeId: string;
  employeeName: string;
  department: string;
  period: string;
  amount: number;
  allowance: number;
  deduction: number;
  attendanceStatus?: 'Hadir' | 'Terlambat' | 'Izin' | 'Cuti' | 'Alpa';
  hours?: number;
  notes: string;
  status: 'Disetujui' | 'Menunggu' | 'Dibayar' | 'Selesai';
  posted: boolean;
}

export interface HrisSettings {
  payrollPrefix: string;
  payrollPeriod: string;
  workHours: string;
  holidayNotes: string;
  salaryMethod: 'Transfer Bank' | 'Tunai';
  defaultAllowance: number;
  defaultDeduction: number;
}

export interface HrisState {
  departments: SimpleMasterItem[];
  positions: SimpleMasterItem[];
  employees: EmployeeRecord[];
  employmentStatuses: SimpleMasterItem[];
  salaryComponents: SimpleMasterItem[];
  allowances: SimpleMasterItem[];
  deductions: SimpleMasterItem[];
  workSchedules: SimpleMasterItem[];
  transactions: HrisTransaction[];
  settings: HrisSettings;
}

/* ==================== USER MANAGEMENT ==================== */
export interface SystemUserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  group: string;
  status: 'Aktif' | 'Nonaktif' | 'Terkunci';
  lastLogin: string;
  failedAttempts: number;
  sessionActive: boolean;
  password?: string;
}

export interface RoleRecord {
  id: string;
  code: string;
  name: string;
  description: string;
  permissions: string[];
  status: 'Aktif' | 'Nonaktif';
}

export interface SystemAuditLog {
  id: string;
  timestamp: string;
  user: string;
  module: string;
  action: 'LOGIN' | 'LOGOUT' | 'BUAT' | 'UBAH' | 'HAPUS' | 'POSTING' | 'KEAMANAN';
  summary: string;
}

export interface UserMgmtSettings {
  systemName: string;
  systemVersion?: string;
  loginSubtitle?: string;
  minPasswordLength: number;
  requireUppercase: boolean;
  requireNumberSymbol?: boolean;
  passwordExpiryDays?: number;
  maxLoginAttempts: number;
  lockoutDurationMinutes?: number;
  sessionTimeoutMinutes: number;
  allowMultiDevice?: boolean;
  forceLogoutOnClose?: boolean;
  authMode: 'Email & Sandi + Google' | 'Google OAuth Only';
  allowedEmailDomain?: string;
  requireEmailVerification?: boolean;
  enforceLockout: boolean;
  logFailedLogins?: boolean;
  notifyNewLogin?: boolean;
  roleMenuAccess?: Record<string, string[]>;
  roleModuleAccess?: Record<string, string[]>;
  requireFaceVerification?: boolean;
}

export interface UserMgmtState {
  users: SystemUserRecord[];
  roles: RoleRecord[];
  permissions: SimpleMasterItem[];
  userGroups: SimpleMasterItem[];
  systemMenus: SimpleMasterItem[];
  erpModules: SimpleMasterItem[];
  auditLogs: SystemAuditLog[];
  settings: UserMgmtSettings;
}

export interface ErpIntegratedState {
  inventory: InventoryState;
  fixedAsset: FixedAssetState;
  sales: SalesErpState;
  accounting: AccountingState;
  hris: HrisState;
  userMgmt: UserMgmtState;
}

/* ==================== INITIAL REALISTIC SEED DATA (TOKO BELLS) ==================== */
export function buildInitialInventory(pur: PurchasingState = INITIAL_PURCHASING_STATE): InventoryState {
  const brandByCategory: Record<string, string> = {
    'Aksesoris rambut': 'Bells Hair',
    'Perlengkapan sekolah': 'PastelNote',
    'Perlengkapan ulang tahun': 'PartyGlow',
    'Perlengkapan kado': 'KemasCantik',
    Tumbler: 'HydraBells',
    Mainan: 'CeriaKids',
    Skincare: 'GlowPure',
  };

  const uniqueCats = Array.from(new Set(pur.products.map((p) => p.category)));
  const uniqueUnits = Array.from(new Set(pur.products.map((p) => p.unit)));

  const items: InventoryItem[] = pur.products.map((p, idx) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    category: p.category,
    subCategory: p.subcategory,
    brand: brandByCategory[p.category] || 'Toko Bells',
    unit: p.unit,
    location: idx % 3 === 0 ? 'Etalase Depan' : idx % 3 === 1 ? 'Rak Gudang A' : 'Rak Gudang B',
    buyPrice: p.buyPrice,
    sellPrice: p.sellPrice,
    stock: idx === 2 ? 12 : idx === 11 ? 8 : idx === 24 ? 10 : idx === 31 ? 14 : p.stock,
    minStock: 20,
    status: p.status,
  }));

  const movements: StockMovement[] = [
    ...pur.receipts.slice(0, 6).map((r, i) => ({
      id: `mv-in-${i + 1}`,
      number: `MSK-2026-${String(i + 1).padStart(3, '0')}`,
      date: r.date,
      type: 'Stok Masuk' as StockMovementType,
      itemId: items[i * 3]?.id || 'prd-1',
      itemSku: items[i * 3]?.sku || 'TB-AR-001',
      itemName: r.items[0]?.itemName || items[i * 3]?.name || 'Produk Toko Bells',
      qty: r.items[0]?.qtyReceived || 40,
      fromLocation: r.supplierName,
      toLocation: 'Rak Gudang A',
      reference: r.number,
      notes: `Masuk otomatis dari ${r.poNumber}`,
      operator: OWNER_NAME,
    })),
    {
      id: 'mv-out-1',
      number: 'KLR-2026-001',
      date: '2026-11-18',
      type: 'Stok Keluar',
      itemId: 'prd-1',
      itemSku: 'TB-AR-001',
      itemName: 'Kunciran Rambut Scrunchie Satin',
      qty: 28,
      fromLocation: 'Etalase Depan',
      toLocation: 'Penjualan Toko & Online',
      reference: 'INV-2026-001',
      notes: 'Pengiriman order pelanggan',
      operator: OWNER_NAME,
    },
    {
      id: 'mv-out-2',
      number: 'KLR-2026-002',
      date: '2026-12-04',
      type: 'Stok Keluar',
      itemId: 'prd-25',
      itemSku: 'TB-TB-001',
      itemName: 'Tumbler Stainless Insulated 500ml',
      qty: 16,
      fromLocation: 'Rak Gudang A',
      toLocation: 'Penjualan Toko & Online',
      reference: 'INV-2026-004',
      notes: 'Pesanan hampers akhir tahun',
      operator: OWNER_NAME,
    },
    {
      id: 'mv-adj-1',
      number: 'PYS-2026-001',
      date: '2026-12-10',
      type: 'Penyesuaian',
      itemId: 'prd-12',
      itemSku: 'TB-PS-004',
      itemName: 'Sticky Notes Pastel Set',
      qty: -3,
      systemQty: 11,
      physicalQty: 8,
      fromLocation: 'Rak Gudang B',
      toLocation: 'Rak Gudang B',
      reference: 'OPN-2026-001',
      notes: 'Kemasan sobek saat display',
      operator: OWNER_NAME,
    },
    {
      id: 'mv-trf-1',
      number: 'TRF-2026-001',
      date: '2026-12-15',
      type: 'Transfer',
      itemId: 'prd-32',
      itemSku: 'TB-SK-002',
      itemName: 'Tinted Lip Balm Berry',
      qty: 15,
      fromLocation: 'Rak Gudang A',
      toLocation: 'Etalase Depan',
      reference: 'MUT-001',
      notes: 'Pengisian display kasir',
      operator: OWNER_NAME,
    },
    {
      id: 'mv-opn-1',
      number: 'OPN-2026-001',
      date: '2026-12-20',
      type: 'Stock Opname',
      itemId: 'prd-3',
      itemSku: 'TB-AR-003',
      itemName: 'Ikat Rambut Elastis Pastel Set',
      qty: 0,
      systemQty: 12,
      physicalQty: 12,
      fromLocation: 'Etalase Depan',
      toLocation: 'Etalase Depan',
      reference: 'SO-DES-2026',
      notes: 'Opname fisik sesuai catatan sistem',
      operator: OWNER_NAME,
    },
  ];

  return {
    categories: uniqueCats.map((c, i) => ({
      id: `cat-${i + 1}`,
      code: `KAT-${String(i + 1).padStart(2, '0')}`,
      name: c,
      description: `Kategori produk ${c} Toko Bells`,
      status: 'Aktif',
    })),
    brands: Object.values(brandByCategory).map((b, i) => ({
      id: `brd-${i + 1}`,
      code: `MRK-${String(i + 1).padStart(2, '0')}`,
      name: b,
      description: `Merek pilihan Toko Bells`,
      status: 'Aktif',
    })),
    units: uniqueUnits.map((u, i) => ({
      id: `unt-${i + 1}`,
      code: `STN-${String(i + 1).padStart(2, '0')}`,
      name: u,
      description: `Satuan hitung ${u}`,
      status: 'Aktif',
    })),
    locations: [
      { id: 'loc-1', code: 'LOK-01', name: 'Etalase Depan', description: 'Area display utama toko Belimbing, Kosambi', status: 'Aktif' },
      { id: 'loc-2', code: 'LOK-02', name: 'Rak Gudang A', description: 'Stok aksesoris, tumbler, dan skincare', status: 'Aktif' },
      { id: 'loc-3', code: 'LOK-03', name: 'Rak Gudang B', description: 'Stok kado, dekorasi ulang tahun & mainan', status: 'Aktif' },
    ],
    items,
    movements,
    settings: {
      trxPrefixIn: 'MSK-2026-',
      trxPrefixOut: 'KLR-2026-',
      trxPrefixAdj: 'PYS-2026-',
      trxPrefixTrf: 'TRF-2026-',
      trxPrefixOpn: 'OPN-2026-',
      defaultMinStock: 20,
      defaultUnit: 'Pcs',
      valuationMethod: 'Average',
    },
  };
}

export function buildInitialFixedAsset(): FixedAssetState {
  const assets: FixedAsset[] = [
    {
      id: 'ast-1',
      code: 'AST-2026-001',
      name: 'Etalase Kaca Display Pastel (2 Unit)',
      category: 'Perlengkapan Toko',
      brand: 'Custom Interior',
      location: 'Area Kasir & Display',
      condition: 'Baik',
      method: 'Garis Lurus',
      supplierName: 'UD Kemas Cantik Hardbox',
      acquireDate: '2025-01-15',
      acquireCost: 8500000,
      residualValue: 1000000,
      usefulLifeMonths: 60,
      elapsedMonths: 23,
      status: 'Aktif',
    },
    {
      id: 'ast-2',
      code: 'AST-2026-002',
      name: 'Laptop Admin Kasir & ERP Core i5',
      category: 'Elektronik & IT',
      brand: 'Lenovo',
      location: 'Meja Kasir Utama',
      condition: 'Baik',
      method: 'Garis Lurus',
      supplierName: 'PT Prima Tumbler & Giftware',
      acquireDate: '2025-06-01',
      acquireCost: 9200000,
      residualValue: 1200000,
      usefulLifeMonths: 48,
      elapsedMonths: 18,
      status: 'Aktif',
    },
    {
      id: 'ast-3',
      code: 'AST-2026-003',
      name: 'Printer Label Thermal & Barcode',
      category: 'Elektronik & IT',
      brand: 'Xprinter',
      location: 'Meja Packing Online',
      condition: 'Perlu Perawatan',
      method: 'Garis Lurus',
      supplierName: 'CV Pelajar Ceria Stationery',
      acquireDate: '2024-05-10',
      acquireCost: 2400000,
      residualValue: 300000,
      usefulLifeMonths: 36,
      elapsedMonths: 31,
      status: 'Aktif',
    },
    {
      id: 'ast-4',
      code: 'AST-2026-004',
      name: 'AC Split 1 PK Ruang Toko',
      category: 'Pendingin & Utilitas',
      brand: 'Daikin',
      location: 'Area Display Utama',
      condition: 'Baik',
      method: 'Garis Lurus',
      supplierName: 'PT Cantika Aksesori Nusantara',
      acquireDate: '2025-03-01',
      acquireCost: 5800000,
      residualValue: 800000,
      usefulLifeMonths: 60,
      elapsedMonths: 21,
      status: 'Aktif',
    },
    {
      id: 'ast-5',
      code: 'AST-2026-005',
      name: 'Rak Besi Display Lama',
      category: 'Perlengkapan Toko',
      brand: 'LocalRack',
      location: 'Gudang Belakang',
      condition: 'Kurang Baik',
      method: 'Garis Lurus',
      supplierName: 'Grosir Pesta & Kado Cemerlang',
      acquireDate: '2023-01-10',
      acquireCost: 1800000,
      residualValue: 200000,
      usefulLifeMonths: 36,
      elapsedMonths: 36,
      status: 'Dijual',
    },
    {
      id: 'ast-6',
      code: 'AST-2026-006',
      name: 'Lampu Neon Box Signage TokoBells',
      category: 'Perlengkapan Toko',
      brand: 'BellsSign',
      location: 'Fasad Depan Toko',
      condition: 'Baik',
      method: 'Garis Lurus',
      supplierName: 'UD Kemas Cantik Hardbox',
      acquireDate: '2026-02-12',
      acquireCost: 3500000,
      residualValue: 500000,
      usefulLifeMonths: 48,
      elapsedMonths: 10,
      status: 'Aktif',
    },
  ];

  const transactions: AssetTransaction[] = [
    {
      id: 'atx-1',
      number: 'AB-2026-001',
      date: '2026-02-12',
      type: 'Pembelian',
      assetId: 'ast-6',
      assetCode: 'AST-2026-006',
      assetName: 'Lampu Neon Box Signage TokoBells',
      amount: 3500000,
      fromValue: 'UD Kemas Cantik Hardbox',
      toValue: 'Fasad Depan Toko',
      notes: 'Pemasangan papan nama TokoBells Belimbing, Kosambi',
      posted: true,
    },
    {
      id: 'atx-2',
      number: 'AJ-2026-001',
      date: '2026-08-20',
      type: 'Penjualan',
      assetId: 'ast-5',
      assetCode: 'AST-2026-005',
      assetName: 'Rak Besi Display Lama',
      amount: 450000,
      fromValue: 'Gudang Belakang',
      toValue: 'Pembeli Lokal',
      notes: 'Diganti etalase kaca pastel baru',
      posted: false,
    },
    {
      id: 'atx-3',
      number: 'AM-2026-001',
      date: '2026-10-05',
      type: 'Pemindahan Lokasi',
      assetId: 'ast-3',
      assetCode: 'AST-2026-003',
      assetName: 'Printer Label Thermal & Barcode',
      amount: 0,
      fromValue: 'Meja Kasir Utama',
      toValue: 'Meja Packing Online',
      notes: 'Percepat cetak resi pesanan e-commerce',
      posted: true,
    },
  ];

  return {
    categories: [
      { id: 'ac-1', code: 'KAT-A01', name: 'Perlengkapan Toko', status: 'Aktif' },
      { id: 'ac-2', code: 'KAT-A02', name: 'Elektronik & IT', status: 'Aktif' },
      { id: 'ac-3', code: 'KAT-A03', name: 'Pendingin & Utilitas', status: 'Aktif' },
      { id: 'ac-4', code: 'KAT-A04', name: 'Kendaraan Operasional', status: 'Aktif' },
    ],
    brands: [
      { id: 'ab-1', code: 'MRK-A01', name: 'Lenovo', status: 'Aktif' },
      { id: 'ab-2', code: 'MRK-A02', name: 'Daikin', status: 'Aktif' },
      { id: 'ab-3', code: 'MRK-A03', name: 'Xprinter', status: 'Aktif' },
      { id: 'ab-4', code: 'MRK-A04', name: 'Custom Interior', status: 'Aktif' },
      { id: 'ab-5', code: 'MRK-A05', name: 'BellsSign', status: 'Aktif' },
    ],
    locations: [
      { id: 'al-1', code: 'LOK-A01', name: 'Area Display Utama', status: 'Aktif' },
      { id: 'al-2', code: 'LOK-A02', name: 'Meja Kasir Utama', status: 'Aktif' },
      { id: 'al-3', code: 'LOK-A03', name: 'Meja Packing Online', status: 'Aktif' },
      { id: 'al-4', code: 'LOK-A04', name: 'Fasad Depan Toko', status: 'Aktif' },
      { id: 'al-5', code: 'LOK-A05', name: 'Gudang Belakang', status: 'Aktif' },
    ],
    conditions: [
      { id: 'co-1', code: 'KND-01', name: 'Baik', status: 'Aktif' },
      { id: 'co-2', code: 'KND-02', name: 'Perlu Perawatan', status: 'Aktif' },
      { id: 'co-3', code: 'KND-03', name: 'Kurang Baik', status: 'Aktif' },
      { id: 'co-4', code: 'KND-04', name: 'Rusak Berat', status: 'Aktif' },
    ],
    methods: [
      { id: 'mt-1', code: 'MTD-01', name: 'Garis Lurus', description: '(Harga Perolehan - Nilai Residu) / Umur Manfaat', status: 'Aktif' },
      { id: 'mt-2', code: 'MTD-02', name: 'Saldo Menurun', description: 'Persentase tetap dari nilai buku awal tahun', status: 'Aktif' },
    ],
    assets,
    transactions,
    depreciationPostedPeriods: ['2026-11'],
    settings: {
      trxPrefixBuy: 'AB-2026-',
      trxPrefixSell: 'AJ-2026-',
      trxPrefixDisp: 'AH-2026-',
      defaultMethod: 'Garis Lurus',
      defaultUsefulLifeMonths: 48,
      defaultResidualPercent: 10,
      depreciationPeriod: 'Bulanan',
    },
  };
}

export function buildInitialSalesErp(): SalesErpState {
  const customers: CustomerRecord[] = [
    {
      id: 'cst-1', code: 'PLG-001', name: 'Nabila Rahmadani', group: 'Pelanggan Retail',
      phone: '0812-7788-1122', email: 'nabila@email.com', city: 'Kab. Tangerang',
      address: 'Belimbing, Kosambi, Tangerang', paymentTerm: 'COD', creditLimit: 2000000, status: 'Aktif',
    },
    {
      id: 'cst-2', code: 'PLG-002', name: 'Salsa Putri', group: 'Member Cute Pink',
      phone: '0813-4455-2211', email: 'salsa@email.com', city: 'Jakarta Barat',
      address: 'Kalideres, Jakarta Barat', paymentTerm: 'NET 7', creditLimit: 5000000, status: 'Aktif',
    },
    {
      id: 'cst-3', code: 'PLG-003', name: 'Dinda Maharani', group: 'Reseller',
      phone: '0815-9900-3344', email: 'dinda@email.com', city: 'Kab. Tangerang',
      address: 'Dadap, Kosambi, Tangerang', paymentTerm: 'NET 14', creditLimit: 10000000, status: 'Aktif',
    },
    {
      id: 'cst-4', code: 'PLG-004', name: 'Kiki Party Organizer', group: 'Corporate / EO',
      phone: '0811-2233-4455', email: 'kiki.eo@email.com', city: 'Kota Tangerang',
      address: 'Batuceper, Tangerang', paymentTerm: 'NET 30', creditLimit: 25000000, status: 'Aktif',
    },
    {
      id: 'cst-5', code: 'PLG-005', name: 'Rina Gift Shop', group: 'Reseller',
      phone: '0818-5566-7788', email: 'rina.gift@email.com', city: 'Jakarta Utara',
      address: 'PIK, Penjaringan', paymentTerm: 'NET 14', creditLimit: 15000000, status: 'Aktif',
    },
  ];

  const transactions: SalesTransaction[] = [
    {
      id: 'stx-1', number: 'PNW-2026-001', date: '2026-09-12', type: 'Penawaran',
      customerId: 'cst-4', customerName: 'Kiki Party Organizer', salesmanName: 'Siti Rahma',
      itemName: 'Paket Dekorasi Ulang Tahun & Balon Foil', category: 'Perlengkapan ulang tahun',
      qty: 30, amount: 4200000, paidAmount: 0, paymentMethod: 'Transfer Bank', paymentTerm: 'NET 30',
      dueDate: '2026-10-12', reference: '-', status: 'Selesai', posted: true, notes: 'Disetujui menjadi SO',
    },
    {
      id: 'stx-2', number: 'SO-2026-001', date: '2026-09-15', type: 'Pesanan',
      customerId: 'cst-4', customerName: 'Kiki Party Organizer', salesmanName: 'Siti Rahma',
      itemName: 'Paket Dekorasi Ulang Tahun & Balon Foil', category: 'Perlengkapan ulang tahun',
      qty: 30, amount: 4200000, paidAmount: 4200000, paymentMethod: 'Transfer Bank', paymentTerm: 'NET 30',
      dueDate: '2026-10-15', reference: 'PNW-2026-001', status: 'Lunas', posted: true, notes: 'Pengiriman tepat waktu',
    },
    {
      id: 'stx-3', number: 'SJ-2026-001', date: '2026-09-17', type: 'Pengiriman',
      customerId: 'cst-4', customerName: 'Kiki Party Organizer', salesmanName: 'Siti Rahma',
      itemName: 'Paket Dekorasi Ulang Tahun & Balon Foil', category: 'Perlengkapan ulang tahun',
      qty: 30, amount: 4200000, paidAmount: 0, paymentMethod: 'Transfer Bank', paymentTerm: 'NET 30',
      dueDate: '2026-10-17', reference: 'SO-2026-001', status: 'Dikirim', posted: true, notes: 'Kurir instan Toko Bells',
    },
    {
      id: 'stx-4', number: 'INV-2026-001', date: '2026-08-22', type: 'Faktur',
      customerId: 'cst-3', customerName: 'Dinda Maharani', salesmanName: 'Rani Oktavia',
      itemName: 'Kunciran Scrunchie Satin & Jedai Matte', category: 'Aksesoris rambut',
      qty: 85, amount: 3450000, paidAmount: 3450000, paymentMethod: 'QRIS', paymentTerm: 'NET 14',
      dueDate: '2026-09-05', reference: 'SO-2026-002', status: 'Lunas', posted: true, notes: 'Reseller paket bulanan',
    },
    {
      id: 'stx-5', number: 'INV-2026-002', date: '2026-10-11', type: 'Faktur',
      customerId: 'cst-5', customerName: 'Rina Gift Shop', salesmanName: 'Rani Oktavia',
      itemName: 'Kotak Kado Hardbox & Pita Satin', category: 'Perlengkapan kado',
      qty: 60, amount: 5100000, paidAmount: 5100000, paymentMethod: 'Transfer Bank', paymentTerm: 'NET 14',
      dueDate: '2026-10-25', reference: 'SO-2026-003', status: 'Lunas', posted: true, notes: 'Ambil di Toko (Gratis Ongkir)',
    },
    {
      id: 'stx-6', number: 'INV-2026-003', date: '2026-11-18', type: 'Faktur',
      customerId: 'cst-2', customerName: 'Salsa Putri', salesmanName: 'Siti Rahma',
      itemName: 'Set Pulpen Gel & Binder Pastel', category: 'Perlengkapan sekolah',
      qty: 40, amount: 2850000, paidAmount: 2850000, paymentMethod: 'E-Wallet', paymentTerm: 'NET 7',
      dueDate: '2026-11-25', reference: 'SO-2026-004', status: 'Lunas', posted: true, notes: 'Pakai voucher BELLSMANIS',
    },
    {
      id: 'stx-7', number: 'INV-2026-004', date: '2026-12-08', type: 'Faktur',
      customerId: 'cst-4', customerName: 'Kiki Party Organizer', salesmanName: 'Siti Rahma',
      itemName: 'Tumbler Stainless Insulated 500ml', category: 'Tumbler',
      qty: 50, amount: 6750000, paidAmount: 3000000, paymentMethod: 'Transfer Bank', paymentTerm: 'NET 30',
      dueDate: '2027-01-07', reference: 'SO-2026-005', status: 'Diproses', posted: false, notes: 'DP Rp3.000.000 diterima, sisa piutang Rp3.750.000',
    },
    {
      id: 'stx-8', number: 'INV-2026-005', date: '2026-12-18', type: 'Faktur',
      customerId: 'cst-1', customerName: 'Nabila Rahmadani', salesmanName: 'Rani Oktavia',
      itemName: 'Skincare Bundle Sheet Mask & Lip Balm', category: 'Skincare',
      qty: 24, amount: 2160000, paidAmount: 2160000, paymentMethod: 'COD', paymentTerm: 'COD',
      dueDate: '2026-12-18', reference: 'SO-2026-006', status: 'Lunas', posted: true, notes: 'Ambil di TokoBells Belimbing',
    },
    {
      id: 'stx-9', number: 'BYR-2026-001', date: '2026-12-10', type: 'Pembayaran',
      customerId: 'cst-4', customerName: 'Kiki Party Organizer', salesmanName: 'Siti Rahma',
      itemName: 'Pembayaran DP INV-2026-004', category: 'Tumbler',
      qty: 1, amount: 3000000, paidAmount: 3000000, paymentMethod: 'Transfer Bank', paymentTerm: 'NET 30',
      dueDate: '2026-12-10', reference: 'INV-2026-004', status: 'Selesai', posted: true, notes: 'Transfer BCA Toko Bells',
    },
    {
      id: 'stx-10', number: 'RET-2026-001', date: '2026-12-21', type: 'Retur',
      customerId: 'cst-3', customerName: 'Dinda Maharani', salesmanName: 'Rani Oktavia',
      itemName: 'Mainan Blok Susun Edukasi', category: 'Mainan',
      qty: 2, amount: 240000, paidAmount: 0, paymentMethod: 'Transfer Bank', paymentTerm: 'NET 14',
      dueDate: '2026-12-21', reference: 'INV-2026-001', status: 'Menunggu', posted: false, notes: 'Kotak penyok saat pengiriman',
    },
    {
      id: 'stx-11', number: 'RTR-2026-001', date: '2026-12-22', type: 'Penerimaan Retur',
      customerId: 'cst-3', customerName: 'Dinda Maharani', salesmanName: 'Rani Oktavia',
      itemName: 'Mainan Blok Susun Edukasi', category: 'Mainan',
      qty: 2, amount: 240000, paidAmount: 0, paymentMethod: 'Transfer Bank', paymentTerm: 'NET 14',
      dueDate: '2026-12-22', reference: 'RET-2026-001', status: 'Selesai', posted: true, notes: 'Barang retur diterima di gudang',
    },
  ];

  return {
    customerGroups: [
      { id: 'cg-1', code: 'KP-01', name: 'Pelanggan Retail', status: 'Aktif' },
      { id: 'cg-2', code: 'KP-02', name: 'Member Cute Pink', status: 'Aktif' },
      { id: 'cg-3', code: 'KP-03', name: 'Reseller', status: 'Aktif' },
      { id: 'cg-4', code: 'KP-04', name: 'Corporate / EO', status: 'Aktif' },
    ],
    customers,
    salesmen: [
      { id: 'sm-1', code: 'SLS-01', name: 'Siti Rahma', phone: '0812-3000-1111', area: 'Kosambi & Kalideres', targetMonthly: 18000000, status: 'Aktif' },
      { id: 'sm-2', code: 'SLS-02', name: 'Rani Oktavia', phone: '0812-3000-2222', area: 'Kota Tangerang & Online', targetMonthly: 15000000, status: 'Aktif' },
    ],
    paymentMethods: [
      { id: 'pm-1', code: 'BYR-01', name: 'Transfer Bank', status: 'Aktif' },
      { id: 'pm-2', code: 'BYR-02', name: 'QRIS', status: 'Aktif' },
      { id: 'pm-3', code: 'BYR-03', name: 'E-Wallet', status: 'Aktif' },
      { id: 'pm-4', code: 'BYR-04', name: 'COD', status: 'Aktif' },
      { id: 'pm-5', code: 'BYR-05', name: 'Tunai di Toko', status: 'Aktif' },
    ],
    paymentTerms: [
      { id: 'pt-1', code: 'TRM-01', name: 'COD', description: 'Bayar saat barang diterima / diambil', status: 'Aktif' },
      { id: 'pt-2', code: 'TRM-02', name: 'NET 7', description: 'Jatuh tempo 7 hari', status: 'Aktif' },
      { id: 'pt-3', code: 'TRM-03', name: 'NET 14', description: 'Jatuh tempo 14 hari', status: 'Aktif' },
      { id: 'pt-4', code: 'TRM-04', name: 'NET 30', description: 'Jatuh tempo 30 hari', status: 'Aktif' },
    ],
    transactions,
    settings: {
      prefixQuote: 'PNW-2026-',
      prefixOrder: 'SO-2026-',
      prefixDelivery: 'SJ-2026-',
      prefixInvoice: 'INV-2026-',
      prefixPayment: 'BYR-2026-',
      prefixReturn: 'RET-2026-',
      taxPercent: 11,
      defaultDiscountPercent: 5,
      defaultPaymentTerm: 'COD',
      defaultPaymentMethod: 'Transfer Bank',
    },
  };
}

export function buildInitialAccounting(pur: PurchasingState = INITIAL_PURCHASING_STATE): AccountingState {
  const poTotal = pur.pos.reduce((s, po) => s + calcPoTotals(po).grandTotal, 0);
  const receiptTotal = pur.receipts.reduce((s, r) => s + calcReceiptTotal(r), 0);
  const returnTotal = pur.returns.reduce((s, r) => s + calcReturnTotal(r), 0);

  const coa: CoaAccount[] = [
    { id: 'coa-101', code: '1-101', name: 'Kas Toko Bells', group: 'Aset', normalBalance: 'Debit', openingBalance: 18500000, status: 'Aktif' },
    { id: 'coa-102', code: '1-102', name: 'Bank BCA Toko Bells', group: 'Aset', normalBalance: 'Debit', openingBalance: 64200000, status: 'Aktif' },
    { id: 'coa-103', code: '1-103', name: 'Piutang Usaha Pelanggan', group: 'Aset', normalBalance: 'Debit', openingBalance: 3750000, status: 'Aktif' },
    { id: 'coa-104', code: '1-104', name: 'Persediaan Barang Dagang', group: 'Aset', normalBalance: 'Debit', openingBalance: 36870000, status: 'Aktif' },
    { id: 'coa-121', code: '1-201', name: 'Aktiva Tetap (Peralatan & Interior)', group: 'Aset', normalBalance: 'Debit', openingBalance: 29400000, status: 'Aktif' },
    { id: 'coa-122', code: '1-202', name: 'Akumulasi Penyusutan Aktiva Tetap', group: 'Aset', normalBalance: 'Kredit', openingBalance: 8150000, status: 'Aktif' },
    { id: 'coa-201', code: '2-101', name: 'Utang Usaha Pemasok', group: 'Kewajiban', normalBalance: 'Kredit', openingBalance: 8691350, status: 'Aktif' },
    { id: 'coa-202', code: '2-102', name: 'Utang Gaji Karyawan', group: 'Kewajiban', normalBalance: 'Kredit', openingBalance: 0, status: 'Aktif' },
    { id: 'coa-301', code: '3-101', name: 'Modal Pemilik (Aulia Miftah Az-Zahra)', group: 'Modal', normalBalance: 'Kredit', openingBalance: 120000000, status: 'Aktif' },
    { id: 'coa-401', code: '4-101', name: 'Pendapatan Penjualan', group: 'Pendapatan', normalBalance: 'Kredit', openingBalance: 0, status: 'Aktif' },
    { id: 'coa-402', code: '4-102', name: 'Retur & Potongan Penjualan', group: 'Pendapatan', normalBalance: 'Debit', openingBalance: 0, status: 'Aktif' },
    { id: 'coa-501', code: '5-101', name: 'Beban Pembelian / HPP', group: 'Beban', normalBalance: 'Debit', openingBalance: 0, status: 'Aktif' },
    { id: 'coa-502', code: '5-102', name: 'Beban Gaji & Tunjangan', group: 'Beban', normalBalance: 'Debit', openingBalance: 0, status: 'Aktif' },
    { id: 'coa-503', code: '5-103', name: 'Beban Penyusutan Aktiva Tetap', group: 'Beban', normalBalance: 'Debit', openingBalance: 0, status: 'Aktif' },
    { id: 'coa-504', code: '5-104', name: 'Beban Operasional (Listrik, Internet, Kemasan)', group: 'Beban', normalBalance: 'Debit', openingBalance: 0, status: 'Aktif' },
  ];

  const journals: JournalEntry[] = [
    {
      id: 'jrn-1', number: 'JRN-2026-001', date: '2026-07-01', type: 'Saldo Awal',
      accountCode: '1-102', accountName: 'Bank BCA Toko Bells', contraAccountCode: '3-101', contraAccountName: 'Modal Pemilik',
      description: 'Saldo awal modal usaha Toko Bells', debit: 120000000, credit: 120000000,
      sourceModule: 'Accounting', reference: 'OB-2026', costCenter: 'Toko Utama', status: 'Posted',
    },
    {
      id: 'jrn-2', number: 'JRN-2026-002', date: '2026-08-22', type: 'Penerimaan Kas',
      accountCode: '1-102', accountName: 'Bank BCA Toko Bells', contraAccountCode: '4-101', contraAccountName: 'Pendapatan Penjualan',
      description: 'Pendapatan penjualan reseller & retail Agustus', debit: 9650000, credit: 9650000,
      sourceModule: 'Sales', reference: 'INV-2026-001', costCenter: 'Toko Utama', status: 'Posted',
    },
    {
      id: 'jrn-3', number: 'JRN-2026-003', date: '2026-09-20', type: 'Posting Otomatis',
      accountCode: '5-101', accountName: 'Beban Pembelian / HPP', contraAccountCode: '2-101', contraAccountName: 'Utang Usaha Pemasok',
      description: 'Posting transaksi pembelian & penerimaan barang', debit: receiptTotal || 36870000, credit: receiptTotal || 36870000,
      sourceModule: 'Purchasing', reference: 'PB-REKAP-2026', costCenter: 'Gudang', status: 'Posted',
    },
    {
      id: 'jrn-4', number: 'JRN-2026-004', date: '2026-10-15', type: 'Penerimaan Kas',
      accountCode: '1-102', accountName: 'Bank BCA Toko Bells', contraAccountCode: '4-101', contraAccountName: 'Pendapatan Penjualan',
      description: 'Pendapatan penjualan corporate & kado Oktober', debit: 14850000, credit: 14850000,
      sourceModule: 'Sales', reference: 'INV-2026-002', costCenter: 'Toko Utama', status: 'Posted',
    },
    {
      id: 'jrn-5', number: 'JRN-2026-005', date: '2026-11-28', type: 'Pengeluaran Kas',
      accountCode: '5-102', accountName: 'Beban Gaji & Tunjangan', contraAccountCode: '1-102', contraAccountName: 'Bank BCA Toko Bells',
      description: 'Pembayaran gaji karyawan November 2026', debit: 12450000, credit: 12450000,
      sourceModule: 'HRIS', reference: 'PAY-2026-11', costCenter: 'Operasional', status: 'Posted',
    },
    {
      id: 'jrn-6', number: 'JRN-2026-006', date: '2026-12-05', type: 'Pengeluaran Kas',
      accountCode: '5-104', accountName: 'Beban Operasional', contraAccountCode: '1-101', contraAccountName: 'Kas Toko Bells',
      description: 'Listrik, internet toko, bubble wrap & plastik', debit: 1850000, credit: 1850000,
      sourceModule: 'Accounting', reference: 'OPS-2026-12', costCenter: 'Toko Utama', status: 'Posted',
    },
    {
      id: 'jrn-7', number: 'JRN-2026-007', date: '2026-12-12', type: 'Posting Otomatis',
      accountCode: '1-101', accountName: 'Kas Toko Bells', contraAccountCode: '4-101', contraAccountName: 'Pendapatan Penjualan',
      description: 'Penjualan toko & e-commerce Desember', debit: 19410000, credit: 19410000,
      sourceModule: 'Sales', reference: 'SLS-2026-12', costCenter: 'Toko Online', status: 'Posted',
    },
    {
      id: 'jrn-8', number: 'JRN-2026-008', date: '2026-12-15', type: 'Posting Otomatis',
      accountCode: '2-101', accountName: 'Utang Usaha Pemasok', contraAccountCode: '5-101', contraAccountName: 'Beban Pembelian / HPP',
      description: `Posting retur pembelian (${pur.returns.length} dokumen)`, debit: returnTotal || 335500, credit: returnTotal || 335500,
      sourceModule: 'Purchasing', reference: 'RT-REKAP-2026', costCenter: 'Gudang', status: 'Posted',
    },
    {
      id: 'jrn-9', number: 'JRN-2026-009', date: '2026-12-20', type: 'Pembayaran Utang',
      accountCode: '2-101', accountName: 'Utang Usaha Pemasok', contraAccountCode: '1-102', contraAccountName: 'Bank BCA Toko Bells',
      description: `Pelunasan sebagian PO (Total PO ${Math.round(poTotal).toLocaleString('id-ID')})`, debit: 18200000, credit: 18200000,
      sourceModule: 'Purchasing', reference: 'PAY-PO-2026', costCenter: 'Gudang', status: 'Posted',
    },
  ];

  return {
    accountGroups: [
      { id: 'ag-1', code: '1', name: 'Aset', status: 'Aktif' },
      { id: 'ag-2', code: '2', name: 'Kewajiban', status: 'Aktif' },
      { id: 'ag-3', code: '3', name: 'Modal', status: 'Aktif' },
      { id: 'ag-4', code: '4', name: 'Pendapatan', status: 'Aktif' },
      { id: 'ag-5', code: '5', name: 'Beban', status: 'Aktif' },
    ],
    coa,
    cashAccounts: [
      { id: 'kas-1', code: 'KAS-01', name: 'Kas Kasir Toko Bells', extra: 'Rp 12.500.000', status: 'Aktif' },
      { id: 'kas-2', code: 'KAS-02', name: 'Kas Kecil Operasional', extra: 'Rp 6.000.000', status: 'Aktif' },
    ],
    bankAccounts: [
      { id: 'bnk-1', code: 'BNK-01', name: 'Bank BCA - 5480912345 (a.n. Aulia Miftah)', extra: 'Rp 64.200.000', status: 'Aktif' },
      { id: 'bnk-2', code: 'BNK-02', name: 'Bank Mandiri - 1550008899123', extra: 'Rp 14.500.000', status: 'Aktif' },
    ],
    taxes: [
      { id: 'tax-1', code: 'PPN-11', name: 'PPN 11%', description: 'Pajak Pertambahan Nilai standar', extra: '11%', status: 'Aktif' },
      { id: 'tax-2', code: 'PPH-21', name: 'PPh 21 Karyawan', description: 'Potongan pajak penghasilan karyawan', extra: '5%', status: 'Aktif' },
    ],
    currencies: [
      { id: 'cur-1', code: 'IDR', name: 'Rupiah Indonesia (Rp)', extra: '1', status: 'Aktif' },
    ],
    periods: [
      { id: 'per-1', code: '2026-10', name: 'Oktober 2026', status: 'Aktif' },
      { id: 'per-2', code: '2026-11', name: 'November 2026', status: 'Aktif' },
      { id: 'per-3', code: '2026-12', name: 'Desember 2026', status: 'Aktif' },
    ],
    costCenters: [
      { id: 'cc-1', code: 'CC-01', name: 'Toko Utama', status: 'Aktif' },
      { id: 'cc-2', code: 'CC-02', name: 'Toko Online', status: 'Aktif' },
      { id: 'cc-3', code: 'CC-03', name: 'Gudang', status: 'Aktif' },
      { id: 'cc-4', code: 'CC-04', name: 'Operasional', status: 'Aktif' },
    ],
    journals,
    postedSources: ['PB-REKAP-2026', 'RT-REKAP-2026', 'PAY-2026-11'],
    settings: {
      journalPrefix: 'JRN-2026-',
      activePeriod: '2026-12',
      accountingMethod: 'Accrual Basis',
      defaultTaxRate: 11,
      autoCashAccount: '1-102',
      autoSalesAccount: '4-101',
      autoPurchaseAccount: '5-101',
      autoPayrollAccount: '5-102',
      closedPeriods: ['2026-09'],
    },
  };
}

export function buildInitialHris(): HrisState {
  const employees: EmployeeRecord[] = [
    {
      id: 'emp-1', nik: 'TB-EMP-001', name: 'Aulia Miftah Az-Zahra', department: 'Manajemen',
      position: 'Owner / Direktur', employmentStatus: 'Tetap', phone: '0812-3456-7890',
      email: DEFAULT_USER_EMAIL, bankName: 'BCA', bankAccount: '5480912345',
      schedule: 'Fleksibel', basicSalary: 6000000, allowance: 1500000, deduction: 0, status: 'Aktif', joinDate: '2023-01-01',
    },
    {
      id: 'emp-2', nik: 'TB-EMP-002', name: 'Siti Rahma', department: 'Penjualan',
      position: 'Kasir & Admin Online', employmentStatus: 'Tetap', phone: '0812-3000-1111',
      email: 'siti.bells@gmail.com', bankName: 'BCA', bankAccount: '5480112233',
      schedule: 'Shift Pagi (09.00–17.00)', basicSalary: 3500000, allowance: 450000, deduction: 150000, status: 'Aktif', joinDate: '2024-03-10',
    },
    {
      id: 'emp-3', nik: 'TB-EMP-003', name: 'Rani Oktavia', department: 'Penjualan',
      position: 'Sales & Customer Care', employmentStatus: 'Kontrak', phone: '0812-3000-2222',
      email: 'rani.bells@gmail.com', bankName: 'Mandiri', bankAccount: '155000221100',
      schedule: 'Shift Siang (12.00–20.00)', basicSalary: 3200000, allowance: 400000, deduction: 120000, status: 'Aktif', joinDate: '2025-01-05',
    },
    {
      id: 'emp-4', nik: 'TB-EMP-004', name: 'Budi Prakoso', department: 'Gudang & Logistik',
      position: 'Staf Gudang & Packing', employmentStatus: 'Kontrak', phone: '0813-4000-5566',
      email: 'budi.bells@gmail.com', bankName: 'BCA', bankAccount: '5480556677',
      schedule: 'Shift Pagi (09.00–17.00)', basicSalary: 3100000, allowance: 350000, deduction: 100000, status: 'Aktif', joinDate: '2025-05-01',
    },
    {
      id: 'emp-5', nik: 'TB-EMP-005', name: 'Lestari Dewi', department: 'Keuangan & Admin',
      position: 'Admin Pembelian', employmentStatus: 'Tidak Aktif', phone: '0819-2222-3333',
      email: 'lestari.bells@gmail.com', bankName: 'BRI', bankAccount: '032101009988',
      schedule: 'Shift Pagi (09.00–17.00)', basicSalary: 3000000, allowance: 300000, deduction: 100000, status: 'Tidak Aktif', joinDate: '2024-02-01',
    },
  ];

  const transactions: HrisTransaction[] = [
    { id: 'htx-1', number: 'ABS-2026-001', date: '2026-12-28', type: 'Kehadiran', employeeId: 'emp-1', employeeName: 'Aulia Miftah Az-Zahra', department: 'Manajemen', period: '2026-12', amount: 0, allowance: 0, deduction: 0, attendanceStatus: 'Hadir', notes: 'Tepat waktu', status: 'Selesai', posted: true },
    { id: 'htx-2', number: 'ABS-2026-002', date: '2026-12-28', type: 'Kehadiran', employeeId: 'emp-2', employeeName: 'Siti Rahma', department: 'Penjualan', period: '2026-12', amount: 0, allowance: 0, deduction: 0, attendanceStatus: 'Hadir', notes: 'Tepat waktu', status: 'Selesai', posted: true },
    { id: 'htx-3', number: 'ABS-2026-003', date: '2026-12-28', type: 'Kehadiran', employeeId: 'emp-3', employeeName: 'Rani Oktavia', department: 'Penjualan', period: '2026-12', amount: 0, allowance: 0, deduction: 0, attendanceStatus: 'Terlambat', notes: 'Terlambat 12 menit (macet)', status: 'Selesai', posted: true },
    { id: 'htx-4', number: 'ABS-2026-004', date: '2026-12-28', type: 'Izin', employeeId: 'emp-4', employeeName: 'Budi Prakoso', department: 'Gudang & Logistik', period: '2026-12', amount: 0, allowance: 0, deduction: 0, attendanceStatus: 'Izin', notes: 'Izin keperluan keluarga 1 hari', status: 'Disetujui', posted: true },
    { id: 'htx-5', number: 'LMB-2026-001', date: '2026-12-24', type: 'Lembur', employeeId: 'emp-2', employeeName: 'Siti Rahma', department: 'Penjualan', period: '2026-12', amount: 150000, allowance: 150000, deduction: 0, hours: 3, notes: 'Packing lonjakan pesanan Natal', status: 'Disetujui', posted: false },
    { id: 'htx-6', number: 'PAY-2026-11-01', date: '2026-11-28', type: 'Penggajian', employeeId: 'emp-2', employeeName: 'Siti Rahma', department: 'Penjualan', period: '2026-11', amount: 3800000, allowance: 450000, deduction: 150000, notes: 'Gaji November 2026', status: 'Dibayar', posted: true },
    { id: 'htx-7', number: 'PAY-2026-11-02', date: '2026-11-28', type: 'Penggajian', employeeId: 'emp-3', employeeName: 'Rani Oktavia', department: 'Penjualan', period: '2026-11', amount: 3480000, allowance: 400000, deduction: 120000, notes: 'Gaji November 2026', status: 'Dibayar', posted: true },
    { id: 'htx-8', number: 'PAY-2026-12-01', date: '2026-12-27', type: 'Penggajian', employeeId: 'emp-1', employeeName: 'Aulia Miftah Az-Zahra', department: 'Manajemen', period: '2026-12', amount: 7500000, allowance: 1500000, deduction: 0, notes: 'Gaji Desember 2026', status: 'Menunggu', posted: false },
    { id: 'htx-9', number: 'PAY-2026-12-02', date: '2026-12-27', type: 'Penggajian', employeeId: 'emp-2', employeeName: 'Siti Rahma', department: 'Penjualan', period: '2026-12', amount: 3950000, allowance: 600000, deduction: 150000, notes: 'Gaji + lembur Desember 2026', status: 'Menunggu', posted: false },
    { id: 'htx-10', number: 'KSB-2026-001', date: '2026-12-12', type: 'Kasbon', employeeId: 'emp-4', employeeName: 'Budi Prakoso', department: 'Gudang & Logistik', period: '2026-12', amount: 500000, allowance: 0, deduction: 0, notes: 'Kasbon dipotong 2x gajian', status: 'Disetujui', posted: false },
  ];

  return {
    departments: [
      { id: 'dpt-1', code: 'DEP-01', name: 'Manajemen', status: 'Aktif' },
      { id: 'dpt-2', code: 'DEP-02', name: 'Penjualan', status: 'Aktif' },
      { id: 'dpt-3', code: 'DEP-03', name: 'Gudang & Logistik', status: 'Aktif' },
      { id: 'dpt-4', code: 'DEP-04', name: 'Keuangan & Admin', status: 'Aktif' },
    ],
    positions: [
      { id: 'pos-1', code: 'JBT-01', name: 'Owner / Direktur', status: 'Aktif' },
      { id: 'pos-2', code: 'JBT-02', name: 'Kasir & Admin Online', status: 'Aktif' },
      { id: 'pos-3', code: 'JBT-03', name: 'Sales & Customer Care', status: 'Aktif' },
      { id: 'pos-4', code: 'JBT-04', name: 'Staf Gudang & Packing', status: 'Aktif' },
      { id: 'pos-5', code: 'JBT-05', name: 'Admin Pembelian', status: 'Aktif' },
    ],
    employees,
    employmentStatuses: [
      { id: 'es-1', code: 'STS-01', name: 'Tetap', status: 'Aktif' },
      { id: 'es-2', code: 'STS-02', name: 'Kontrak', status: 'Aktif' },
      { id: 'es-3', code: 'STS-03', name: 'Paruh Waktu', status: 'Aktif' },
    ],
    salaryComponents: [
      { id: 'sc-1', code: 'KG-01', name: 'Gaji Pokok', extra: 'Pendapatan', status: 'Aktif' },
      { id: 'sc-2', code: 'KG-02', name: 'Tunjangan Transport & Makan', extra: 'Pendapatan', status: 'Aktif' },
      { id: 'sc-3', code: 'KG-03', name: 'Uang Lembur', extra: 'Pendapatan', status: 'Aktif' },
      { id: 'sc-4', code: 'KG-04', name: 'BPJS Kesehatan', extra: 'Potongan', status: 'Aktif' },
    ],
    allowances: [
      { id: 'alw-1', code: 'TNJ-01', name: 'Tunjangan Makan', extra: 'Rp 250.000', status: 'Aktif' },
      { id: 'alw-2', code: 'TNJ-02', name: 'Tunjangan Transport', extra: 'Rp 200.000', status: 'Aktif' },
      { id: 'alw-3', code: 'TNJ-03', name: 'Bonus Target Penjualan', extra: 'Rp 300.000', status: 'Aktif' },
    ],
    deductions: [
      { id: 'ded-1', code: 'POT-01', name: 'BPJS Kesehatan', extra: 'Rp 100.000', status: 'Aktif' },
      { id: 'ded-2', code: 'POT-02', name: 'Keterlambatan', extra: 'Rp 20.000/hari', status: 'Aktif' },
      { id: 'ded-3', code: 'POT-03', name: 'Cicilan Kasbon', extra: 'Sesuai pinjaman', status: 'Aktif' },
    ],
    workSchedules: [
      { id: 'ws-1', code: 'JDW-01', name: 'Shift Pagi (09.00–17.00)', status: 'Aktif' },
      { id: 'ws-2', code: 'JDW-02', name: 'Shift Siang (12.00–20.00)', status: 'Aktif' },
      { id: 'ws-3', code: 'JDW-03', name: 'Fleksibel', status: 'Aktif' },
    ],
    transactions,
    settings: {
      payrollPrefix: 'PAY-2026-',
      payrollPeriod: '2026-12',
      workHours: '09.00 – 20.00 WIB (2 Shift)',
      holidayNotes: 'Hari Raya Nasional & Libur Bersama',
      salaryMethod: 'Transfer Bank',
      defaultAllowance: 400000,
      defaultDeduction: 100000,
    },
  };
}

export function buildInitialUserMgmt(): UserMgmtState {
  return {
    users: [
      { id: 'usr-1', name: OWNER_NAME, email: DEFAULT_USER_EMAIL, role: 'Administrator', group: 'Manajemen', status: 'Aktif', lastLogin: '29 Des 2026, 11:05', failedAttempts: 0, sessionActive: true, password: 'admin123' },
      { id: 'usr-2', name: 'Siti Rahma', email: 'siti.bells@gmail.com', role: 'Kasir & Sales', group: 'Operasional Toko', status: 'Aktif', lastLogin: '29 Des 2026, 09:02', failedAttempts: 0, sessionActive: true, password: 'siti123' },
      { id: 'usr-3', name: 'Rani Oktavia', email: 'rani.bells@gmail.com', role: 'Kasir & Sales', group: 'Operasional Toko', status: 'Aktif', lastLogin: '28 Des 2026, 19:50', failedAttempts: 0, sessionActive: false, password: 'rani123' },
      { id: 'usr-4', name: 'Budi Prakoso', email: 'budi.bells@gmail.com', role: 'Staf Gudang', group: 'Logistik', status: 'Aktif', lastLogin: '28 Des 2026, 16:40', failedAttempts: 1, sessionActive: false, password: 'budi123' },
      { id: 'usr-5', name: 'Lestari Dewi', email: 'lestari.bells@gmail.com', role: 'Admin Purchasing', group: 'Keuangan', status: 'Nonaktif', lastLogin: '12 Nov 2026, 14:15', failedAttempts: 0, sessionActive: false, password: 'lestari123' },
    ],
    roles: [
      { id: 'rol-1', code: 'ADM', name: 'Administrator', description: 'Akses penuh seluruh 7 modul ERP & pengaturan keamanan', permissions: ['Lihat', 'Tambah', 'Ubah', 'Hapus', 'Posting', 'Laporan'], status: 'Aktif' },
      { id: 'rol-2', code: 'PUR', name: 'Admin Purchasing', description: 'Kelola pemasok, PO, penerimaan, retur & laporan purchasing', permissions: ['Lihat', 'Tambah', 'Ubah', 'Laporan'], status: 'Aktif' },
      { id: 'rol-3', code: 'SLS', name: 'Kasir & Sales', description: 'Kelola penjualan, pesanan toko online & stok keluar', permissions: ['Lihat', 'Tambah', 'Laporan'], status: 'Aktif' },
      { id: 'rol-4', code: 'GDG', name: 'Staf Gudang', description: 'Kelola stok masuk/keluar, transfer & stock opname', permissions: ['Lihat', 'Tambah', 'Ubah'], status: 'Aktif' },
    ],
    permissions: [
      { id: 'prm-1', code: 'READ', name: 'Lihat Data', description: 'Membaca tabel & dashboard', status: 'Aktif' },
      { id: 'prm-2', code: 'CREATE', name: 'Tambah Data', description: 'Membuat master & transaksi baru', status: 'Aktif' },
      { id: 'prm-3', code: 'UPDATE', name: 'Ubah Data', description: 'Memperbarui data aktif', status: 'Aktif' },
      { id: 'prm-4', code: 'DELETE', name: 'Hapus Data', description: 'Menghapus catatan transaksi/master', status: 'Aktif' },
      { id: 'prm-5', code: 'POST', name: 'Posting Jurnal', description: 'Memposting transaksi ke Accounting', status: 'Aktif' },
      { id: 'prm-6', code: 'REPORT', name: 'Cetak & Export Laporan', description: 'Export CSV, PDF resmi & print', status: 'Aktif' },
    ],
    userGroups: [
      { id: 'ug-1', code: 'GRP-01', name: 'Manajemen', status: 'Aktif' },
      { id: 'ug-2', code: 'GRP-02', name: 'Operasional Toko', status: 'Aktif' },
      { id: 'ug-3', code: 'GRP-03', name: 'Logistik', status: 'Aktif' },
      { id: 'ug-4', code: 'GRP-04', name: 'Keuangan', status: 'Aktif' },
    ],
    systemMenus: [
      { id: 'mnu-1', code: 'MNU-01', name: 'Dashboard KPI', extra: 'Semua Modul', status: 'Aktif' },
      { id: 'mnu-2', code: 'MNU-02', name: 'Master Data', extra: 'Semua Modul', status: 'Aktif' },
      { id: 'mnu-3', code: 'MNU-03', name: 'Transaksi Operasional', extra: 'Semua Modul', status: 'Aktif' },
      { id: 'mnu-4', code: 'MNU-04', name: 'Laporan Resmi (PDF/CSV)', extra: 'Semua Modul', status: 'Aktif' },
      { id: 'mnu-5', code: 'MNU-05', name: 'Posting Akuntansi', extra: 'Asset, Sales, Acc, HRIS', status: 'Aktif' },
      { id: 'mnu-6', code: 'MNU-06', name: 'Pengaturan Sistem', extra: 'Semua Modul', status: 'Aktif' },
    ],
    erpModules: [
      { id: 'mod-1', code: 'INV', name: 'Inventory', description: 'Pengelolaan persediaan barang & stok opname', status: 'Aktif' },
      { id: 'mod-2', code: 'PUR', name: 'Purchasing', description: 'Pengadaan barang, PO, penerimaan & retur', status: 'Aktif' },
      { id: 'mod-3', code: 'SLS', name: 'Sales', description: 'Penjualan offline & integrasi toko online Cloud', status: 'Aktif' },
      { id: 'mod-4', code: 'AST', name: 'Fixed Asset', description: 'Aktiva tetap & penyusutan otomatis', status: 'Aktif' },
      { id: 'mod-5', code: 'ACC', name: 'Accounting', description: 'Jurnal umum, buku besar, laba rugi & neraca', status: 'Aktif' },
      { id: 'mod-6', code: 'HRP', name: 'HRIS / Payroll', description: 'Karyawan, absensi, cuti, lembur & penggajian', status: 'Aktif' },
      { id: 'mod-7', code: 'USR', name: 'User Management', description: 'Pengguna, role, hak akses & audit log', status: 'Aktif' },
    ],
    auditLogs: [
      { id: 'aud-1', timestamp: '29 Des 2026, 11:05', user: DEFAULT_USER_EMAIL, module: 'User Management', action: 'LOGIN', summary: 'Berhasil masuk ke Sistem ERP Full Integrated' },
      { id: 'aud-2', timestamp: '28 Des 2026, 19:12', user: 'siti.bells@gmail.com', module: 'Sales', action: 'BUAT', summary: 'Membuat faktur INV-2026-005 (Rp 2.160.000)' },
      { id: 'aud-3', timestamp: '27 Des 2026, 16:40', user: DEFAULT_USER_EMAIL, module: 'Accounting', action: 'POSTING', summary: 'Posting jurnal penjualan & retur pembelian Desember' },
      { id: 'aud-4', timestamp: '24 Des 2026, 14:20', user: 'budi.bells@gmail.com', module: 'Inventory', action: 'UBAH', summary: 'Stock opname Rak Gudang B & Etalase Depan' },
      { id: 'aud-5', timestamp: '20 Des 2026, 10:15', user: DEFAULT_USER_EMAIL, module: 'Fixed Asset', action: 'BUAT', summary: 'Mencatat jadwal penyusutan November 2026' },
      { id: 'aud-6', timestamp: '18 Des 2026, 09:05', user: DEFAULT_USER_EMAIL, module: 'HRIS / Payroll', action: 'POSTING', summary: 'Posting gaji karyawan November 2026' },
    ],
    settings: {
      systemName: 'SISTEM ERP FULL INTEGRATED — TOKO BELLS',
      minPasswordLength: 8,
      requireUppercase: true,
      maxLoginAttempts: 5,
      sessionTimeoutMinutes: 60,
      authMode: 'Email & Sandi + Google',
      enforceLockout: true,
    },
  };
}

export function buildInitialErpIntegratedState(
  pur: PurchasingState = INITIAL_PURCHASING_STATE
): ErpIntegratedState {
  return {
    inventory: buildInitialInventory(pur),
    fixedAsset: buildInitialFixedAsset(),
    sales: buildInitialSalesErp(),
    accounting: buildInitialAccounting(pur),
    hris: buildInitialHris(),
    userMgmt: buildInitialUserMgmt(),
  };
}

export function getCompanyFromStorage(): CompanyProfile {
  try {
    const raw = window.localStorage.getItem('erp_purchasing_toko_bells_v7');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PurchasingState>;
      if (parsed.company) {
        return { ...INITIAL_PURCHASING_STATE.company, ...parsed.company };
      }
    }
  } catch {
    // ignore
  }
  return INITIAL_PURCHASING_STATE.company;
}

export function getPurchasingFromStorage(): PurchasingState {
  try {
    const raw = window.localStorage.getItem('erp_purchasing_toko_bells_v7');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PurchasingState>;
      return {
        ...INITIAL_PURCHASING_STATE,
        ...parsed,
        company: {
          ...INITIAL_PURCHASING_STATE.company,
          ...(parsed.company ?? {}),
        },
      };
    }
  } catch {
    // ignore
  }
  return INITIAL_PURCHASING_STATE;
}
