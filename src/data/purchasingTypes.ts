export type PoStatus = 'Draft' | 'Dipesan' | 'Parsial' | 'Diterima' | 'Lunas';
export type ReturnStatus = 'Diproses' | 'Selesai';
export type GroupStatus = 'Aktif' | 'Nonaktif';
export type GroupAuditAction = 'BUAT' | 'UBAH' | 'HAPUS';

export const DEFAULT_USER_EMAIL = 'auliamiftahazzahra966@gmail.com';
export const STORE_NAME = 'Toko Bells';
export const OWNER_NAME = 'Aulia Miftah Az-Zahra';

export const TOKO_BELLS_CATEGORIES: { category: string; subcategories: string[] }[] = [
  {
    category: 'Aksesori rambut',
    subcategories: [
      'Kunciran rambut',
      'Ikat rambut',
      'Jepitan rambut',
      'Aksesori rambut lainnya',
    ],
  },
  {
    category: 'Perlengkapan sekolah',
    subcategories: ['Alat tulis', 'Perlengkapan belajar', 'Aksesori sekolah'],
  },
  {
    category: 'Perlengkapan ulang tahun',
    subcategories: [
      'Dekorasi ulang tahun',
      'Perlengkapan pesta',
      'Aksesori kue ulang tahun',
    ],
  },
  {
    category: 'Perlengkapan kado',
    subcategories: ['Kotak kado', 'Bungkus kado', 'Pita dan hiasan hadiah'],
  },
  {
    category: 'Tumbler',
    subcategories: ['Tumbler berbagai model', 'Aksesori tumbler'],
  },
  {
    category: 'Mainan',
    subcategories: ['Berbagai jenis mainan anak'],
  },
  {
    category: 'Skincare',
    subcategories: ['Produk perawatan kulit'],
  },
];

export interface TokoBellsProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  subcategory: string;
  unit: string;
  buyPrice: number;
  sellPrice: number;
  stock: number;
  status: GroupStatus;
}

export interface SupplierGroup {
  id: string;
  code: string;
  name: string;
  status: GroupStatus;
  createdBy: string;
  updatedBy: string;
  description: string;
}

export interface GroupAuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: GroupAuditAction;
  code: string;
  groupName: string;
  status: GroupStatus;
  note: string;
}

export interface Supplier {
  id: string;
  code: string;
  groupId: string;
  name: string;
  pic: string;
  phone: string;
  email: string;
  address: string;
  paymentTerms: string;
}

export interface PoLineItem {
  itemName: string;
  qty: number;
  unit: string;
  unitPrice: number;
}

export interface PurchaseOrder {
  id: string;
  number: string;
  date: string;
  supplierId: string;
  supplierName: string;
  items: PoLineItem[];
  applyPpn: boolean;
  status: PoStatus;
  expectedDate: string;
  notes: string;
}

export interface GoodsReceiptItem {
  itemName: string;
  qtyReceived: number;
  unit: string;
  unitPrice: number;
}

export interface GoodsReceipt {
  id: string;
  number: string;
  date: string;
  poId: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  warehouse: string;
  receiver: string;
  items: GoodsReceiptItem[];
  notes: string;
}

export interface PurchaseReturn {
  id: string;
  number: string;
  date: string;
  receiptId?: string;
  receiptNumber?: string;
  poNumber?: string;
  supplierId: string;
  supplierName: string;
  itemName: string;
  qty: number;
  unit: string;
  unitPrice: number;
  reason: string;
  status: ReturnStatus;
}

export interface CompanyProfile {
  name: string;
  ownerName: string;
  address: string;
  phone: string;
  email: string;
  npwp: string;
  purchasingHead: string;
  poFooter: string;
}

export interface PurchasingState {
  groups: SupplierGroup[];
  groupLogs: GroupAuditLog[];
  products: TokoBellsProduct[];
  suppliers: Supplier[];
  pos: PurchaseOrder[];
  receipts: GoodsReceipt[];
  returns: PurchaseReturn[];
  company: CompanyProfile;
}

