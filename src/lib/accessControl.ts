import { ErpModuleId } from '../data/modules';

export const ALL_MODULE_IDS: ErpModuleId[] = [
  'inventory',
  'purchasing',
  'sales',
  'fixed-asset',
  'accounting',
  'hris-payroll',
  'user-management',
];

export const DEFAULT_ROLE_MODULE_ACCESS: Record<string, ErpModuleId[]> = {
  Administrator: [...ALL_MODULE_IDS],
  'Pemilik Toko': [...ALL_MODULE_IDS],
  'Admin Purchasing': ['purchasing', 'inventory'],
  'Kasir & Sales': ['sales', 'inventory'],
  'Kasir / Sales': ['sales', 'inventory'],
  'Staf Gudang': ['inventory', 'purchasing'],
  Akuntan: ['accounting', 'fixed-asset', 'sales', 'purchasing'],
};

export const ROLE_JOBDESK_SUMMARY: Record<string, string> = {
  Administrator: 'Akses penuh seluruh 7 modul ERP, posting, dan keamanan sistem.',
  'Pemilik Toko': 'Akses penuh seluruh 7 modul ERP dan laporan resmi Toko Bells.',
  'Admin Purchasing': 'Pengadaan barang, pemasok, PO, penerimaan, retur & cek stok.',
  'Kasir & Sales': 'Transaksi penjualan toko/online, pelanggan, pembayaran & cek stok.',
  'Kasir / Sales': 'Transaksi penjualan toko/online, pelanggan, pembayaran & cek stok.',
  'Staf Gudang': 'Pengelolaan stok masuk/keluar, opname, dan penerimaan barang PO.',
  Akuntan: 'Jurnal umum, laporan keuangan, penyusutan aset & rekonsiliasi.',
};

export function getAllowedModulesForRole(
  role: string,
  customRoleModuleAccess?: Record<string, string[]>
): ErpModuleId[] {
  const normalized = (role || '').trim();
  if (customRoleModuleAccess && Array.isArray(customRoleModuleAccess[normalized])) {
    return customRoleModuleAccess[normalized] as ErpModuleId[];
  }
  if (DEFAULT_ROLE_MODULE_ACCESS[normalized]) {
    return DEFAULT_ROLE_MODULE_ACCESS[normalized];
  }
  const lower = normalized.toLowerCase();
  if (lower.includes('admin') && !lower.includes('purchasing') && !lower.includes('gudang')) {
    return [...ALL_MODULE_IDS];
  }
  if (lower.includes('owner') || lower.includes('pemilik')) {
    return [...ALL_MODULE_IDS];
  }
  if (lower.includes('purchasing')) return ['purchasing', 'inventory'];
  if (lower.includes('kasir') || lower.includes('sales')) return ['sales', 'inventory'];
  if (lower.includes('gudang') || lower.includes('inventory')) return ['inventory', 'purchasing'];
  if (lower.includes('akuntan') || lower.includes('finance')) {
    return ['accounting', 'fixed-asset', 'sales', 'purchasing'];
  }
  return ['inventory'];
}

export function isAdministratorRole(role: string): boolean {
  const normalized = (role || '').trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === 'administrator' || normalized === 'pemilik toko') return true;
  if (normalized.includes('owner') || normalized.includes('pemilik')) return true;
  if (
    normalized.includes('admin') &&
    !normalized.includes('purchasing') &&
    !normalized.includes('gudang') &&
    !normalized.includes('sales') &&
    !normalized.includes('kasir') &&
    !normalized.includes('hr')
  ) {
    return true;
  }
  return false;
}

export function canAccessModule(
  role: string,
  moduleId: ErpModuleId,
  customRoleModuleAccess?: Record<string, string[]>
): boolean {
  if (isAdministratorRole(role)) return true;
  return getAllowedModulesForRole(role, customRoleModuleAccess).includes(moduleId);
}
