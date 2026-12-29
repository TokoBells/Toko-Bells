export const GAS_PURCHASING_GS = `/**
 * SISTEM ERP FULL INTEGRATED
 * Backend Modul Purchasing (Purchasing.gs) — Versi AdminLTE
 *
 * Tab Google Sheets yang dibuat otomatis oleh setupPurchasingSheets():
 * 1. DB_Kelompok_Pemasok  -> Master Kelompok Pemasok
 * 2. DB_Audit_Kelompok    -> Audit Trail Kelompok Pemasok
 * 3. DB_Produk            -> Master Data Produk Toko Bells
 * 4. DB_Pemasok           -> Master Data Pemasok
 * 5. DB_PO                -> Transaksi Pesanan Pembelian (P.O)
 * 6. DB_Penerimaan        -> Transaksi Penerimaan Barang
 * 7. DB_Retur             -> Transaksi Retur Pembelian
 * 8. DB_Identitas         -> Pengaturan Identitas Toko / Perusahaan
 */

const PURCHASING_SHEETS = {
  GROUPS: 'DB_Kelompok_Pemasok',
  GROUP_LOGS: 'DB_Audit_Kelompok',
  PRODUCTS: 'DB_Produk',
  SUPPLIERS: 'DB_Pemasok',
  PO: 'DB_PO',
  RECEIPTS: 'DB_Penerimaan',
  RETURNS: 'DB_Retur',
  COMPANY: 'DB_Identitas'
};

function getErpSpreadsheet_() {
  if (!APP_CONFIG.spreadsheetId) {
    throw new Error('Isi APP_CONFIG.spreadsheetId terlebih dahulu di Code.gs.');
  }
  return SpreadsheetApp.openById(APP_CONFIG.spreadsheetId);
}

/**
 * Jalankan fungsi ini 1x dari editor Google Apps Script untuk membuat seluruh tab & header
 */
function setupPurchasingSheets() {
  const ss = getErpSpreadsheet_();

  const definitions = [
    {
      name: PURCHASING_SHEETS.GROUPS,
      headers: ['ID', 'Kode', 'Nama_Kelompok', 'Status_Aktif', 'Dibuat_Oleh', 'Diubah_Oleh', 'Deskripsi']
    },
    {
      name: PURCHASING_SHEETS.GROUP_LOGS,
      headers: ['ID', 'Waktu', 'Pengguna', 'Aktivitas', 'Kode', 'Nama_Kelompok', 'Status', 'Keterangan']
    },
    {
      name: PURCHASING_SHEETS.PRODUCTS,
      headers: ['ID', 'SKU', 'Nama_Produk', 'Kategori', 'Sub_Kategori', 'Satuan', 'Harga_Beli', 'Harga_Jual', 'Stok', 'Status']
    },
    {
      name: PURCHASING_SHEETS.SUPPLIERS,
      headers: ['ID', 'Kode', 'Group_ID', 'Nama_Pemasok', 'PIC', 'Telepon', 'Email', 'Alamat', 'Termin_Bayar']
    },
    {
      name: PURCHASING_SHEETS.PO,
      headers: ['ID', 'No_PO', 'Tanggal', 'Supplier_ID', 'Nama_Pemasok', 'Items_JSON', 'PPN_11', 'Subtotal', 'Total_PPN', 'Grand_Total', 'Status', 'Tgl_Est_Kirim', 'Catatan']
    },
    {
      name: PURCHASING_SHEETS.RECEIPTS,
      headers: ['ID', 'No_Penerimaan', 'Tanggal', 'PO_ID', 'No_PO', 'Supplier_ID', 'Nama_Pemasok', 'Gudang', 'Penerima', 'Items_JSON', 'Total_Nilai', 'Catatan']
    },
    {
      name: PURCHASING_SHEETS.RETURNS,
      headers: ['ID', 'No_Retur', 'Tanggal', 'Receipt_ID', 'No_Penerimaan', 'No_PO', 'Supplier_ID', 'Nama_Pemasok', 'Nama_Barang', 'Qty', 'Satuan', 'Harga_Satuan', 'Total_Retur', 'Alasan', 'Status']
    },
    {
      name: PURCHASING_SHEETS.COMPANY,
      headers: ['Key', 'Value']
    }
  ];

  definitions.forEach(function (def) {
    let sheet = ss.getSheetByName(def.name);
    if (!sheet) sheet = ss.insertSheet(def.name);
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, def.headers.length).setValues([def.headers]);
      sheet.getRange(1, 1, 1, def.headers.length).setFontWeight('bold').setBackground('#e9ecef');
      sheet.setFrozenRows(1);
    }
  });

  return { ok: true, message: 'Semua tab Modul Purchasing & Audit Trail berhasil dibuat.' };
}

function readSheetRows_(sheet) {
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const rows = [];
  for (let r = 1; r < values.length; r++) {
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = values[r][c];
    }
    rows.push(obj);
  }
  return rows;
}

/**
 * Ambil seluruh data Modul Purchasing untuk Dashboard, Master, Transaksi & Laporan
 */
function getPurchasingData() {
  const ss = getErpSpreadsheet_();
  const compRows = readSheetRows_(ss.getSheetByName(PURCHASING_SHEETS.COMPANY));
  const company = {};
  compRows.forEach(function (row) {
    if (row.Key) company[row.Key] = row.Value;
  });

  return {
    groups: readSheetRows_(ss.getSheetByName(PURCHASING_SHEETS.GROUPS)),
    groupLogs: readSheetRows_(ss.getSheetByName(PURCHASING_SHEETS.GROUP_LOGS)).reverse(),
    products: readSheetRows_(ss.getSheetByName(PURCHASING_SHEETS.PRODUCTS)),
    suppliers: readSheetRows_(ss.getSheetByName(PURCHASING_SHEETS.SUPPLIERS)),
    pos: readSheetRows_(ss.getSheetByName(PURCHASING_SHEETS.PO)).map(function (r) {
      r.items = r.Items_JSON ? JSON.parse(r.Items_JSON) : [];
      return r;
    }),
    receipts: readSheetRows_(ss.getSheetByName(PURCHASING_SHEETS.RECEIPTS)).map(function (r) {
      r.items = r.Items_JSON ? JSON.parse(r.Items_JSON) : [];
      return r;
    }),
    returns: readSheetRows_(ss.getSheetByName(PURCHASING_SHEETS.RETURNS)),
    company: company
  };
}

function writeGroupAudit_(action, code, groupName, status, note) {
  const sheet = getErpSpreadsheet_().getSheetByName(PURCHASING_SHEETS.GROUP_LOGS);
  if (!sheet) return;
  const user = Session.getActiveUser().getEmail() || 'Administrator';
  const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd-MM-yyyy HH:mm:ss');
  sheet.appendRow(['log-' + Date.now(), now, user, action, code, groupName, status, note]);
}

/** Simpan / Ubah Kelompok Pemasok beserta pencatatan Audit Trail otomatis */
function saveSupplierGroup(payload) {
  const sheet = getErpSpreadsheet_().getSheetByName(PURCHASING_SHEETS.GROUPS);
  const user = Session.getActiveUser().getEmail() || 'Administrator';

  if (payload.id) {
    const rows = sheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === String(payload.id)) {
        const code = rows[i][1];
        sheet.getRange(i + 1, 3, 1, 1).setValue(payload.name || '');
        sheet.getRange(i + 1, 4, 1, 1).setValue(payload.status || 'Aktif');
        sheet.getRange(i + 1, 6, 1, 1).setValue(user);
        sheet.getRange(i + 1, 7, 1, 1).setValue(payload.description || '');
        writeGroupAudit_('UBAH', code, payload.name || '', payload.status || 'Aktif', 'Data kelompok pemasok diperbarui.');
        return { ok: true, id: payload.id, code: code, updatedBy: user };
      }
    }
  }

  const id = 'grp-' + Date.now();
  const code = 'KLP' + String(sheet.getLastRow()).padStart(3, '0');
  const status = payload.status || 'Aktif';
  sheet.appendRow([id, code, payload.name || '', status, user, '-', payload.description || '']);
  writeGroupAudit_('BUAT', code, payload.name || '', status, 'Data kelompok pemasok baru dibuat.');
  return { ok: true, id: id, code: code, createdBy: user };
}

/** Hapus Kelompok Pemasok beserta pencatatan Audit Trail otomatis */
function deleteSupplierGroup(groupId) {
  const sheet = getErpSpreadsheet_().getSheetByName(PURCHASING_SHEETS.GROUPS);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(groupId)) {
      writeGroupAudit_('HAPUS', rows[i][1], rows[i][2], rows[i][3], 'Data kelompok pemasok dihapus.');
      sheet.deleteRow(i + 1);
      return { ok: true };
    }
  }
  return { ok: false };
}

/** Simpan / Ubah Produk Toko Bells */
function saveProduct(payload) {
  const sheet = getErpSpreadsheet_().getSheetByName(PURCHASING_SHEETS.PRODUCTS);
  if (payload.id) {
    const rows = sheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === String(payload.id)) {
        sheet.getRange(i + 1, 2, 1, 9).setValues([[
          payload.sku || rows[i][1],
          payload.name || '',
          payload.category || '',
          payload.subcategory || '',
          payload.unit || 'Pcs',
          Number(payload.buyPrice || 0),
          Number(payload.sellPrice || 0),
          Number(payload.stock || 0),
          payload.status || 'Aktif'
        ]]);
        return { ok: true, id: payload.id };
      }
    }
  }
  const id = 'prd-' + Date.now();
  const sku = payload.sku || ('TB-' + String(sheet.getLastRow()).padStart(3, '0'));
  sheet.appendRow([
    id, sku, payload.name || '', payload.category || '', payload.subcategory || '',
    payload.unit || 'Pcs', Number(payload.buyPrice || 0), Number(payload.sellPrice || 0),
    Number(payload.stock || 0), payload.status || 'Aktif'
  ]);
  return { ok: true, id: id, sku: sku };
}

/** Hapus Produk Toko Bells */
function deleteProduct(productId) {
  const sheet = getErpSpreadsheet_().getSheetByName(PURCHASING_SHEETS.PRODUCTS);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(productId)) {
      sheet.deleteRow(i + 1);
      return { ok: true };
    }
  }
  return { ok: false };
}

/** Simpan Data Pemasok baru */
function saveSupplier(payload) {
  const sheet = getErpSpreadsheet_().getSheetByName(PURCHASING_SHEETS.SUPPLIERS);
  const id = payload.id || ('sup-' + Date.now());
  const code = payload.code || ('SUP-' + String(sheet.getLastRow()).padStart(3, '0'));
  sheet.appendRow([
    id, code, payload.groupId || '', payload.name || '',
    payload.pic || '', payload.phone || '', payload.email || '',
    payload.address || '', payload.paymentTerms || 'NET 30'
  ]);
  return { ok: true, id: id, code: code };
}

/** Simpan Pesanan Pembelian (P.O) baru */
function createPurchaseOrder(payload) {
  const sheet = getErpSpreadsheet_().getSheetByName(PURCHASING_SHEETS.PO);
  const id = payload.id || ('po-' + Date.now());
  const number = payload.number || ('PO-' + new Date().getFullYear() + '-' + String(sheet.getLastRow()).padStart(3, '0'));
  const items = payload.items || [];
  const subtotal = items.reduce(function (s, it) { return s + (Number(it.qty || 0) * Number(it.unitPrice || 0)); }, 0);
  const ppn = payload.applyPpn ? Math.round(subtotal * 0.11) : 0;
  const grandTotal = subtotal + ppn;

  sheet.appendRow([
    id, number, payload.date || '', payload.supplierId || '', payload.supplierName || '',
    JSON.stringify(items), payload.applyPpn ? 'YA' : 'TIDAK', subtotal, ppn, grandTotal,
    payload.status || 'Dipesan', payload.expectedDate || '', payload.notes || ''
  ]);
  return { ok: true, id: id, number: number };
}

/** Update status P.O */
function updatePOStatus(poId, newStatus) {
  const sheet = getErpSpreadsheet_().getSheetByName(PURCHASING_SHEETS.PO);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(poId)) {
      sheet.getRange(i + 1, 11).setValue(newStatus);
      return { ok: true };
    }
  }
  return { ok: false };
}

/** Simpan Penerimaan Barang & ubah status P.O menjadi Diterima */
function createGoodsReceipt(payload) {
  const sheet = getErpSpreadsheet_().getSheetByName(PURCHASING_SHEETS.RECEIPTS);
  const id = payload.id || ('grn-' + Date.now());
  const number = payload.number || ('PB-' + new Date().getFullYear() + '-' + String(sheet.getLastRow()).padStart(3, '0'));
  const items = payload.items || [];
  const total = items.reduce(function (s, it) { return s + (Number(it.qtyReceived || 0) * Number(it.unitPrice || 0)); }, 0);

  sheet.appendRow([
    id, number, payload.date || '', payload.poId || '', payload.poNumber || '',
    payload.supplierId || '', payload.supplierName || '', payload.warehouse || '',
    payload.receiver || '', JSON.stringify(items), total, payload.notes || ''
  ]);
  if (payload.poId) updatePOStatus(payload.poId, 'Diterima');
  return { ok: true, id: id, number: number };
}

/** Simpan Retur Pembelian */
function createPurchaseReturn(payload) {
  const sheet = getErpSpreadsheet_().getSheetByName(PURCHASING_SHEETS.RETURNS);
  const id = payload.id || ('ret-' + Date.now());
  const number = payload.number || ('RT-' + new Date().getFullYear() + '-' + String(sheet.getLastRow()).padStart(3, '0'));
  const total = Number(payload.qty || 0) * Number(payload.unitPrice || 0);

  sheet.appendRow([
    id, number, payload.date || '', payload.receiptId || '', payload.receiptNumber || '',
    payload.poNumber || '', payload.supplierId || '', payload.supplierName || '',
    payload.itemName || '', Number(payload.qty || 0), payload.unit || 'Pcs',
    Number(payload.unitPrice || 0), total, payload.reason || '', payload.status || 'Diproses'
  ]);
  return { ok: true, id: id, number: number };
}

/** Simpan Identitas Perusahaan */
function saveCompanyProfile(profile) {
  const sheet = getErpSpreadsheet_().getSheetByName(PURCHASING_SHEETS.COMPANY);
  sheet.clearContents();
  sheet.appendRow(['Key', 'Value']);
  Object.keys(profile || {}).forEach(function (key) {
    sheet.appendRow([key, profile[key]]);
  });
  return { ok: true };
}
`;