export function formatAuditTimestamp(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export const INITIAL_PURCHASING_STATE: PurchasingState = {
  groups: [
    {
      id: 'grp-1',
      code: 'KLP001',
      name: 'Distributor',
      status: 'Aktif',
      createdBy: DEFAULT_USER_EMAIL,
      updatedBy: '-',
      description: 'Distributor aksesori rambut dan pernak-pernik toko.',
    },
    {
      id: 'grp-2',
      code: 'KLP002',
      name: 'Supplier Utama',
      status: 'Aktif',
      createdBy: DEFAULT_USER_EMAIL,
      updatedBy: DEFAULT_USER_EMAIL,
      description: 'Pemasok utama perlengkapan sekolah dan alat tulis.',
    },
    {
      id: 'grp-3',
      code: 'KLP003',
      name: 'Agen',
      status: 'Aktif',
      createdBy: DEFAULT_USER_EMAIL,
      updatedBy: '-',
      description: 'Agen resmi produk skincare dan perawatan kulit.',
    },
    {
      id: 'grp-4',
      code: 'KLP004',
      name: 'Grosir',
      status: 'Aktif',
      createdBy: DEFAULT_USER_EMAIL,
      updatedBy: DEFAULT_USER_EMAIL,
      description: 'Grosir perlengkapan ulang tahun, pesta, dan kado.',
    },
    {
      id: 'grp-5',
      code: 'KLP005',
      name: 'Importir',
      status: 'Aktif',
      createdBy: DEFAULT_USER_EMAIL,
      updatedBy: '-',
      description: 'Importir tumbler berbagai model dan mainan anak.',
    },
    {
      id: 'grp-6',
      code: 'KLP006',
      name: 'Produsen Lokal',
      status: 'Aktif',
      createdBy: DEFAULT_USER_EMAIL,
      updatedBy: '-',
      description: 'Pengrajin lokal aksesori rambut dan kotak kado.',
    },
    {
      id: 'grp-7',
      code: 'KLP007',
      name: 'Reseller Resmi',
      status: 'Aktif',
      createdBy: DEFAULT_USER_EMAIL,
      updatedBy: '-',
      description: 'Reseller resmi dekorasi dan perlengkapan pesta.',
    },
  ],
  groupLogs: [
    {
      id: 'log-9',
      timestamp: '19-12-2026 16:12:40',
      user: DEFAULT_USER_EMAIL,
      action: 'BUAT',
      code: 'KLP007',
      groupName: 'Reseller Resmi',
      status: 'Aktif',
      note: 'Data kelompok pemasok baru dibuat.',
    },
    {
      id: 'log-8',
      timestamp: '19-12-2026 16:10:15',
      user: DEFAULT_USER_EMAIL,
      action: 'UBAH',
      code: 'KLP004',
      groupName: 'Grosir',
      status: 'Aktif',
      note: 'Data kelompok pemasok diperbarui.',
    },
    {
      id: 'log-7',
      timestamp: '19-12-2026 16:08:22',
      user: DEFAULT_USER_EMAIL,
      action: 'BUAT',
      code: 'KLP006',
      groupName: 'Produsen Lokal',
      status: 'Aktif',
      note: 'Data kelompok pemasok baru dibuat.',
    },
    {
      id: 'log-6',
      timestamp: '19-12-2026 16:05:51',
      user: DEFAULT_USER_EMAIL,
      action: 'BUAT',
      code: 'KLP005',
      groupName: 'Importir',
      status: 'Aktif',
      note: 'Data kelompok pemasok baru dibuat.',
    },
    {
      id: 'log-5',
      timestamp: '19-12-2026 16:04:04',
      user: DEFAULT_USER_EMAIL,
      action: 'BUAT',
      code: 'KLP004',
      groupName: 'Grosir',
      status: 'Aktif',
      note: 'Data kelompok pemasok baru dibuat.',
    },
    {
      id: 'log-4',
      timestamp: '19-12-2026 16:03:38',
      user: DEFAULT_USER_EMAIL,
      action: 'UBAH',
      code: 'KLP002',
      groupName: 'Supplier Utama',
      status: 'Aktif',
      note: 'Data kelompok pemasok diperbarui.',
    },
    {
      id: 'log-3',
      timestamp: '18-12-2026 14:21:10',
      user: DEFAULT_USER_EMAIL,
      action: 'BUAT',
      code: 'KLP003',
      groupName: 'Agen',
      status: 'Aktif',
      note: 'Data kelompok pemasok baru dibuat.',
    },
    {
      id: 'log-2',
      timestamp: '18-12-2026 14:18:45',
      user: DEFAULT_USER_EMAIL,
      action: 'BUAT',
      code: 'KLP002',
      groupName: 'Supplier Utama',
      status: 'Aktif',
      note: 'Data kelompok pemasok baru dibuat.',
    },
    {
      id: 'log-1',
      timestamp: '18-12-2026 14:15:02',
      user: DEFAULT_USER_EMAIL,
      action: 'BUAT',
      code: 'KLP001',
      groupName: 'Distributor',
      status: 'Aktif',
      note: 'Data kelompok pemasok baru dibuat.',
    },
  ],
  products: [
    // 1. Aksesori rambut (8)
    { id: 'prd-1', sku: 'TB-AR-001', name: 'Kunciran Rambut Scrunchie Satin', category: 'Aksesori rambut', subcategory: 'Kunciran rambut', unit: 'Pcs', buyPrice: 4500, sellPrice: 10000, stock: 180, status: 'Aktif' },
    { id: 'prd-2', sku: 'TB-AR-002', name: 'Kunciran Rambut Pita Velvet', category: 'Aksesori rambut', subcategory: 'Kunciran rambut', unit: 'Pcs', buyPrice: 6500, sellPrice: 14000, stock: 140, status: 'Aktif' },
    { id: 'prd-3', sku: 'TB-AR-003', name: 'Ikat Rambut Karet Jepang Isi 50', category: 'Aksesori rambut', subcategory: 'Ikat rambut', unit: 'Pack', buyPrice: 6000, sellPrice: 12000, stock: 120, status: 'Aktif' },
    { id: 'prd-4', sku: 'TB-AR-004', name: 'Ikat Rambut Donat Spiral Warna', category: 'Aksesori rambut', subcategory: 'Ikat rambut', unit: 'Set', buyPrice: 8000, sellPrice: 16000, stock: 95, status: 'Aktif' },
    { id: 'prd-5', sku: 'TB-AR-005', name: 'Jepitan Rambut Jedai Mutiara Pastel', category: 'Aksesori rambut', subcategory: 'Jepitan rambut', unit: 'Pcs', buyPrice: 7500, sellPrice: 15000, stock: 150, status: 'Aktif' },
    { id: 'prd-6', sku: 'TB-AR-006', name: 'Jepit Bebek Korea Motif Akrilik', category: 'Aksesori rambut', subcategory: 'Jepitan rambut', unit: 'Set', buyPrice: 9500, sellPrice: 19000, stock: 110, status: 'Aktif' },
    { id: 'prd-7', sku: 'TB-AR-007', name: 'Bando Kain Pita Polkadot', category: 'Aksesori rambut', subcategory: 'Aksesori rambut lainnya', unit: 'Pcs', buyPrice: 9000, sellPrice: 18000, stock: 75, status: 'Aktif' },
    { id: 'prd-8', sku: 'TB-AR-008', name: 'Sirkam Rambut Hias Bunga Mini', category: 'Aksesori rambut', subcategory: 'Aksesori rambut lainnya', unit: 'Pcs', buyPrice: 11000, sellPrice: 22000, stock: 60, status: 'Aktif' },
    // 2. Perlengkapan sekolah (6)
    { id: 'prd-9', sku: 'TB-PS-001', name: 'Set Pulpen Gel Warna Pastel (6 pcs)', category: 'Perlengkapan sekolah', subcategory: 'Alat tulis', unit: 'Set', buyPrice: 14000, sellPrice: 25000, stock: 95, status: 'Aktif' },
    { id: 'prd-10', sku: 'TB-PS-002', name: 'Pensil Mekanik & Penghapus Set', category: 'Perlengkapan sekolah', subcategory: 'Alat tulis', unit: 'Set', buyPrice: 10500, sellPrice: 20000, stock: 88, status: 'Aktif' },
    { id: 'prd-11', sku: 'TB-PS-003', name: 'Buku Catatan Binder A5 Grid', category: 'Perlengkapan sekolah', subcategory: 'Perlengkapan belajar', unit: 'Pcs', buyPrice: 18000, sellPrice: 32000, stock: 64, status: 'Aktif' },
    { id: 'prd-12', sku: 'TB-PS-004', name: 'Sticky Notes Pastel 4 Warna', category: 'Perlengkapan sekolah', subcategory: 'Perlengkapan belajar', unit: 'Pack', buyPrice: 7000, sellPrice: 14000, stock: 130, status: 'Aktif' },
    { id: 'prd-13', sku: 'TB-PS-005', name: 'Kotak Pensil Kanvas Estetik', category: 'Perlengkapan sekolah', subcategory: 'Aksesori sekolah', unit: 'Pcs', buyPrice: 16500, sellPrice: 29000, stock: 58, status: 'Aktif' },
    { id: 'prd-14', sku: 'TB-PS-006', name: 'Gantungan Kunci Tas Karakter', category: 'Perlengkapan sekolah', subcategory: 'Aksesori sekolah', unit: 'Pcs', buyPrice: 8500, sellPrice: 17000, stock: 104, status: 'Aktif' },
    // 3. Perlengkapan ulang tahun (5)
    { id: 'prd-15', sku: 'TB-PU-001', name: 'Set Balon Foil & Banner Happy Birthday', category: 'Perlengkapan ulang tahun', subcategory: 'Dekorasi ulang tahun', unit: 'Set', buyPrice: 22000, sellPrice: 39000, stock: 50, status: 'Aktif' },
    { id: 'prd-16', sku: 'TB-PU-002', name: 'Tirai Foil Metalik Backdrop', category: 'Perlengkapan ulang tahun', subcategory: 'Dekorasi ulang tahun', unit: 'Pcs', buyPrice: 11500, sellPrice: 22000, stock: 85, status: 'Aktif' },
    { id: 'prd-17', sku: 'TB-PU-003', name: 'Piring & Topi Pesta Kertas Isi 10', category: 'Perlengkapan ulang tahun', subcategory: 'Perlengkapan pesta', unit: 'Pack', buyPrice: 15000, sellPrice: 28000, stock: 70, status: 'Aktif' },
    { id: 'prd-18', sku: 'TB-PU-004', name: 'Confetti Popper Pesta Warna', category: 'Perlengkapan ulang tahun', subcategory: 'Perlengkapan pesta', unit: 'Pcs', buyPrice: 9000, sellPrice: 18000, stock: 92, status: 'Aktif' },
    { id: 'prd-19', sku: 'TB-PU-005', name: 'Lilin Spiral & Cake Topper Akrilik', category: 'Perlengkapan ulang tahun', subcategory: 'Aksesori kue ulang tahun', unit: 'Set', buyPrice: 8500, sellPrice: 16000, stock: 110, status: 'Aktif' },
    // 4. Perlengkapan kado (5)
    { id: 'prd-20', sku: 'TB-PK-001', name: 'Kotak Kado Hardbox Magnet Sedang', category: 'Perlengkapan kado', subcategory: 'Kotak kado', unit: 'Pcs', buyPrice: 17000, sellPrice: 30000, stock: 80, status: 'Aktif' },
    { id: 'prd-21', sku: 'TB-PK-002', name: 'Kotak Kado Kraft Lipat Besar', category: 'Perlengkapan kado', subcategory: 'Kotak kado', unit: 'Pcs', buyPrice: 11000, sellPrice: 21000, stock: 96, status: 'Aktif' },
    { id: 'prd-22', sku: 'TB-PK-003', name: 'Kertas Bungkus Kado Motif Floral', category: 'Perlengkapan kado', subcategory: 'Bungkus kado', unit: 'Lembar', buyPrice: 2500, sellPrice: 5000, stock: 240, status: 'Aktif' },
    { id: 'prd-23', sku: 'TB-PK-004', name: 'Tas Kado Paper Bag Estetik', category: 'Perlengkapan kado', subcategory: 'Bungkus kado', unit: 'Pcs', buyPrice: 6000, sellPrice: 12000, stock: 150, status: 'Aktif' },
    { id: 'prd-24', sku: 'TB-PK-005', name: 'Pita Satin Roll 2.5cm + Hang Tag', category: 'Perlengkapan kado', subcategory: 'Pita dan hiasan hadiah', unit: 'Roll', buyPrice: 6500, sellPrice: 13000, stock: 130, status: 'Aktif' },
    // 5. Tumbler (3)
    { id: 'prd-25', sku: 'TB-TM-001', name: 'Tumbler Stainless Insulated 500ml', category: 'Tumbler', subcategory: 'Tumbler berbagai model', unit: 'Pcs', buyPrice: 48000, sellPrice: 85000, stock: 45, status: 'Aktif' },
    { id: 'prd-26', sku: 'TB-TM-002', name: 'Tumbler Sedotan Pastel 750ml', category: 'Tumbler', subcategory: 'Tumbler berbagai model', unit: 'Pcs', buyPrice: 36000, sellPrice: 65000, stock: 52, status: 'Aktif' },
    { id: 'prd-27', sku: 'TB-TM-003', name: 'Sedotan Silikon & Strap Botol Tumbler', category: 'Tumbler', subcategory: 'Aksesori tumbler', unit: 'Set', buyPrice: 9500, sellPrice: 18000, stock: 90, status: 'Aktif' },
    // 6. Mainan (3)
    { id: 'prd-28', sku: 'TB-MN-001', name: 'Mainan Blok Susun Edukasi Anak 120 pcs', category: 'Mainan', subcategory: 'Berbagai jenis mainan anak', unit: 'Box', buyPrice: 34000, sellPrice: 59000, stock: 42, status: 'Aktif' },
    { id: 'prd-29', sku: 'TB-MN-002', name: 'Boneka Plush Mini Keychain Karakter', category: 'Mainan', subcategory: 'Berbagai jenis mainan anak', unit: 'Pcs', buyPrice: 13500, sellPrice: 25000, stock: 86, status: 'Aktif' },
    { id: 'prd-30', sku: 'TB-MN-003', name: 'Puzzle Kayu Huruf & Angka Anak', category: 'Mainan', subcategory: 'Berbagai jenis mainan anak', unit: 'Set', buyPrice: 21000, sellPrice: 38000, stock: 48, status: 'Aktif' },
    // 7. Skincare (4)
    { id: 'prd-31', sku: 'TB-SK-001', name: 'Sheet Mask Hydrating Aloe Vera', category: 'Skincare', subcategory: 'Produk perawatan kulit', unit: 'Pcs', buyPrice: 7000, sellPrice: 14000, stock: 160, status: 'Aktif' },
    { id: 'prd-32', sku: 'TB-SK-002', name: 'Lip Balm Moisturizing Berry 4g', category: 'Skincare', subcategory: 'Produk perawatan kulit', unit: 'Pcs', buyPrice: 12000, sellPrice: 22000, stock: 74, status: 'Aktif' },
    { id: 'prd-33', sku: 'TB-SK-003', name: 'Micellar Water Gentle 100ml', category: 'Skincare', subcategory: 'Produk perawatan kulit', unit: 'Botol', buyPrice: 18500, sellPrice: 34000, stock: 66, status: 'Aktif' },
    { id: 'prd-34', sku: 'TB-SK-004', name: 'Sunscreen Gel SPF 50+ 40ml', category: 'Skincare', subcategory: 'Produk perawatan kulit', unit: 'Tube', buyPrice: 28000, sellPrice: 49000, stock: 54, status: 'Aktif' },
  ],
  suppliers: [
    { id: 'sup-1', code: 'SUP-001', groupId: 'grp-1', name: 'PT Cantika Aksesori Nusantara', pic: 'Siti Aminah', phone: '021-5550182', email: 'order@cantikaaksesori.co.id', address: 'Pasar Pagi Mangga Dua Lt. 2, Jakarta Utara', paymentTerms: 'NET 14' },
    { id: 'sup-2', code: 'SUP-002', groupId: 'grp-2', name: 'CV Pelajar Ceria Stationery', pic: 'Budi Santoso', phone: '022-4219830', email: 'sales@pelajarceria.id', address: 'Jl. Otto Iskandardinata No. 41, Bandung', paymentTerms: 'NET 30' },
    { id: 'sup-3', code: 'SUP-003', groupId: 'grp-4', name: 'Grosir Pesta & Kado Cemerlang', pic: 'Rina Marlina', phone: '031-8432190', email: 'grosir@pestacemerlang.co.id', address: 'Jl. Kembang Jepun No. 12, Surabaya', paymentTerms: 'COD' },
    { id: 'sup-4', code: 'SUP-004', groupId: 'grp-5', name: 'PT Prima Tumbler & Giftware', pic: 'Hendra Wijaya', phone: '021-7290411', email: 'hendra@primatumbler.co.id', address: 'Kawasan Pergudangan Kosambi Blok C4, Tangerang', paymentTerms: 'NET 30' },
    { id: 'sup-5', code: 'SUP-005', groupId: 'grp-3', name: 'PT Glow Beauty Distribusi', pic: 'Nadia Putri', phone: '021-8892041', email: 'partner@glowbeauty.co.id', address: 'Jl. Raya Kalimalang No. 88, Bekasi', paymentTerms: 'NET 14' },
    { id: 'sup-6', code: 'SUP-006', groupId: 'grp-6', name: 'Rumah Pita & Scrunchie Bandung', pic: 'Dina Lestari', phone: '022-7561920', email: 'hello@rumahpita.id', address: 'Jl. Cibaduyut Lama No. 19, Bandung', paymentTerms: 'NET 7' },
    { id: 'sup-7', code: 'SUP-007', groupId: 'grp-5', name: 'CV Dunia Mainan Anak Ceria', pic: 'Agus Setiawan', phone: '021-6401198', email: 'sales@duniamainan.co.id', address: 'Jl. Pintu Kecil No. 55, Jakarta Barat', paymentTerms: 'NET 30' },
    { id: 'sup-8', code: 'SUP-008', groupId: 'grp-6', name: 'UD Kemas Cantik Hardbox', pic: 'Fitri Handayani', phone: '024-3548821', email: 'order@kemascantik.id', address: 'Jl. Pandanaran No. 32, Semarang', paymentTerms: 'NET 14' },
    { id: 'sup-9', code: 'SUP-009', groupId: 'grp-7', name: 'Toko Grosir Balon & Party Jogja', pic: 'Rama Pratama', phone: '0274-512098', email: 'partyjogja@gmail.com', address: 'Jl. Malioboro Selatan No. 7, Yogyakarta', paymentTerms: 'COD' },
    { id: 'sup-10', code: 'SUP-010', groupId: 'grp-3', name: 'PT Pesona Kulit Sehat', pic: 'Maya Kusuma', phone: '021-7992310', email: 'distribusi@pesonakulit.co.id', address: 'Jl. TB Simatupang No. 14, Jakarta Selatan', paymentTerms: 'NET 30' },
  ],
  pos: [
    {
      id: 'po-1', number: 'PO-2026-001', date: '2026-07-08', supplierId: 'sup-1', supplierName: 'PT Cantika Aksesori Nusantara',
      items: [
        { itemName: 'Kunciran Rambut Scrunchie Satin', qty: 300, unit: 'Pcs', unitPrice: 4500 },
        { itemName: 'Jepitan Rambut Jedai Mutiara Pastel', qty: 200, unit: 'Pcs', unitPrice: 7500 },
      ],
      applyPpn: true, status: 'Lunas', expectedDate: '2026-07-12', notes: 'Campur warna pastel.',
    },
    {
      id: 'po-2', number: 'PO-2026-002', date: '2026-07-22', supplierId: 'sup-6', supplierName: 'Rumah Pita & Scrunchie Bandung',
      items: [
        { itemName: 'Kunciran Rambut Pita Velvet', qty: 180, unit: 'Pcs', unitPrice: 6500 },
        { itemName: 'Bando Kain Pita Polkadot', qty: 100, unit: 'Pcs', unitPrice: 9000 },
      ],
      applyPpn: false, status: 'Diterima', expectedDate: '2026-07-26', notes: 'Packing plastik per lusin.',
    },
    {
      id: 'po-3', number: 'PO-2026-003', date: '2026-08-06', supplierId: 'sup-2', supplierName: 'CV Pelajar Ceria Stationery',
      items: [
        { itemName: 'Set Pulpen Gel Warna Pastel (6 pcs)', qty: 150, unit: 'Set', unitPrice: 14000 },
        { itemName: 'Buku Catatan Binder A5 Grid', qty: 120, unit: 'Pcs', unitPrice: 18000 },
      ],
      applyPpn: true, status: 'Lunas', expectedDate: '2026-08-11', notes: 'Stok persiapan tahun ajaran baru.',
    },
    {
      id: 'po-4', number: 'PO-2026-004', date: '2026-08-21', supplierId: 'sup-8', supplierName: 'UD Kemas Cantik Hardbox',
      items: [
        { itemName: 'Kotak Kado Hardbox Magnet Sedang', qty: 120, unit: 'Pcs', unitPrice: 17000 },
        { itemName: 'Kotak Kado Kraft Lipat Besar', qty: 150, unit: 'Pcs', unitPrice: 11000 },
      ],
      applyPpn: false, status: 'Diterima', expectedDate: '2026-08-25', notes: 'Warna cream dan dusty pink.',
    },
    {
      id: 'po-5', number: 'PO-2026-005', date: '2026-09-10', supplierId: 'sup-3', supplierName: 'Grosir Pesta & Kado Cemerlang',
      items: [
        { itemName: 'Set Balon Foil & Banner Happy Birthday', qty: 100, unit: 'Set', unitPrice: 22000 },
        { itemName: 'Piring & Topi Pesta Kertas Isi 10', qty: 120, unit: 'Pack', unitPrice: 15000 },
      ],
      applyPpn: false, status: 'Lunas', expectedDate: '2026-09-14', notes: 'Kirim sebelum jam 15.00.',
    },
    {
      id: 'po-6', number: 'PO-2026-006', date: '2026-09-25', supplierId: 'sup-9', supplierName: 'Toko Grosir Balon & Party Jogja',
      items: [
        { itemName: 'Tirai Foil Metalik Backdrop', qty: 120, unit: 'Pcs', unitPrice: 11500 },
        { itemName: 'Lilin Spiral & Cake Topper Akrilik', qty: 160, unit: 'Set', unitPrice: 8500 },
      ],
      applyPpn: false, status: 'Diterima', expectedDate: '2026-09-29', notes: 'Campur gold, rose gold, silver.',
    },
    {
      id: 'po-7', number: 'PO-2026-007', date: '2026-10-08', supplierId: 'sup-4', supplierName: 'PT Prima Tumbler & Giftware',
      items: [
        { itemName: 'Tumbler Stainless Insulated 500ml', qty: 100, unit: 'Pcs', unitPrice: 48000 },
        { itemName: 'Sedotan Silikon & Strap Botol Tumbler', qty: 100, unit: 'Set', unitPrice: 9500 },
      ],
      applyPpn: true, status: 'Diterima', expectedDate: '2026-10-12', notes: 'Cek tutup ulir anti bocor.',
    },
    {
      id: 'po-8', number: 'PO-2026-008', date: '2026-10-24', supplierId: 'sup-7', supplierName: 'CV Dunia Mainan Anak Ceria',
      items: [
        { itemName: 'Mainan Blok Susun Edukasi Anak 120 pcs', qty: 75, unit: 'Box', unitPrice: 34000 },
        { itemName: 'Puzzle Kayu Huruf & Angka Anak', qty: 80, unit: 'Set', unitPrice: 21000 },
      ],
      applyPpn: true, status: 'Diterima', expectedDate: '2026-10-28', notes: 'Pastikan segel plastik utuh.',
    },
    {
      id: 'po-9', number: 'PO-2026-009', date: '2026-11-11', supplierId: 'sup-5', supplierName: 'PT Glow Beauty Distribusi',
      items: [
        { itemName: 'Sheet Mask Hydrating Aloe Vera', qty: 250, unit: 'Pcs', unitPrice: 7000 },
        { itemName: 'Lip Balm Moisturizing Berry 4g', qty: 120, unit: 'Pcs', unitPrice: 12000 },
      ],
      applyPpn: true, status: 'Diterima', expectedDate: '2026-11-15', notes: 'Exp date minimal 18 bulan.',
    },
    {
      id: 'po-10', number: 'PO-2026-010', date: '2026-11-26', supplierId: 'sup-10', supplierName: 'PT Pesona Kulit Sehat',
      items: [
        { itemName: 'Micellar Water Gentle 100ml', qty: 100, unit: 'Botol', unitPrice: 18500 },
        { itemName: 'Sunscreen Gel SPF 50+ 40ml', qty: 80, unit: 'Tube', unitPrice: 28000 },
      ],
      applyPpn: true, status: 'Diterima', expectedDate: '2026-11-30', notes: 'Sertakan faktur pajak.',
    },
    {
      id: 'po-11', number: 'PO-2026-011', date: '2026-12-10', supplierId: 'sup-4', supplierName: 'PT Prima Tumbler & Giftware',
      items: [
        { itemName: 'Tumbler Sedotan Pastel 750ml', qty: 80, unit: 'Pcs', unitPrice: 36000 },
      ],
      applyPpn: true, status: 'Dipesan', expectedDate: '2026-12-23', notes: 'Warna lilac, sage, dan cream.',
    },
    {
      id: 'po-12', number: 'PO-2026-012', date: '2026-12-18', supplierId: 'sup-2', supplierName: 'CV Pelajar Ceria Stationery',
      items: [
        { itemName: 'Kotak Pensil Kanvas Estetik', qty: 90, unit: 'Pcs', unitPrice: 16500 },
        { itemName: 'Sticky Notes Pastel 4 Warna', qty: 150, unit: 'Pack', unitPrice: 7000 },
      ],
      applyPpn: true, status: 'Draft', expectedDate: '2026-12-27', notes: 'Menunggu konfirmasi stok warna.',
    },
  ],
  receipts: [
    {
      id: 'grn-1', number: 'PB-2026-001', date: '2026-07-12', poId: 'po-1', poNumber: 'PO-2026-001',
      supplierId: 'sup-1', supplierName: 'PT Cantika Aksesori Nusantara', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME,
      items: [
        { itemName: 'Kunciran Rambut Scrunchie Satin', qtyReceived: 300, unit: 'Pcs', unitPrice: 4500 },
        { itemName: 'Jepitan Rambut Jedai Mutiara Pastel', qtyReceived: 200, unit: 'Pcs', unitPrice: 7500 },
      ],
      notes: 'Barang lengkap dan rapi.',
    },
    {
      id: 'grn-2', number: 'PB-2026-002', date: '2026-07-26', poId: 'po-2', poNumber: 'PO-2026-002',
      supplierId: 'sup-6', supplierName: 'Rumah Pita & Scrunchie Bandung', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME,
      items: [
        { itemName: 'Kunciran Rambut Pita Velvet', qtyReceived: 180, unit: 'Pcs', unitPrice: 6500 },
        { itemName: 'Bando Kain Pita Polkadot', qtyReceived: 100, unit: 'Pcs', unitPrice: 9000 },
      ],
      notes: 'Warna sesuai pesanan.',
    },
    {
      id: 'grn-3', number: 'PB-2026-003', date: '2026-08-11', poId: 'po-3', poNumber: 'PO-2026-003',
      supplierId: 'sup-2', supplierName: 'CV Pelajar Ceria Stationery', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME,
      items: [
        { itemName: 'Set Pulpen Gel Warna Pastel (6 pcs)', qtyReceived: 150, unit: 'Set', unitPrice: 14000 },
        { itemName: 'Buku Catatan Binder A5 Grid', qtyReceived: 120, unit: 'Pcs', unitPrice: 18000 },
      ],
      notes: 'Sesuai surat jalan.',
    },
    {
      id: 'grn-4', number: 'PB-2026-004', date: '2026-08-25', poId: 'po-4', poNumber: 'PO-2026-004',
      supplierId: 'sup-8', supplierName: 'UD Kemas Cantik Hardbox', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME,
      items: [
        { itemName: 'Kotak Kado Hardbox Magnet Sedang', qtyReceived: 120, unit: 'Pcs', unitPrice: 17000 },
        { itemName: 'Kotak Kado Kraft Lipat Besar', qtyReceived: 150, unit: 'Pcs', unitPrice: 11000 },
      ],
      notes: '4 pcs kotak kraft terlipat bagian sudut.',
    },
    {
      id: 'grn-5', number: 'PB-2026-005', date: '2026-09-14', poId: 'po-5', poNumber: 'PO-2026-005',
      supplierId: 'sup-3', supplierName: 'Grosir Pesta & Kado Cemerlang', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME,
      items: [
        { itemName: 'Set Balon Foil & Banner Happy Birthday', qtyReceived: 100, unit: 'Set', unitPrice: 22000 },
        { itemName: 'Piring & Topi Pesta Kertas Isi 10', qtyReceived: 120, unit: 'Pack', unitPrice: 15000 },
      ],
      notes: 'Diterima lengkap.',
    },
    {
      id: 'grn-6', number: 'PB-2026-006', date: '2026-09-29', poId: 'po-6', poNumber: 'PO-2026-006',
      supplierId: 'sup-9', supplierName: 'Toko Grosir Balon & Party Jogja', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME,
      items: [
        { itemName: 'Tirai Foil Metalik Backdrop', qtyReceived: 120, unit: 'Pcs', unitPrice: 11500 },
        { itemName: 'Lilin Spiral & Cake Topper Akrilik', qtyReceived: 160, unit: 'Set', unitPrice: 8500 },
      ],
      notes: '5 set lilin patah saat pengiriman.',
    },
    {
      id: 'grn-7', number: 'PB-2026-007', date: '2026-10-12', poId: 'po-7', poNumber: 'PO-2026-007',
      supplierId: 'sup-4', supplierName: 'PT Prima Tumbler & Giftware', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME,
      items: [
        { itemName: 'Tumbler Stainless Insulated 500ml', qtyReceived: 100, unit: 'Pcs', unitPrice: 48000 },
        { itemName: 'Sedotan Silikon & Strap Botol Tumbler', qtyReceived: 100, unit: 'Set', unitPrice: 9500 },
      ],
      notes: '3 pcs tumbler ada goresan halus.',
    },
    {
      id: 'grn-8', number: 'PB-2026-008', date: '2026-10-28', poId: 'po-8', poNumber: 'PO-2026-008',
      supplierId: 'sup-7', supplierName: 'CV Dunia Mainan Anak Ceria', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME,
      items: [
        { itemName: 'Mainan Blok Susun Edukasi Anak 120 pcs', qtyReceived: 75, unit: 'Box', unitPrice: 34000 },
        { itemName: 'Puzzle Kayu Huruf & Angka Anak', qtyReceived: 80, unit: 'Set', unitPrice: 21000 },
      ],
      notes: '2 box mainan penyok.',
    },
    {
      id: 'grn-9', number: 'PB-2026-009', date: '2026-11-15', poId: 'po-9', poNumber: 'PO-2026-009',
      supplierId: 'sup-5', supplierName: 'PT Glow Beauty Distribusi', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME,
      items: [
        { itemName: 'Sheet Mask Hydrating Aloe Vera', qtyReceived: 250, unit: 'Pcs', unitPrice: 7000 },
        { itemName: 'Lip Balm Moisturizing Berry 4g', qtyReceived: 120, unit: 'Pcs', unitPrice: 12000 },
      ],
      notes: 'BPOM & exp date sesuai.',
    },
    {
      id: 'grn-10', number: 'PB-2026-010', date: '2026-12-01', poId: 'po-10', poNumber: 'PO-2026-010',
      supplierId: 'sup-10', supplierName: 'PT Pesona Kulit Sehat', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME,
      items: [
        { itemName: 'Micellar Water Gentle 100ml', qtyReceived: 100, unit: 'Botol', unitPrice: 18500 },
        { itemName: 'Sunscreen Gel SPF 50+ 40ml', qtyReceived: 80, unit: 'Tube', unitPrice: 28000 },
      ],
      notes: '2 botol segel tutup kurang rapat.',
    },
  ],
  returns: [
    {
      id: 'ret-1', number: 'RT-2026-001', date: '2026-08-27', receiptId: 'grn-4', receiptNumber: 'PB-2026-004', poNumber: 'PO-2026-004',
      supplierId: 'sup-8', supplierName: 'UD Kemas Cantik Hardbox', itemName: 'Kotak Kado Kraft Lipat Besar', qty: 4, unit: 'Pcs', unitPrice: 11000,
      reason: 'Sudut kotak penyok dan terlipat saat ekspedisi.', status: 'Selesai',
    },
    {
      id: 'ret-2', number: 'RT-2026-002', date: '2026-10-01', receiptId: 'grn-6', receiptNumber: 'PB-2026-006', poNumber: 'PO-2026-006',
      supplierId: 'sup-9', supplierName: 'Toko Grosir Balon & Party Jogja', itemName: 'Lilin Spiral & Cake Topper Akrilik', qty: 5, unit: 'Set', unitPrice: 8500,
      reason: 'Batang lilin patah di dalam kemasan.', status: 'Selesai',
    },
    {
      id: 'ret-3', number: 'RT-2026-003', date: '2026-10-14', receiptId: 'grn-7', receiptNumber: 'PB-2026-007', poNumber: 'PO-2026-007',
      supplierId: 'sup-4', supplierName: 'PT Prima Tumbler & Giftware', itemName: 'Tumbler Stainless Insulated 500ml', qty: 3, unit: 'Pcs', unitPrice: 48000,
      reason: 'Body tumbler tergores halus saat pemeriksaan QC.', status: 'Selesai',
    },
    {
      id: 'ret-4', number: 'RT-2026-004', date: '2026-10-30', receiptId: 'grn-8', receiptNumber: 'PB-2026-008', poNumber: 'PO-2026-008',
      supplierId: 'sup-7', supplierName: 'CV Dunia Mainan Anak Ceria', itemName: 'Mainan Blok Susun Edukasi Anak 120 pcs', qty: 2, unit: 'Box', unitPrice: 34000,
      reason: 'Dus mainan penyok bagian sudut.', status: 'Diproses',
    },
    {
      id: 'ret-5', number: 'RT-2026-005', date: '2026-12-03', receiptId: 'grn-10', receiptNumber: 'PB-2026-010', poNumber: 'PO-2026-010',
      supplierId: 'sup-10', supplierName: 'PT Pesona Kulit Sehat', itemName: 'Micellar Water Gentle 100ml', qty: 2, unit: 'Botol', unitPrice: 18500,
      reason: 'Segel tutup botol kurang rapat dan sedikit rembes.', status: 'Diproses',
    },
  ],
  company: {
    name: 'Toko Bells',
    ownerName: OWNER_NAME,
    address: 'Belimbing, Kosambi, Kabupaten Tangerang, Banten 15212',
    phone: '0812-3456-7890',
    email: DEFAULT_USER_EMAIL,
    npwp: '-',
    purchasingHead: OWNER_NAME,
    poFooter: 'Harap cantumkan nomor Purchase Order Toko Bells pada setiap Surat Jalan dan Faktur.',
  },
};

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function calcPoTotals(po: Pick<PurchaseOrder, 'items' | 'applyPpn'>) {
  const subtotal = (po.items || []).reduce(
    (sum, it) => sum + Number(it.qty || 0) * Number(it.unitPrice || 0),
    0
  );
  const ppn = po.applyPpn ? Math.round(subtotal * 0.11) : 0;
  return { subtotal, ppn, grandTotal: subtotal + ppn };
}

export function calcReceiptTotal(receipt: Pick<GoodsReceipt, 'items'>): number {
  return (receipt.items || []).reduce(
    (sum, it) => sum + Number(it.qtyReceived || 0) * Number(it.unitPrice || 0),
    0
  );
}

export function calcReturnTotal(ret: Pick<PurchaseReturn, 'qty' | 'unitPrice'>): number {
  return Number(ret.qty || 0) * Number(ret.unitPrice || 0);
}

export interface MonthlyChartPoint {
  key: string;
  label: string;
  poValue: number;
  receiptValue: number;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function buildMonthlyChartSeries(
  pos: PurchaseOrder[],
  receipts: GoodsReceipt[]
): MonthlyChartPoint[] {
  const buckets = new Map<string, MonthlyChartPoint>();

  const defaultMonths = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
  for (const key of defaultMonths) {
    const [yr, mo] = key.split('-');
    buckets.set(key, {
      key,
      label: `${MONTH_NAMES[Number(mo) - 1]} '${yr.slice(2)}`,
      poValue: 0,
      receiptValue: 0,
    });
  }

  for (const po of pos) {
    const key = po.date.slice(0, 7);
    if (!key || key.length !== 7) continue;
    if (!buckets.has(key)) {
      const [yr, mo] = key.split('-');
      buckets.set(key, {
        key,
        label: `${MONTH_NAMES[Math.max(0, Number(mo) - 1)]} '${yr.slice(2)}`,
        poValue: 0,
        receiptValue: 0,
      });
    }
    buckets.get(key)!.poValue += calcPoTotals(po).grandTotal;
  }

  for (const grn of receipts) {
    const key = grn.date.slice(0, 7);
    if (!key || key.length !== 7) continue;
    if (!buckets.has(key)) {
      const [yr, mo] = key.split('-');
      buckets.set(key, {
        key,
        label: `${MONTH_NAMES[Math.max(0, Number(mo) - 1)]} '${yr.slice(2)}`,
        poValue: 0,
        receiptValue: 0,
      });
    }
    buckets.get(key)!.receiptValue += calcReceiptTotal(grn);
  }

  return Array.from(buckets.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-7);
}
