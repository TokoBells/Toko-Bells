export const GAS_MODULES_GS = `/**
 * SISTEM ERP FULL INTEGRATED — TOKO BELLS
 * Backend 6 Modul Tambahan (Modules.gs)
 * Inventory · Fixed Asset · Sales · Accounting · HRIS/Payroll · User Management
 *
 * Tab Google Sheets yang dibuat otomatis oleh setupAllErpSheets():
 * 1. DB_Inv_Barang       -> Daftar Barang & Stok Inventory
 * 2. DB_Inv_Transaksi    -> Riwayat Stok Masuk/Keluar/Penyesuaian/Transfer/Opname
 * 3. DB_Aset_Tetap       -> Master Aktiva Tetap & Penyusutan
 * 4. DB_Aset_Transaksi   -> Transaksi Pembelian/Penjualan/Penghapusan/Mutasi Aset
 * 5. DB_Sales_Pelanggan  -> Master Pelanggan Toko Bells
 * 6. DB_Sales_Transaksi  -> Transaksi Penawaran/SO/DO/Faktur/Bayar/Retur
 * 7. DB_Acc_COA          -> Daftar Akun Perkiraan (Chart of Accounts)
 * 8. DB_Acc_Jurnal       -> Jurnal Umum & Posting Lintas Modul
 * 9. DB_HR_Karyawan      -> Master Karyawan & Rekening
 * 10. DB_HR_Transaksi    -> Kehadiran, Izin, Cuti, Lembur & Payroll
 * 11. DB_Users           -> Akun Pengguna & Role
 * 12. DB_Audit_Sistem    -> Audit Trail Aktivitas Semua Modul
 * 13. DB_ERP_State_JSON  -> Penyimpanan penuh seluruh state 6 modul (sinkron otomatis)
 */

const ALL_MODULE_SHEETS = [
  { name: 'DB_Inv_Barang', headers: ['SKU', 'Nama_Barang', 'Kategori', 'Satuan', 'Stok', 'Min_Stok', 'Harga_Jual', 'Status'] },
  { name: 'DB_Inv_Transaksi', headers: ['No_Ref', 'Tanggal', 'Jenis', 'Barang', 'Qty', 'Lokasi', 'Catatan'] },
  { name: 'DB_Aset_Tetap', headers: ['Kode', 'Nama_Aset', 'Kategori', 'Tgl_Perolehan', 'Nilai_Perolehan', 'Akum_Susut', 'Nilai_Buku', 'Kondisi', 'Status'] },
  { name: 'DB_Aset_Transaksi', headers: ['No_Ref', 'Tanggal', 'Jenis', 'Aset', 'Nominal', 'Keterangan'] },
  { name: 'DB_Sales_Pelanggan', headers: ['Kode', 'Nama_Pelanggan', 'Kelompok', 'Telepon', 'Kota', 'Termin', 'Status'] },
  { name: 'DB_Sales_Transaksi', headers: ['No_Doc', 'Tanggal', 'Jenis', 'Pelanggan', 'Nominal', 'Status'] },
  { name: 'DB_Acc_COA', headers: ['Kode_Akun', 'Nama_Akun', 'Kelompok', 'Saldo_Normal', 'Saldo'] },
  { name: 'DB_Acc_Jurnal', headers: ['No_Jurnal', 'Tanggal', 'Modul', 'Keterangan', 'Debit', 'Kredit', 'Status'] },
  { name: 'DB_HR_Karyawan', headers: ['NIK', 'Nama', 'Departemen', 'Jabatan', 'Gaji_Pokok', 'Status'] },
  { name: 'DB_HR_Transaksi', headers: ['No_Ref', 'Tanggal', 'Jenis', 'Karyawan', 'Nominal', 'Status'] },
  { name: 'DB_Users', headers: ['Nama', 'Email', 'Peran', 'Kelompok', 'Status', 'Login_Terakhir'] },
  { name: 'DB_Audit_Sistem', headers: ['Waktu', 'Pengguna', 'Modul', 'Aksi', 'Ringkasan'] },
  { name: 'DB_ERP_State_JSON', headers: ['Key', 'Updated_At', 'JSON_Chunk'] },
  { name: 'DB_Online_Orders', headers: ['No_Order', 'Waktu', 'Pembeli', 'Email', 'HP', 'Metode_Kirim', 'Alamat', 'Pembayaran', 'Jumlah_Item', 'Total_Rp', 'Ringkasan_Item', 'Catatan'] }
];

function setupAllErpSheets() {
  const ss = getErpSpreadsheet_();
  ALL_MODULE_SHEETS.forEach(function (def) {
    let sheet = ss.getSheetByName(def.name);
    if (!sheet) sheet = ss.insertSheet(def.name);
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, def.headers.length).setValues([def.headers]);
      sheet.getRange(1, 1, 1, def.headers.length).setFontWeight('bold').setBackground('#e9ecef');
      sheet.setFrozenRows(1);
    }
  });
  return { ok: true, message: '13 tab Google Sheets untuk 6 modul ERP tambahan berhasil dibuat!' };
}

/**
 * Simpan snapshot JSON seluruh 6 modul ke tab DB_ERP_State_JSON (dipecah per 45.000 karakter agar aman batas sel Sheets)
 */
function saveAllErpState(jsonString) {
  try {
    const ss = getErpSpreadsheet_();
    let sheet = ss.getSheetByName('DB_ERP_State_JSON');
    if (!sheet) {
      setupAllErpSheets();
      sheet = ss.getSheetByName('DB_ERP_State_JSON');
    }
    const maxLen = 45000;
    const chunks = [];
    for (let i = 0; i < jsonString.length; i += maxLen) {
      chunks.push(jsonString.slice(i, i + maxLen));
    }
    sheet.clearContents();
    sheet.getRange(1, 1, 1, 3).setValues([['Key', 'Updated_At', 'JSON_Chunk']]);
    sheet.getRange(1, 1, 1, 3).setFontWeight('bold').setBackground('#e9ecef');
    const now = new Date().toISOString();
    const rows = chunks.map(function (chunk, idx) {
      return ['ERP_MODULES_V1_' + idx, now, chunk];
    });
    if (rows.length > 0) {
      sheet.getRange(2, 1, rows.length, 3).setValues(rows);
    }
    return { ok: true, message: 'Data 7 modul ERP tersimpan ke Google Sheets.' };
  } catch (err) {
    return { ok: false, message: 'Gagal menyimpan ke Sheets: ' + err.message };
  }
}

/**
 * Muat ulang snapshot JSON seluruh 6 modul dari tab DB_ERP_State_JSON
 */
function loadAllErpState() {
  try {
    const ss = getErpSpreadsheet_();
    const sheet = ss.getSheetByName('DB_ERP_State_JSON');
    if (!sheet || sheet.getLastRow() <= 1) {
      return { ok: true, data: null };
    }
    const vals = sheet.getRange(2, 3, sheet.getLastRow() - 1, 1).getValues();
    const joined = vals.map(function (r) { return String(r[0] || ''); }).join('');
    return { ok: true, data: joined || null };
  } catch (err) {
    return { ok: false, data: null, message: err.message };
  }
}

/**
 * Menyimpan pesanan online yang dikirim dari Toko Online Vercel (via doPost webhook)
 * ke DB_Online_Orders, DB_Sales_Transaksi, dan DB_Audit_Sistem.
 */
function recordExternalOnlineOrder(p) {
  const ss = getErpSpreadsheet_();
  let shOrder = ss.getSheetByName('DB_Online_Orders');
  if (!shOrder) {
    setupAllErpSheets();
    shOrder = ss.getSheetByName('DB_Online_Orders');
  }
  const nowStr = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm');
  const itemsText = (p.items || []).map(function (it) {
    return (it.name || it.sku) + ' x' + (it.qty || 1);
  }).join(', ');
  shOrder.appendRow([
    p.orderNumber || ('WEB-' + Date.now()),
    nowStr,
    p.buyerName || '-',
    p.buyerEmail || '-',
    p.buyerPhone || '-',
    p.deliveryMethod || 'Kirim ke Rumah',
    p.shippingAddress || '-',
    p.paymentMethod || '-',
    Number(p.itemCount || 1),
    Number(p.totalAmount || 0),
    itemsText,
    p.notes || ''
  ]);
  const shSales = ss.getSheetByName('DB_Sales_Transaksi');
  if (shSales) {
    shSales.appendRow([p.orderNumber || '-', nowStr.slice(0, 10), 'Online Vercel', p.buyerName || '-', Number(p.totalAmount || 0), 'Menunggu']);
  }
  const shAudit = ss.getSheetByName('DB_Audit_Sistem');
  if (shAudit) {
    shAudit.appendRow([nowStr, p.buyerEmail || 'vercel-store', 'Sales', 'ONLINE_ORDER', 'Pesanan online masuk: ' + (p.orderNumber || '-') + ' Rp ' + Number(p.totalAmount || 0)]);
  }
  return { ok: true, message: 'Pesanan online tercatat di ERP Toko Bells!' };
}

/**
 * Membaca daftar pesanan online dari tab DB_Online_Orders untuk ditampilkan di GAS Sales
 */
function getOnlineOrdersForErp() {
  try {
    const ss = getErpSpreadsheet_();
    const sh = ss.getSheetByName('DB_Online_Orders');
    if (!sh || sh.getLastRow() <= 1) return { ok: true, rows: [] };
    const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 12).getValues();
    const rows = vals.reverse().map(function (r) {
      return {
        orderNumber: String(r[0] || ''),
        waktu: String(r[1] || ''),
        pembeli: String(r[2] || ''),
        email: String(r[3] || ''),
        hp: String(r[4] || ''),
        metodeKirim: String(r[5] || ''),
        alamat: String(r[6] || ''),
        pembayaran: String(r[7] || ''),
        qty: Number(r[8] || 0),
        total: Number(r[9] || 0),
        items: String(r[10] || ''),
        catatan: String(r[11] || '')
      };
    });
    return { ok: true, rows: rows };
  } catch (err) {
    return { ok: false, rows: [], message: err.message };
  }
}
`;

/**
 * Shell HTML tambahan yang dipasang tepat sebelum modal-root di GAS Index.html
 * agar seluruh 6 modul lainnya (Inventory, Fixed Asset, Sales, Accounting, HRIS/Payroll, User Management)
 * juga terbuka penuh dalam gaya AdminLTE 4 yang sama dengan Purchasing.
 */
export const GAS_MODULE_SHELL_HTML = `
  <!-- ===== ADMINLTE 4 WORKSPACE 6 MODUL LAINNYA ===== -->
  <div id="view-module" class="lte-shell hidden">
    <aside id="mod-sidebar" class="lte-sidebar no-print">
      <button class="lte-brand" onclick="navModPage('dashboard')">
        <span class="lte-brand-badge">B</span>
        <span style="line-height:1.2"><strong>Toko Bells</strong><br/><span id="mod-sub-label" style="font-size:10px;color:#adb5bd;font-weight:400">ERP Module</span></span>
      </button>
      <div class="lte-filter">
        <input id="mod-menu-filter" type="text" placeholder="Filter menu..." oninput="renderModSidebar()" />
      </div>
      <nav id="mod-nav" class="lte-nav"></nav>
    </aside>

    <div class="lte-main">
      <header class="lte-topbar no-print">
        <div class="topbar-left">
          <button class="btn-icon" onclick="toggleModSidebar()" title="Menu">&#9776;</button>
          <button class="btn-top-link" onclick="backToLauncher()">&larr; Semua Modul</button>
          <button class="btn-top-link" onclick="syncModulesToSheets()" title="Simpan ke Google Sheets" style="color:#198754">Simpan ke Sheets</button>
        </div>
        <div class="user-chip">
          <span id="mod-top-user-name" style="font-size:12px;color:#495057">Aulia Miftah Az-Zahra</span>
          <span id="mod-top-avatar" style="width:30px;height:30px;border-radius:999px;background:#343a40;color:#fff;display:grid;place-items:center;font-weight:700;font-size:12px">A</span>
          <button class="btn-logout" onclick="doLogout()">Keluar</button>
        </div>
      </header>

      <main class="lte-content">
        <div class="page-head no-print">
          <h1 id="mod-page-title">Dashboard</h1>
          <div class="crumb"><button onclick="navModPage('dashboard')">Home</button> / <span id="mod-crumb-module">Modul</span> / <span id="mod-page-crumb">Dashboard</span></div>
        </div>
        <div id="mod-page-body"></div>
      </main>
    </div>
  </div>
`;

/**
 * Script engine lengkap untuk 6 modul ERP tambahan di Google Apps Script Index.html.
 * Menggunakan sintaks ES5 aman agar kompatibel di semua browser & Google Apps Script HtmlService.
 */
