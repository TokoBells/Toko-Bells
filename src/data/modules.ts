export type ErpModuleId =
  | 'inventory'
  | 'purchasing'
  | 'sales'
  | 'fixed-asset'
  | 'accounting'
  | 'hris-payroll'
  | 'user-management';

export interface ErpModule {
  id: ErpModuleId;
  code: string;
  label: string;
  fullTitle: string;
  summary: string;
  sheetTab: string;
  gasHandler: string;
  features: string[];
  accentHex: string;
  order: number;
}

export const ERP_MODULES: ErpModule[] = [
  {
    id: 'inventory',
    code: 'INV',
    label: 'Inventory',
    fullTitle: 'Modul Inventory',
    summary:
      'Pengelolaan stok gudang, mutasi barang masuk dan keluar, opname berkala, serta pelacakan nomor batch.',
    sheetTab: 'DB_Inventory',
    gasHandler: 'openInventoryModule',
    features: [
      'Master Barang & Kategori SKU',
      'Barang Masuk (Goods Receipt) & Keluar',
      'Stock Opname & Penyesuaian',
      'Peringatan Stok Minimum Otomatis',
    ],
    accentHex: '#7B4670',
    order: 1,
  },
  {
    id: 'purchasing',
    code: 'PUR',
    label: 'Purchasing',
    fullTitle: 'Modul Purchasing',
    summary:
      'Proses pengadaan dari permintaan pembelian (PR), pesanan ke pemasok (PO), hingga verifikasi faktur vendor.',
    sheetTab: 'DB_Purchasing',
    gasHandler: 'openPurchasingModule',
    features: [
      'Database Supplier & Kontrak Harga',
      'Purchase Request (PR) & Persetujuan',
      'Purchase Order (PO) Otomatis PDF',
      'Rekonsiliasi Tagihan Pemasok',
    ],
    accentHex: '#15807A',
    order: 2,
  },
  {
    id: 'sales',
    code: 'SLS',
    label: 'Sales',
    fullTitle: 'Modul Sales',
    summary:
      'Pencatatan penawaran harga, sales order, surat jalan pengiriman, faktur penjualan, dan piutang pelanggan.',
    sheetTab: 'DB_Sales',
    gasHandler: 'openSalesModule',
    features: [
      'Database Pelanggan & Limit Kredit',
      'Quotation & Sales Order (SO)',
      'Surat Jalan & Invoice Penjualan',
      'Laporan Penjualan per Periode',
    ],
    accentHex: '#C9445E',
    order: 3,
  },
  {
    id: 'fixed-asset',
    code: 'AST',
    label: 'Fixed Asset',
    fullTitle: 'Modul Fixed Asset',
    summary:
      'Registrasi aset tetap perusahaan, lokasi penempatan, jadwal penyusutan otomatis, dan riwayat pemeliharaan.',
    sheetTab: 'DB_FixedAsset',
    gasHandler: 'openFixedAssetModule',
    features: [
      'Daftar Inventaris Aset & Kode QR',
      'Perhitungan Depresiasi Garis Lurus',
      'Mutasi & Penanggung Jawab Aset',
      'Jadwal Maintenance & Disposal',
    ],
    accentHex: '#3B5C8E',
    order: 4,
  },
  {
    id: 'accounting',
    code: 'ACC',
    label: 'Accounting',
    fullTitle: 'Modul Accounting',
    summary:
      'Jurnal umum terintegrasi, buku besar, neraca saldo, laporan laba rugi, serta rekonsiliasi kas dan bank.',
    sheetTab: 'DB_Accounting',
    gasHandler: 'openAccountingModule',
    features: [
      'Chart of Accounts (COA) Terstruktur',
      'Jurnal Umum & Posting Otomatis',
      'Buku Besar & Neraca Saldo',
      'Laporan Laba Rugi & Arus Kas',
    ],
    accentHex: '#0F8E7F',
    order: 5,
  },
  {
    id: 'hris-payroll',
    code: 'HRP',
    label: 'HRIS / Payroll',
    fullTitle: 'Modul HRIS / Payroll',
    summary:
      'Data induk karyawan, absensi, pengajuan cuti, perhitungan gaji bulanan, PPh 21, BPJS, dan slip gaji.',
    sheetTab: 'DB_HRIS_Payroll',
    gasHandler: 'openHrisPayrollModule',
    features: [
      'Database Karyawan & Struktur Divisi',
      'Rekap Kehadiran, Lembur & Cuti',
      'Kalkulasi Payroll, BPJS & PPh 21',
      'Cetak Slip Gaji Digital',
    ],
    accentHex: '#D97B29',
    order: 6,
  },
  {
    id: 'user-management',
    code: 'USR',
    label: 'User Management',
    fullTitle: 'Modul User Management',
    summary:
      'Pengaturan akun pengguna, hak akses berbasis peran (RBAC), izin per modul, dan log aktivitas sistem.',
    sheetTab: 'DB_Users',
    gasHandler: 'openUserManagementModule',
    features: [
      'Manajemen Akun Email Google',
      'Hak Akses Peran (Admin, Staff, Manager)',
      'Konfigurasi Izin Baca / Tulis Modul',
      'Audit Trail & Riwayat Login',
    ],
    accentHex: '#6E3F69',
    order: 7,
  },
];