export const GAS_MODULES_SCRIPT = String.raw`
    /* =====================================================================
     * ENGINE 6 MODUL ERP TAMBAHAN (Inventory, Fixed Asset, Sales,
     * Accounting, HRIS / Payroll, User Management)
     * ===================================================================== */
    var MOD_STORAGE_KEY = 'erp_gas_toko_bells_modules_v1';
    var activeModId = '';
    var activeModPage = 'dashboard';
    var modExpanded = {};

    var DEFAULT_MOD_DATA = {
      inventory: {
        masters: {
          kategori: [
            { id: 'ic-1', kode: 'KAT-01', nama: 'Aksesori rambut', ket: 'Kunciran, ikat, jepit & bando' },
            { id: 'ic-2', kode: 'KAT-02', nama: 'Perlengkapan sekolah', ket: 'Alat tulis & buku catatan' },
            { id: 'ic-3', kode: 'KAT-03', nama: 'Perlengkapan ulang tahun', ket: 'Balon, banner & topper kue' },
            { id: 'ic-4', kode: 'KAT-04', nama: 'Perlengkapan kado', ket: 'Hardbox, kertas & pita kado' },
            { id: 'ic-5', kode: 'KAT-05', nama: 'Tumbler', ket: 'Tumbler insulated & aksesori' },
            { id: 'ic-6', kode: 'KAT-06', nama: 'Mainan', ket: 'Mainan edukasi & boneka' },
            { id: 'ic-7', kode: 'KAT-07', nama: 'Skincare', ket: 'Masker, lip balm & sunscreen' }
          ],
          merek: [
            { id: 'im-1', kode: 'MRK-01', nama: 'Bells Collection', ket: 'Produk kurasi Toko Bells' },
            { id: 'im-2', kode: 'MRK-02', nama: 'Joyko Pastel', ket: 'Peralatan tulis estetik' },
            { id: 'im-3', kode: 'MRK-03', nama: 'PartyJoy', ket: 'Perlengkapan dekorasi pesta' },
            { id: 'im-4', kode: 'MRK-04', nama: 'GlowSkin ID', ket: 'Skincare harian remaja' }
          ],
          satuan: [
            { id: 'iu-1', kode: 'STN-01', nama: 'Pcs', ket: 'Satuan eceran per buah' },
            { id: 'iu-2', kode: 'STN-02', nama: 'Set', ket: 'Paket berisi beberapa item' },
            { id: 'iu-3', kode: 'STN-03', nama: 'Pack', ket: 'Kemasan isi banyak' },
            { id: 'iu-4', kode: 'STN-04', nama: 'Box', ket: 'Kotak kemasan grosir' },
            { id: 'iu-5', kode: 'STN-05', nama: 'Roll', ket: 'Gulungan pita/kertas' }
          ],
          lokasi: [
            { id: 'il-1', kode: 'LOK-01', nama: 'Rak Display Depan', ket: 'Area toko Belimbing Kosambi' },
            { id: 'il-2', kode: 'LOK-02', nama: 'Gudang Utama Rak A', ket: 'Penyimpanan stok cadangan' },
            { id: 'il-3', kode: 'LOK-03', nama: 'Etalase Kaca Kasir', ket: 'Skincare & tumbler premium' }
          ]
        },
        trx: [
          { id: 'it-1', ref: 'INV-IN-001', tgl: '2026-12-10', jenis: 'Stok masuk', barang: 'Tumbler Sedotan Pastel 750ml', qty: 60, lokasi: 'Gudang Utama Rak A', ket: 'Dari PO-2026-011' },
          { id: 'it-2', ref: 'INV-OUT-001', tgl: '2026-12-14', jenis: 'Stok keluar', barang: 'Kunciran Rambut Scrunchie Satin', qty: 24, lokasi: 'Rak Display Depan', ket: 'Penjualan toko & online' },
          { id: 'it-3', ref: 'INV-ADJ-001', tgl: '2026-12-18', jenis: 'Penyesuaian stok', barang: 'Sheet Mask Hydrating Aloe Vera', qty: 3, lokasi: 'Etalase Kaca Kasir', ket: 'Selisih kemasan rusak' },
          { id: 'it-4', ref: 'INV-TRF-001', tgl: '2026-12-20', jenis: 'Transfer stok', barang: 'Set Pulpen Gel Warna Pastel (6 pcs)', qty: 15, lokasi: 'Gudang -> Rak Display', ket: 'Restock rak depan' },
          { id: 'it-5', ref: 'INV-OPN-001', tgl: '2026-12-24', jenis: 'Stock opname', barang: 'Kotak Kado Hardbox Magnet Sedang', qty: 80, lokasi: 'Gudang Utama Rak A', ket: 'Cocok fisik & sistem' }
        ],
        settings: {
          prefixMasuk: 'INV-IN-', prefixKeluar: 'INV-OUT-', prefixAdjust: 'INV-ADJ-', prefixOpname: 'INV-OPN-',
          minStockDefault: 50, lowStockAlert: true, defaultUnit: 'Pcs', allowDecimalQty: false, valuationMethod: 'FIFO'
        }
      },
      'fixed-asset': {
        masters: {
          kategori: [
            { id: 'ac-1', kode: 'KA-01', nama: 'Peralatan Toko & Display', ket: 'Rak gondola, etalase kaca' },
            { id: 'ac-2', kode: 'KA-02', nama: 'Elektronik & POS', ket: 'Komputer kasir, printer label, AC' },
            { id: 'ac-3', kode: 'KA-03', nama: 'Kendaraan Operasional', ket: 'Motor kurir pengantaran lokal' }
          ],
          merek: [
            { id: 'am-1', kode: 'MA-01', nama: 'Epson / KasirPro', ket: 'Perangkat kasir & label' },
            { id: 'am-2', kode: 'MA-02', nama: 'Daikin', ket: 'Pendingin ruangan toko' },
            { id: 'am-3', kode: 'MA-03', nama: 'Honda', ket: 'Armada antar Kosambi' }
          ],
          lokasi: [
            { id: 'al-1', kode: 'LA-01', nama: 'Area Kasir Toko Bells', ket: 'Belimbing, Kosambi' },
            { id: 'al-2', kode: 'LA-02', nama: 'Ruang Display Utama', ket: 'Lantai 1' },
            { id: 'al-3', kode: 'LA-03', nama: 'Gudang Belakang', ket: 'Penyimpanan stok' }
          ],
          kondisi: [
            { id: 'ak-1', kode: 'KD-01', nama: 'Baik', ket: 'Berfungsi optimal' },
            { id: 'ak-2', kode: 'KD-02', nama: 'Perlu Perawatan', ket: 'Jadwalkan servis ringan' },
            { id: 'ak-3', kode: 'KD-03', nama: 'Rusak', ket: 'Menunggu penggantian/penghapusan' }
          ],
          metode: [
            { id: 'ad-1', kode: 'MP-01', nama: 'Garis Lurus (Straight Line)', ket: 'Beban susut merata per tahun' },
            { id: 'ad-2', kode: 'MP-02', nama: 'Saldo Menurun (Declining)', ket: 'Lebih besar di tahun awal' }
          ]
        },
        assets: [
          { id: 'fa-1', kode: 'AST-001', nama: 'Rak Display Gondola Pink Pastel (4 Set)', kategori: 'Peralatan Toko & Display', tgl: '2025-03-10', nilai: 12000000, susut: 3000000, umur: 5, kondisi: 'Baik', status: 'Aktif' },
          { id: 'fa-2', kode: 'AST-002', nama: 'Komputer Kasir POS & Barcode Scanner', kategori: 'Elektronik & POS', tgl: '2025-05-12', nilai: 8500000, susut: 2500000, umur: 4, kondisi: 'Baik', status: 'Aktif' },
          { id: 'fa-3', kode: 'AST-003', nama: 'AC Split 1 PK Daikin Inverter', kategori: 'Elektronik & POS', tgl: '2025-02-01', nilai: 5600000, susut: 1400000, umur: 5, kondisi: 'Baik', status: 'Aktif' },
          { id: 'fa-4', kode: 'AST-004', nama: 'Etalase Kaca Skincare & Tumbler', kategori: 'Peralatan Toko & Display', tgl: '2025-06-15', nilai: 6500000, susut: 1300000, umur: 5, kondisi: 'Baik', status: 'Aktif' },
          { id: 'fa-5', kode: 'AST-005', nama: 'Motor Kurir Honda Beat', kategori: 'Kendaraan Operasional', tgl: '2024-09-20', nilai: 18000000, susut: 5400000, umur: 5, kondisi: 'Perlu Perawatan', status: 'Aktif' }
        ],
        trx: [
          { id: 'ft-1', ref: 'FA-BELI-001', tgl: '2025-06-15', jenis: 'Pembelian aset', aset: 'Etalase Kaca Skincare & Tumbler', nominal: 6500000, ket: 'Pemasok: PT Mitra Display' },
          { id: 'ft-2', ref: 'FA-PINDAH-001', tgl: '2026-08-12', jenis: 'Pemindahan lokasi', aset: 'AC Split 1 PK Daikin Inverter', nominal: 0, ket: 'Dari gudang ke ruang display' },
          { id: 'ft-3', ref: 'FA-KOND-001', tgl: '2026-11-05', jenis: 'Perubahan kondisi', aset: 'Motor Kurir Honda Beat', nominal: 0, ket: 'Dijadwalkan servis rutin' }
        ],
        settings: {
          prefixAsset: 'AST-', prefixTrx: 'FA-', method: 'Garis Lurus', usefulLifeYears: 5, residualPercent: 10, depPeriod: 'Bulanan', autoPost: true
        }
      },
      sales: {
        masters: {
          kelompok: [
            { id: 'sk-1', kode: 'KP-01', nama: 'Pelanggan Umum / Retail', ket: 'Pembeli eceran & online' },
            { id: 'sk-2', kode: 'KP-02', nama: 'Reseller / Member Pink', ket: 'Diskon khusus grosir kecil' }
          ],
          pelanggan: [
            { id: 'sp-1', kode: 'PLG-001', nama: 'Nisa Rahmawati', kelompok: 'Pelanggan Umum / Retail', telp: '0812-8811-2201', kota: 'Kosambi, Tangerang', termin: 'COD' },
            { id: 'sp-2', kode: 'PLG-002', nama: 'Salsa Gift Shop', kelompok: 'Reseller / Member Pink', telp: '0813-7722-3302', kota: 'Dadap, Tangerang', termin: 'NET 7' },
            { id: 'sp-3', kode: 'PLG-003', nama: 'Dinda Maharani', kelompok: 'Pelanggan Umum / Retail', telp: '0856-9900-4411', kota: 'Belimbing, Tangerang', termin: 'COD' },
            { id: 'sp-4', kode: 'PLG-004', nama: 'Toko Kado Manis', kelompok: 'Reseller / Member Pink', telp: '0811-4455-7722', kota: 'Cengkareng, Jakarta Barat', termin: 'NET 14' }
          ],
          salesman: [
            { id: 'ss-1', kode: 'SLS-01', nama: 'Aulia Miftah Az-Zahra', ket: 'Owner & Online Store' },
            { id: 'ss-2', kode: 'SLS-02', nama: 'Putri Ayu Lestari', ket: 'Kasir & Display Toko' }
          ],
          metode: [
            { id: 'sm-1', kode: 'MB-01', nama: 'QRIS Toko Bells', ket: 'Pembayaran instan' },
            { id: 'sm-2', kode: 'MB-02', nama: 'Transfer Bank BCA', ket: 'Konfirmasi otomatis' },
            { id: 'sm-3', kode: 'MB-03', nama: 'Tunai / Ambil di Toko', ket: 'Gratis ongkir' }
          ],
          termin: [
            { id: 'st-1', kode: 'TR-01', nama: 'COD / Lunas Saat Pesan', ket: '0 hari' },
            { id: 'st-2', kode: 'TR-02', nama: 'NET 7', ket: 'Jatuh tempo 7 hari' },
            { id: 'st-3', kode: 'TR-03', nama: 'NET 14', ket: 'Jatuh tempo 14 hari' }
          ]
        },
        trx: [
          { id: 'sl-1', ref: 'SO-2026-001', tgl: '2026-12-02', jenis: 'Pesanan penjualan', pihak: 'Salsa Gift Shop', nominal: 1450000, status: 'Selesai' },
          { id: 'sl-2', ref: 'INV-2026-001', tgl: '2026-12-08', jenis: 'Faktur penjualan', pihak: 'Nisa Rahmawati', nominal: 285000, status: 'Lunas' },
          { id: 'sl-3', ref: 'INV-2026-002', tgl: '2026-12-12', jenis: 'Faktur penjualan', pihak: 'Toko Kado Manis', nominal: 2180000, status: 'Piutang' },
          { id: 'sl-4', ref: 'PAY-2026-001', tgl: '2026-12-15', jenis: 'Pembayaran penjualan', pihak: 'Salsa Gift Shop', nominal: 1450000, status: 'Lunas' },
          { id: 'sl-5', ref: 'RET-2026-001', tgl: '2026-12-19', jenis: 'Retur penjualan', pihak: 'Dinda Maharani', nominal: 45000, status: 'Selesai' }
        ],
        settings: {
          prefixSO: 'SO-2026-', prefixINV: 'INV-2026-', taxPercent: 11, enableTax: false, maxDiscountPercent: 25, defaultTerm: 'COD', defaultMethod: 'QRIS Toko Bells'
        }
      },
      accounting: {
        masters: {
          kelompok: [
            { id: 'cg-1', kode: '1', nama: 'Aset', ket: 'Kas, Bank, Piutang, Persediaan, Aktiva' },
            { id: 'cg-2', kode: '2', nama: 'Kewajiban', ket: 'Utang Usaha & Utang Pajak' },
            { id: 'cg-3', kode: '3', nama: 'Modal', ket: 'Modal Pemilik & Laba Ditahan' },
            { id: 'cg-4', kode: '4', nama: 'Pendapatan', ket: 'Penjualan Toko & Online' },
            { id: 'cg-5', kode: '5', nama: 'Beban', ket: 'HPP, Gaji, Listrik & Operasional' }
          ],
          coa: [
            { id: 'co-1', kode: '1101', nama: 'Kas Toko', kelompok: 'Aset', normal: 'Debit', saldo: 14500000 },
            { id: 'co-2', kode: '1102', nama: 'Bank BCA Toko Bells', kelompok: 'Aset', normal: 'Debit', saldo: 68250000 },
            { id: 'co-3', kode: '1103', nama: 'Piutang Pelanggan', kelompok: 'Aset', normal: 'Debit', saldo: 2180000 },
            { id: 'co-4', kode: '1104', nama: 'Persediaan Barang Dagang', kelompok: 'Aset', normal: 'Debit', saldo: 45561350 },
            { id: 'co-5', kode: '2101', nama: 'Utang Pemasok', kelompok: 'Kewajiban', normal: 'Kredit', saldo: 7735000 },
            { id: 'co-6', kode: '3101', nama: 'Modal Pemilik (Aulia Miftah)', kelompok: 'Modal', normal: 'Kredit', saldo: 95000000 },
            { id: 'co-7', kode: '4101', nama: 'Pendapatan Penjualan', kelompok: 'Pendapatan', normal: 'Kredit', saldo: 84600000 },
            { id: 'co-8', kode: '5101', nama: 'Beban Gaji & Tunjangan', kelompok: 'Beban', normal: 'Debit', saldo: 16200000 },
            { id: 'co-9', kode: '5102', nama: 'Beban Operasional & Listrik', kelompok: 'Beban', normal: 'Debit', saldo: 5850000 }
          ],
          kas: [{ id: 'ks-1', kode: 'KAS-01', nama: 'Kas Laci Kasir Toko Bells', ket: 'Belimbing, Kosambi' }],
          bank: [{ id: 'bk-1', kode: 'BNK-01', nama: 'BCA a.n. Aulia Miftah Az-Zahra', ket: 'Rekening Utama Toko' }],
          pajak: [{ id: 'pj-1', kode: 'PPN-11', nama: 'PPN Masukan/Keluaran 11%', ket: 'Tarif standar' }],
          matauang: [{ id: 'mu-1', kode: 'IDR', nama: 'Rupiah Indonesia (Rp)', ket: 'Mata uang dasar' }],
          periode: [{ id: 'pr-1', kode: '2026-12', nama: 'Desember 2026', ket: 'Status: Terbuka' }],
          costcenter: [{ id: 'cc-1', kode: 'CC-01', nama: 'Operasional Toko & E-Commerce', ket: 'Pusat biaya utama' }]
        },
        jurnal: [
          { id: 'jr-1', ref: 'JRN-2026-001', tgl: '2026-12-05', modul: 'Purchasing', ket: 'Pembelian stok P.O Bulan Desember', debit: 12500000, kredit: 12500000, status: 'Posted' },
          { id: 'jr-2', ref: 'JRN-2026-002', tgl: '2026-12-12', modul: 'Sales', ket: 'Penjualan Toko & Online E-Commerce', debit: 18400000, kredit: 18400000, status: 'Posted' },
          { id: 'jr-3', ref: 'JRN-2026-003', tgl: '2026-12-20', modul: 'HRIS / Payroll', ket: 'Beban gaji karyawan Desember 2026', debit: 11200000, kredit: 11200000, status: 'Posted' },
          { id: 'jr-4', ref: 'JRN-2026-004', tgl: '2026-12-24', modul: 'Fixed Asset', ket: 'Penyusutan aktiva tetap Desember 2026', debit: 850000, kredit: 850000, status: 'Posted' }
        ],
        settings: {
          prefixJournal: 'JRN-2026-', activePeriod: '2026-12', autoAccountSales: '4101', autoAccountCash: '1102', openingBalanceDate: '2026-01-01', method: 'Akrual', taxRate: 11, lockClosedPeriod: true
        }
      },
      'hris-payroll': {
        masters: {
          departemen: [
            { id: 'dp-1', kode: 'DEP-01', nama: 'Operasional Toko & Kasir', ket: 'Pelayanan & transaksi' },
            { id: 'dp-2', kode: 'DEP-02', nama: 'Gudang & Logistik', ket: 'Stok & pengemasan online' },
            { id: 'dp-3', kode: 'DEP-03', nama: 'Keuangan & Admin', ket: 'Purchasing & pembukuan' }
          ],
          jabatan: [
            { id: 'jb-1', kode: 'JAB-01', nama: 'Pemilik / Manajer Toko', ket: 'Penanggung jawab utama' },
            { id: 'jb-2', kode: 'JAB-02', nama: 'Kasir & Pramuniaga', ket: 'Melayani toko & online' },
            { id: 'jb-3', kode: 'JAB-03', nama: 'Staf Gudang & Packing', ket: 'Menjaga persediaan' }
          ],
          status: [
            { id: 'st-1', kode: 'STK-01', nama: 'Tetap', ket: 'Karyawan penuh waktu' },
            { id: 'st-2', kode: 'STK-02', nama: 'Kontrak', ket: 'Kontrak tahunan' }
          ],
          komponen: [
            { id: 'km-1', kode: 'KG-01', nama: 'Gaji Pokok', ket: 'Komponen utama bulanan' },
            { id: 'km-2', kode: 'KG-02', nama: 'Uang Lembur', ket: 'Per jam tambahan' }
          ],
          tunjangan: [
            { id: 'tj-1', kode: 'TJ-01', nama: 'Tunjangan Transport & Makan', ket: 'Rp 400.000 / bulan' },
            { id: 'tj-2', kode: 'TJ-02', nama: 'Bonus Target Penjualan', ket: 'Sesuai pencapaian' }
          ],
          potongan: [
            { id: 'pt-1', kode: 'PT-01', nama: 'Potongan Kasbon', ket: 'Cicilan pinjaman staf' },
            { id: 'pt-2', kode: 'PT-02', nama: 'Keterlambatan', ket: 'Per kejadian > 15 menit' }
          ],
          rekening: [
            { id: 'rk-1', kode: 'REK-01', nama: 'BCA / BRI Karyawan', ket: 'Transfer payroll tgl 25' }
          ],
          jadwal: [
            { id: 'jd-1', kode: 'JD-01', nama: 'Shift Pagi (09.00 - 17.00)', ket: 'Senin - Sabtu' },
            { id: 'jd-2', kode: 'JD-02', nama: 'Shift Siang (13.00 - 21.00)', ket: 'Senin - Minggu' }
          ]
        },
        employees: [
          { id: 'em-1', nik: 'TB-EMP-001', nama: 'Aulia Miftah Az-Zahra', dept: 'Keuangan & Admin', jabatan: 'Pemilik / Manajer Toko', gaji: 5500000, tunjangan: 1000000, potongan: 0, status: 'Aktif' },
          { id: 'em-2', nik: 'TB-EMP-002', nama: 'Putri Ayu Lestari', dept: 'Operasional Toko & Kasir', jabatan: 'Kasir & Pramuniaga', gaji: 2800000, tunjangan: 400000, potongan: 50000, status: 'Aktif' },
          { id: 'em-3', nik: 'TB-EMP-003', nama: 'Rizky Pratama', dept: 'Gudang & Logistik', jabatan: 'Staf Gudang & Packing', gaji: 2700000, tunjangan: 400000, potongan: 0, status: 'Aktif' },
          { id: 'em-4', nik: 'TB-EMP-004', nama: 'Nadia Safira', dept: 'Operasional Toko & Kasir', jabatan: 'Kasir & Pramuniaga', gaji: 2600000, tunjangan: 350000, potongan: 0, status: 'Aktif' }
        ],
        trx: [
          { id: 'ht-1', ref: 'ABS-2026-12', tgl: '2026-12-25', jenis: 'Kehadiran', pihak: '4 Karyawan', nominal: 0, status: 'Hadir 100%' },
          { id: 'ht-2', ref: 'PAY-2026-12', tgl: '2026-12-25', jenis: 'Perhitungan gaji', pihak: 'Payroll Desember 2026', nominal: 15700000, status: 'Dibayar' },
          { id: 'ht-3', ref: 'KSB-2026-01', tgl: '2026-12-10', jenis: 'Kasbon karyawan', pihak: 'Putri Ayu Lestari', nominal: 500000, status: 'Berjalan' }
        ],
        settings: {
          payPeriod: 'Bulanan (Tgl 25)', baseComp: 'Gaji Pokok + Tunjangan Hadir', allowanceDefault: 400000, latePenalty: 25000, workHours: '09:00 - 17:00', holidayCalendar: 'Nasional 2026', payMethod: 'Transfer Bank BCA', prefixSlip: 'SLP-2026-'
        }
      },
      'user-management': {
        masters: {
          role: [
            { id: 'rl-1', kode: 'ROL-01', nama: 'Administrator', ket: 'Akses penuh seluruh 7 modul' },
            { id: 'rl-2', kode: 'ROL-02', nama: 'Admin Purchasing', ket: 'Master pemasok, PO & penerimaan' },
            { id: 'rl-3', kode: 'ROL-03', nama: 'Staf Gudang', ket: 'Inventory, stok masuk/keluar & opname' },
            { id: 'rl-4', kode: 'ROL-04', nama: 'Kasir / Sales', ket: 'Penjualan, pembayaran & retur' },
            { id: 'rl-5', kode: 'ROL-05', nama: 'Akuntan', ket: 'Jurnal, laporan keuangan & posting' }
          ],
          permission: [
            { id: 'pm-1', kode: 'PRM-01', nama: 'View Dashboard', ket: 'Melihat ringkasan KPI' },
            { id: 'pm-2', kode: 'PRM-02', nama: 'CRUD Master & Transaksi', ket: 'Tambah/ubah/hapus data' },
            { id: 'pm-3', kode: 'PRM-03', nama: 'Posting Jurnal & Cetak PDF', ket: 'Otorisasi laporan resmi' }
          ],
          kelompok: [
            { id: 'ug-1', kode: 'UG-01', nama: 'Manajemen & Pemilik', ket: 'Pimpinan Toko Bells' },
            { id: 'ug-2', kode: 'UG-02', nama: 'Operasional Toko', ket: 'Kasir, sales & gudang' }
          ],
          menu: [
            { id: 'mn-1', kode: 'MNU-01', nama: 'Dashboard & Laporan', ket: 'Semua modul' },
            { id: 'mn-2', kode: 'MNU-02', nama: 'Master & Transaksi', ket: 'Operasional harian' },
            { id: 'mn-3', kode: 'MNU-03', nama: 'Posting & Pengaturan', ket: 'Khusus Administrator' }
          ],
          modul: [
            { id: 'md-1', kode: 'MOD-01', nama: 'Inventory', ket: 'Aktif' },
            { id: 'md-2', kode: 'MOD-02', nama: 'Purchasing', ket: 'Aktif' },
            { id: 'md-3', kode: 'MOD-03', nama: 'Sales', ket: 'Aktif' },
            { id: 'md-4', kode: 'MOD-04', nama: 'Fixed Asset', ket: 'Aktif' },
            { id: 'md-5', kode: 'MOD-05', nama: 'Accounting', ket: 'Aktif' },
            { id: 'md-6', kode: 'MOD-06', nama: 'HRIS / Payroll', ket: 'Aktif' },
            { id: 'md-7', kode: 'MOD-07', nama: 'User Management', ket: 'Aktif' }
          ]
        },
        users: [
          { id: 'u-1', nama: 'Aulia Miftah Az-Zahra', email: OWNER_EMAIL, role: 'Administrator', group: 'Manajemen & Pemilik', status: 'Aktif', lastLogin: '29-12-2026 11:30', online: true, password: 'admin123' },
          { id: 'u-2', nama: 'Putri Ayu Lestari', email: 'putri.kasir@tokobells.id', role: 'Kasir / Sales', group: 'Operasional Toko', status: 'Aktif', lastLogin: '29-12-2026 09:15', online: true, password: 'putri123' },
          { id: 'u-3', nama: 'Rizky Pratama', email: 'rizky.gudang@tokobells.id', role: 'Staf Gudang', group: 'Operasional Toko', status: 'Aktif', lastLogin: '28-12-2026 17:42', online: false, password: 'rizky123' },
          { id: 'u-4', nama: 'Nadia Safira', email: 'nadia.admin@tokobells.id', role: 'Admin Purchasing', group: 'Operasional Toko', status: 'Aktif', lastLogin: '28-12-2026 14:10', online: false, password: 'nadia123' }
        ],
        auditLogs: [
          { id: 'al-1', waktu: '29-12-2026 11:30', user: OWNER_EMAIL, modul: 'User Management', aksi: 'LOGIN', ringkasan: 'Masuk ke Sistem ERP Toko Bells' },
          { id: 'al-2', waktu: '28-12-2026 15:10', user: OWNER_EMAIL, modul: 'Accounting', aksi: 'POSTING', ringkasan: 'Posting penyusutan aktiva tetap Desember 2026' },
          { id: 'al-3', waktu: '25-12-2026 16:00', user: OWNER_EMAIL, modul: 'HRIS / Payroll', aksi: 'POSTING', ringkasan: 'Posting pembayaran gaji 4 karyawan' }
        ],
        settings: {
          systemName: 'SISTEM ERP FULL INTEGRATED — TOKO BELLS',
          systemVersion: 'v2.0',
          loginSubtitle: 'Sistem ERP Full Integrated Toko Bells',
          minPasswordLength: 8,
          requireUppercase: true,
          requireNumberSymbol: true,
          passwordExpiryDays: 90,
          maxLoginAttempts: 5,
          lockoutDurationMinutes: 30,
          enforceLockout: true,
          sessionTimeoutMinutes: 60,
          allowMultiDevice: true,
          forceLogoutOnClose: false,
          authMode: 'Email & Sandi + Google',
          allowedEmailDomain: '',
          requireEmailVerification: false,
          logFailedLogins: true,
          notifyNewLogin: true,
          roleMenuAccess: {
            'Administrator': ['Dashboard', 'Master', 'Transaksi', 'Laporan', 'Posting', 'Pengaturan'],
            'Admin Purchasing': ['Dashboard', 'Master', 'Transaksi', 'Laporan'],
            'Staf Gudang': ['Dashboard', 'Master', 'Transaksi', 'Laporan'],
            'Kasir / Sales': ['Dashboard', 'Transaksi', 'Laporan'],
            'Akuntan': ['Dashboard', 'Master', 'Transaksi', 'Laporan', 'Posting']
          }
        }
      }
    };

    var modState;
    try {
      var rawMod = localStorage.getItem(MOD_STORAGE_KEY);
      modState = rawMod ? JSON.parse(rawMod) : JSON.parse(JSON.stringify(DEFAULT_MOD_DATA));
    } catch (e) {
      modState = JSON.parse(JSON.stringify(DEFAULT_MOD_DATA));
    }

    function saveModState() {
      try { localStorage.setItem(MOD_STORAGE_KEY, JSON.stringify(modState)); } catch (e) {}
    }

    function syncModulesToSheets() {
      if (typeof google !== 'undefined' && google.script && google.script.run && google.script.run.saveAllErpState) {
        toast('Menyimpan data ke Google Sheets...');
        google.script.run
          .withSuccessHandler(function (res) { toast(res && res.message ? res.message : 'Tersimpan ke Sheets.'); })
          .withFailureHandler(function (err) { toast('Gagal simpan ke Sheets: ' + (err.message || err)); })
          .saveAllErpState(JSON.stringify(modState));
      } else {
        saveModState();
        toast('Tersimpan di browser (deploy ke GAS untuk sinkron ke Google Sheets).');
      }
    }

    function addSysLog(modName, aksi, ringkasan) {
      var d = new Date();
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      var ts = pad(d.getDate()) + '-' + pad(d.getMonth() + 1) + '-' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
      modState['user-management'].auditLogs.unshift({
        id: 'al-' + Date.now(), waktu: ts, user: CURRENT_USER || OWNER_EMAIL, modul: modName, aksi: aksi, ringkasan: ringkasan
      });
      saveModState();
    }

    var MOD_MENUS = {
      inventory: {
        label: 'Inventory', sub: 'Pengelolaan Persediaan',
        groups: [
          { id: 'master', label: 'Master', items: [
            { k: 'm-kategori', l: 'Kategori barang' }, { k: 'm-merek', l: 'Merek barang' },
            { k: 'data-barang', l: 'Data barang' }, { k: 'm-satuan', l: 'Satuan barang' }, { k: 'm-lokasi', l: 'Lokasi penyimpanan' }
          ]},
          { id: 'trx', label: 'Transaksi', items: [
            { k: 't-masuk', l: 'Stok masuk' }, { k: 't-keluar', l: 'Stok keluar' },
            { k: 't-adjust', l: 'Penyesuaian stok' }, { k: 't-transfer', l: 'Transfer stok' }, { k: 't-opname', l: 'Stock opname' }
          ]},
          { id: 'lap', label: 'Laporan', items: [
            { k: 'l-barang', l: 'Laporan data barang' }, { k: 'l-stok', l: 'Laporan stok saat ini' },
            { k: 'l-masuk', l: 'Laporan stok masuk' }, { k: 'l-keluar', l: 'Laporan stok keluar' },
            { k: 'l-kartu', l: 'Laporan kartu stok' }, { k: 'l-adjust', l: 'Laporan penyesuaian stok' },
            { k: 'l-opname', l: 'Laporan stock opname' }, { k: 'l-min', l: 'Laporan stok minimum' }
          ]},
          { id: 'set', label: 'Pengaturan', items: [
            { k: 's-identitas', l: 'Identitas perusahaan' }, { k: 's-nomor', l: 'Nomor transaksi' },
            { k: 's-min', l: 'Batas minimum stok' }, { k: 's-satuan', l: 'Satuan barang' }, { k: 's-metode', l: 'Metode penilaian stok' }
          ]}
        ]
      },
      'fixed-asset': {
        label: 'Fixed Asset', sub: 'Aktiva Tetap',
        groups: [
          { id: 'master', label: 'Master', items: [
            { k: 'm-kategori', l: 'Kategori aset' }, { k: 'm-merek', l: 'Merek aset' },
            { k: 'data-aset', l: 'Data aset' }, { k: 'm-lokasi', l: 'Lokasi aset' },
            { k: 'm-kondisi', l: 'Kondisi aset' }, { k: 'm-metode', l: 'Metode penyusutan' }, { k: 'pemasok-aset', l: 'Pemasok aset' }
          ]},
          { id: 'trx', label: 'Transaksi', items: [
            { k: 't-beli', l: 'Pembelian aset' }, { k: 't-jual', l: 'Penjualan aset' },
            { k: 't-hapus', l: 'Penghapusan aset' }, { k: 't-pindah', l: 'Pemindahan lokasi' }, { k: 't-kondisi', l: 'Perubahan kondisi' }
          ]},
          { id: 'lap', label: 'Laporan', items: [
            { k: 'l-aset', l: 'Laporan data aset' }, { k: 'l-nilai', l: 'Laporan nilai buku' },
            { k: 'l-susut', l: 'Laporan penyusutan' }, { k: 'l-riwayat', l: 'Riwayat perubahan aset' }
          ]},
          { id: 'post', label: 'Posting', items: [
            { k: 'p-beli', l: 'Posting pembelian aset' }, { k: 'p-jual', l: 'Posting penjualan aset' },
            { k: 'p-hapus', l: 'Posting penghapusan aset' }, { k: 'p-susut', l: 'Posting penyusutan aset' }
          ]},
          { id: 'set', label: 'Pengaturan', items: [
            { k: 's-identitas', l: 'Identitas perusahaan' }, { k: 's-nomor', l: 'Nomor transaksi' },
            { k: 's-metode', l: 'Metode penyusutan' }, { k: 's-umur', l: 'Umur manfaat aset' },
            { k: 's-residu', l: 'Nilai residu' }, { k: 's-periode', l: 'Periode penyusutan' }
          ]}
        ]
      },
      sales: {
        label: 'Sales', sub: 'Penjualan',
        groups: [
          { id: 'master', label: 'Master', items: [
            { k: 'm-kelompok', l: 'Kelompok pelanggan' }, { k: 'data-pelanggan', l: 'Data pelanggan' },
            { k: 'm-salesman', l: 'Data salesman' }, { k: 'm-metode', l: 'Metode pembayaran' }, { k: 'm-termin', l: 'Termin pembayaran' }
          ]},
          { id: 'trx', label: 'Transaksi', items: [
            { k: 't-kasir-pos', l: 'Kasir Toko (POS Offline)' },
            { k: 't-online-orders', l: 'Pesanan Online (Vercel)' },
            { k: 't-penawaran', l: 'Penawaran penjualan' }, { k: 't-pesanan', l: 'Pesanan penjualan' },
            { k: 't-kirim', l: 'Pengiriman barang' }, { k: 't-faktur', l: 'Faktur penjualan' },
            { k: 't-bayar', l: 'Pembayaran penjualan' }, { k: 't-retur', l: 'Retur penjualan' }
          ]},
          { id: 'lap', label: 'Laporan', items: [
            { k: 'l-pelanggan', l: 'Laporan pelanggan' }, { k: 'l-penjualan', l: 'Laporan penjualan' },
            { k: 'l-piutang', l: 'Laporan piutang' }, { k: 'l-retur', l: 'Laporan retur penjualan' }
          ]},
          { id: 'post', label: 'Posting', items: [
            { k: 'p-jual', l: 'Posting penjualan' }, { k: 'p-bayar', l: 'Posting pembayaran' }, { k: 'p-retur', l: 'Posting retur penjualan' }
          ]},
          { id: 'set', label: 'Pengaturan', items: [
            { k: 's-identitas', l: 'Identitas perusahaan' }, { k: 's-nomor', l: 'Nomor transaksi' },
            { k: 's-pajak', l: 'Pajak penjualan' }, { k: 's-diskon', l: 'Diskon penjualan' },
            { k: 's-termin', l: 'Termin pembayaran' }, { k: 's-metode', l: 'Metode pembayaran' }
          ]}
        ]
      },
      accounting: {
        label: 'Accounting', sub: 'Akuntansi',
        groups: [
          { id: 'master', label: 'Master', items: [
            { k: 'm-kelompok', l: 'Kelompok akun' }, { k: 'data-coa', l: 'Akun perkiraan (COA)' },
            { k: 'm-kas', l: 'Data kas' }, { k: 'm-bank', l: 'Data bank' }, { k: 'm-pajak', l: 'Data pajak' },
            { k: 'm-matauang', l: 'Data mata uang' }, { k: 'm-periode', l: 'Periode akuntansi' }, { k: 'm-costcenter', l: 'Cost Center' }
          ]},
          { id: 'trx', label: 'Transaksi', items: [
            { k: 't-jurnal', l: 'Jurnal umum' }, { k: 't-kas-masuk', l: 'Penerimaan kas' },
            { k: 't-kas-keluar', l: 'Pengeluaran kas' }, { k: 't-transfer', l: 'Transfer kas & bank' },
            { k: 't-utang', l: 'Pembayaran utang' }, { k: 't-piutang', l: 'Penerimaan piutang' }
          ]},
          { id: 'lap', label: 'Laporan', items: [
            { k: 'l-coa', l: 'Daftar akun (COA)' }, { k: 'l-jurnal', l: 'Laporan jurnal umum' },
            { k: 'l-neraca', l: 'Neraca saldo' }, { k: 'l-labarugi', l: 'Laporan laba rugi' }, { k: 'l-aruskas', l: 'Laporan arus kas' }
          ]},
          { id: 'post', label: 'Posting', items: [
            { k: 'p-beli', l: 'Posting pembelian' }, { k: 'p-jual', l: 'Posting penjualan' },
            { k: 'p-susut', l: 'Posting penyusutan' }, { k: 'p-gaji', l: 'Posting penggajian' }
          ]},
          { id: 'set', label: 'Pengaturan', items: [
            { k: 's-identitas', l: 'Identitas perusahaan' }, { k: 's-nomor', l: 'Nomor jurnal' },
            { k: 's-periode', l: 'Periode akuntansi' }, { k: 's-akun', l: 'Akun otomatis' },
            { k: 's-saldo', l: 'Saldo awal' }, { k: 's-metode', l: 'Metode pencatatan' }, { k: 's-tutup', l: 'Tutup buku' }
          ]}
        ]
      },
      'hris-payroll': {
        label: 'HRIS / Payroll', sub: 'SDM & Penggajian',
        groups: [
          { id: 'master', label: 'Master', items: [
            { k: 'm-departemen', l: 'Departemen' }, { k: 'm-jabatan', l: 'Jabatan' },
            { k: 'data-karyawan', l: 'Data karyawan' }, { k: 'm-status', l: 'Status karyawan' },
            { k: 'm-komponen', l: 'Komponen gaji' }, { k: 'm-tunjangan', l: 'Tunjangan' },
            { k: 'm-potongan', l: 'Potongan' }, { k: 'm-rekening', l: 'Rekening karyawan' }, { k: 'm-jadwal', l: 'Jadwal kerja' }
          ]},
          { id: 'trx', label: 'Transaksi', items: [
            { k: 't-absen', l: 'Pencatatan kehadiran' }, { k: 't-izin', l: 'Pengajuan izin / cuti' },
            { k: 't-lembur', l: 'Pencatatan lembur' }, { k: 't-gaji', l: 'Perhitungan & bayar gaji' }, { k: 't-kasbon', l: 'Kasbon karyawan' }
          ]},
          { id: 'lap', label: 'Laporan', items: [
            { k: 'l-karyawan', l: 'Laporan data karyawan' }, { k: 'l-absen', l: 'Laporan kehadiran' },
            { k: 'l-gaji', l: 'Laporan penggajian' }, { k: 'l-kasbon', l: 'Laporan kasbon' }
          ]},
          { id: 'post', label: 'Posting', items: [
            { k: 'p-gaji', l: 'Posting penggajian' }, { k: 'p-bayar', l: 'Posting pembayaran gaji' }, { k: 'p-kasbon', l: 'Posting kasbon' }
          ]},
          { id: 'set', label: 'Pengaturan', items: [
            { k: 's-identitas', l: 'Identitas perusahaan' }, { k: 's-periode', l: 'Periode penggajian' },
            { k: 's-komponen', l: 'Komponen gaji' }, { k: 's-tunjangan', l: 'Tunjangan' },
            { k: 's-potongan', l: 'Potongan' }, { k: 's-jam', l: 'Jam kerja & libur' }, { k: 's-metode', l: 'Metode bayar & nomor' }
          ]}
        ]
      },
      'user-management': {
        label: 'User Management', sub: 'Manajemen Pengguna',
        groups: [
          { id: 'master', label: 'Master', items: [
            { k: 'data-pengguna', l: 'Data pengguna' }, { k: 'm-role', l: 'Peran pengguna (Role)' },
            { k: 'm-permission', l: 'Hak akses (Permission)' }, { k: 'm-kelompok', l: 'Kelompok pengguna' },
            { k: 'm-menu', l: 'Data menu sistem' }, { k: 'm-modul', l: 'Data modul ERP' }
          ]},
          { id: 'kelola', label: 'Pengelolaan', items: [
            { k: 'kelola-akun', l: 'Status & reset sandi' }, { k: 'sesi-login', l: 'Sesi login aktif' }, { k: 'audit-log', l: 'Audit Log aktivitas' }
          ]},
          { id: 'lap', label: 'Laporan', items: [
            { k: 'l-pengguna', l: 'Laporan data pengguna' }, { k: 'l-aktivitas', l: 'Laporan aktivitas / audit' }
          ]},
          { id: 'set', label: 'Pengaturan', items: [
            { k: 's-identitas', l: 'Identitas sistem' }, { k: 's-menu', l: 'Hak akses menu' },
            { k: 's-password', l: 'Keamanan password' }, { k: 's-percobaan', l: 'Batas percobaan login' },
            { k: 's-sesi', l: 'Sesi login' }, { k: 's-auth', l: 'Autentikasi pengguna' }, { k: 's-keamanan', l: 'Kebijakan keamanan akun' }
          ]}
        ]
      }
    };

    /* Override openModuleView agar SEMUA 7 modul langsung terbuka penuh! */
    var GAS_ROLE_MODULES = {
      'Administrator': ['inventory', 'purchasing', 'sales', 'fixed-asset', 'accounting', 'hris-payroll', 'user-management'],
      'Pemilik Toko': ['inventory', 'purchasing', 'sales', 'fixed-asset', 'accounting', 'hris-payroll', 'user-management'],
      'Admin Purchasing': ['purchasing', 'inventory'],
      'Kasir & Sales': ['sales', 'inventory'],
      'Kasir / Sales': ['sales', 'inventory'],
      'Staf Gudang': ['inventory', 'purchasing'],
      'Akuntan': ['accounting', 'fixed-asset', 'sales', 'purchasing']
    };
    var CURRENT_USER_ROLE = 'Administrator';
    function isGasAdminRole(role) {
      var r = String(role || '').trim().toLowerCase();
      if (!r) return false;
      if (r === 'administrator' || r === 'pemilik toko') return true;
      if (r.indexOf('owner') >= 0 || r.indexOf('pemilik') >= 0) return true;
      if (r.indexOf('admin') >= 0 && r.indexOf('purchasing') < 0 && r.indexOf('gudang') < 0 && r.indexOf('sales') < 0 && r.indexOf('kasir') < 0 && r.indexOf('hr') < 0) return true;
      return false;
    }
    function getGasAllowedMods(role) {
      if (isGasAdminRole(role)) return GAS_ROLE_MODULES['Administrator'];
      var r = String(role || '');
      if (GAS_ROLE_MODULES[r]) return GAS_ROLE_MODULES[r];
      var lw = r.toLowerCase();
      if (lw.indexOf('kasir') >= 0 || lw.indexOf('sales') >= 0) return ['sales', 'inventory'];
      if (lw.indexOf('gudang') >= 0) return ['inventory', 'purchasing'];
      if (lw.indexOf('purchasing') >= 0) return ['purchasing', 'inventory'];
      if (lw.indexOf('akuntan') >= 0) return ['accounting', 'fixed-asset', 'sales', 'purchasing'];
      return ['inventory'];
    }
    function enterGasModuleDirect(id) {
      document.getElementById('view-launcher').classList.add('hidden');
      if (id === 'purchasing') {
        document.getElementById('view-module').classList.add('hidden');
        document.getElementById('view-purchasing').classList.remove('hidden');
        renderSidebar(); renderPage();
        return;
      }
      if (!MOD_MENUS[id]) { toast('Modul tidak ditemukan.'); return; }
      activeModId = id;
      activeModPage = 'dashboard';
      modExpanded = { master: true, trx: true, kelola: true };
      document.getElementById('view-purchasing').classList.add('hidden');
      document.getElementById('view-module').classList.remove('hidden');
      document.getElementById('mod-sub-label').textContent = MOD_MENUS[id].sub;
      document.getElementById('mod-crumb-module').textContent = MOD_MENUS[id].label;
      document.getElementById('mod-top-user-name').textContent = CURRENT_USER_NAME || OWNER_NAME;
      document.getElementById('mod-top-avatar').textContent = (CURRENT_USER_NAME || 'A').charAt(0).toUpperCase();
      renderModSidebar();
      renderModPage();
    }
    openModuleView = function (id) {
      try {
        var sess = JSON.parse(sessionStorage.getItem(AUTH_KEY) || '{}');
        if (sess && sess.role) CURRENT_USER_ROLE = sess.role;
      } catch (ex) {}
      if (!isGasAdminRole(CURRENT_USER_ROLE)) {
        var allowed = getGasAllowedMods(CURRENT_USER_ROLE);
        if (allowed.indexOf(id) < 0) {
          addSysLog('User Management', 'KEAMANAN', 'Akses ditolak: ' + CURRENT_USER_ROLE + ' mencoba buka modul ' + id);
          var label = id === 'purchasing' ? 'Purchasing' : (MOD_MENUS[id] ? MOD_MENUS[id].label : id);
          document.getElementById('modal-root').innerHTML =
            '<div class="backdrop" onclick="closeModal()"><div class="modal" style="max-width:380px" onclick="event.stopPropagation()">' +
              '<div class="mhead"><span style="color:#b91c1c">Akses Dibatasi</span><button type="button" class="btn-icon" onclick="closeModal()">&times;</button></div>' +
              '<div class="mbody"><p style="font-size:13px;line-height:1.6">Modul <strong>' + esc(label) + '</strong> tidak termasuk dalam jobdesk peran <strong>' + esc(CURRENT_USER_ROLE) + '</strong>.</p><p style="font-size:11px;color:#6c757d">Hubungi Administrator apabila Anda memerlukan akses tambahan.</p></div>' +
              '<div class="mfoot"><button type="button" class="btn btn-primary" onclick="closeModal()">Mengerti</button></div>' +
            '</div></div>';
          return;
        }
      }
      enterGasModuleDirect(id);
    };

    /* Pastikan tombol kembali & keluar juga menutup #view-module */
    var _origBackToLauncher = backToLauncher;
    backToLauncher = function () {
      document.getElementById('view-module').classList.add('hidden');
      _origBackToLauncher();
    };
    var _origDoLogout = doLogout;
    doLogout = function () {
      document.getElementById('view-module').classList.add('hidden');
      _origDoLogout();
    };

    function toggleModSidebar() { document.getElementById('mod-sidebar').classList.toggle('collapsed'); }
    function toggleModGroup(gid) { modExpanded[gid] = !modExpanded[gid]; renderModSidebar(); }
    function navModPage(k) {
      activeModPage = k;
      var cfg = MOD_MENUS[activeModId];
      if (cfg) {
        cfg.groups.forEach(function (g) {
          if (g.items.some(function (i) { return i.k === k; })) modExpanded[g.id] = true;
        });
      }
      if (window.innerWidth < 760) document.getElementById('mod-sidebar').classList.add('collapsed');
      renderModSidebar();
      renderModPage();
    }

    function renderModSidebar() {
      var cfg = MOD_MENUS[activeModId]; if (!cfg) return;
      var q = (document.getElementById('mod-menu-filter').value || '').toLowerCase();
      var html = '<button class="nav-btn ' + (activeModPage === 'dashboard' ? 'active' : '') + '" onclick="navModPage(\'dashboard\')"><span>Dashboard</span></button>';
      cfg.groups.forEach(function (g) {
        var items = g.items.filter(function (i) { return !q || i.l.toLowerCase().indexOf(q) >= 0 || g.label.toLowerCase().indexOf(q) >= 0; });
        if (!items.length) return;
        var hasAct = items.some(function (i) { return i.k === activeModPage; });
        var isOpen = modExpanded[g.id] || !!q || hasAct;
        html += '<button class="nav-btn ' + (hasAct ? 'parent-active' : '') + '" onclick="toggleModGroup(\'' + g.id + '\')"><span>' + esc(g.label) + '</span><span>' + (isOpen ? '&#9662;' : '&#9656;') + '</span></button>';
        if (isOpen) {
          html += '<div class="nav-sub">' + items.map(function (i) {
            return '<button class="nav-sub-btn ' + (activeModPage === i.k ? 'active' : '') + '" onclick="navModPage(\'' + i.k + '\')"><span class="dot-o"></span><span>' + esc(i.l) + '</span></button>';
          }).join('') + '</div>';
        }
      });
      document.getElementById('mod-nav').innerHTML = html;
    }

    function getModPageTitle(k) {
      if (k === 'dashboard') return 'Dashboard ' + MOD_MENUS[activeModId].label;
      var found = k;
      MOD_MENUS[activeModId].groups.forEach(function (g) {
        g.items.forEach(function (i) { if (i.k === k) found = i.l; });
      });
      return found;
    }

    function exportTableCsv(filename, headers, rows) {
      var csv = '\uFEFF' + [headers].concat(rows).map(function (r) {
        return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(',');
      }).join('\r\n');
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a'); a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
      toast('Export CSV berhasil diunduh.');
    }

    function renderModPage() {
      var body = document.getElementById('mod-page-body');
      var title = getModPageTitle(activeModPage);
      document.getElementById('mod-page-title').textContent = title;
      document.getElementById('mod-page-crumb').textContent = title;

      if (activeModPage === 'dashboard') { body.innerHTML = renderModDashboard(activeModId); return; }

      /* Master sederhana generik per modul */
      if (activeModPage.indexOf('m-') === 0) {
        var mKey = activeModPage.slice(2);
        var list = (modState[activeModId].masters && modState[activeModId].masters[mKey]) || [];
        body.innerHTML = '<div class="card"><div class="card-head"><h2>' + esc(title) + ' (' + list.length + ')</h2><button class="btn btn-primary" onclick="openModMasterModal(\'' + mKey + '\')">+ Tambah ' + esc(title) + '</button></div>' +
          '<div class="table-wrap"><table><thead><tr><th>Kode</th><th>Nama</th><th>Keterangan</th><th class="right">Aksi</th></tr></thead><tbody>' +
          (list.length ? list.map(function (x) {
            return '<tr><td class="mono"><strong>' + esc(x.kode) + '</strong></td><td>' + esc(x.nama) + '</td><td>' + esc(x.ket || x.telp || x.kota || '-') + '</td><td class="right"><button class="btn btn-danger" onclick="delModMaster(\'' + mKey + '\',\'' + x.id + '\')">Hapus</button></td></tr>';
          }).join('') : '<tr><td colspan="4" style="text-align:center;color:#6c757d">Belum ada data</td></tr>') +
          '</tbody></table></div></div>';
        return;
      }

      /* Halaman khusus tabel utama */
      if (activeModId === 'inventory' && activeModPage === 'data-barang') {
        var prods = state.products || [];
        body.innerHTML = '<div class="card"><div class="card-head"><h2>Data Barang Toko Bells (' + prods.length + ' SKU)</h2><span style="font-size:11px;color:#6c757d">Terhubung otomatis dengan Modul Purchasing</span></div>' +
          '<div class="table-wrap"><table><thead><tr><th>SKU</th><th>Nama Barang</th><th>Kategori</th><th>Satuan</th><th class="right">Stok</th><th class="right">Harga Jual</th><th>Status</th></tr></thead><tbody>' +
          prods.map(function (p) {
            return '<tr><td class="mono">' + esc(p.sku) + '</td><td><strong>' + esc(p.name) + '</strong></td><td>' + esc(p.category) + '</td><td>' + esc(p.unit) + '</td><td class="right tabular"><strong>' + p.stock + '</strong></td><td class="right tabular">' + rp(p.sellPrice) + '</td><td><span class="' + (p.stock <= 50 ? 'badge-warn' : 'badge-ok') + '">' + (p.stock <= 50 ? 'Menipis' : 'Aman') + '</span></td></tr>';
          }).join('') + '</tbody></table></div></div>';
        return;
      }
      if (activeModId === 'fixed-asset' && (activeModPage === 'data-aset' || activeModPage === 'pemasok-aset')) {
        if (activeModPage === 'pemasok-aset') {
          body.innerHTML = '<div class="card"><div class="card-head"><h2>Data Pemasok Aset (Terintegrasi Purchasing)</h2></div><div class="table-wrap"><table><thead><tr><th>Kode</th><th>Nama Pemasok</th><th>PIC</th><th>Telepon</th><th>Termin</th></tr></thead><tbody>' +
            (state.suppliers || []).map(function (s) { return '<tr><td class="mono">' + esc(s.code) + '</td><td><strong>' + esc(s.name) + '</strong></td><td>' + esc(s.pic) + '</td><td>' + esc(s.phone) + '</td><td>' + esc(s.paymentTerms) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
          return;
        }
        var fa = modState['fixed-asset'].assets;
        body.innerHTML = '<div class="card"><div class="card-head"><h2>Data Aktiva Tetap (' + fa.length + ')</h2><button class="btn btn-primary" onclick="openAddAssetModal()">+ Tambah Aset</button></div><div class="table-wrap"><table><thead><tr><th>Kode</th><th>Nama Aset</th><th>Kategori</th><th class="right">Nilai Perolehan</th><th class="right">Akum. Susut</th><th class="right">Nilai Buku</th><th>Kondisi</th></tr></thead><tbody>' +
          fa.map(function (a) { return '<tr><td class="mono">' + esc(a.kode) + '</td><td><strong>' + esc(a.nama) + '</strong></td><td>' + esc(a.kategori) + '</td><td class="right tabular">' + rp(a.nilai) + '</td><td class="right tabular">' + rp(a.susut) + '</td><td class="right tabular"><strong>' + rp(a.nilai - a.susut) + '</strong></td><td><span class="badge-ok">' + esc(a.kondisi) + '</span></td></tr>'; }).join('') + '</tbody></table></div></div>';
        return;
      }
      if (activeModId === 'sales' && activeModPage === 'data-pelanggan') {
        var plg = modState.sales.masters.pelanggan;
        body.innerHTML = '<div class="card"><div class="card-head"><h2>Data Pelanggan (' + plg.length + ')</h2><button class="btn btn-primary" onclick="openAddCustomerModal()">+ Tambah Pelanggan</button></div><div class="table-wrap"><table><thead><tr><th>Kode</th><th>Nama Pelanggan</th><th>Kelompok</th><th>Telepon</th><th>Kota</th><th>Termin</th></tr></thead><tbody>' +
          plg.map(function (c) { return '<tr><td class="mono">' + esc(c.kode) + '</td><td><strong>' + esc(c.nama) + '</strong></td><td>' + esc(c.kelompok) + '</td><td>' + esc(c.telp) + '</td><td>' + esc(c.kota) + '</td><td>' + esc(c.termin) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
        return;
      }
      if (activeModId === 'accounting' && activeModPage === 'data-coa') {
        var coa = modState.accounting.masters.coa;
        body.innerHTML = '<div class="card"><div class="card-head"><h2>Chart of Accounts (' + coa.length + ' Akun)</h2><button class="btn btn-primary" onclick="openAddCoaModal()">+ Tambah Akun</button></div><div class="table-wrap"><table><thead><tr><th>Kode</th><th>Nama Akun</th><th>Kelompok</th><th>Saldo Normal</th><th class="right">Saldo</th></tr></thead><tbody>' +
          coa.map(function (c) { return '<tr><td class="mono"><strong>' + esc(c.kode) + '</strong></td><td>' + esc(c.nama) + '</td><td>' + esc(c.kelompok) + '</td><td>' + esc(c.normal) + '</td><td class="right tabular"><strong>' + rp(c.saldo) + '</strong></td></tr>'; }).join('') + '</tbody></table></div></div>';
        return;
      }
      if (activeModId === 'hris-payroll' && activeModPage === 'data-karyawan') {
        var emps = modState['hris-payroll'].employees;
        body.innerHTML = '<div class="card"><div class="card-head"><h2>Data Karyawan (' + emps.length + ')</h2><button class="btn btn-primary" onclick="openAddEmployeeModal()">+ Tambah Karyawan</button></div><div class="table-wrap"><table><thead><tr><th>NIK</th><th>Nama</th><th>Departemen</th><th>Jabatan</th><th class="right">Gaji Bersih</th><th>Status</th></tr></thead><tbody>' +
          emps.map(function (e) { return '<tr><td class="mono">' + esc(e.nik) + '</td><td><strong>' + esc(e.nama) + '</strong></td><td>' + esc(e.dept) + '</td><td>' + esc(e.jabatan) + '</td><td class="right tabular"><strong>' + rp(e.gaji + e.tunjangan - e.potongan) + '</strong></td><td><span class="badge-ok">' + esc(e.status) + '</span></td></tr>'; }).join('') + '</tbody></table></div></div>';
        return;
      }
      if (activeModId === 'user-management' && (activeModPage === 'data-pengguna' || activeModPage === 'kelola-akun' || activeModPage === 'sesi-login')) {
        var us = modState['user-management'].users;
        body.innerHTML = '<div class="card"><div class="card-head"><h2>' + esc(title) + ' (' + us.length + ')</h2><button class="btn btn-primary" onclick="openAddUserModal()">+ Tambah Pengguna</button></div><div class="table-wrap"><table><thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Status</th><th>Sesi</th><th class="right">Aksi</th></tr></thead><tbody>' +
          us.map(function (u) {
            return '<tr><td><strong>' + esc(u.nama) + '</strong></td><td>' + esc(u.email) + '</td><td>' + esc(u.role) + '</td><td><span class="' + (u.status === 'Aktif' ? 'badge-ok' : 'badge-err') + '">' + esc(u.status) + '</span></td><td>' + (u.online ? 'Online' : 'Offline') + '</td><td class="right" style="white-space:nowrap"><button class="btn btn-primary" style="margin-right:4px" onclick="openResetGasPassModal(\'' + u.id + '\')">Ganti Sandi</button><button class="btn btn-amber" onclick="toggleGasUser(\'' + u.id + '\')">' + (u.status === 'Aktif' ? 'Kunci' : 'Aktifkan') + '</button></td></tr>';
          }).join('') + '</tbody></table></div></div>';
        return;
      }
      if (activeModId === 'user-management' && activeModPage === 'audit-log') {
        var logs = modState['user-management'].auditLogs;
        body.innerHTML = '<div class="card"><div class="card-head"><h2>Audit Log Aktivitas Sistem (' + logs.length + ')</h2></div><div class="table-wrap"><table><thead><tr><th>Waktu</th><th>Pengguna</th><th>Modul</th><th>Aksi</th><th>Ringkasan</th></tr></thead><tbody>' +
          logs.map(function (l) { return '<tr><td class="mono">' + esc(l.waktu) + '</td><td>' + esc(l.user) + '</td><td style="color:#0d6efd;font-weight:600">' + esc(l.modul) + '</td><td class="mono"><strong>' + esc(l.aksi) + '</strong></td><td>' + esc(l.ringkasan) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
        return;
      }

      /* Kasir Offline (POS) di GAS */
      if (activeModId === 'sales' && activeModPage === 't-kasir-pos') {
        body.innerHTML = renderGasKasirPos();
        return;
      }
      /* Pesanan Online (Vercel -> Google Sheets) */
      if (activeModId === 'sales' && activeModPage === 't-online-orders') {
        body.innerHTML = renderGasOnlineOrders();
        loadGasOnlineOrders();
        return;
      }

      /* Transaksi */
      if (activeModPage.indexOf('t-') === 0) {
        if (activeModId === 'accounting') {
          var jrn = modState.accounting.jurnal;
          body.innerHTML = '<div class="card"><div class="card-head"><h2>' + esc(title) + '</h2><button class="btn btn-primary" onclick="openAddJournalModal(\'' + esc(title) + '\')">+ Tambah Jurnal</button></div><div class="table-wrap"><table><thead><tr><th>No. Jurnal</th><th>Tanggal</th><th>Modul</th><th>Keterangan</th><th class="right">Debit</th><th class="right">Kredit</th><th>Status</th></tr></thead><tbody>' +
            jrn.map(function (j) { return '<tr><td class="mono"><strong>' + esc(j.ref) + '</strong></td><td>' + esc(j.tgl) + '</td><td>' + esc(j.modul) + '</td><td>' + esc(j.ket) + '</td><td class="right tabular">' + rp(j.debit) + '</td><td class="right tabular">' + rp(j.kredit) + '</td><td><span class="badge-ok">' + esc(j.status) + '</span></td></tr>'; }).join('') + '</tbody></table></div></div>';
          return;
        }
        var trList = modState[activeModId].trx || [];
        body.innerHTML = '<div class="card"><div class="card-head"><h2>' + esc(title) + '</h2><button class="btn btn-primary" onclick="openAddModTrxModal(\'' + esc(title) + '\')">+ Tambah Transaksi</button></div><div class="table-wrap"><table><thead><tr><th>No. Ref</th><th>Tanggal</th><th>Jenis</th><th>Barang / Pihak</th><th class="right">Qty / Nominal</th><th>Status / Ket</th></tr></thead><tbody>' +
          trList.map(function (t) {
            var val = t.qty != null ? (t.qty + ' pcs') : rp(t.nominal || 0);
            return '<tr><td class="mono"><strong>' + esc(t.ref) + '</strong></td><td>' + esc(t.tgl) + '</td><td>' + esc(t.jenis) + '</td><td>' + esc(t.barang || t.aset || t.pihak || '-') + '</td><td class="right tabular">' + val + '</td><td>' + esc(t.status || t.ket || '-') + '</td></tr>';
          }).join('') + '</tbody></table></div></div>';
        return;
      }

      /* Posting ke Accounting Jurnal */
      if (activeModPage.indexOf('p-') === 0) {
        var jCount = modState.accounting.jurnal.length;
        body.innerHTML = '<div class="card"><div class="card-head"><h2>' + esc(title) + '</h2></div><div class="card-body"><p style="font-size:13px;color:#495057;margin-bottom:14px">Klik tombol di bawah untuk mem-posting <strong>' + esc(title) + '</strong> langsung ke Jurnal Umum modul Accounting dan mencatatnya di Audit Log User Management.</p><p style="font-size:12px;color:#6c757d;margin-bottom:16px">Total jurnal saat ini: <strong>' + jCount + ' entri</strong></p><button class="btn btn-success" onclick="executeModPosting(\'' + esc(title) + '\')">Posting ke Jurnal Accounting Sekarang</button></div></div>';
        return;
      }

      /* Laporan + Export CSV & Cetak */
      if (activeModPage.indexOf('l-') === 0) {
        var rHeaders = ['Kode / Ref', 'Tanggal / Kategori', 'Keterangan', 'Nilai'];
        var rRows = [];
        if (activeModId === 'inventory') rRows = (state.products || []).map(function (p) { return [p.sku, p.category, p.name, p.stock + ' ' + p.unit]; });
        else if (activeModId === 'fixed-asset') rRows = modState['fixed-asset'].assets.map(function (a) { return [a.kode, a.tgl, a.nama, rp(a.nilai - a.susut)]; });
        else if (activeModId === 'sales') rRows = modState.sales.trx.map(function (t) { return [t.ref, t.tgl, t.jenis + ' — ' + t.pihak, rp(t.nominal)]; });
        else if (activeModId === 'accounting') rRows = modState.accounting.jurnal.map(function (j) { return [j.ref, j.tgl, j.ket, rp(j.debit)]; });
        else if (activeModId === 'hris-payroll') rRows = modState['hris-payroll'].employees.map(function (e) { return [e.nik, e.dept, e.nama, rp(e.gaji + e.tunjangan - e.potongan)]; });
        else rRows = modState['user-management'].users.map(function (u) { return [u.role, u.lastLogin, u.nama + ' (' + u.email + ')', u.status]; });

        window._lastReport = { fn: activeModId + '_' + activeModPage + '.csv', h: rHeaders, r: rRows };
        body.innerHTML = '<div class="card"><div class="card-head"><h2>' + esc(title) + '</h2><div style="display:flex;gap:8px" class="no-print"><button class="btn btn-outline-green" onclick="exportTableCsv(window._lastReport.fn,window._lastReport.h,window._lastReport.r)">Export CSV</button><button class="btn btn-primary" onclick="window.print()">Cetak Laporan</button></div></div><div class="table-wrap"><table><thead><tr>' +
          rHeaders.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          rRows.map(function (rw) { return '<tr>' + rw.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>';
        return;
      }

      /* Pengaturan KHUSUS per submenu (tidak sama!) */
      if (activeModPage.indexOf('s-') === 0) {
        body.innerHTML = renderModSettings(activeModId, activeModPage, title);
      }
    }

    function renderModAreaChartSvg(primaryArr, secondaryArr, isCurrency) {
      var labels = ["Jul '26","Agu '26","Sep '26","Okt '26","Nov '26","Des '26"];
      var allVals = primaryArr.concat(secondaryArr || []);
      var rawMax = Math.max.apply(null, allVals.concat([isCurrency ? 1000000 : 10]));
      var stepUnit = isCurrency
        ? (rawMax >= 20000000 ? 10000000 : (rawMax >= 5000000 ? 5000000 : 1000000))
        : (rawMax >= 100 ? 50 : 10);
      var max = Math.ceil(rawMax / stepUnit) * stepUnit;
      var w = 640, h = 230, pl = 56, pr = 18, pt = 16, pb = 30, cw = w - pl - pr, ch = h - pt - pb;
      function x(i) { return pl + (i / (labels.length - 1)) * cw; }
      function y(v) { return pt + ch - (Math.max(0, v) / max) * ch; }
      function linePath(arr) {
        return arr.map(function (v, i) { return (i === 0 ? 'M ' : 'L ') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(' ');
      }
      var grid = [0, 0.25, 0.5, 0.75, 1].map(function (r) {
        var yy = pt + ch - r * ch;
        var val = max * r;
        var lbl = r === 0 ? '0' : (isCurrency ? ((val >= 1000000) ? ((val / 1000000) % 1 === 0 ? (val / 1000000) + ' jt' : (val / 1000000).toFixed(1) + ' jt') : Math.round(val / 1000) + ' rb') : Math.round(val).toLocaleString('id-ID'));
        return '<line x1="' + pl + '" y1="' + yy + '" x2="' + (w - pr) + '" y2="' + yy + '" stroke="#e9ecef"/><text x="' + (pl - 8) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="11" fill="#6c757d">' + lbl + '</text>';
      }).join('');
      var xl = labels.map(function (l, i) { return '<text x="' + x(i) + '" y="' + (h - 8) + '" text-anchor="middle" font-size="11" fill="#6c757d">' + l + '</text>'; }).join('');
      var pLine = linePath(primaryArr);
      var pArea = pLine + ' L ' + x(labels.length - 1) + ' ' + (pt + ch) + ' L ' + x(0) + ' ' + (pt + ch) + ' Z';
      var secHtml = '';
      if (secondaryArr && secondaryArr.length) {
        var sLine = linePath(secondaryArr);
        var sArea = sLine + ' L ' + x(labels.length - 1) + ' ' + (pt + ch) + ' L ' + x(0) + ' ' + (pt + ch) + ' Z';
        secHtml = '<path d="' + sArea + '" fill="rgba(32,201,151,0.25)"/>' +
          '<path d="' + sLine + '" fill="none" stroke="#198754" stroke-width="2.5"/>' +
          secondaryArr.map(function (v, i) { return '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.5" fill="#198754" stroke="#fff" stroke-width="1.5"/>'; }).join('');
      }
      return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:auto;display:block">' +
        grid +
        '<path d="' + pArea + '" fill="rgba(13,110,253,0.18)"/>' +
        secHtml +
        '<path d="' + pLine + '" fill="none" stroke="#0d6efd" stroke-width="2.5"/>' +
        primaryArr.map(function (v, i) { return '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.5" fill="#0d6efd" stroke="#fff" stroke-width="1.5"/>'; }).join('') +
        xl + '</svg>';
    }

    function renderModDashboard(mid) {
      var boxes = [];
      var chartTitle = '';
      var legend1 = '', legend2 = '';
      var s1 = [], s2 = [];
      var isCurr = true;
      var sumTitle = '';
      var sumItems = [];

      if (mid === 'inventory') {
        var totalStok = (state.products || []).reduce(function (s, p) { return s + Number(p.stock || 0); }, 0);
        var invValue = (state.products || []).reduce(function (s, p) { return s + Number(p.stock || 0) * Number(p.buyPrice || 0); }, 0);
        var lowCount = (state.products || []).filter(function (p) { return p.stock <= 50; }).length;
        boxes = [
          { v: (state.products || []).length, l: 'Jumlah data barang', c: 'sbox-blue', p: 'data-barang' },
          { v: modState.inventory.masters.kategori.length, l: 'Kategori barang', c: 'sbox-green', p: 'm-kategori' },
          { v: totalStok.toLocaleString('id-ID'), l: 'Total stok saat ini', c: 'sbox-yellow', p: 'l-stok' },
          { v: lowCount, l: 'Barang stok minimum', c: 'sbox-red', p: 'l-min' }
        ];
        chartTitle = 'Grafik Pergerakan Stok (Masuk & Keluar)';
        legend1 = 'Stok Masuk'; legend2 = 'Stok Keluar'; isCurr = false;
        s1 = [420, 560, 480, 690, 520, 610];
        s2 = [310, 430, 390, 540, 410, 460];
        sumTitle = 'Ringkasan Nilai Persediaan';
        sumItems = [
          { l: 'Total Nilai Persediaan', v: rp(invValue) },
          { l: 'Total Unit Stok Saat Ini', v: totalStok.toLocaleString('id-ID') + ' pcs' },
          { l: 'Jumlah Merek Terdaftar', v: modState.inventory.masters.merek.length + ' merek' }
        ];
      } else if (mid === 'fixed-asset') {
        var fa = modState['fixed-asset'].assets;
        var nilai = fa.reduce(function (s, a) { return s + a.nilai; }, 0);
        var susut = fa.reduce(function (s, a) { return s + a.susut; }, 0);
        boxes = [
          { v: fa.length, l: 'Jumlah aset aktif', c: 'sbox-blue', p: 'data-aset' },
          { v: rp(nilai), l: 'Nilai perolehan', c: 'sbox-green', p: 'l-nilai' },
          { v: rp(susut), l: 'Akumulasi penyusutan', c: 'sbox-yellow', p: 'l-susut' },
          { v: rp(nilai - susut), l: 'Total nilai buku', c: 'sbox-red', p: 'l-aset' }
        ];
        chartTitle = 'Grafik Nilai Buku & Penyusutan Aset';
        legend1 = 'Nilai Buku'; legend2 = 'Akum. Penyusutan'; isCurr = true;
        s1 = [48000000, 46500000, 44200000, 42000000, 39500000, Math.max(0, nilai - susut)];
        s2 = [8200000, 9400000, 10500000, 11600000, 12700000, susut];
        sumTitle = 'Ringkasan Nilai Aset Tetap';
        sumItems = [
          { l: 'Total Nilai Perolehan', v: rp(nilai) },
          { l: 'Total Akumulasi Penyusutan', v: rp(susut) },
          { l: 'Total Nilai Buku Aset', v: rp(nilai - susut) }
        ];
      } else if (mid === 'sales') {
        var omzet = modState.sales.trx.filter(function (t) { return t.jenis.indexOf('Retur') < 0; }).reduce(function (s, t) { return s + (t.nominal || 0); }, 0);
        var retSales = modState.sales.trx.filter(function (t) { return t.jenis.indexOf('Retur') >= 0; }).reduce(function (s, t) { return s + (t.nominal || 0); }, 0);
        boxes = [
          { v: modState.sales.masters.pelanggan.length, l: 'Data pelanggan', c: 'sbox-blue', p: 'data-pelanggan' },
          { v: modState.sales.trx.length, l: 'Transaksi penjualan', c: 'sbox-green', p: 't-faktur' },
          { v: rp(omzet), l: 'Total omzet penjualan', c: 'sbox-yellow', p: 'l-penjualan' },
          { v: rp(2180000), l: 'Piutang pelanggan', c: 'sbox-red', p: 'l-piutang' }
        ];
        chartTitle = 'Grafik Penjualan (Omzet & Pembayaran)';
        legend1 = 'Omzet Penjualan'; legend2 = 'Pembayaran Diterima'; isCurr = true;
        s1 = [9500000, 12400000, 11200000, 16800000, 14500000, Math.max(12000000, omzet * 2)];
        s2 = [8800000, 11600000, 10800000, 15200000, 13400000, Math.max(9800000, omzet * 1.6)];
        sumTitle = 'Ringkasan Nilai Penjualan';
        sumItems = [
          { l: 'Total Omzet Penjualan', v: rp(omzet) },
          { l: 'Total Piutang Pelanggan', v: rp(2180000) },
          { l: 'Total Retur Penjualan', v: rp(retSales) }
        ];
      } else if (mid === 'accounting') {
        boxes = [
          { v: rp(84600000), l: 'Total pendapatan', c: 'sbox-blue', p: 'l-labarugi' },
          { v: rp(22050000), l: 'Total beban operasional', c: 'sbox-red', p: 'l-labarugi' },
          { v: rp(82750000), l: 'Saldo kas & bank', c: 'sbox-green', p: 'data-coa' },
          { v: modState.accounting.jurnal.length, l: 'Entri jurnal umum', c: 'sbox-yellow', p: 't-jurnal' }
        ];
        chartTitle = 'Grafik Pendapatan & Pengeluaran';
        legend1 = 'Pendapatan'; legend2 = 'Pengeluaran'; isCurr = true;
        s1 = [11200000, 13500000, 12800000, 16400000, 14900000, 15800000];
        s2 = [6400000, 7200000, 6900000, 8100000, 7600000, 7900000];
        sumTitle = 'Ringkasan Keuangan';
        sumItems = [
          { l: 'Total Pendapatan', v: rp(84600000) },
          { l: 'Saldo Kas & Bank', v: rp(82750000) },
          { l: 'Estimasi Laba Bersih', v: rp(84600000 - 22050000) }
        ];
      } else if (mid === 'hris-payroll') {
        var emps = modState['hris-payroll'].employees;
        var totalPokok = emps.reduce(function (s, e) { return s + e.gaji; }, 0);
        var totalTunj = emps.reduce(function (s, e) { return s + e.tunjangan; }, 0);
        var totalPot = emps.reduce(function (s, e) { return s + e.potongan; }, 0);
        var totalGaji = totalPokok + totalTunj - totalPot;
        boxes = [
          { v: emps.length, l: 'Seluruh karyawan', c: 'sbox-blue', p: 'data-karyawan' },
          { v: emps.filter(function (e) { return e.status === 'Aktif'; }).length, l: 'Karyawan aktif', c: 'sbox-green', p: 'data-karyawan' },
          { v: rp(totalGaji), l: 'Total gaji bulan ini', c: 'sbox-yellow', p: 'l-gaji' },
          { v: modState['hris-payroll'].trx.length, l: 'Catatan transaksi SDM', c: 'sbox-red', p: 't-gaji' }
        ];
        chartTitle = 'Grafik Pengeluaran Gaji & Tunjangan';
        legend1 = 'Total Gaji'; legend2 = 'Tunjangan'; isCurr = true;
        s1 = [13200000, 13400000, 13900000, 14500000, 14800000, totalGaji];
        s2 = [1800000, 1850000, 2000000, 2100000, 2100000, totalTunj];
        sumTitle = 'Ringkasan Penggajian';
        sumItems = [
          { l: 'Total Gaji Pokok', v: rp(totalPokok) },
          { l: 'Total Tunjangan', v: rp(totalTunj) },
          { l: 'Total Gaji Bersih', v: rp(totalGaji) }
        ];
      } else {
        var us = modState['user-management'].users;
        var aktifCount = us.filter(function (u) { return u.status === 'Aktif'; }).length;
        boxes = [
          { v: us.length, l: 'Jumlah seluruh pengguna', c: 'sbox-blue', p: 'data-pengguna' },
          { v: aktifCount, l: 'Pengguna aktif', c: 'sbox-green', p: 'kelola-akun' },
          { v: modState['user-management'].masters.role.length, l: 'Total peran (Role)', c: 'sbox-yellow', p: 'm-role' },
          { v: modState['user-management'].auditLogs.length, l: 'Total Audit Log', c: 'sbox-red', p: 'audit-log' }
        ];
        chartTitle = 'Grafik Aktivitas Pengguna & Login';
        legend1 = 'Aktivitas Sistem'; legend2 = 'Login Berhasil'; isCurr = false;
        s1 = [28, 35, 42, 58, 49, Math.max(54, modState['user-management'].auditLogs.length * 10)];
        s2 = [18, 22, 26, 36, 31, Math.max(32, aktifCount * 8)];
        sumTitle = 'Ringkasan Keamanan Sistem';
        sumItems = [
          { l: 'Pengguna Aktif', v: aktifCount + ' / ' + us.length + ' akun' },
          { l: 'Total Peran (Role)', v: modState['user-management'].masters.role.length + ' peran' },
          { l: 'Total Catatan Audit Log', v: modState['user-management'].auditLogs.length + ' aktivitas' }
        ];
      }

      return '<div class="kpi-grid">' + boxes.map(function (b) {
        return '<div class="sbox ' + b.c + '"><div class="sbox-body"><div class="sbox-num tabular" style="font-size:22px">' + b.v + '</div><div class="sbox-lbl">' + esc(b.l) + '</div></div><button class="sbox-foot" onclick="navModPage(\'' + b.p + '\')">More info &rarr;</button></div>';
      }).join('') + '</div>' +
      '<div class="dash-split" style="margin-top:18px">' +
        '<div class="card"><div class="card-head"><h2>' + esc(chartTitle) + '</h2><span style="font-size:11px;color:#495057">&#9632; <span style="color:#0d6efd">' + esc(legend1) + '</span> &nbsp; &#9632; <span style="color:#198754">' + esc(legend2) + '</span></span></div><div class="card-body">' + renderModAreaChartSvg(s1, s2, isCurr) + '</div></div>' +
        '<div class="card-blue"><div class="card-head"><h2>' + esc(sumTitle) + '</h2></div><div class="card-body" style="display:flex;flex-direction:column;gap:14px">' +
          sumItems.map(function (it, idx) {
            var border = idx < sumItems.length - 1 ? 'border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:10px' : '';
            return '<div style="' + border + '"><div style="font-size:12px;opacity:.85">' + esc(it.l) + '</div><div class="tabular" style="font-size:' + (idx < 2 ? '20' : '18') + 'px;font-weight:700">' + esc(it.v) + '</div></div>';
          }).join('') +
        '</div></div>' +
      '</div>';
    }

    function renderModSettings(mid, pageKey, title) {
      if (pageKey === 's-identitas' && mid !== 'user-management') {
        return '<div class="card" style="max-width:560px"><div class="card-head"><h2>Identitas Perusahaan</h2></div><div class="card-body" style="font-size:12px;line-height:1.7"><div><strong>Nama Toko:</strong> ' + esc(state.company.name) + '</div><div><strong>Pemilik:</strong> ' + esc(state.company.ownerName || OWNER_NAME) + '</div><div><strong>Alamat:</strong> ' + esc(state.company.address) + '</div><div><strong>Email:</strong> ' + esc(state.company.email) + '</div><p style="margin-top:10px;color:#6c757d">Perubahan identitas usaha dilakukan dari modul <strong>Purchasing &rarr; Pengaturan &rarr; Identitas perusahaan</strong> agar otomatis sinkron di seluruh 7 modul.</p></div></div>';
      }

      var s = modState[mid].settings || {};
      var fieldsHtml = '';
      if (mid === 'user-management') {
        if (pageKey === 's-identitas') {
          fieldsHtml = '<label class="f">Nama Sistem<input class="input" name="systemName" value="' + esc(s.systemName) + '"/></label>' +
            '<div class="g2"><label class="f">Versi Sistem<input class="input" name="systemVersion" value="' + esc(s.systemVersion || 'v2.0') + '"/></label>' +
            '<label class="f">Subjudul Login<input class="input" name="loginSubtitle" value="' + esc(s.loginSubtitle || '') + '"/></label></div>';
        } else if (pageKey === 's-menu') {
          var cols = ['Dashboard', 'Master', 'Transaksi', 'Laporan', 'Posting', 'Pengaturan'];
          var acc = s.roleMenuAccess || {};
          fieldsHtml = '<div class="table-wrap"><table><thead><tr><th>Peran (Role)</th>' + cols.map(function (c) { return '<th style="text-align:center">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
            modState['user-management'].masters.role.map(function (r) {
              var allowed = acc[r.nama] || ['Dashboard', 'Master', 'Transaksi', 'Laporan'];
              return '<tr><td><strong>' + esc(r.nama) + '</strong></td>' + cols.map(function (c) {
                var chk = allowed.indexOf(c) >= 0 ? 'checked' : '';
                return '<td style="text-align:center"><input type="checkbox" ' + chk + ' onchange="toggleRoleAccess(\'' + esc(r.nama) + '\',\'' + c + '\',this.checked)"/></td>';
              }).join('') + '</tr>';
            }).join('') + '</tbody></table></div>';
        } else if (pageKey === 's-password') {
          fieldsHtml = '<div class="g2"><label class="f">Panjang Minimum Password<input class="input" type="number" name="minPasswordLength" value="' + (s.minPasswordLength || 8) + '"/></label>' +
            '<label class="f">Masa Berlaku (hari)<input class="input" type="number" name="passwordExpiryDays" value="' + (s.passwordExpiryDays || 90) + '"/></label></div>' +
            '<label style="display:flex;gap:8px;align-items:center;font-size:12px"><input type="checkbox" name="requireUppercase" ' + (s.requireUppercase ? 'checked' : '') + '/> Wajib huruf besar (A–Z)</label>' +
            '<label style="display:flex;gap:8px;align-items:center;font-size:12px"><input type="checkbox" name="requireNumberSymbol" ' + (s.requireNumberSymbol ? 'checked' : '') + '/> Wajib angka atau simbol</label>';
        } else if (pageKey === 's-percobaan') {
          fieldsHtml = '<div class="g2"><label class="f">Batas Maksimal Percobaan<input class="input" type="number" name="maxLoginAttempts" value="' + (s.maxLoginAttempts || 5) + '"/></label>' +
            '<label class="f">Durasi Penguncian (menit)<input class="input" type="number" name="lockoutDurationMinutes" value="' + (s.lockoutDurationMinutes || 30) + '"/></label></div>' +
            '<label style="display:flex;gap:8px;align-items:center;font-size:12px"><input type="checkbox" name="enforceLockout" ' + (s.enforceLockout ? 'checked' : '') + '/> Kunci akun otomatis saat melebihi batas</label>';
        } else if (pageKey === 's-sesi') {
          fieldsHtml = '<label class="f">Timeout Sesi Otomatis (menit)<input class="input" type="number" name="sessionTimeoutMinutes" value="' + (s.sessionTimeoutMinutes || 60) + '"/></label>' +
            '<label style="display:flex;gap:8px;align-items:center;font-size:12px"><input type="checkbox" name="allowMultiDevice" ' + (s.allowMultiDevice !== false ? 'checked' : '') + '/> Izinkan login di banyak perangkat</label>' +
            '<label style="display:flex;gap:8px;align-items:center;font-size:12px"><input type="checkbox" name="forceLogoutOnClose" ' + (s.forceLogoutOnClose ? 'checked' : '') + '/> Logout otomatis saat browser ditutup</label>';
        } else if (pageKey === 's-auth') {
          fieldsHtml = '<label class="f">Mode Autentikasi<select class="select" name="authMode"><option ' + (s.authMode !== 'Google OAuth Only' ? 'selected' : '') + '>Email & Sandi + Google</option><option ' + (s.authMode === 'Google OAuth Only' ? 'selected' : '') + '>Google OAuth Only</option></select></label>' +
            '<label class="f">Batasan Domain Email (opsional)<input class="input" name="allowedEmailDomain" value="' + esc(s.allowedEmailDomain || '') + '" placeholder="Kosongkan agar semua email diizinkan"/></label>' +
            '<label style="display:flex;gap:8px;align-items:center;font-size:12px"><input type="checkbox" name="requireEmailVerification" ' + (s.requireEmailVerification ? 'checked' : '') + '/> Wajib verifikasi email sebelum masuk</label>';
        } else {
          fieldsHtml = '<div style="background:#f8f9fa;border:1px solid #e9ecef;border-radius:6px;padding:12px;font-size:12px;line-height:1.7"><strong>Ringkasan Kebijakan Aktif:</strong><br/>Password: min. ' + (s.minPasswordLength || 8) + ' karakter · Batas gagal: ' + (s.maxLoginAttempts || 5) + 'x · Timeout: ' + (s.sessionTimeoutMinutes || 60) + ' mnt · Auth: ' + esc(s.authMode) + '</div>' +
            '<label style="display:flex;gap:8px;align-items:center;font-size:12px"><input type="checkbox" name="logFailedLogins" ' + (s.logFailedLogins !== false ? 'checked' : '') + '/> Catat percobaan login gagal ke Audit Log</label>' +
            '<label style="display:flex;gap:8px;align-items:center;font-size:12px"><input type="checkbox" name="notifyNewLogin" ' + (s.notifyNewLogin !== false ? 'checked' : '') + '/> Peringatan saat login dari perangkat baru</label>';
        }
      } else {
        /* Tampilkan hanya field relevan untuk submenu modul tersebut */
        Object.keys(s).forEach(function (k) {
          var val = s[k];
          if (typeof val === 'boolean') {
            fieldsHtml += '<label style="display:flex;gap:8px;align-items:center;font-size:12px"><input type="checkbox" name="' + k + '" ' + (val ? 'checked' : '') + '/> ' + esc(k) + '</label>';
          } else {
            fieldsHtml += '<label class="f">' + esc(k) + '<input class="input" name="' + k + '" value="' + esc(val) + '"/></label>';
          }
        });
      }

      return '<form class="card" style="max-width:' + (pageKey === 's-menu' ? '760px' : '560px') + '" onsubmit="saveModSettings(event,\'' + mid + '\',\'' + esc(title) + '\')"><div class="card-head"><h2>' + esc(title) + '</h2></div><div class="card-body" style="display:flex;flex-direction:column;gap:12px">' + fieldsHtml + '<div><button class="btn btn-primary" type="submit">Simpan Pengaturan</button></div></div></form>';
    }

    function toggleRoleAccess(roleName, colName, checked) {
      var umSet = modState['user-management'].settings;
      if (!umSet.roleMenuAccess) umSet.roleMenuAccess = {};
      var arr = umSet.roleMenuAccess[roleName] ? umSet.roleMenuAccess[roleName].slice() : ['Dashboard', 'Master', 'Transaksi', 'Laporan'];
      if (checked && arr.indexOf(colName) < 0) arr.push(colName);
      if (!checked) arr = arr.filter(function (x) { return x !== colName; });
      umSet.roleMenuAccess[roleName] = arr;
      saveModState();
    }

    function saveModSettings(e, mid, title) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var s = modState[mid].settings;
      Object.keys(s).forEach(function (k) {
        if (k === 'roleMenuAccess') return;
        if (typeof s[k] === 'boolean') s[k] = !!e.target.elements[k] ? e.target.elements[k].checked : s[k];
        else if (typeof s[k] === 'number' && fd.has(k)) s[k] = Number(fd.get(k)) || 0;
        else if (fd.has(k)) s[k] = String(fd.get(k));
      });
      saveModState();
      addSysLog(MOD_MENUS[mid].label, 'KEAMANAN', 'Memperbarui pengaturan: ' + title);
      toast(title + ' berhasil disimpan.');
    }

    function openModMasterModal(mKey) {
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveModMaster(event,\'' + mKey + '\')"><div class="mhead"><span>Tambah Data</span><button type="button" class="btn-icon" onclick="closeModal()">&times;</button></div><div class="mbody"><label class="f">Kode<input class="input" id="mm-kode" required value="' + mKey.toUpperCase().slice(0,3) + '-' + Date.now().toString().slice(-3) + '"/></label><label class="f">Nama<input class="input" id="mm-nama" required/></label><label class="f">Keterangan<input class="input" id="mm-ket"/></label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form></div>';
    }
    function saveModMaster(e, mKey) {
      e.preventDefault();
      if (!modState[activeModId].masters[mKey]) modState[activeModId].masters[mKey] = [];
      modState[activeModId].masters[mKey].push({ id: 'm-' + Date.now(), kode: document.getElementById('mm-kode').value, nama: document.getElementById('mm-nama').value, ket: document.getElementById('mm-ket').value });
      saveModState(); addSysLog(MOD_MENUS[activeModId].label, 'BUAT', 'Menambah master ' + mKey); closeModal(); renderModPage(); toast('Data berhasil ditambahkan.');
    }
    function delModMaster(mKey, id) {
      modState[activeModId].masters[mKey] = (modState[activeModId].masters[mKey] || []).filter(function (x) { return x.id !== id; });
      saveModState(); addSysLog(MOD_MENUS[activeModId].label, 'HAPUS', 'Menghapus master ' + mKey); renderModPage(); toast('Data dihapus.');
    }

    function openAddAssetModal() {
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveAsset(event)"><div class="mhead"><span>Tambah Aset Tetap</span></div><div class="mbody"><label class="f">Nama Aset<input class="input" id="fa-nama" required/></label><label class="f">Kategori<input class="input" id="fa-kat" value="Peralatan Toko & Display"/></label><label class="f">Nilai Perolehan (Rp)<input class="input" type="number" id="fa-nilai" required value="1500000"/></label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form></div>';
    }
    function saveAsset(e) {
      e.preventDefault();
      modState['fixed-asset'].assets.unshift({ id: 'fa-' + Date.now(), kode: 'AST-' + Date.now().toString().slice(-3), nama: document.getElementById('fa-nama').value, kategori: document.getElementById('fa-kat').value, tgl: new Date().toISOString().slice(0,10), nilai: Number(document.getElementById('fa-nilai').value)||0, susut: 0, umur: 5, kondisi: 'Baik', status: 'Aktif' });
      saveModState(); addSysLog('Fixed Asset', 'BUAT', 'Menambah aktiva tetap baru'); closeModal(); renderModPage(); toast('Aset tersimpan.');
    }

    function openAddCustomerModal() {
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveCustomer(event)"><div class="mhead"><span>Tambah Pelanggan</span></div><div class="mbody"><label class="f">Nama Pelanggan<input class="input" id="cu-nama" required/></label><label class="f">Telepon<input class="input" id="cu-telp"/></label><label class="f">Kota / Alamat<input class="input" id="cu-kota" value="Kosambi, Tangerang"/></label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form></div>';
    }
    function saveCustomer(e) {
      e.preventDefault();
      modState.sales.masters.pelanggan.unshift({ id: 'sp-' + Date.now(), kode: 'PLG-' + Date.now().toString().slice(-3), nama: document.getElementById('cu-nama').value, kelompok: 'Pelanggan Umum / Retail', telp: document.getElementById('cu-telp').value || '-', kota: document.getElementById('cu-kota').value, termin: 'COD' });
      saveModState(); addSysLog('Sales', 'BUAT', 'Menambah pelanggan baru'); closeModal(); renderModPage(); toast('Pelanggan tersimpan.');
    }

    function openAddCoaModal() {
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveCoa(event)"><div class="mhead"><span>Tambah Akun Perkiraan</span></div><div class="mbody"><label class="f">Kode Akun<input class="input" id="co-kode" required value="5199"/></label><label class="f">Nama Akun<input class="input" id="co-nama" required/></label><label class="f">Kelompok<select class="select" id="co-kel"><option>Aset</option><option>Kewajiban</option><option>Modal</option><option>Pendapatan</option><option>Beban</option></select></label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form></div>';
    }
    function saveCoa(e) {
      e.preventDefault();
      var kel = document.getElementById('co-kel').value;
      modState.accounting.masters.coa.push({ id: 'co-' + Date.now(), kode: document.getElementById('co-kode').value, nama: document.getElementById('co-nama').value, kelompok: kel, normal: (kel === 'Aset' || kel === 'Beban') ? 'Debit' : 'Kredit', saldo: 0 });
      saveModState(); addSysLog('Accounting', 'BUAT', 'Menambah akun COA baru'); closeModal(); renderModPage(); toast('Akun tersimpan.');
    }

    function openAddEmployeeModal() {
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveEmployee(event)"><div class="mhead"><span>Tambah Karyawan</span></div><div class="mbody"><label class="f">Nama Lengkap<input class="input" id="em-nama" required/></label><label class="f">Jabatan<input class="input" id="em-jab" value="Kasir & Pramuniaga"/></label><label class="f">Gaji Pokok (Rp)<input class="input" type="number" id="em-gaji" value="2600000"/></label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form></div>';
    }
    function saveEmployee(e) {
      e.preventDefault();
      modState['hris-payroll'].employees.push({ id: 'em-' + Date.now(), nik: 'TB-EMP-' + Date.now().toString().slice(-3), nama: document.getElementById('em-nama').value, dept: 'Operasional Toko & Kasir', jabatan: document.getElementById('em-jab').value, gaji: Number(document.getElementById('em-gaji').value)||0, tunjangan: 350000, potongan: 0, status: 'Aktif' });
      saveModState(); addSysLog('HRIS / Payroll', 'BUAT', 'Menambah karyawan baru'); closeModal(); renderModPage(); toast('Karyawan tersimpan.');
    }

    function openAddUserModal() {
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveGasUser(event)"><div class="mhead"><span>Tambah Pengguna</span><button type="button" class="btn-icon" onclick="closeModal()">&times;</button></div><div class="mbody"><label class="f">Nama<input class="input" id="gu-nama" required/></label><label class="f">Email<input class="input" type="email" id="gu-email" required/></label><label class="f">Peran<select class="select" id="gu-role">' + modState['user-management'].masters.role.map(function (r) { return '<option>' + esc(r.nama) + '</option>'; }).join('') + '</select></label><label class="f">Kata Sandi Unik<input class="input" type="password" minlength="4" placeholder="Minimal 4 karakter" id="gu-pass" required/></label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form></div>';
    }
    function saveGasUser(e) {
      e.preventDefault();
      var pw = (document.getElementById('gu-pass').value || '').trim();
      if (pw.length < 4) { toast('Kata sandi minimal 4 karakter.'); return; }
      modState['user-management'].users.unshift({ id: 'u-' + Date.now(), nama: document.getElementById('gu-nama').value, email: document.getElementById('gu-email').value, role: document.getElementById('gu-role').value, group: 'Operasional Toko', status: 'Aktif', lastLogin: '-', online: false, password: pw });
      saveModState(); addSysLog('User Management', 'BUAT', 'Menambah akun pengguna baru dengan sandi unik'); closeModal(); renderModPage(); renderLoginAccounts(); toast('Pengguna ditambahkan.');
    }
    function openResetGasPassModal(uid) {
      var u = (modState['user-management'].users || []).find(function (x) { return x.id === uid; });
      if (!u) return;
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" style="max-width:380px" onclick="event.stopPropagation()" onsubmit="saveResetGasPass(event,\'' + esc(uid) + '\')"><div class="mhead"><span>Ganti Kata Sandi Unik</span><button type="button" class="btn-icon" onclick="closeModal()">&times;</button></div><div class="mbody"><p style="font-size:12px;color:#495057">Atur kata sandi baru untuk <strong>' + esc(u.nama) + '</strong> (' + esc(u.role) + ').</p><label class="f">Kata Sandi Baru<input class="input" type="password" minlength="4" id="grp-pass" placeholder="Minimal 4 karakter" required/></label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan Sandi</button></div></form></div>';
    }
    function saveResetGasPass(e, uid) {
      e.preventDefault();
      var pw = (document.getElementById('grp-pass').value || '').trim();
      if (pw.length < 4) { toast('Kata sandi minimal 4 karakter.'); return; }
      var nm = '';
      modState['user-management'].users.forEach(function (u) {
        if (u.id === uid) { u.password = pw; u.failedAttempts = 0; nm = u.nama; }
      });
      saveModState(); addSysLog('User Management', 'KEAMANAN', 'Mengganti kata sandi unik akun ' + nm); closeModal(); renderModPage(); toast('Kata sandi ' + nm + ' berhasil diperbarui.');
    }
    function toggleGasUser(uid) {
      modState['user-management'].users.forEach(function (u) {
        if (u.id === uid) u.status = u.status === 'Aktif' ? 'Terkunci' : 'Aktif';
      });
      saveModState(); addSysLog('User Management', 'KEAMANAN', 'Ubah status akun pengguna'); renderModPage(); renderLoginAccounts(); toast('Status pengguna diperbarui.');
    }

    function openAddJournalModal(jenis) {
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveJournal(event)"><div class="mhead"><span>' + esc(jenis) + '</span></div><div class="mbody"><label class="f">Keterangan<input class="input" id="jr-ket" required/></label><label class="f">Nominal (Rp)<input class="input" type="number" id="jr-nom" required value="500000"/></label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan Jurnal</button></div></form></div>';
    }
    function saveJournal(e) {
      e.preventDefault();
      var nom = Number(document.getElementById('jr-nom').value) || 0;
      modState.accounting.jurnal.unshift({ id: 'jr-' + Date.now(), ref: 'JRN-' + Date.now().toString().slice(-4), tgl: new Date().toISOString().slice(0,10), modul: 'Accounting', ket: document.getElementById('jr-ket').value, debit: nom, kredit: nom, status: 'Posted' });
      saveModState(); addSysLog('Accounting', 'BUAT', 'Mencatat jurnal umum baru'); closeModal(); renderModPage(); toast('Jurnal tersimpan.');
    }

    function openAddModTrxModal(jenis) {
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveModTrx(event,\'' + esc(jenis) + '\')"><div class="mhead"><span>Tambah ' + esc(jenis) + '</span></div><div class="mbody"><label class="f">Barang / Aset / Pihak<input class="input" id="mt-pihak" required/></label><label class="f">' + (activeModId === 'inventory' ? 'Jumlah (Qty)' : 'Nominal (Rp)') + '<input class="input" type="number" id="mt-val" required value="' + (activeModId === 'inventory' ? '10' : '250000') + '"/></label><label class="f">Catatan<input class="input" id="mt-ket"/></label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form></div>';
    }
    function saveModTrx(e, jenis) {
      e.preventDefault();
      var item = { id: 'tx-' + Date.now(), ref: 'TRX-' + Date.now().toString().slice(-4), tgl: new Date().toISOString().slice(0,10), jenis: jenis, pihak: document.getElementById('mt-pihak').value, ket: document.getElementById('mt-ket').value || 'Tercatat', status: 'Selesai' };
      if (activeModId === 'inventory') { item.barang = item.pihak; item.qty = Number(document.getElementById('mt-val').value) || 0; }
      else { item.nominal = Number(document.getElementById('mt-val').value) || 0; }
      modState[activeModId].trx.unshift(item);
      saveModState(); addSysLog(MOD_MENUS[activeModId].label, 'BUAT', jenis + ': ' + item.pihak); closeModal(); renderModPage(); toast('Transaksi tersimpan.');
    }

    function executeModPosting(title) {
      var nom = 1000000;
      if (activeModId === 'fixed-asset') nom = 850000;
      else if (activeModId === 'hris-payroll') nom = modState['hris-payroll'].employees.reduce(function (s, e) { return s + e.gaji + e.tunjangan - e.potongan; }, 0);
      else if (activeModId === 'sales') nom = modState.sales.trx.reduce(function (s, t) { return s + (t.nominal || 0); }, 0);
      modState.accounting.jurnal.unshift({
        id: 'jr-' + Date.now(), ref: 'PST-' + Date.now().toString().slice(-4), tgl: new Date().toISOString().slice(0,10),
        modul: MOD_MENUS[activeModId].label, ket: title + ' (Otomatis)', debit: nom, kredit: nom, status: 'Posted'
      });
      saveModState();
      addSysLog(MOD_MENUS[activeModId].label, 'POSTING', title + ' -> Jurnal Accounting (' + rp(nom) + ')');
      toast(title + ' berhasil di-posting ke Jurnal Accounting!');
      renderModPage();
    }

    /* ===== KASIR OFFLINE (POS) & PESANAN ONLINE VERCEL DI GAS ===== */
    window._gasPosCart = [];
    window._gasPosSearch = '';
    window._gasPosPay = 'Tunai';
    window._gasPosDisc = 0;
    window._gasPosCash = 0;
    window._gasOnlineOrders = [];

    function renderGasKasirPos() {
      var prods = (state.products || []).filter(function (p) {
        var q = String(window._gasPosSearch || '').toLowerCase();
        return !q || String(p.name || '').toLowerCase().indexOf(q) >= 0 || String(p.sku || '').toLowerCase().indexOf(q) >= 0;
      });
      var cart = window._gasPosCart || [];
      var subtotal = cart.reduce(function (s, c) { return s + c.price * c.qty; }, 0);
      var disc = Math.min(subtotal, Math.max(0, Number(window._gasPosDisc || 0)));
      var total = Math.max(0, subtotal - disc);
      var paid = window._gasPosPay === 'Tunai' ? Math.max(0, Number(window._gasPosCash || 0)) : total;
      var change = window._gasPosPay === 'Tunai' ? Math.max(0, paid - total) : 0;

      var prodCards = prods.map(function (p) {
        var st = Number(p.stock || 0);
        return '<button type="button" ' + (st <= 0 ? 'disabled' : '') + ' onclick="gasPosAdd(\'' + esc(p.sku) + '\')" style="text-align:left;padding:10px;border:1px solid #dee2e6;border-radius:8px;background:' + (st <= 0 ? '#f8f9fa' : '#fff') + ';cursor:' + (st <= 0 ? 'not-allowed' : 'pointer') + ';font:inherit">' +
          '<div style="display:flex;justify-content:space-between;font-size:10px;color:#6c757d"><span class="mono">' + esc(p.sku) + '</span><span>Stok ' + st + '</span></div>' +
          '<div style="font-size:12px;font-weight:600;color:#212529;margin:4px 0 6px">' + esc(p.name) + '</div>' +
          '<div style="font-size:12px;font-weight:700;color:#0d6efd" class="mono">' + rp(p.sellPrice) + '</div>' +
        '</button>';
      }).join('');

      var cartRows = cart.length ? cart.map(function (c, i) {
        return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid #e9ecef">' +
          '<div style="min-width:0;flex:1"><strong style="font-size:12px;display:block">' + esc(c.name) + '</strong><span style="font-size:11px;color:#6c757d" class="mono">' + rp(c.price) + ' x ' + c.qty + '</span></div>' +
          '<div style="display:flex;align-items:center;gap:4px">' +
            '<button type="button" class="btn btn-outline" style="padding:2px 7px" onclick="gasPosQty(' + i + ',-1)">-</button>' +
            '<span class="mono" style="width:20px;text-align:center;font-weight:700">' + c.qty + '</span>' +
            '<button type="button" class="btn btn-outline" style="padding:2px 7px" onclick="gasPosQty(' + i + ',1)">+</button>' +
          '</div>' +
        '</div>';
      }).join('') : '<div style="padding:20px;text-align:center;color:#6c757d;font-size:12px">Klik barang di kiri untuk menambah ke keranjang kasir.</div>';

      return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:16px;align-items:start">' +
        '<div class="card"><div class="card-head"><h2>Katalog Kasir Offline (POS)</h2><input class="input" style="max-width:190px" placeholder="Cari barang / SKU..." value="' + esc(window._gasPosSearch) + '" oninput="window._gasPosSearch=this.value;document.getElementById(\'mod-page-body\').innerHTML=renderGasKasirPos();"/></div>' +
          '<div style="padding:14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;max-height:480px;overflow-y:auto">' + (prodCards || '<p style="font-size:12px;color:#6c757d">Produk tidak ditemukan.</p>') + '</div></div>' +
        '<div class="card"><div class="card-head"><h2>Keranjang Kasir (' + cart.reduce(function (s, c) { return s + c.qty; }, 0) + ')</h2>' + (cart.length ? '<button type="button" class="btn btn-outline" onclick="window._gasPosCart=[];renderModPage()">Kosongkan</button>' : '') + '</div>' +
          '<div style="padding:14px;display:flex;flex-direction:column;gap:10px">' +
            '<div style="max-height:200px;overflow-y:auto">' + cartRows + '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
              '<label class="f">Nama Pelanggan<input class="input" id="gas-pos-cust" value="Pelanggan Walk-In"/></label>' +
              '<label class="f">Diskon (Rp)<input class="input" type="number" min="0" value="' + (disc || '') + '" placeholder="0" onchange="window._gasPosDisc=Number(this.value)||0;renderModPage()"/></label>' +
            '</div>' +
            '<label class="f">Metode Pembayaran<select class="select" onchange="window._gasPosPay=this.value;renderModPage()">' +
              ['Tunai', 'QRIS', 'Transfer Bank', 'Debit'].map(function (m) { return '<option ' + (window._gasPosPay === m ? 'selected' : '') + '>' + m + '</option>'; }).join('') +
            '</select></label>' +
            (window._gasPosPay === 'Tunai' ? '<label class="f">Uang Diterima (Rp)<input class="input mono" type="number" min="0" value="' + (window._gasPosCash || '') + '" placeholder="' + total + '" onchange="window._gasPosCash=Number(this.value)||0;renderModPage()"/></label>' +
              '<div style="display:flex;justify-content:space-between;font-size:12px"><span>Kembalian</span><strong class="mono" style="color:#198754">' + rp(change) + '</strong></div>' : '') +
            '<div style="border-top:1px solid #dee2e6;padding-top:10px;display:flex;justify-content:space-between;font-size:15px"><strong>Total Bayar</strong><strong class="mono" style="color:#0d6efd">' + rp(total) + '</strong></div>' +
            '<button type="button" class="btn btn-primary" style="background:#198754;border-color:#198754;padding:10px;font-weight:700" ' + (cart.length ? '' : 'disabled') + ' onclick="gasPosCheckout()">Bayar &amp; Cetak Struk</button>' +
          '</div></div></div>';
    }
    function gasPosAdd(sku) {
      var p = (state.products || []).find(function (x) { return x.sku === sku; });
      if (!p || Number(p.stock || 0) <= 0) return;
      var ex = window._gasPosCart.find(function (c) { return c.sku === sku; });
      if (ex) {
        if (ex.qty >= p.stock) { toast('Stok maksimal ' + p.stock); return; }
        ex.qty += 1;
      } else {
        window._gasPosCart.push({ sku: p.sku, name: p.name, price: Number(p.sellPrice || 0), qty: 1 });
      }
      renderModPage();
    }
    function gasPosQty(idx, delta) {
      var c = window._gasPosCart[idx]; if (!c) return;
      var p = (state.products || []).find(function (x) { return x.sku === c.sku; });
      var next = c.qty + delta;
      if (next <= 0) window._gasPosCart.splice(idx, 1);
      else if (p && next > Number(p.stock || 0)) toast('Stok maksimal ' + p.stock);
      else c.qty = next;
      renderModPage();
    }
    function gasPosCheckout() {
      var cart = window._gasPosCart || [];
      if (!cart.length) return;
      var cust = (document.getElementById('gas-pos-cust') ? document.getElementById('gas-pos-cust').value : '') || 'Pelanggan Walk-In';
      var subtotal = cart.reduce(function (s, c) { return s + c.price * c.qty; }, 0);
      var disc = Math.min(subtotal, Math.max(0, Number(window._gasPosDisc || 0)));
      var total = Math.max(0, subtotal - disc);
      var paid = window._gasPosPay === 'Tunai' ? Number(window._gasPosCash || 0) : total;
      if (window._gasPosPay === 'Tunai' && paid < total) { toast('Uang diterima kurang dari total belanja!'); return; }
      var ref = 'POS-' + new Date().toISOString().slice(0,10).replace(/-/g,'') + '-' + Date.now().toString().slice(-4);
      var tgl = new Date().toISOString().slice(0,10);
      cart.forEach(function (c) {
        var p = (state.products || []).find(function (x) { return x.sku === c.sku; });
        if (p) p.stock = Math.max(0, Number(p.stock || 0) - c.qty);
        modState.inventory.trx.unshift({ id: 'it-' + Date.now() + Math.random(), ref: 'OUT-' + ref.slice(4), tgl: tgl, jenis: 'Stok keluar', barang: c.name, qty: c.qty, lokasi: 'Rak Display Depan', ket: 'Kasir Offline ' + ref });
      });
      modState.sales.trx.unshift({ id: 'tx-' + Date.now(), ref: ref, tgl: tgl, jenis: 'Kasir Offline (POS)', pihak: cust, nominal: total, status: 'Lunas', ket: window._gasPosPay });
      modState.accounting.jurnal.unshift({ id: 'jr-' + Date.now(), ref: 'JRN-' + Date.now().toString().slice(-4), tgl: tgl, modul: 'Sales (POS)', ket: 'Kasir Offline ' + ref + ' (' + cust + ')', debit: total, kredit: total, status: 'Posted' });
      saveState(); saveModState();
      addSysLog('Sales', 'BUAT', 'Kasir Offline ' + ref + ' ' + rp(total) + ' (' + window._gasPosPay + ')');
      window._gasLastPosReceipt = {
        ref: ref, tgl: tgl, time: new Date().toLocaleTimeString('id-ID'), cust: cust,
        cashier: CURRENT_USER_NAME, pay: window._gasPosPay,
        lines: cart.map(function (c) { return { name: c.name, qty: c.qty, price: c.price }; }),
        subtotal: subtotal, disc: disc, total: total, paid: paid, change: Math.max(0, paid - total)
      };
      document.getElementById('modal-root').innerHTML =
        '<div class="backdrop" onclick="closeModal()"><div class="modal" style="max-width:360px" onclick="event.stopPropagation()">' +
          '<div class="mhead"><span>Struk Kasir Toko Bells</span><button type="button" class="btn-icon" onclick="closeModal()">&times;</button></div>' +
          '<div class="mbody mono" style="font-size:11px;line-height:1.6">' +
            '<div style="text-align:center;border-bottom:1px dashed #adb5bd;padding-bottom:8px"><strong>Toko Bells</strong><br/>Belimbing, Kosambi, Tangerang 15212<br/>' + esc(ref) + '</div>' +
            '<div>Pelanggan: ' + esc(cust) + ' | Kasir: ' + esc(CURRENT_USER_NAME) + '</div>' +
            '<div style="border-top:1px dashed #adb5bd;border-bottom:1px dashed #adb5bd;padding:6px 0">' +
              cart.map(function (c) { return '<div style="display:flex;justify-content:space-between"><span>' + esc(c.name) + ' x' + c.qty + '</span><span>' + rp(c.price * c.qty) + '</span></div>'; }).join('') +
            '</div>' +
            (disc > 0 ? '<div style="display:flex;justify-content:space-between"><span>Diskon</span><span>-' + rp(disc) + '</span></div>' : '') +
            '<div style="display:flex;justify-content:space-between;font-size:13px"><strong>TOTAL</strong><strong>' + rp(total) + '</strong></div>' +
            '<div style="display:flex;justify-content:space-between"><span>Bayar (' + esc(window._gasPosPay) + ')</span><span>' + rp(paid) + '</span></div>' +
            '<div style="display:flex;justify-content:space-between"><span>Kembalian</span><span>' + rp(Math.max(0, paid - total)) + '</span></div>' +
            '<div style="text-align:center;font-size:10px;color:#6c757d;border-top:1px dashed #adb5bd;margin-top:8px;padding-top:6px">Terima kasih telah berbelanja di Toko Bells!</div>' +
          '</div>' +
          '<div class="mfoot no-print" style="flex-wrap:wrap;gap:6px"><button type="button" class="btn btn-outline" onclick="closeModal()">Selesai</button><button type="button" class="btn btn-primary" onclick="gasPrintPosReceipt(\'58mm\')">Cetak 58mm</button><button type="button" class="btn btn-primary" style="background:#198754;border-color:#198754" onclick="gasPrintPosReceipt(\'80mm\')">Cetak 80mm</button></div>' +
        '</div></div>';
      window._gasPosCart = []; window._gasPosDisc = 0; window._gasPosCash = 0;
      renderModPage(); toast('Transaksi kasir ' + ref + ' tersimpan & stok berkurang!');
    }
    function gasPrintIframe(html) {
      var f = document.createElement('iframe');
      f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
      document.body.appendChild(f);
      var d = f.contentDocument || f.contentWindow.document;
      d.open(); d.write(html); d.close();
      setTimeout(function () {
        try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { window.print(); }
        setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 1500);
      }, 250);
    }
    function gasPrintPosReceipt(width) {
      var r = window._gasLastPosReceipt; if (!r) return;
      var w = width === '80mm' ? '72mm' : '48mm';
      var html = '<!doctype html><html><head><meta charset="utf-8"/><style>@page{size:' + width + ' auto;margin:0}body{width:' + w + ';margin:0 auto;padding:6px 4px 14px;font-family:Courier New,monospace;font-size:11px;color:#000}.c{text-align:center}.d{border-top:1px dashed #000;margin:6px 0}.row{display:flex;justify-content:space-between;gap:4px}</style></head><body>' +
        '<div class="c"><strong style="font-size:14px">Toko Bells</strong><br/>Belimbing, Kosambi, Tangerang 15212</div><div class="d"></div>' +
        '<div class="row"><span>No. Struk</span><strong>' + esc(r.ref) + '</strong></div>' +
        '<div class="row"><span>Waktu</span><span>' + esc(r.tgl + ' ' + r.time) + '</span></div>' +
        '<div class="row"><span>Kasir</span><span>' + esc(r.cashier) + '</span></div>' +
        '<div class="row"><span>Pelanggan</span><span>' + esc(r.cust) + '</span></div><div class="d"></div>' +
        r.lines.map(function (l) { return '<div><strong>' + esc(l.name) + '</strong><div class="row"><span>' + l.qty + ' x ' + rp(l.price) + '</span><span>' + rp(l.price * l.qty) + '</span></div></div>'; }).join('') +
        '<div class="d"></div><div class="row"><span>Subtotal</span><span>' + rp(r.subtotal) + '</span></div>' +
        (r.disc > 0 ? '<div class="row"><span>Diskon</span><span>-' + rp(r.disc) + '</span></div>' : '') +
        '<div class="row" style="font-size:13px"><strong>TOTAL</strong><strong>' + rp(r.total) + '</strong></div>' +
        '<div class="row"><span>Bayar (' + esc(r.pay) + ')</span><span>' + rp(r.paid) + '</span></div>' +
        '<div class="row"><span>Kembalian</span><span>' + rp(r.change) + '</span></div><div class="d"></div>' +
        '<div class="c" style="font-size:10px">Terima kasih telah berbelanja di Toko Bells!</div></body></html>';
      gasPrintIframe(html);
    }
    function gasPrintOnlineResi(idx) {
      var o = (window._gasOnlineOrders || [])[idx]; if (!o) return;
      var html = '<!doctype html><html><head><meta charset="utf-8"/><style>@page{size:100mm 150mm;margin:3mm}body{font-family:Arial,sans-serif;font-size:10.5px;color:#111}.box{border:2px solid #111;padding:8px}.hd{display:flex;justify-content:space-between;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:6px}.g2{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px}.cd{border:1px solid #333;padding:6px}.t{font-size:9px;font-weight:700;text-transform:uppercase;color:#555}</style></head><body>' +
        '<div class="box"><div class="hd"><div><strong style="font-size:16px">Toko Bells</strong><br/>RESI PENGIRIMAN E-COMMERCE</div><div style="text-align:right"><strong>' + esc(o.orderNumber) + '</strong><br/>' + esc(o.waktu) + '</div></div>' +
        '<div class="g2"><div class="cd"><div class="t">Pengirim (Toko)</div><strong>Toko Bells</strong><br/>Belimbing, Kosambi, Kab. Tangerang 15212<br/>Pemilik: Aulia Miftah Az-Zahra</div>' +
        '<div class="cd"><div class="t">Penerima (Pembeli)</div><strong>' + esc(o.pembeli) + '</strong><br/>HP/WA: <strong>' + esc(o.hp) + '</strong><br/>' + esc(o.alamat || '-') + '</div></div>' +
        '<div class="cd" style="margin-bottom:6px"><div class="t">Barang Pesanan (' + esc(o.metodeKirim) + ')</div><div>' + esc(o.items || '-') + '</div></div>' +
        '<div class="cd" style="display:flex;justify-content:space-between;font-size:13px"><strong>TOTAL (' + esc(o.metodeBayar || 'Online') + ')</strong><strong>' + rp(o.total) + '</strong></div>' +
        (o.catatan ? '<div style="margin-top:6px;font-size:9.5px"><strong>Catatan:</strong> ' + esc(o.catatan) + '</div>' : '') +
        '</div></body></html>';
      gasPrintIframe(html);
    }
    function renderGasOnlineOrders() {
      var rows = window._gasOnlineOrders || [];
      return '<div class="card"><div class="card-head"><h2>Pesanan Online (Sinkron Vercel &rarr; Google Sheets)</h2><button type="button" class="btn btn-primary" onclick="loadGasOnlineOrders()">Muat Ulang Data</button></div>' +
        '<div class="table-wrap"><table><thead><tr><th>No. Order</th><th>Waktu</th><th>Pembeli</th><th>Metode Kirim</th><th>Barang</th><th class="right">Total</th><th class="right">Resi</th></tr></thead><tbody>' +
        (rows.length ? rows.map(function (o, idx) {
          return '<tr><td class="mono"><strong>' + esc(o.orderNumber) + '</strong></td><td>' + esc(o.waktu) + '</td><td>' + esc(o.pembeli) + '<br/><span style="font-size:10px;color:#6c757d">' + esc(o.hp) + '</span></td><td>' + esc(o.metodeKirim) + '</td><td>' + esc(o.items || '-') + '</td><td class="right tabular"><strong>' + rp(o.total) + '</strong></td><td class="right"><button type="button" class="btn btn-outline" style="padding:4px 8px;font-size:11px" onclick="gasPrintOnlineResi(' + idx + ')">Cetak Resi</button></td></tr>';
        }).join('') : '<tr><td colspan="7" style="text-align:center;color:#6c757d;padding:24px">Belum ada pesanan online masuk dari Vercel ke tab DB_Online_Orders. Pastikan VITE_GAS_WEBHOOK_URL sudah diisi di Vercel.</td></tr>') +
        '</tbody></table></div></div>';
    }
    function loadGasOnlineOrders() {
      if (typeof google !== 'undefined' && google.script && google.script.run && google.script.run.getOnlineOrdersForErp) {
        google.script.run.withSuccessHandler(function (res) {
          if (res && res.ok) {
            window._gasOnlineOrders = res.rows || [];
            if (activeModId === 'sales' && activeModPage === 't-online-orders') {
              document.getElementById('mod-page-body').innerHTML = renderGasOnlineOrders();
            }
          }
        }).getOnlineOrdersForErp();
      }
    }

    /* ===== SINKRONISASI LOGIN DENGAN USER MANAGEMENT ===== */
    function renderLoginAccounts() {
      var listEl = document.getElementById('login-accounts-list');
      var subEl = document.getElementById('login-subtitle');
      var um = modState['user-management'];
      if (subEl && um && um.settings && um.settings.loginSubtitle) {
        subEl.textContent = um.settings.loginSubtitle;
      }
      if (!listEl || !um || !um.users) return;
      listEl.innerHTML = um.users.map(function (u) {
        var isActive = u.status === 'Aktif';
        var stColor = isActive ? '#198754' : (u.status === 'Terkunci' ? '#dc3545' : '#6c757d');
        var init = (u.nama || 'U').charAt(0).toUpperCase();
        return '<button type="button" onclick="pickGasLoginAccount(\'' + esc(u.email) + '\')" style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border:none;border-bottom:1px solid #f1edf6;background:transparent;cursor:pointer;text-align:left;font:inherit">' +
          '<span style="display:flex;align-items:center;gap:8px;min-width:0">' +
            '<span style="width:26px;height:26px;border-radius:6px;background:' + (isActive ? '#ede7f2' : '#f1f1f4') + ';color:#433a54;font-weight:700;font-size:11px;display:grid;place-items:center;flex-shrink:0">' + esc(init) + '</span>' +
            '<span style="min-width:0"><strong style="display:block;font-size:11px;color:#2c2638;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(u.nama) + '</strong>' +
            '<span style="display:block;font-size:10px;color:#6b627a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(u.role) + ' &middot; ' + esc(u.email) + '</span></span>' +
          '</span>' +
          '<span style="font-size:10px;font-weight:700;color:' + stColor + ';flex-shrink:0">' + esc(u.status) + '</span>' +
        '</button>';
      }).join('');
    }
    function pickGasLoginAccount(em) {
      var eInput = document.getElementById('l-email');
      var pInput = document.getElementById('l-pass');
      var errEl = document.getElementById('login-err');
      if (eInput) eInput.value = em;
      if (errEl) errEl.classList.add('hidden');
      if (pInput) pInput.focus();
    }
    doLogin = function (e) {
      e.preventDefault();
      var em = (document.getElementById('l-email').value || '').trim();
      var pw = document.getElementById('l-pass').value || '';
      var errEl = document.getElementById('login-err');
      var um = modState['user-management'];
      var matched = (um.users || []).find(function (u) {
        return String(u.email || '').toLowerCase() === em.toLowerCase();
      });
      if (!matched) {
        if (!um.settings || um.settings.logFailedLogins !== false) {
          addSysLog('User Management', 'KEAMANAN', 'Login gagal — email tidak terdaftar (' + em + ')');
        }
        errEl.textContent = 'Email tidak terdaftar di User Management. Pilih salah satu akun di bawah atau minta Administrator menambahkan akun.';
        errEl.classList.remove('hidden');
        return;
      }
      if (matched.status !== 'Aktif') {
        errEl.textContent = 'Akun ' + matched.nama + ' (' + matched.role + ') berstatus ' + matched.status + '. Hubungi Administrator.';
        errEl.classList.remove('hidden');
        return;
      }
      var legacyPassMap = {
        'auliamiftahazzahra966@gmail.com': 'admin123',
        'putri.kasir@tokobells.id': 'putri123',
        'rizky.gudang@tokobells.id': 'rizky123',
        'nadia.admin@tokobells.id': 'nadia123'
      };
      var expectedPw = matched.password || legacyPassMap[String(matched.email || '').toLowerCase()] || DEMO_PASS;
      if (pw !== expectedPw) {
        var maxAtt = (um.settings && um.settings.maxLoginAttempts) || 5;
        matched.failedAttempts = (matched.failedAttempts || 0) + 1;
        var shouldLock = um.settings && um.settings.enforceLockout && matched.failedAttempts >= maxAtt;
        if (shouldLock) matched.status = 'Terkunci';
        saveModState();
        renderLoginAccounts();
        if (!um.settings || um.settings.logFailedLogins !== false) {
          addSysLog('User Management', 'KEAMANAN', shouldLock ? ('Akun ' + matched.email + ' dikunci otomatis') : ('Login gagal ' + matched.email + ' (' + matched.failedAttempts + '/' + maxAtt + ')'));
        }
        errEl.textContent = shouldLock
          ? ('Salah sandi ' + matched.failedAttempts + 'x. Akun ' + matched.nama + ' otomatis dikunci.')
          : ('Kata sandi salah (' + matched.failedAttempts + '/' + maxAtt + '). Masukkan kata sandi unik milik akun ' + matched.nama + '.');
        errEl.classList.remove('hidden');
        return;
      }
      var d = new Date();
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      matched.failedAttempts = 0;
      matched.online = true;
      matched.lastLogin = pad(d.getDate()) + '-' + pad(d.getMonth() + 1) + '-' + d.getFullYear() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
      saveModState();
      CURRENT_USER = matched.email;
      CURRENT_USER_NAME = matched.nama;
      try { sessionStorage.setItem(AUTH_KEY, JSON.stringify({ email: CURRENT_USER, name: CURRENT_USER_NAME, role: matched.role })); } catch (ex) {}
      addSysLog('User Management', 'LOGIN', 'Berhasil masuk sebagai ' + matched.role);
      errEl.classList.add('hidden');
      applyAuthUI();
      var lName = document.getElementById('launcher-user-name');
      if (lName) lName.textContent = matched.nama + ' (' + matched.role + ')';
      document.getElementById('view-login').classList.add('hidden');
      document.getElementById('view-launcher').classList.remove('hidden');
    };
    renderLoginAccounts();

    /* Muat otomatis snapshot 6 modul dari Google Sheets bila tersedia */
    if (typeof google !== 'undefined' && google.script && google.script.run && google.script.run.loadAllErpState) {
      google.script.run.withSuccessHandler(function (res) {
        if (res && res.ok && res.data) {
          try { modState = JSON.parse(res.data); saveModState(); renderLoginAccounts(); } catch (err) {}
        }
      }).loadAllErpState();
    }
`;
