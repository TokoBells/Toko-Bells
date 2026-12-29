import { GAS_MODULE_SHELL_HTML, GAS_MODULES_SCRIPT } from './gasAllModulesCode';

export const GAS_CODE_GS = `/**
 * SISTEM ERP FULL INTEGRATED — TOKO BELLS
 * Google Apps Script Web App Backend (Code.gs)
 */

const APP_CONFIG = {
  title: 'SISTEM ERP FULL INTEGRATED',
  spreadsheetId: '', // Opsional: isi dengan ID Google Sheets database Anda
  modules: [
    { id: 'inventory', label: 'Inventory', fullTitle: 'Modul Inventory', sheetTab: 'DB_Inventory' },
    { id: 'purchasing', label: 'Purchasing', fullTitle: 'Modul Purchasing', sheetTab: 'DB_Pemasok' },
    { id: 'sales', label: 'Sales', fullTitle: 'Modul Sales', sheetTab: 'DB_Sales' },
    { id: 'fixed-asset', label: 'Fixed Asset', fullTitle: 'Modul Fixed Asset', sheetTab: 'DB_FixedAsset' },
    { id: 'accounting', label: 'Accounting', fullTitle: 'Modul Accounting', sheetTab: 'DB_Accounting' },
    { id: 'hris-payroll', label: 'HRIS / Payroll', fullTitle: 'Modul HRIS / Payroll', sheetTab: 'DB_HRIS_Payroll' },
    { id: 'user-management', label: 'User Management', fullTitle: 'Modul User Management', sheetTab: 'DB_Users' }
  ]
};

function doGet(e) {
  const params = (e && e.parameter) || {};
  if (params.action === 'orders' && typeof getOnlineOrdersForErp === 'function') {
    return ContentService.createTextOutput(JSON.stringify(getOnlineOrdersForErp()))
      .setMimeType(ContentService.MimeType.JSON);
  }
  if (params.action === 'ping') {
    return ContentService.createTextOutput(JSON.stringify({ ok: true, app: APP_CONFIG.title }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const template = HtmlService.createTemplateFromFile('Index');
  template.appTitle = APP_CONFIG.title;
  template.activeUser = Session.getActiveUser().getEmail() || 'Administrator';
  template.modulesJson = JSON.stringify(APP_CONFIG.modules);

  return template
    .evaluate()
    .setTitle(APP_CONFIG.title)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Webhook penerima pesanan online dari Toko Online Vercel (TokoBells Cute Pink)
 * Set URL Web App (/exec) ini pada env variable VITE_GAS_WEBHOOK_URL di Vercel.
 */
function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const payload = JSON.parse(raw);
    if (payload.action === 'online_order' && typeof recordExternalOnlineOrder === 'function') {
      const res = recordExternalOnlineOrder(payload);
      return ContentService.createTextOutput(JSON.stringify(res))
        .setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true, received: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getInitialPayload() {
  return {
    title: APP_CONFIG.title,
    userEmail: Session.getActiveUser().getEmail() || 'Administrator',
    modules: APP_CONFIG.modules
  };
}

function openModule(moduleId) {
  const found = APP_CONFIG.modules.find(function (m) {
    return m.id === moduleId;
  });
  if (!found) return { ok: false, message: 'Modul tidak ditemukan.' };
  return {
    ok: true,
    module: found,
    ready: true,
    message: found.fullTitle + ' aktif dan siap digunakan.'
  };
}

/**
 * Jalankan fungsi ini 1x setelah mengisi spreadsheetId untuk membuat SELURUH tab database 7 modul ERP + DB_Online_Orders
 */
function setupSemuaModul() {
  if (typeof setupPurchasingSheets === 'function') setupPurchasingSheets();
  if (typeof setupAllErpSheets === 'function') setupAllErpSheets();
  return { ok: true, message: 'Semua tab database 7 modul ERP + Pesanan Online Toko Bells berhasil dibuat!' };
}
`;

export const GAS_INDEX_HTML = `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title><?= appTitle ?></title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      min-height: 100%;
      font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
      color: #212529;
      background: #ebe8f2;
      overflow-x: hidden;
    }
    .hidden { display: none !important; }
    .tabular { font-variant-numeric: tabular-nums; }
    .mono { font-family: 'JetBrains Mono', ui-monospace, monospace; }

    /* ===== LAUNCHER ===== */
    .canvas {
      position: relative;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background:
        radial-gradient(ellipse 75% 65% at 50% 42%, rgba(255,255,255,0.72) 0%, rgba(235,232,242,0) 72%),
        linear-gradient(128deg, rgba(224,219,236,0.85) 0%, rgba(242,240,248,0.92) 32%, rgba(232,228,241,0.88) 58%, rgba(247,245,250,0.94) 76%, rgba(226,220,238,0.82) 100%);
      overflow: hidden;
    }
    .band { position: fixed; pointer-events: none; transform: rotate(-32deg); }
    .band-1 { width: 145vw; height: 220px; top: 8vh; left: -22vw; background: linear-gradient(180deg, rgba(255,255,255,0.52), rgba(255,255,255,0.12)); }
    .band-2 { width: 145vw; height: 180px; top: 44vh; left: -12vw; background: linear-gradient(180deg, rgba(214,206,230,0.42), rgba(236,232,244,0.08)); }
    .band-3 { width: 145vw; height: 210px; top: 72vh; left: -16vw; background: linear-gradient(180deg, rgba(255,255,255,0.44), rgba(255,255,255,0.08)); }
    .launcher-header { position: relative; z-index: 10; display: flex; justify-content: space-between; align-items: center; padding: 18px 28px; font-size: 13px; color: #4a4358; }
    .brand-l { font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 700; color: #433a54; }
    .user-chip { display: inline-flex; align-items: center; gap: 10px; font-weight: 500; }
    .avatar-l { width: 30px; height: 30px; border-radius: 8px; background: #6e3867; color: #fff; font-weight: 700; font-size: 12px; display: grid; place-items: center; }
    .launcher-main { position: relative; z-index: 10; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px 20px 72px; }
    .title { font-family: 'Plus Jakarta Sans', sans-serif; font-size: clamp(1.35rem, 2.4vw, 1.95rem); font-weight: 700; letter-spacing: 0.04em; color: #2c2638; text-align: center; margin-bottom: 10px; }
    .subtitle { font-size: 14px; color: #5f5670; text-align: center; margin-bottom: 42px; }
    .grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 40px 52px; max-width: 740px; width: 100%; }
    .tile-btn { width: 114px; display: flex; flex-direction: column; align-items: center; gap: 12px; border: none; background: transparent; cursor: pointer; color: inherit; font: inherit; }
    .tile-box { width: 86px; height: 86px; border-radius: 16px; background: linear-gradient(180deg, #ffffff 0%, #fcfbfd 100%); box-shadow: 0 6px 18px rgba(58,45,84,0.09), 0 1px 3px rgba(58,45,84,0.06); display: grid; place-items: center; transition: transform 180ms cubic-bezier(0.16,1,0.3,1), box-shadow 180ms cubic-bezier(0.16,1,0.3,1); }
    .tile-btn:hover .tile-box { transform: translateY(-4px); box-shadow: 0 14px 28px rgba(58,45,84,0.14), 0 4px 10px rgba(58,45,84,0.07); }
    .tile-label { font-size: 13px; font-weight: 500; color: #3d364b; text-align: center; }

    /* ===== ADMINLTE 4 SHELL ===== */
    .lte-shell { min-height: 100vh; display: flex; background: #f4f6f9; }
    .lte-sidebar {
      width: 256px; flex-shrink: 0; background: #343a40; color: #c2c7d0;
      display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh;
    }
    .lte-sidebar.collapsed { display: none; }
    .lte-brand {
      height: 56px; padding: 0 16px; border-bottom: 1px solid #4b545c;
      display: flex; align-items: center; gap: 10px; color: #fff; font-weight: 600; font-size: 14px;
      cursor: pointer; background: transparent; border-top: none; border-left: none; border-right: none; text-align: left; width: 100%;
    }
    .lte-brand-badge {
      width: 28px; height: 28px; border-radius: 999px; background: #fff; color: #343a40;
      display: grid; place-items: center; font-weight: 700; font-size: 12px; flex-shrink: 0;
    }
    .lte-filter { padding: 12px; }
    .lte-filter input {
      width: 100%; padding: 7px 12px; border-radius: 999px;
      background: #3f474e; border: 1px solid #4f5962; color: #fff; font-size: 12px; outline: none;
    }
    .lte-filter input::placeholder { color: #a8b0b8; }
    .lte-nav { flex: 1; overflow-y: auto; padding: 0 8px 24px; display: flex; flex-direction: column; gap: 2px; }
    .nav-btn {
      width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 8px 12px; border-radius: 4px; background: transparent; border: none;
      color: #c2c7d0; font: inherit; font-size: 13px; cursor: pointer; text-align: left;
    }
    .nav-btn:hover { background: #3f474e; color: #fff; }
    .nav-btn.active { background: #0d6efd; color: #fff; font-weight: 500; }
    .nav-btn.parent-active { background: #495057; color: #fff; font-weight: 500; }
    .nav-sub { padding-left: 14px; display: flex; flex-direction: column; gap: 2px; margin-top: 2px; }
    .nav-sub-btn {
      width: 100%; display: flex; align-items: center; gap: 8px;
      padding: 6px 10px; border-radius: 4px; background: transparent; border: none;
      color: #c2c7d0; font: inherit; font-size: 12px; cursor: pointer; text-align: left;
    }
    .nav-sub-btn:hover { background: #3f474e; color: #fff; }
    .nav-sub-btn.active { background: rgba(255,255,255,0.16); color: #fff; font-weight: 600; }
    .dot-o { width: 8px; height: 8px; border-radius: 999px; border: 1.5px solid currentColor; flex-shrink: 0; }
    .nav-sub-btn.active .dot-o { background: #fff; border-color: #fff; }

    .lte-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .lte-topbar {
      height: 56px; background: #fff; border-bottom: 1px solid #dee2e6;
      padding: 0 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px;
      position: sticky; top: 0; z-index: 20;
    }
    .topbar-left { display: flex; align-items: center; gap: 10px; }
    .btn-icon { background: transparent; border: none; color: #495057; cursor: pointer; padding: 6px 8px; border-radius: 4px; font-size: 16px; }
    .btn-icon:hover { background: #f1f3f5; }
    .btn-top-link { background: transparent; border: none; color: #495057; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; padding: 6px 8px; border-radius: 4px; }
    .btn-top-link:hover { background: #f1f3f5; color: #0d6efd; }
    .lte-content { padding: 20px 24px 48px; max-width: 1380px; width: 100%; margin: 0 auto; display: flex; flex-direction: column; gap: 18px; }
    .page-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
    .page-head h1 { font-size: 20px; font-weight: 700; color: #212529; }
    .crumb { font-size: 12px; color: #6c757d; }
    .crumb button { background: none; border: none; color: #0d6efd; font: inherit; cursor: pointer; }

    /* Small Boxes */
    .kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
    @media (max-width: 1024px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 760px) {
      .lte-sidebar { position: fixed; left: 0; top: 0; z-index: 50; box-shadow: 4px 0 20px rgba(0,0,0,0.3); }
      .kpi-grid { grid-template-columns: 1fr; }
    }
    .sbox { border-radius: 6px; overflow: hidden; color: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
    .sbox-blue { background: #0d6efd; }
    .sbox-green { background: #198754; }
    .sbox-yellow { background: #ffc107; color: #212529; }
    .sbox-red { background: #dc3545; }
    .sbox-body { padding: 16px 18px; }
    .sbox-num { font-size: 30px; font-weight: 700; line-height: 1.1; }
    .sbox-lbl { font-size: 13px; margin-top: 8px; opacity: 0.95; }
    .sbox-foot {
      width: 100%; border: none; background: rgba(0,0,0,0.12); color: inherit;
      padding: 6px 12px; font: inherit; font-size: 12px; font-weight: 500;
      cursor: pointer; text-align: center;
    }
    .sbox-foot:hover { background: rgba(0,0,0,0.2); }

    /* Dashboard Charts Split */
    .dash-split { display: grid; grid-template-columns: 2fr 1fr; gap: 18px; align-items: stretch; }
    @media (max-width: 960px) { .dash-split { grid-template-columns: 1fr; } }
    .card { background: #fff; border: 1px solid #dee2e6; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.04); }
    .card-blue { background: #0d6efd; color: #fff; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; }
    .card-head { padding: 13px 18px; border-bottom: 1px solid #e9ecef; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; }
    .card-head h2 { font-size: 14px; font-weight: 600; }
    .card-blue .card-head { border-bottom-color: rgba(255,255,255,0.18); }
    .card-body { padding: 18px; }

    /* Buttons & Inputs */
    .btn { border: none; border-radius: 4px; padding: 7px 12px; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; }
    .btn-primary { background: #0d6efd; color: #fff; }
    .btn-primary:hover { background: #0b5ed7; }
    .btn-success { background: #198754; color: #fff; }
    .btn-danger { background: #dc3545; color: #fff; }
    .btn-amber { background: #e8a838; color: #fff; }
    .btn-amber:hover { background: #d39528; }
    .badge-ok { display: inline-block; padding: 2px 10px; border-radius: 4px; font-size: 11px; font-weight: 700; background: #d1f5e3; color: #0f5132; }
    .badge-warn { display: inline-block; padding: 2px 10px; border-radius: 4px; font-size: 11px; font-weight: 700; background: #fff3cd; color: #664d03; }
    .badge-err { display: inline-block; padding: 2px 10px; border-radius: 4px; font-size: 11px; font-weight: 700; background: #f8d7da; color: #842029; }
    .btn-outline { background: #fff; color: #495057; border: 1px solid #ced4da; }
    .btn-outline-green { background: #fff; color: #198754; border: 1px solid #198754; }
    .btn-link { background: transparent; border: none; color: #0d6efd; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
    .btn-link:hover { text-decoration: underline; }
    .input, .select, .textarea {
      font: inherit; font-size: 12px; padding: 7px 10px; border: 1px solid #ced4da; border-radius: 4px; background: #fff; color: #212529; outline: none;
    }
    .input:focus, .select:focus, .textarea:focus { border-color: #0d6efd; }

    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    thead th { background: #f8f9fa; color: #495057; font-weight: 600; text-align: left; padding: 10px 14px; border-bottom: 1px solid #dee2e6; white-space: nowrap; }
    thead th.right, tbody td.right, tfoot td.right { text-align: right; }
    tbody td { padding: 10px 14px; border-bottom: 1px solid #e9ecef; }
    tbody tr:hover { background: #f8f9fa; }
    tfoot td { padding: 10px 14px; background: #f8f9fa; border-top: 1px solid #dee2e6; font-weight: 700; }

    /* Modal */
    .backdrop { position: fixed; inset: 0; z-index: 70; background: rgba(0,0,0,0.45); display: flex; align-items: center; justify-content: center; padding: 16px; }
    .modal { width: 100%; max-width: 540px; max-height: 90vh; overflow-y: auto; background: #fff; border-radius: 8px; box-shadow: 0 20px 50px rgba(0,0,0,0.25); }
    .modal-lg { max-width: 680px; }
    .mhead { padding: 14px 18px; border-bottom: 1px solid #dee2e6; display: flex; justify-content: space-between; align-items: center; font-weight: 700; font-size: 14px; }
    .mbody { padding: 18px; display: flex; flex-direction: column; gap: 12px; }
    .mfoot { padding: 12px 18px; border-top: 1px solid #dee2e6; display: flex; justify-content: flex-end; gap: 8px; }
    .g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .g3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
    label.f { display: flex; flex-direction: column; gap: 4px; font-size: 12px; color: #495057; font-weight: 500; }

    /* ===== LOGIN SCREEN ===== */
    .login-card {
      position: relative; z-index: 10; width: 100%; max-width: 410px;
      background: #fff; border: 1px solid #e6e2ee; border-radius: 16px;
      box-shadow: 0 18px 48px rgba(58,45,84,0.12); overflow: hidden;
    }
    .login-head { padding: 28px 26px 22px; text-align: center; border-bottom: 1px solid #f1edf6; }
    .login-logo {
      width: 52px; height: 52px; border-radius: 14px; background: #6e3867; color: #fff;
      font-family: 'Plus Jakarta Sans', sans-serif; font-size: 22px; font-weight: 700;
      display: grid; place-items: center; margin: 0 auto 12px;
      box-shadow: 0 6px 16px rgba(110,56,103,0.28);
    }
    .login-body { padding: 22px 26px 26px; display: flex; flex-direction: column; gap: 13px; }
    .login-err { font-size: 12px; color: #991b1b; background: #fef2f2; border: 1px solid #fecaca; padding: 8px 11px; border-radius: 6px; }
    .login-btn {
      width: 100%; padding: 10px 14px; border: none; border-radius: 8px;
      background: #6e3867; color: #fff; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .login-btn:hover { background: #5b2d55; }
    .login-meta { padding-top: 12px; border-top: 1px solid #f1edf6; text-align: center; font-size: 11px; color: #6b627a; line-height: 1.6; }
    .btn-logout {
      background: transparent; border: 1px solid #f1c0c5; color: #dc3545;
      border-radius: 6px; padding: 5px 10px; font: inherit; font-size: 11px; font-weight: 600; cursor: pointer;
    }
    .btn-logout:hover { background: #fef2f2; }

    .toast { position: fixed; bottom: 20px; right: 20px; z-index: 90; background: #212529; color: #fff; padding: 10px 16px; border-radius: 6px; font-size: 12px; opacity: 0; pointer-events: none; transition: opacity 180ms; }
    .toast.show { opacity: 1; }
    .sig-wrap { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; padding: 28px 26px 24px; break-inside: avoid; }
    .sig-note { font-size: 11px; font-style: italic; color: #6c757d; }
    .sig-box { width: 240px; text-align: center; font-size: 12px; color: #212529; line-height: 1.5; margin-left: auto; }
    .sig-media { position: relative; height: 82px; display: flex; align-items: center; justify-content: center; margin: 2px 0; }
    .sig-stamp { position: absolute; left: -6px; top: -8px; width: 96px; height: 96px; object-fit: contain; pointer-events: none; }
    .sig-img { position: relative; z-index: 2; width: 160px; height: 54px; object-fit: contain; pointer-events: none; }
    .sig-name { font-weight: 700; text-decoration: underline; text-underline-offset: 4px; }
    @media print { .no-print { display: none !important; } .lte-content { padding: 0; } .card { border: none; box-shadow: none; } }
  </style>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"></script>
</head>
<body>

  <!-- ===== LOGIN TOKO BELLS ===== -->
  <div id="view-login" class="canvas" style="align-items:center;justify-content:center;padding:20px">
    <div class="band band-1"></div>
    <div class="band band-2"></div>
    <div class="band band-3"></div>
    <div class="login-card">
      <div class="login-head">
        <div class="login-logo">B</div>
        <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:20px;font-weight:700;color:#2c2638">Toko Bells</div>
        <div id="login-subtitle" style="font-size:11px;color:#6b627a;margin-top:4px;letter-spacing:0.04em"><?= appTitle ?></div>
      </div>
      <form class="login-body" onsubmit="doLogin(event)">
        <div id="login-err" class="login-err hidden"></div>
        <label class="f">Email Pengguna<input class="input" id="l-email" type="email" value="" placeholder="Pilih akun di bawah atau ketik email" required autocomplete="username" style="padding:9px 11px;border-radius:8px" /></label>
        <label class="f">Kata Sandi<input class="input" id="l-pass" type="password" placeholder="Masukkan kata sandi" required autocomplete="current-password" style="padding:9px 11px;border-radius:8px" /></label>
        <button class="login-btn" type="submit">Masuk ke Sistem &rarr;</button>
        <div class="login-meta" style="text-align:left">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <strong style="color:#2c2638;font-size:11px">Akun Terdaftar (User Management)</strong>
            <span style="color:#6b627a;font-size:11px">Sandi unik per akun</span>
          </div>
          <div id="login-accounts-list" style="max-height:168px;overflow-y:auto;border:1px solid #ece7f2;border-radius:8px;background:#fcfbfd"></div>
        </div>
      </form>
    </div>
  </div>

  <!-- ===== LAUNCHER ===== -->
  <div id="view-launcher" class="canvas hidden">
    <div class="band band-1"></div>
    <div class="band band-2"></div>
    <div class="band band-3"></div>
    <header class="launcher-header">
      <span class="brand-l">Toko Bells</span>
      <div class="user-chip">
        <span id="launcher-user-name">Aulia Miftah Az-Zahra</span>
        <div class="avatar-l" id="launcher-avatar">A</div>
        <button class="btn-logout" onclick="doLogout()">Keluar</button>
      </div>
    </header>
    <main class="launcher-main">
      <h1 class="title"><?= appTitle ?></h1>
      <p class="subtitle">Toko Bells · Pilih modul untuk membuka workspace terintegrasi</p>
      <div class="grid">
        <button class="tile-btn" onclick="openModuleView('inventory')">
          <span class="tile-box"><svg width="48" height="48" viewBox="0 0 64 64" fill="none"><polygon points="32,8 53,20 32,32 11,20" fill="#F29F3D"/><polygon points="11,20 32,32 32,56 11,44" fill="#A53F63"/><polygon points="32,32 53,20 53,44 32,56" fill="#6F3865"/><polygon points="32,8 42.5,14 21.5,26 11,20" fill="#F7C252"/><polygon points="11,20 21.5,26 21.5,50 11,44" fill="#E3594D"/><polygon points="21.5,26 32,32 32,56 21.5,50" fill="#8C3661"/></svg></span>
          <span class="tile-label">Inventory</span>
        </button>
        <button class="tile-btn" onclick="openModuleView('purchasing')">
          <span class="tile-box"><svg width="48" height="48" viewBox="0 0 64 64" fill="none"><path d="M23 23V18C23 13 27 9 32 9C37 9 41 13 41 18V23" stroke="#6F3865" stroke-width="4.5" stroke-linecap="round"/><rect x="13" y="21" width="38" height="33" rx="6" fill="#188C84"/><path d="M13 27C13 23.7 15.7 21 19 21H32V54H19C15.7 54 13 51.3 13 48V27Z" fill="#2BB5A7"/><path d="M26 40.5L30.5 45L39 36" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          <span class="tile-label">Purchasing</span>
        </button>
        <button class="tile-btn" onclick="openModuleView('sales')">
          <span class="tile-box"><svg width="48" height="48" viewBox="0 0 64 64" fill="none"><rect x="11" y="34" width="11" height="20" rx="2" fill="#70355F"/><rect x="21" y="25" width="11" height="29" rx="2" fill="#BD3B58"/><rect x="31" y="16" width="11" height="38" rx="2" fill="#EB7E3C"/><rect x="41" y="9" width="12" height="45" rx="2" fill="#F4C244"/></svg></span>
          <span class="tile-label">Sales</span>
        </button>
        <button class="tile-btn" onclick="openModuleView('fixed-asset')">
          <span class="tile-box"><svg width="48" height="48" viewBox="0 0 64 64" fill="none"><polygon points="32,10 54,22 10,22" fill="#3B5C8E"/><polygon points="32,10 54,22 32,22" fill="#29436C"/><rect x="14" y="22" width="36" height="4" fill="#5F86B8"/><rect x="15" y="28" width="7" height="19" rx="1.5" fill="#26A69A"/><rect x="28.5" y="28" width="7" height="19" rx="1.5" fill="#4672A8"/><rect x="42" y="28" width="7" height="19" rx="1.5" fill="#F29F3D"/><rect x="11" y="49" width="42" height="5.5" rx="2" fill="#3B5C8E"/></svg></span>
          <span class="tile-label">Fixed Asset</span>
        </button>
        <button class="tile-btn" onclick="openModuleView('accounting')">
          <span class="tile-box"><svg width="48" height="48" viewBox="0 0 64 64" fill="none"><circle cx="20" cy="20" r="9.5" fill="#F3BA3E"/><circle cx="44" cy="44" r="9.5" fill="#6E3B66"/><path d="M14 50L50 14" stroke="#139487" stroke-width="10" stroke-linecap="round"/><path d="M32 32L50 14" stroke="#24B7A8" stroke-width="10" stroke-linecap="round"/><circle cx="20" cy="20" r="3.4" fill="#FFFFFF"/><circle cx="44" cy="44" r="3.4" fill="#FFFFFF"/></svg></span>
          <span class="tile-label">Accounting</span>
        </button>
        <button class="tile-btn" onclick="openModuleView('hris-payroll')">
          <span class="tile-box"><svg width="48" height="48" viewBox="0 0 64 64" fill="none"><circle cx="19" cy="25" r="5.5" fill="#9E3C63"/><path d="M9.5 47C9.5 40.5 13.7 36 19 36C24.3 36 28.5 40.5 28.5 47H9.5Z" fill="#873157"/><circle cx="45" cy="25" r="5.5" fill="#F2AE3D"/><path d="M35.5 47C35.5 40.5 39.7 36 45 36C50.3 36 54.5 40.5 54.5 47H35.5Z" fill="#1AA094"/><circle cx="32" cy="21" r="6.5" fill="#DF5348"/><path d="M21 48C21 39.8 25.9 33.5 32 33.5C38.1 33.5 43 39.8 43 48H21Z" fill="#EE7E39"/><rect x="24" y="47" width="16" height="4" rx="2" fill="#6E3B66"/></svg></span>
          <span class="tile-label">HRIS / Payroll</span>
        </button>
        <button class="tile-btn" onclick="openModuleView('user-management')">
          <span class="tile-box"><svg width="48" height="48" viewBox="0 0 64 64" fill="none"><polygon points="32,8 52,19.5 52,44.5 32,56 12,44.5 12,19.5" fill="#6E3867"/><polygon points="32,8 52,19.5 52,32 32,32" fill="#8C4879"/><polygon points="52,32 52,44.5 32,56 32,32" fill="#EA7B36"/><polygon points="12,32 32,32 32,56 12,44.5" fill="#9E3B60"/><polygon points="32,20 42.5,26 42.5,38 32,44 21.5,38 21.5,26" fill="#FFFFFF"/><circle cx="32" cy="29.5" r="4" fill="#F4C244"/><path d="M25.5 39C26.5 35.8 29 34 32 34C35 34 37.5 35.8 38.5 39" fill="#6E3867"/></svg></span>
          <span class="tile-label">User Management</span>
        </button>
      </div>
    </main>
  </div>

  <!-- ===== ADMINLTE 4 PURCHASING WORKSPACE ===== -->
  <div id="view-purchasing" class="lte-shell hidden">
    <aside id="lte-sidebar" class="lte-sidebar no-print">
      <button class="lte-brand" onclick="navPage('dashboard')">
        <span class="lte-brand-badge">B</span>
        <span style="line-height:1.2"><strong>Toko Bells</strong><br/><span style="font-size:10px;color:#adb5bd;font-weight:400">Modul Purchasing</span></span>
      </button>
      <div class="lte-filter">
        <input id="menu-filter" type="text" placeholder="Filter menu..." oninput="renderSidebar()" />
      </div>
      <nav id="lte-nav" class="lte-nav"></nav>
    </aside>

    <div class="lte-main">
      <header class="lte-topbar no-print">
        <div class="topbar-left">
          <button class="btn-icon" onclick="toggleSidebar()" title="Menu">&#9776;</button>
          <button class="btn-top-link" onclick="backToLauncher()">&larr; Semua Modul</button>
        </div>
        <div class="user-chip">
          <span id="top-user-name" style="font-size:12px;color:#495057">Aulia Miftah Az-Zahra</span>
          <span id="top-avatar" style="width:30px;height:30px;border-radius:999px;background:#343a40;color:#fff;display:grid;place-items:center;font-weight:700;font-size:12px">A</span>
          <button class="btn-logout" onclick="doLogout()">Keluar</button>
        </div>
      </header>

      <main class="lte-content">
        <div class="page-head no-print">
          <h1 id="page-title">Dashboard</h1>
          <div class="crumb"><button onclick="navPage('dashboard')">Home</button> / Purchasing / <span id="page-crumb">Dashboard</span></div>
        </div>
        <div id="page-body"></div>
      </main>
    </div>
  </div>

` + GAS_MODULE_SHELL_HTML + `
  <div id="modal-root"></div>
  <div id="toast" class="toast no-print"></div>

  <script>
    var GAS_ACTIVE = '<?= activeUser ?>';
    var OWNER_EMAIL = 'auliamiftahazzahra966@gmail.com';
    var OWNER_NAME = 'Aulia Miftah Az-Zahra';
    var DEMO_PASS = 'bells123';
    var AUTH_KEY = 'erp_gas_toko_bells_auth_v1';
    var CURRENT_USER = (GAS_ACTIVE && GAS_ACTIVE.indexOf('@') > -1) ? GAS_ACTIVE : OWNER_EMAIL;
    var CURRENT_USER_NAME = OWNER_NAME;
    var STORAGE_KEY = 'erp_gas_toko_bells_v7';
    var activePage = 'dashboard';
    var expanded = { master: true, transaksi: true, laporan: false, pengaturan: false };
    var tblQuery = '';
    var grpStatusFilter = 'ALL';
    var supGroupFilter = 'ALL';
    var prodCatFilter = 'ALL';
    var repFrom = '2026-07-01';
    var repTo = '2026-12-31';
    var repSup = 'ALL';

    var TB_CATS = [
      { c: 'Aksesori rambut', s: ['Kunciran rambut','Ikat rambut','Jepitan rambut','Aksesori rambut lainnya'] },
      { c: 'Perlengkapan sekolah', s: ['Alat tulis','Perlengkapan belajar','Aksesori sekolah'] },
      { c: 'Perlengkapan ulang tahun', s: ['Dekorasi ulang tahun','Perlengkapan pesta','Aksesori kue ulang tahun'] },
      { c: 'Perlengkapan kado', s: ['Kotak kado','Bungkus kado','Pita dan hiasan hadiah'] },
      { c: 'Tumbler', s: ['Tumbler berbagai model','Aksesori tumbler'] },
      { c: 'Mainan', s: ['Berbagai jenis mainan anak'] },
      { c: 'Skincare', s: ['Produk perawatan kulit'] }
    ];

    var MENU = [
      { id: 'master', label: 'Master', items: [
        { k: 'kelompok-pemasok', l: 'Kelompok pemasok' },
        { k: 'data-pemasok', l: 'Data pemasok' },
        { k: 'data-produk', l: 'Data produk' }
      ]},
      { id: 'transaksi', label: 'Transaksi', items: [
        { k: 'pesanan-pembelian', l: 'Pesanan pembelian' },
        { k: 'penerimaan-barang', l: 'Penerimaan barang' },
        { k: 'retur-pembelian', l: 'Retur pembelian' }
      ]},
      { id: 'laporan', label: 'Laporan', items: [
        { k: 'lap-pemasok', l: 'Laporan data pemasok' },
        { k: 'lap-po-periode', l: 'Laporan PO per-periode' },
        { k: 'lap-po-pemasok', l: 'Laporan PO per-pemasok' },
        { k: 'lap-terima-periode', l: 'Laporan penerimaan per-periode' },
        { k: 'lap-terima-pemasok', l: 'Laporan penerimaan per-pemasok' },
        { k: 'lap-retur-periode', l: 'Laporan retur per-periode' }
      ]},
      { id: 'pengaturan', label: 'Pengaturan', items: [
        { k: 'identitas-perusahaan', l: 'Identitas perusahaan' }
      ]}
    ];

    var TITLES = {
      'dashboard': 'Dashboard',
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
      'identitas-perusahaan': 'Identitas Perusahaan'
    };

    var DEFAULT_DATA = {
      groups: [
        { id: 'grp-1', code: 'KLP001', name: 'Distributor', status: 'Aktif', createdBy: OWNER_EMAIL, updatedBy: '-', description: 'Distributor aksesori rambut dan pernak-pernik toko.' },
        { id: 'grp-2', code: 'KLP002', name: 'Supplier Utama', status: 'Aktif', createdBy: OWNER_EMAIL, updatedBy: OWNER_EMAIL, description: 'Pemasok utama perlengkapan sekolah dan alat tulis.' },
        { id: 'grp-3', code: 'KLP003', name: 'Agen', status: 'Aktif', createdBy: OWNER_EMAIL, updatedBy: '-', description: 'Agen resmi produk skincare dan perawatan kulit.' },
        { id: 'grp-4', code: 'KLP004', name: 'Grosir', status: 'Aktif', createdBy: OWNER_EMAIL, updatedBy: OWNER_EMAIL, description: 'Grosir perlengkapan ulang tahun, pesta, dan kado.' },
        { id: 'grp-5', code: 'KLP005', name: 'Importir', status: 'Aktif', createdBy: OWNER_EMAIL, updatedBy: '-', description: 'Importir tumbler berbagai model dan mainan anak.' },
        { id: 'grp-6', code: 'KLP006', name: 'Produsen Lokal', status: 'Aktif', createdBy: OWNER_EMAIL, updatedBy: '-', description: 'Pengrajin lokal aksesori rambut dan kotak kado.' },
        { id: 'grp-7', code: 'KLP007', name: 'Reseller Resmi', status: 'Aktif', createdBy: OWNER_EMAIL, updatedBy: '-', description: 'Reseller resmi dekorasi dan perlengkapan pesta.' }
      ],
      groupLogs: [
        { id: 'log-9', timestamp: '19-12-2026 16:12:40', user: OWNER_EMAIL, action: 'BUAT', code: 'KLP007', groupName: 'Reseller Resmi', status: 'Aktif', note: 'Data kelompok pemasok baru dibuat.' },
        { id: 'log-8', timestamp: '19-12-2026 16:10:15', user: OWNER_EMAIL, action: 'UBAH', code: 'KLP004', groupName: 'Grosir', status: 'Aktif', note: 'Data kelompok pemasok diperbarui.' },
        { id: 'log-7', timestamp: '19-12-2026 16:08:22', user: OWNER_EMAIL, action: 'BUAT', code: 'KLP006', groupName: 'Produsen Lokal', status: 'Aktif', note: 'Data kelompok pemasok baru dibuat.' },
        { id: 'log-6', timestamp: '19-12-2026 16:05:51', user: OWNER_EMAIL, action: 'BUAT', code: 'KLP005', groupName: 'Importir', status: 'Aktif', note: 'Data kelompok pemasok baru dibuat.' },
        { id: 'log-5', timestamp: '19-12-2026 16:04:04', user: OWNER_EMAIL, action: 'BUAT', code: 'KLP004', groupName: 'Grosir', status: 'Aktif', note: 'Data kelompok pemasok baru dibuat.' },
        { id: 'log-4', timestamp: '19-12-2026 16:03:38', user: OWNER_EMAIL, action: 'UBAH', code: 'KLP002', groupName: 'Supplier Utama', status: 'Aktif', note: 'Data kelompok pemasok diperbarui.' },
        { id: 'log-3', timestamp: '18-12-2026 14:21:10', user: OWNER_EMAIL, action: 'BUAT', code: 'KLP003', groupName: 'Agen', status: 'Aktif', note: 'Data kelompok pemasok baru dibuat.' },
        { id: 'log-2', timestamp: '18-12-2026 14:18:45', user: OWNER_EMAIL, action: 'BUAT', code: 'KLP002', groupName: 'Supplier Utama', status: 'Aktif', note: 'Data kelompok pemasok baru dibuat.' },
        { id: 'log-1', timestamp: '18-12-2026 14:15:02', user: OWNER_EMAIL, action: 'BUAT', code: 'KLP001', groupName: 'Distributor', status: 'Aktif', note: 'Data kelompok pemasok baru dibuat.' }
      ],
      products: [
        { id: 'prd-1', sku: 'TB-AR-001', name: 'Kunciran Rambut Scrunchie Satin', category: 'Aksesori rambut', subcategory: 'Kunciran rambut', unit: 'Pcs', buyPrice: 4500, sellPrice: 10000, stock: 180, status: 'Aktif' },
        { id: 'prd-2', sku: 'TB-AR-002', name: 'Kunciran Rambut Pita Velvet', category: 'Aksesori rambut', subcategory: 'Kunciran rambut', unit: 'Pcs', buyPrice: 6500, sellPrice: 14000, stock: 140, status: 'Aktif' },
        { id: 'prd-3', sku: 'TB-AR-003', name: 'Ikat Rambut Karet Jepang Isi 50', category: 'Aksesori rambut', subcategory: 'Ikat rambut', unit: 'Pack', buyPrice: 6000, sellPrice: 12000, stock: 120, status: 'Aktif' },
        { id: 'prd-4', sku: 'TB-AR-004', name: 'Ikat Rambut Donat Spiral Warna', category: 'Aksesori rambut', subcategory: 'Ikat rambut', unit: 'Set', buyPrice: 8000, sellPrice: 16000, stock: 95, status: 'Aktif' },
        { id: 'prd-5', sku: 'TB-AR-005', name: 'Jepitan Rambut Jedai Mutiara Pastel', category: 'Aksesori rambut', subcategory: 'Jepitan rambut', unit: 'Pcs', buyPrice: 7500, sellPrice: 15000, stock: 150, status: 'Aktif' },
        { id: 'prd-6', sku: 'TB-AR-006', name: 'Jepit Bebek Korea Motif Akrilik', category: 'Aksesori rambut', subcategory: 'Jepitan rambut', unit: 'Set', buyPrice: 9500, sellPrice: 19000, stock: 110, status: 'Aktif' },
        { id: 'prd-7', sku: 'TB-AR-007', name: 'Bando Kain Pita Polkadot', category: 'Aksesori rambut', subcategory: 'Aksesori rambut lainnya', unit: 'Pcs', buyPrice: 9000, sellPrice: 18000, stock: 75, status: 'Aktif' },
        { id: 'prd-8', sku: 'TB-AR-008', name: 'Sirkam Rambut Hias Bunga Mini', category: 'Aksesori rambut', subcategory: 'Aksesori rambut lainnya', unit: 'Pcs', buyPrice: 11000, sellPrice: 22000, stock: 60, status: 'Aktif' },
        { id: 'prd-9', sku: 'TB-PS-001', name: 'Set Pulpen Gel Warna Pastel (6 pcs)', category: 'Perlengkapan sekolah', subcategory: 'Alat tulis', unit: 'Set', buyPrice: 14000, sellPrice: 25000, stock: 95, status: 'Aktif' },
        { id: 'prd-10', sku: 'TB-PS-002', name: 'Pensil Mekanik & Penghapus Set', category: 'Perlengkapan sekolah', subcategory: 'Alat tulis', unit: 'Set', buyPrice: 10500, sellPrice: 20000, stock: 88, status: 'Aktif' },
        { id: 'prd-11', sku: 'TB-PS-003', name: 'Buku Catatan Binder A5 Grid', category: 'Perlengkapan sekolah', subcategory: 'Perlengkapan belajar', unit: 'Pcs', buyPrice: 18000, sellPrice: 32000, stock: 64, status: 'Aktif' },
        { id: 'prd-12', sku: 'TB-PS-004', name: 'Sticky Notes Pastel 4 Warna', category: 'Perlengkapan sekolah', subcategory: 'Perlengkapan belajar', unit: 'Pack', buyPrice: 7000, sellPrice: 14000, stock: 130, status: 'Aktif' },
        { id: 'prd-13', sku: 'TB-PS-005', name: 'Kotak Pensil Kanvas Estetik', category: 'Perlengkapan sekolah', subcategory: 'Aksesori sekolah', unit: 'Pcs', buyPrice: 16500, sellPrice: 29000, stock: 58, status: 'Aktif' },
        { id: 'prd-14', sku: 'TB-PS-006', name: 'Gantungan Kunci Tas Karakter', category: 'Perlengkapan sekolah', subcategory: 'Aksesori sekolah', unit: 'Pcs', buyPrice: 8500, sellPrice: 17000, stock: 104, status: 'Aktif' },
        { id: 'prd-15', sku: 'TB-PU-001', name: 'Set Balon Foil & Banner Happy Birthday', category: 'Perlengkapan ulang tahun', subcategory: 'Dekorasi ulang tahun', unit: 'Set', buyPrice: 22000, sellPrice: 39000, stock: 50, status: 'Aktif' },
        { id: 'prd-16', sku: 'TB-PU-002', name: 'Tirai Foil Metalik Backdrop', category: 'Perlengkapan ulang tahun', subcategory: 'Dekorasi ulang tahun', unit: 'Pcs', buyPrice: 11500, sellPrice: 22000, stock: 85, status: 'Aktif' },
        { id: 'prd-17', sku: 'TB-PU-003', name: 'Piring & Topi Pesta Kertas Isi 10', category: 'Perlengkapan ulang tahun', subcategory: 'Perlengkapan pesta', unit: 'Pack', buyPrice: 15000, sellPrice: 28000, stock: 70, status: 'Aktif' },
        { id: 'prd-18', sku: 'TB-PU-004', name: 'Confetti Popper Pesta Warna', category: 'Perlengkapan ulang tahun', subcategory: 'Perlengkapan pesta', unit: 'Pcs', buyPrice: 9000, sellPrice: 18000, stock: 92, status: 'Aktif' },
        { id: 'prd-19', sku: 'TB-PU-005', name: 'Lilin Spiral & Cake Topper Akrilik', category: 'Perlengkapan ulang tahun', subcategory: 'Aksesori kue ulang tahun', unit: 'Set', buyPrice: 8500, sellPrice: 16000, stock: 110, status: 'Aktif' },
        { id: 'prd-20', sku: 'TB-PK-001', name: 'Kotak Kado Hardbox Magnet Sedang', category: 'Perlengkapan kado', subcategory: 'Kotak kado', unit: 'Pcs', buyPrice: 17000, sellPrice: 30000, stock: 80, status: 'Aktif' },
        { id: 'prd-21', sku: 'TB-PK-002', name: 'Kotak Kado Kraft Lipat Besar', category: 'Perlengkapan kado', subcategory: 'Kotak kado', unit: 'Pcs', buyPrice: 11000, sellPrice: 21000, stock: 96, status: 'Aktif' },
        { id: 'prd-22', sku: 'TB-PK-003', name: 'Kertas Bungkus Kado Motif Floral', category: 'Perlengkapan kado', subcategory: 'Bungkus kado', unit: 'Lembar', buyPrice: 2500, sellPrice: 5000, stock: 240, status: 'Aktif' },
        { id: 'prd-23', sku: 'TB-PK-004', name: 'Tas Kado Paper Bag Estetik', category: 'Perlengkapan kado', subcategory: 'Bungkus kado', unit: 'Pcs', buyPrice: 6000, sellPrice: 12000, stock: 150, status: 'Aktif' },
        { id: 'prd-24', sku: 'TB-PK-005', name: 'Pita Satin Roll 2.5cm + Hang Tag', category: 'Perlengkapan kado', subcategory: 'Pita dan hiasan hadiah', unit: 'Roll', buyPrice: 6500, sellPrice: 13000, stock: 130, status: 'Aktif' },
        { id: 'prd-25', sku: 'TB-TM-001', name: 'Tumbler Stainless Insulated 500ml', category: 'Tumbler', subcategory: 'Tumbler berbagai model', unit: 'Pcs', buyPrice: 48000, sellPrice: 85000, stock: 45, status: 'Aktif' },
        { id: 'prd-26', sku: 'TB-TM-002', name: 'Tumbler Sedotan Pastel 750ml', category: 'Tumbler', subcategory: 'Tumbler berbagai model', unit: 'Pcs', buyPrice: 36000, sellPrice: 65000, stock: 52, status: 'Aktif' },
        { id: 'prd-27', sku: 'TB-TM-003', name: 'Sedotan Silikon & Strap Botol Tumbler', category: 'Tumbler', subcategory: 'Aksesori tumbler', unit: 'Set', buyPrice: 9500, sellPrice: 18000, stock: 90, status: 'Aktif' },
        { id: 'prd-28', sku: 'TB-MN-001', name: 'Mainan Blok Susun Edukasi Anak 120 pcs', category: 'Mainan', subcategory: 'Berbagai jenis mainan anak', unit: 'Box', buyPrice: 34000, sellPrice: 59000, stock: 42, status: 'Aktif' },
        { id: 'prd-29', sku: 'TB-MN-002', name: 'Boneka Plush Mini Keychain Karakter', category: 'Mainan', subcategory: 'Berbagai jenis mainan anak', unit: 'Pcs', buyPrice: 13500, sellPrice: 25000, stock: 86, status: 'Aktif' },
        { id: 'prd-30', sku: 'TB-MN-003', name: 'Puzzle Kayu Huruf & Angka Anak', category: 'Mainan', subcategory: 'Berbagai jenis mainan anak', unit: 'Set', buyPrice: 21000, sellPrice: 38000, stock: 48, status: 'Aktif' },
        { id: 'prd-31', sku: 'TB-SK-001', name: 'Sheet Mask Hydrating Aloe Vera', category: 'Skincare', subcategory: 'Produk perawatan kulit', unit: 'Pcs', buyPrice: 7000, sellPrice: 14000, stock: 160, status: 'Aktif' },
        { id: 'prd-32', sku: 'TB-SK-002', name: 'Lip Balm Moisturizing Berry 4g', category: 'Skincare', subcategory: 'Produk perawatan kulit', unit: 'Pcs', buyPrice: 12000, sellPrice: 22000, stock: 74, status: 'Aktif' },
        { id: 'prd-33', sku: 'TB-SK-003', name: 'Micellar Water Gentle 100ml', category: 'Skincare', subcategory: 'Produk perawatan kulit', unit: 'Botol', buyPrice: 18500, sellPrice: 34000, stock: 66, status: 'Aktif' },
        { id: 'prd-34', sku: 'TB-SK-004', name: 'Sunscreen Gel SPF 50+ 40ml', category: 'Skincare', subcategory: 'Produk perawatan kulit', unit: 'Tube', buyPrice: 28000, sellPrice: 49000, stock: 54, status: 'Aktif' }
      ],
      suppliers: [
        { id: 'sup-1', code: 'SUP-001', groupId: 'grp-1', name: 'PT Cantika Aksesori Nusantara', pic: 'Siti Aminah', phone: '021-5550182', email: 'order@cantikaaksesori.co.id', address: 'Pasar Pagi Mangga Dua Lt. 2, Jakarta Utara', paymentTerms: 'NET 14' },
        { id: 'sup-2', code: 'SUP-002', groupId: 'grp-2', name: 'CV Pelajar Ceria Stationery', pic: 'Budi Santoso', phone: '022-4219830', email: 'sales@pelajarceria.id', address: 'Jl. Otto Iskandardinata No. 41, Bandung', paymentTerms: 'NET 30' },
        { id: 'sup-3', code: 'SUP-003', groupId: 'grp-4', name: 'Grosir Pesta & Kado Cemerlang', pic: 'Rina Marlina', phone: '031-8432190', email: 'grosir@pestacemerlang.co.id', address: 'Jl. Kembang Jepun No. 12, Surabaya', paymentTerms: 'COD' },
        { id: 'sup-4', code: 'SUP-004', groupId: 'grp-5', name: 'PT Prima Tumbler & Giftware', pic: 'Hendra Wijaya', phone: '021-7290411', email: 'hendra@primatumbler.co.id', address: 'Kawasan Kosambi Blok C4, Tangerang', paymentTerms: 'NET 30' },
        { id: 'sup-5', code: 'SUP-005', groupId: 'grp-3', name: 'PT Glow Beauty Distribusi', pic: 'Nadia Putri', phone: '021-8892041', email: 'partner@glowbeauty.co.id', address: 'Jl. Raya Kalimalang No. 88, Bekasi', paymentTerms: 'NET 14' },
        { id: 'sup-6', code: 'SUP-006', groupId: 'grp-6', name: 'Rumah Pita & Scrunchie Bandung', pic: 'Dina Lestari', phone: '022-7561920', email: 'hello@rumahpita.id', address: 'Jl. Cibaduyut Lama No. 19, Bandung', paymentTerms: 'NET 7' },
        { id: 'sup-7', code: 'SUP-007', groupId: 'grp-5', name: 'CV Dunia Mainan Anak Ceria', pic: 'Agus Setiawan', phone: '021-6401198', email: 'sales@duniamainan.co.id', address: 'Jl. Pintu Kecil No. 55, Jakarta Barat', paymentTerms: 'NET 30' },
        { id: 'sup-8', code: 'SUP-008', groupId: 'grp-6', name: 'UD Kemas Cantik Hardbox', pic: 'Fitri Handayani', phone: '024-3548821', email: 'order@kemascantik.id', address: 'Jl. Pandanaran No. 32, Semarang', paymentTerms: 'NET 14' },
        { id: 'sup-9', code: 'SUP-009', groupId: 'grp-7', name: 'Toko Grosir Balon & Party Jogja', pic: 'Rama Pratama', phone: '0274-512098', email: 'partyjogja@gmail.com', address: 'Jl. Malioboro Selatan No. 7, Yogyakarta', paymentTerms: 'COD' },
        { id: 'sup-10', code: 'SUP-010', groupId: 'grp-3', name: 'PT Pesona Kulit Sehat', pic: 'Maya Kusuma', phone: '021-7992310', email: 'distribusi@pesonakulit.co.id', address: 'Jl. TB Simatupang No. 14, Jakarta Selatan', paymentTerms: 'NET 30' }
      ],
      pos: [
        { id: 'po-1', number: 'PO-2026-001', date: '2026-07-08', supplierId: 'sup-1', supplierName: 'PT Cantika Aksesori Nusantara', items: [{ itemName: 'Kunciran Rambut Scrunchie Satin', qty: 300, unit: 'Pcs', unitPrice: 4500 }, { itemName: 'Jepitan Rambut Jedai Mutiara Pastel', qty: 200, unit: 'Pcs', unitPrice: 7500 }], applyPpn: true, status: 'Lunas', expectedDate: '2026-07-12', notes: '' },
        { id: 'po-2', number: 'PO-2026-002', date: '2026-07-22', supplierId: 'sup-6', supplierName: 'Rumah Pita & Scrunchie Bandung', items: [{ itemName: 'Kunciran Rambut Pita Velvet', qty: 180, unit: 'Pcs', unitPrice: 6500 }, { itemName: 'Bando Kain Pita Polkadot', qty: 100, unit: 'Pcs', unitPrice: 9000 }], applyPpn: false, status: 'Diterima', expectedDate: '2026-07-26', notes: '' },
        { id: 'po-3', number: 'PO-2026-003', date: '2026-08-06', supplierId: 'sup-2', supplierName: 'CV Pelajar Ceria Stationery', items: [{ itemName: 'Set Pulpen Gel Warna Pastel (6 pcs)', qty: 150, unit: 'Set', unitPrice: 14000 }, { itemName: 'Buku Catatan Binder A5 Grid', qty: 120, unit: 'Pcs', unitPrice: 18000 }], applyPpn: true, status: 'Lunas', expectedDate: '2026-08-11', notes: '' },
        { id: 'po-4', number: 'PO-2026-004', date: '2026-08-21', supplierId: 'sup-8', supplierName: 'UD Kemas Cantik Hardbox', items: [{ itemName: 'Kotak Kado Hardbox Magnet Sedang', qty: 120, unit: 'Pcs', unitPrice: 17000 }, { itemName: 'Kotak Kado Kraft Lipat Besar', qty: 150, unit: 'Pcs', unitPrice: 11000 }], applyPpn: false, status: 'Diterima', expectedDate: '2026-08-25', notes: '' },
        { id: 'po-5', number: 'PO-2026-005', date: '2026-09-10', supplierId: 'sup-3', supplierName: 'Grosir Pesta & Kado Cemerlang', items: [{ itemName: 'Set Balon Foil & Banner Happy Birthday', qty: 100, unit: 'Set', unitPrice: 22000 }, { itemName: 'Piring & Topi Pesta Kertas Isi 10', qty: 120, unit: 'Pack', unitPrice: 15000 }], applyPpn: false, status: 'Lunas', expectedDate: '2026-09-14', notes: '' },
        { id: 'po-6', number: 'PO-2026-006', date: '2026-09-25', supplierId: 'sup-9', supplierName: 'Toko Grosir Balon & Party Jogja', items: [{ itemName: 'Tirai Foil Metalik Backdrop', qty: 120, unit: 'Pcs', unitPrice: 11500 }, { itemName: 'Lilin Spiral & Cake Topper Akrilik', qty: 160, unit: 'Set', unitPrice: 8500 }], applyPpn: false, status: 'Diterima', expectedDate: '2026-09-29', notes: '' },
        { id: 'po-7', number: 'PO-2026-007', date: '2026-10-08', supplierId: 'sup-4', supplierName: 'PT Prima Tumbler & Giftware', items: [{ itemName: 'Tumbler Stainless Insulated 500ml', qty: 100, unit: 'Pcs', unitPrice: 48000 }, { itemName: 'Sedotan Silikon & Strap Botol Tumbler', qty: 100, unit: 'Set', unitPrice: 9500 }], applyPpn: true, status: 'Diterima', expectedDate: '2026-10-12', notes: '' },
        { id: 'po-8', number: 'PO-2026-008', date: '2026-10-24', supplierId: 'sup-7', supplierName: 'CV Dunia Mainan Anak Ceria', items: [{ itemName: 'Mainan Blok Susun Edukasi Anak 120 pcs', qty: 75, unit: 'Box', unitPrice: 34000 }, { itemName: 'Puzzle Kayu Huruf & Angka Anak', qty: 80, unit: 'Set', unitPrice: 21000 }], applyPpn: true, status: 'Diterima', expectedDate: '2026-10-28', notes: '' },
        { id: 'po-9', number: 'PO-2026-009', date: '2026-11-11', supplierId: 'sup-5', supplierName: 'PT Glow Beauty Distribusi', items: [{ itemName: 'Sheet Mask Hydrating Aloe Vera', qty: 250, unit: 'Pcs', unitPrice: 7000 }, { itemName: 'Lip Balm Moisturizing Berry 4g', qty: 120, unit: 'Pcs', unitPrice: 12000 }], applyPpn: true, status: 'Diterima', expectedDate: '2026-11-15', notes: '' },
        { id: 'po-10', number: 'PO-2026-010', date: '2026-11-26', supplierId: 'sup-10', supplierName: 'PT Pesona Kulit Sehat', items: [{ itemName: 'Micellar Water Gentle 100ml', qty: 100, unit: 'Botol', unitPrice: 18500 }, { itemName: 'Sunscreen Gel SPF 50+ 40ml', qty: 80, unit: 'Tube', unitPrice: 28000 }], applyPpn: true, status: 'Diterima', expectedDate: '2026-11-30', notes: '' },
        { id: 'po-11', number: 'PO-2026-011', date: '2026-12-10', supplierId: 'sup-4', supplierName: 'PT Prima Tumbler & Giftware', items: [{ itemName: 'Tumbler Sedotan Pastel 750ml', qty: 80, unit: 'Pcs', unitPrice: 36000 }], applyPpn: true, status: 'Dipesan', expectedDate: '2026-12-23', notes: '' },
        { id: 'po-12', number: 'PO-2026-012', date: '2026-12-18', supplierId: 'sup-2', supplierName: 'CV Pelajar Ceria Stationery', items: [{ itemName: 'Kotak Pensil Kanvas Estetik', qty: 90, unit: 'Pcs', unitPrice: 16500 }, { itemName: 'Sticky Notes Pastel 4 Warna', qty: 150, unit: 'Pack', unitPrice: 7000 }], applyPpn: true, status: 'Draft', expectedDate: '2026-12-27', notes: '' }
      ],
      receipts: [
        { id: 'grn-1', number: 'PB-2026-001', date: '2026-07-12', poId: 'po-1', poNumber: 'PO-2026-001', supplierId: 'sup-1', supplierName: 'PT Cantika Aksesori Nusantara', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME, items: [{ itemName: 'Kunciran Rambut Scrunchie Satin', qtyReceived: 300, unit: 'Pcs', unitPrice: 4500 }, { itemName: 'Jepitan Rambut Jedai Mutiara Pastel', qtyReceived: 200, unit: 'Pcs', unitPrice: 7500 }], notes: 'Barang lengkap dan rapi.' },
        { id: 'grn-2', number: 'PB-2026-002', date: '2026-07-26', poId: 'po-2', poNumber: 'PO-2026-002', supplierId: 'sup-6', supplierName: 'Rumah Pita & Scrunchie Bandung', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME, items: [{ itemName: 'Kunciran Rambut Pita Velvet', qtyReceived: 180, unit: 'Pcs', unitPrice: 6500 }, { itemName: 'Bando Kain Pita Polkadot', qtyReceived: 100, unit: 'Pcs', unitPrice: 9000 }], notes: 'Warna sesuai pesanan.' },
        { id: 'grn-3', number: 'PB-2026-003', date: '2026-08-11', poId: 'po-3', poNumber: 'PO-2026-003', supplierId: 'sup-2', supplierName: 'CV Pelajar Ceria Stationery', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME, items: [{ itemName: 'Set Pulpen Gel Warna Pastel (6 pcs)', qtyReceived: 150, unit: 'Set', unitPrice: 14000 }, { itemName: 'Buku Catatan Binder A5 Grid', qtyReceived: 120, unit: 'Pcs', unitPrice: 18000 }], notes: 'Sesuai surat jalan.' },
        { id: 'grn-4', number: 'PB-2026-004', date: '2026-08-25', poId: 'po-4', poNumber: 'PO-2026-004', supplierId: 'sup-8', supplierName: 'UD Kemas Cantik Hardbox', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME, items: [{ itemName: 'Kotak Kado Hardbox Magnet Sedang', qtyReceived: 120, unit: 'Pcs', unitPrice: 17000 }, { itemName: 'Kotak Kado Kraft Lipat Besar', qtyReceived: 150, unit: 'Pcs', unitPrice: 11000 }], notes: '4 pcs kotak kraft terlipat.' },
        { id: 'grn-5', number: 'PB-2026-005', date: '2026-09-14', poId: 'po-5', poNumber: 'PO-2026-005', supplierId: 'sup-3', supplierName: 'Grosir Pesta & Kado Cemerlang', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME, items: [{ itemName: 'Set Balon Foil & Banner Happy Birthday', qtyReceived: 100, unit: 'Set', unitPrice: 22000 }, { itemName: 'Piring & Topi Pesta Kertas Isi 10', qtyReceived: 120, unit: 'Pack', unitPrice: 15000 }], notes: 'Diterima lengkap.' },
        { id: 'grn-6', number: 'PB-2026-006', date: '2026-09-29', poId: 'po-6', poNumber: 'PO-2026-006', supplierId: 'sup-9', supplierName: 'Toko Grosir Balon & Party Jogja', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME, items: [{ itemName: 'Tirai Foil Metalik Backdrop', qtyReceived: 120, unit: 'Pcs', unitPrice: 11500 }, { itemName: 'Lilin Spiral & Cake Topper Akrilik', qtyReceived: 160, unit: 'Set', unitPrice: 8500 }], notes: '5 set lilin patah.' },
        { id: 'grn-7', number: 'PB-2026-007', date: '2026-10-12', poId: 'po-7', poNumber: 'PO-2026-007', supplierId: 'sup-4', supplierName: 'PT Prima Tumbler & Giftware', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME, items: [{ itemName: 'Tumbler Stainless Insulated 500ml', qtyReceived: 100, unit: 'Pcs', unitPrice: 48000 }, { itemName: 'Sedotan Silikon & Strap Botol Tumbler', qtyReceived: 100, unit: 'Set', unitPrice: 9500 }], notes: '3 pcs tumbler tergores.' },
        { id: 'grn-8', number: 'PB-2026-008', date: '2026-10-28', poId: 'po-8', poNumber: 'PO-2026-008', supplierId: 'sup-7', supplierName: 'CV Dunia Mainan Anak Ceria', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME, items: [{ itemName: 'Mainan Blok Susun Edukasi Anak 120 pcs', qtyReceived: 75, unit: 'Box', unitPrice: 34000 }, { itemName: 'Puzzle Kayu Huruf & Angka Anak', qtyReceived: 80, unit: 'Set', unitPrice: 21000 }], notes: '2 box mainan penyok.' },
        { id: 'grn-9', number: 'PB-2026-009', date: '2026-11-15', poId: 'po-9', poNumber: 'PO-2026-009', supplierId: 'sup-5', supplierName: 'PT Glow Beauty Distribusi', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME, items: [{ itemName: 'Sheet Mask Hydrating Aloe Vera', qtyReceived: 250, unit: 'Pcs', unitPrice: 7000 }, { itemName: 'Lip Balm Moisturizing Berry 4g', qtyReceived: 120, unit: 'Pcs', unitPrice: 12000 }], notes: 'BPOM & exp date sesuai.' },
        { id: 'grn-10', number: 'PB-2026-010', date: '2026-12-01', poId: 'po-10', poNumber: 'PO-2026-010', supplierId: 'sup-10', supplierName: 'PT Pesona Kulit Sehat', warehouse: 'Gudang Toko Bells', receiver: OWNER_NAME, items: [{ itemName: 'Micellar Water Gentle 100ml', qtyReceived: 100, unit: 'Botol', unitPrice: 18500 }, { itemName: 'Sunscreen Gel SPF 50+ 40ml', qtyReceived: 80, unit: 'Tube', unitPrice: 28000 }], notes: '2 botol segel kurang rapat.' }
      ],
      returns: [
        { id: 'ret-1', number: 'RT-2026-001', date: '2026-08-27', receiptId: 'grn-4', receiptNumber: 'PB-2026-004', poNumber: 'PO-2026-004', supplierId: 'sup-8', supplierName: 'UD Kemas Cantik Hardbox', itemName: 'Kotak Kado Kraft Lipat Besar', qty: 4, unit: 'Pcs', unitPrice: 11000, reason: 'Sudut kotak penyok saat ekspedisi', status: 'Selesai' },
        { id: 'ret-2', number: 'RT-2026-002', date: '2026-10-01', receiptId: 'grn-6', receiptNumber: 'PB-2026-006', poNumber: 'PO-2026-006', supplierId: 'sup-9', supplierName: 'Toko Grosir Balon & Party Jogja', itemName: 'Lilin Spiral & Cake Topper Akrilik', qty: 5, unit: 'Set', unitPrice: 8500, reason: 'Batang lilin patah di kemasan', status: 'Selesai' },
        { id: 'ret-3', number: 'RT-2026-003', date: '2026-10-14', receiptId: 'grn-7', receiptNumber: 'PB-2026-007', poNumber: 'PO-2026-007', supplierId: 'sup-4', supplierName: 'PT Prima Tumbler & Giftware', itemName: 'Tumbler Stainless Insulated 500ml', qty: 3, unit: 'Pcs', unitPrice: 48000, reason: 'Body tumbler tergores halus saat QC', status: 'Selesai' },
        { id: 'ret-4', number: 'RT-2026-004', date: '2026-10-30', receiptId: 'grn-8', receiptNumber: 'PB-2026-008', poNumber: 'PO-2026-008', supplierId: 'sup-7', supplierName: 'CV Dunia Mainan Anak Ceria', itemName: 'Mainan Blok Susun Edukasi Anak 120 pcs', qty: 2, unit: 'Box', unitPrice: 34000, reason: 'Dus mainan penyok bagian sudut', status: 'Diproses' },
        { id: 'ret-5', number: 'RT-2026-005', date: '2026-12-03', receiptId: 'grn-10', receiptNumber: 'PB-2026-010', poNumber: 'PO-2026-010', supplierId: 'sup-10', supplierName: 'PT Pesona Kulit Sehat', itemName: 'Micellar Water Gentle 100ml', qty: 2, unit: 'Botol', unitPrice: 18500, reason: 'Segel tutup botol kurang rapat', status: 'Diproses' }
      ],
      company: {
        name: 'Toko Bells',
        ownerName: OWNER_NAME,
        address: 'Belimbing, Kosambi, Kabupaten Tangerang, Banten 15212',
        phone: '0812-3456-7890',
        email: OWNER_EMAIL,
        npwp: '-',
        purchasingHead: OWNER_NAME,
        poFooter: 'Harap cantumkan No. Purchase Order Toko Bells pada Surat Jalan dan Faktur.'
      }
    };

    var state = loadState();
    function loadState() {
      try {
        var s = localStorage.getItem(STORAGE_KEY);
        if (s) {
          var p = JSON.parse(s);
          if (!p.products) p.products = JSON.parse(JSON.stringify(DEFAULT_DATA.products));
          if (!p.company) p.company = JSON.parse(JSON.stringify(DEFAULT_DATA.company));
          if (!p.company.ownerName) p.company.ownerName = OWNER_NAME;
          return p;
        }
      } catch (e) {}
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
    function applyAuthUI() {
      var ini = (CURRENT_USER_NAME.trim().charAt(0) || 'A').toUpperCase();
      document.getElementById('launcher-user-name').textContent = CURRENT_USER_NAME;
      document.getElementById('launcher-avatar').textContent = ini;
      document.getElementById('top-user-name').textContent = CURRENT_USER_NAME;
      document.getElementById('top-avatar').textContent = ini;
    }
    function doLogin(e) {
      e.preventDefault();
      var em = (document.getElementById('l-email').value || '').trim();
      var pw = document.getElementById('l-pass').value || '';
      var errEl = document.getElementById('login-err');
      if (pw !== DEMO_PASS) {
        errEl.textContent = 'Kata sandi salah. Gunakan kata sandi demo: bells123';
        errEl.classList.remove('hidden');
        return;
      }
      errEl.classList.add('hidden');
      CURRENT_USER = em;
      CURRENT_USER_NAME = em.toLowerCase() === OWNER_EMAIL.toLowerCase() ? OWNER_NAME : (em.split('@')[0] || 'Pengguna');
      try { sessionStorage.setItem(AUTH_KEY, JSON.stringify({ email: CURRENT_USER, name: CURRENT_USER_NAME })); } catch (ex) {}
      applyAuthUI();
      document.getElementById('view-login').classList.add('hidden');
      document.getElementById('view-launcher').classList.remove('hidden');
    }
    function doLogout() {
      try { sessionStorage.removeItem(AUTH_KEY); } catch (ex) {}
      document.getElementById('view-purchasing').classList.add('hidden');
      document.getElementById('view-launcher').classList.add('hidden');
      document.getElementById('view-login').classList.remove('hidden');
      document.getElementById('l-pass').value = '';
    }
    (function initAuth() {
      try {
        var a = sessionStorage.getItem(AUTH_KEY);
        if (a) {
          var u = JSON.parse(a);
          if (u && u.email) {
            CURRENT_USER = u.email;
            CURRENT_USER_NAME = u.name || OWNER_NAME;
            applyAuthUI();
            document.getElementById('view-login').classList.add('hidden');
            document.getElementById('view-launcher').classList.remove('hidden');
          }
        }
      } catch (ex) {}
    })();
    function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }
    function esc(v) { return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function rp(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); }
    function poTotal(po) {
      var sub = (po.items || []).reduce(function (s, i) { return s + Number(i.qty||0)*Number(i.unitPrice||0); }, 0);
      return { sub: sub, ppn: po.applyPpn ? Math.round(sub*0.11) : 0, grand: sub + (po.applyPpn ? Math.round(sub*0.11) : 0) };
    }
    function recTotal(r) { return (r.items || []).reduce(function (s, i) { return s + Number(i.qtyReceived||0)*Number(i.unitPrice||0); }, 0); }
    function grpName(id) { var g = state.groups.find(function (x) { return x.id === id; }); return g ? g.name : 'Umum'; }
    function toast(msg) { var el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(window._tm); window._tm = setTimeout(function () { el.classList.remove('show'); }, 2400); }
    function closeModal() { document.getElementById('modal-root').innerHTML = ''; }

    function toggleSidebar() { document.getElementById('lte-sidebar').classList.toggle('collapsed'); }
    function openModuleView(id) {
      if (id === 'purchasing') {
        document.getElementById('view-launcher').classList.add('hidden');
        document.getElementById('view-purchasing').classList.remove('hidden');
        renderSidebar(); renderPage();
        return;
      }
      if (typeof google !== 'undefined' && google.script && google.script.run) {
        google.script.run.withSuccessHandler(function (r) { toast(r.message); }).openModule(id);
      } else toast('Modul ' + id + ' belum dibuat.');
    }
    function backToLauncher() {
      document.getElementById('view-purchasing').classList.add('hidden');
      document.getElementById('view-launcher').classList.remove('hidden');
    }
    function toggleGroup(id) { expanded[id] = !expanded[id]; renderSidebar(); }
    function navPage(k) {
      activePage = k; tblQuery = '';
      MENU.forEach(function (g) { if (g.items.some(function (i) { return i.k === k; })) expanded[g.id] = true; });
      if (window.innerWidth < 760) document.getElementById('lte-sidebar').classList.add('collapsed');
      renderSidebar(); renderPage();
    }

    function renderSidebar() {
      var q = (document.getElementById('menu-filter').value || '').toLowerCase();
      var html = '<button class="nav-btn ' + (activePage === 'dashboard' ? 'active' : '') + '" onclick="navPage(\\'dashboard\\')"><span>Dashboard</span></button>';
      MENU.forEach(function (g) {
        var items = g.items.filter(function (i) { return !q || i.l.toLowerCase().indexOf(q) >= 0 || g.label.toLowerCase().indexOf(q) >= 0; });
        if (!items.length) return;
        var open = !!q || expanded[g.id];
        var pAct = items.some(function (i) { return i.k === activePage; });
        html += '<button class="nav-btn ' + (pAct ? 'parent-active' : '') + '" onclick="toggleGroup(\\'' + g.id + '\\')"><span>' + g.label + '</span><span>' + (open ? '&#9662;' : '&#9656;') + '</span></button>';
        if (open) {
          html += '<div class="nav-sub">' + items.map(function (i) {
            return '<button class="nav-sub-btn ' + (activePage === i.k ? 'active' : '') + '" onclick="navPage(\\'' + i.k + '\\')"><span class="dot-o"></span><span>' + i.l + '</span></button>';
          }).join('') + '</div>';
        }
      });
      document.getElementById('lte-nav').innerHTML = html;
    }

    function renderChartSvg() {
      var months = ['2026-07','2026-08','2026-09','2026-10','2026-11','2026-12'];
      var labels = ["Jul '26","Agu '26","Sep '26","Okt '26","Nov '26","Des '26"];
      var poV = months.map(function (m) { return state.pos.filter(function (p) { return p.date.slice(0,7) === m; }).reduce(function (s, p) { return s + poTotal(p).grand; }, 0); });
      var recV = months.map(function (m) { return state.receipts.filter(function (r) { return r.date.slice(0,7) === m; }).reduce(function (s, r) { return s + recTotal(r); }, 0); });
      var max = Math.max(Math.max.apply(null, poV.concat(recV)), 10000000);
      max = Math.ceil(max / 10000000) * 10000000;
      var w = 640, h = 230, pl = 52, pr = 18, pt = 16, pb = 30, cw = w-pl-pr, ch = h-pt-pb;
      function x(i) { return pl + (i/(months.length-1))*cw; }
      function y(v) { return pt + ch - (v/max)*ch; }
      function path(arr) {
        return arr.map(function (v, i) { return (i===0?'M ':'L ') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); }).join(' ');
      }
      var grid = [0,0.25,0.5,0.75,1].map(function (r) {
        var yy = pt + ch - r*ch; var lbl = r===0?'0':Math.round(max*r/1000000)+' jt';
        return '<line x1="'+pl+'" y1="'+yy+'" x2="'+(w-pr)+'" y2="'+yy+'" stroke="#e9ecef"/><text x="'+(pl-8)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11" fill="#6c757d">'+lbl+'</text>';
      }).join('');
      var xl = labels.map(function (l, i) { return '<text x="'+x(i)+'" y="'+(h-8)+'" text-anchor="middle" font-size="11" fill="#6c757d">'+l+'</text>'; }).join('');
      var pLine = path(poV), rLine = path(recV);
      var pArea = pLine + ' L ' + x(months.length-1) + ' ' + (pt+ch) + ' L ' + x(0) + ' ' + (pt+ch) + ' Z';
      var rArea = rLine + ' L ' + x(months.length-1) + ' ' + (pt+ch) + ' L ' + x(0) + ' ' + (pt+ch) + ' Z';
      return '<svg viewBox="0 0 '+w+' '+h+'" style="width:100%;height:auto;display:block">' +
        grid +
        '<path d="'+rArea+'" fill="rgba(32,201,151,0.25)"/><path d="'+pArea+'" fill="rgba(13,110,253,0.2)"/>' +
        '<path d="'+rLine+'" fill="none" stroke="#198754" stroke-width="2.5"/><path d="'+pLine+'" fill="none" stroke="#0d6efd" stroke-width="2.5"/>' +
        poV.map(function (v,i){return '<circle cx="'+x(i)+'" cy="'+y(v)+'" r="3.5" fill="#0d6efd" stroke="#fff" stroke-width="1.5"/>';}).join('') +
        recV.map(function (v,i){return '<circle cx="'+x(i)+'" cy="'+y(v)+'" r="3.5" fill="#198754" stroke="#fff" stroke-width="1.5"/>';}).join('') +
        xl + '</svg>';
    }

    function buildGroupRowsHtml() {
      var gq = (tblQuery || '').toLowerCase();
      var list = state.groups.filter(function (g) {
        if (grpStatusFilter !== 'ALL' && (g.status || 'Aktif') !== grpStatusFilter) return false;
        return !gq || (g.code + ' ' + g.name + ' ' + (g.description || '') + ' ' + (g.createdBy || '') + ' ' + (g.updatedBy || '')).toLowerCase().indexOf(gq) >= 0;
      });
      if (!list.length) return '<tr><td colspan="7" style="text-align:center;padding:24px;color:#6c757d">Belum ada data kelompok pemasok yang cocok.</td></tr>';
      return list.map(function (g, idx) {
        var badgeCls = (g.status || 'Aktif') === 'Aktif' ? 'badge-ok' : 'badge-err';
        var supCount = (state.suppliers || []).filter(function (s) { return s.groupId === g.id; }).length;
        var subText = (g.description ? esc(g.description) + ' &middot; ' : '') + supCount + ' pemasok';
        return '<tr>' +
          '<td class="tabular">'+(idx+1)+'</td>' +
          '<td class="mono"><strong>'+esc(g.code)+'</strong></td>' +
          '<td><strong>'+esc(g.name)+'</strong><div style="font-size:11px;color:#6c757d">'+subText+'</div></td>' +
          '<td><span class="'+badgeCls+'">'+esc(g.status || 'Aktif')+'</span></td>' +
          '<td>'+esc(g.createdBy || CURRENT_USER)+'</td>' +
          '<td>'+esc(g.updatedBy || '-')+'</td>' +
          '<td class="right" style="white-space:nowrap"><button class="btn btn-amber" style="padding:4px 10px;font-size:11px" onclick="modalGroup(\\''+g.id+'\\')">Ubah</button> <button class="btn btn-danger" style="padding:4px 10px;font-size:11px" onclick="delGroup(\\''+g.id+'\\')">Hapus</button></td>' +
        '</tr>';
      }).join('');
    }

    function buildSupplierRowsHtml() {
      var sq = (tblQuery || '').toLowerCase();
      var list = (state.suppliers || []).filter(function (s) {
        if (supGroupFilter !== 'ALL' && s.groupId !== supGroupFilter) return false;
        return !sq || (s.code + ' ' + s.name + ' ' + (s.pic || '') + ' ' + (s.phone || '') + ' ' + (s.email || '') + ' ' + (s.address || '')).toLowerCase().indexOf(sq) >= 0;
      });
      if (!list.length) return '<tr><td colspan="10" style="text-align:center;padding:24px;color:#6c757d">Belum ada data pemasok yang cocok.</td></tr>';
      return list.map(function (s, idx) {
        return '<tr>' +
          '<td class="tabular">'+(idx+1)+'</td>' +
          '<td class="mono"><strong>'+esc(s.code)+'</strong></td>' +
          '<td style="white-space:nowrap"><strong>'+esc(s.name)+'</strong></td>' +
          '<td style="white-space:nowrap">'+esc(grpName(s.groupId))+'</td>' +
          '<td style="white-space:nowrap">'+esc(s.pic || '-')+'</td>' +
          '<td class="tabular" style="white-space:nowrap">'+esc(s.phone || '-')+'</td>' +
          '<td style="color:#0d6efd;white-space:nowrap">'+esc(s.email || '-')+'</td>' +
          '<td style="min-width:190px;color:#495057">'+esc(s.address || '-')+'</td>' +
          '<td class="mono" style="white-space:nowrap">'+esc(s.paymentTerms || '-')+'</td>' +
          '<td class="right" style="white-space:nowrap"><button class="btn btn-amber" style="padding:4px 10px;font-size:11px" onclick="modalSup(\\''+s.id+'\\')">Ubah</button> <button class="btn btn-danger" style="padding:4px 10px;font-size:11px" onclick="delSup(\\''+s.id+'\\')">Hapus</button></td>' +
        '</tr>';
      }).join('');
    }

    function renderPage() {
      document.getElementById('page-title').textContent = TITLES[activePage] || activePage;
      document.getElementById('page-crumb').textContent = TITLES[activePage] || activePage;
      var el = document.getElementById('page-body');

      if (activePage === 'dashboard') {
        var totalPoVal = state.pos.reduce(function(s,p){return s+poTotal(p).grand;},0);
        var totalRecVal = state.receipts.reduce(function(s,r){return s+recTotal(r);},0);
        var totalRetVal = state.returns.reduce(function(s,r){return s+Number(r.qty)*Number(r.unitPrice);},0);
        var qtyBought = state.receipts.reduce(function(s,r){return s+r.items.reduce(function(a,i){return a+Number(i.qtyReceived||0);},0);},0);
        el.innerHTML =
          '<div class="kpi-grid">' +
            '<div class="sbox sbox-blue"><div class="sbox-body"><div class="sbox-num tabular">'+state.suppliers.length+'</div><div class="sbox-lbl">Jumlah data pemasok</div></div><button class="sbox-foot" onclick="navPage(\\'data-pemasok\\')">More info &rarr;</button></div>' +
            '<div class="sbox sbox-green"><div class="sbox-body"><div class="sbox-num tabular">'+state.pos.length+'</div><div class="sbox-lbl">Jumlah P.O</div></div><button class="sbox-foot" onclick="navPage(\\'pesanan-pembelian\\')">More info &rarr;</button></div>' +
            '<div class="sbox sbox-yellow"><div class="sbox-body"><div class="sbox-num tabular">'+qtyBought.toLocaleString('id-ID')+'</div><div class="sbox-lbl">Jumlah pembelian barang</div></div><button class="sbox-foot" onclick="navPage(\\'penerimaan-barang\\')">More info &rarr;</button></div>' +
            '<div class="sbox sbox-red"><div class="sbox-body"><div class="sbox-num tabular">'+state.returns.length+'</div><div class="sbox-lbl">Jumlah retur pembelian</div></div><button class="sbox-foot" onclick="navPage(\\'retur-pembelian\\')">More info &rarr;</button></div>' +
          '</div>' +
          '<div class="dash-split" style="margin-top:18px">' +
            '<div class="card"><div class="card-head"><h2>Grafik Pembelian (Penerimaan Barang)</h2><span style="font-size:11px;color:#495057">&#9632; <span style="color:#0d6efd">P.O</span> &nbsp; &#9632; <span style="color:#198754">Penerimaan</span></span></div><div class="card-body">'+renderChartSvg()+'</div></div>' +
            '<div class="card-blue"><div class="card-head"><h2>Ringkasan Nilai Pembelian</h2></div><div class="card-body" style="display:flex;flex-direction:column;gap:14px">' +
              '<div style="border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:10px"><div style="font-size:12px;opacity:.85">Total Nilai P.O</div><div class="tabular" style="font-size:20px;font-weight:700">'+rp(totalPoVal)+'</div></div>' +
              '<div style="border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:10px"><div style="font-size:12px;opacity:.85">Total Penerimaan Barang</div><div class="tabular" style="font-size:20px;font-weight:700">'+rp(totalRecVal)+'</div></div>' +
              '<div><div style="font-size:12px;opacity:.85">Total Retur Pembelian</div><div class="tabular" style="font-size:18px;font-weight:700">'+rp(totalRetVal)+'</div></div>' +
            '</div></div>' +
          '</div>';
        return;
      }

      if (activePage === 'kelompok-pemasok') {
        var logs = (state.groupLogs || []).map(function (l) {
          var cls = l.action === 'BUAT' ? 'badge-ok' : l.action === 'UBAH' ? 'badge-warn' : 'badge-err';
          var stCls = (l.status || 'Aktif') === 'Aktif' ? 'badge-ok' : 'badge-err';
          return '<tr>' +
            '<td class="tabular" style="white-space:nowrap">'+esc(l.timestamp)+'</td>' +
            '<td>'+esc(l.user)+'</td>' +
            '<td><span class="'+cls+'">'+esc(l.action)+'</span></td>' +
            '<td class="mono"><strong>'+esc(l.code)+'</strong></td>' +
            '<td>'+esc(l.groupName)+'</td>' +
            '<td><span class="'+stCls+'">'+esc(l.status)+'</span></td>' +
            '<td>'+esc(l.note)+'</td>' +
          '</tr>';
        }).join('');
        var stOpts = '<option value="ALL"'+(grpStatusFilter==='ALL'?' selected':'')+'>Semua Status</option><option value="Aktif"'+(grpStatusFilter==='Aktif'?' selected':'')+'>Aktif</option><option value="Nonaktif"'+(grpStatusFilter==='Nonaktif'?' selected':'')+'>Nonaktif</option>';
        el.innerHTML =
          '<div style="display:flex;flex-direction:column;gap:18px">' +
            '<div class="card"><div class="card-head"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2>Daftar Kelompok Pemasok</h2><input class="input" style="width:210px" placeholder="Cari kode / nama kelompok..." value="'+esc(tblQuery)+'" oninput="tblQuery=this.value;document.getElementById(\\'grp-tbody\\').innerHTML=buildGroupRowsHtml()" /><select class="select" onchange="grpStatusFilter=this.value;document.getElementById(\\'grp-tbody\\').innerHTML=buildGroupRowsHtml()">'+stOpts+'</select></div><button class="btn btn-primary" onclick="modalGroup()">+ Tambah Kelompok</button></div>' +
            '<div class="table-wrap"><table><thead><tr><th>No.</th><th>Kode Kelompok Pemasok</th><th>Nama Kelompok Pemasok</th><th>Status Aktif</th><th>Dibuat Oleh</th><th>Diubah Oleh</th><th class="right">Aksi</th></tr></thead><tbody id="grp-tbody">'+buildGroupRowsHtml()+'</tbody></table></div></div>' +
            '<div class="card"><div class="card-head"><h2>Audit Trail / Log History</h2><button class="btn btn-outline" onclick="renderPage();toast(\\'Riwayat aktivitas berhasil dimuat ulang.\\')">&#8635; Refresh</button></div>' +
            '<div class="table-wrap"><table><thead><tr><th>Waktu</th><th>Pengguna</th><th>Aktivitas</th><th>Kode</th><th>Nama Kelompok</th><th>Status</th><th>Keterangan</th></tr></thead><tbody>'+(logs||'<tr><td colspan="7" style="text-align:center;padding:20px;color:#6c757d">Belum ada riwayat aktivitas.</td></tr>')+'</tbody></table></div></div>' +
          '</div>';
        return;
      }

      if (activePage === 'data-produk') {
        var catOpts = '<option value="ALL">Semua Kategori (7)</option>' + TB_CATS.map(function (c) {
          return '<option value="'+esc(c.c)+'" '+(prodCatFilter===c.c?'selected':'')+'>'+esc(c.c)+'</option>';
        }).join('');
        var pRows = (state.products || []).filter(function (p) {
          return prodCatFilter === 'ALL' || p.category === prodCatFilter;
        }).map(function (p, idx) {
          var badge = (p.status || 'Aktif') === 'Aktif' ? 'badge-ok' : 'badge-err';
          return '<tr>' +
            '<td class="tabular">'+(idx+1)+'</td>' +
            '<td class="mono"><strong>'+esc(p.sku)+'</strong></td>' +
            '<td><strong>'+esc(p.name)+'</strong></td>' +
            '<td>'+esc(p.category)+'<div style="font-size:11px;color:#6c757d">'+esc(p.subcategory)+'</div></td>' +
            '<td>'+esc(p.unit)+'</td>' +
            '<td class="right tabular">'+rp(p.buyPrice)+'</td>' +
            '<td class="right tabular"><strong>'+rp(p.sellPrice)+'</strong></td>' +
            '<td class="right tabular">'+Number(p.stock||0).toLocaleString('id-ID')+'</td>' +
            '<td><span class="'+badge+'">'+esc(p.status||'Aktif')+'</span></td>' +
            '<td class="right" style="white-space:nowrap"><button class="btn btn-amber" style="padding:4px 10px;font-size:11px" onclick="modalProduct(\\''+p.id+'\\')">Ubah</button> <button class="btn btn-danger" style="padding:4px 10px;font-size:11px" onclick="delProduct(\\''+p.id+'\\')">Hapus</button></td>' +
          '</tr>';
        }).join('');
        el.innerHTML = '<div class="card"><div class="card-head"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2>Master Data Produk Toko Bells</h2><select class="select" onchange="prodCatFilter=this.value;renderPage()">'+catOpts+'</select></div><button class="btn btn-primary" onclick="modalProduct()">+ Tambah Produk</button></div>' +
          '<div class="table-wrap"><table><thead><tr><th>No.</th><th>SKU</th><th>Nama Produk</th><th>Kategori &amp; Sub-kategori</th><th>Satuan</th><th class="right">Harga Beli</th><th class="right">Harga Jual</th><th class="right">Stok</th><th>Status</th><th class="right">Aksi</th></tr></thead><tbody>'+(pRows||'<tr><td colspan="10" style="text-align:center;padding:24px;color:#6c757d">Belum ada produk.</td></tr>')+'</tbody></table></div></div>';
        return;
      }

      if (activePage === 'data-pemasok') {
        var gFilterOpts = '<option value="ALL"'+(supGroupFilter==='ALL'?' selected':'')+'>Semua Kelompok</option>' + state.groups.map(function (g) {
          return '<option value="'+esc(g.id)+'"'+(supGroupFilter===g.id?' selected':'')+'>'+esc(g.name)+'</option>';
        }).join('');
        el.innerHTML = '<div class="card"><div class="card-head"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2>Master Data Pemasok</h2><input class="input" style="width:230px" placeholder="Cari pemasok / PIC / email / alamat..." value="'+esc(tblQuery)+'" oninput="tblQuery=this.value;document.getElementById(\\'sup-tbody\\').innerHTML=buildSupplierRowsHtml()" /><select class="select" onchange="supGroupFilter=this.value;document.getElementById(\\'sup-tbody\\').innerHTML=buildSupplierRowsHtml()">'+gFilterOpts+'</select></div><button class="btn btn-primary" onclick="modalSup()">+ Tambah Pemasok</button></div>' +
          '<div class="table-wrap"><table><thead><tr><th>No.</th><th>Kode</th><th>Nama Pemasok</th><th>Kelompok</th><th>PIC</th><th>Telepon</th><th>Email</th><th>Alamat</th><th>Termin</th><th class="right">Aksi</th></tr></thead><tbody id="sup-tbody">'+buildSupplierRowsHtml()+'</tbody></table></div></div>';
        return;
      }

      if (activePage === 'pesanan-pembelian') {
        var rows = state.pos.map(function (p) {
          return '<tr><td class="mono"><strong>'+esc(p.number)+'</strong></td><td class="tabular">'+esc(p.date)+'</td><td>'+esc(p.supplierName)+'</td><td>'+esc(p.items[0]?p.items[0].itemName:'-')+'</td><td class="right tabular"><strong>'+rp(poTotal(p).grand)+'</strong></td><td>'+esc(p.status)+'</td><td class="right"><button class="btn-link" onclick="modalPoDoc(\\''+p.id+'\\')">Dokumen</button></td></tr>';
        }).join('');
        el.innerHTML = '<div class="card"><div class="card-head"><h2>Daftar Pesanan Pembelian (P.O)</h2><button class="btn btn-primary" onclick="modalPo()">+ Buat P.O Baru</button></div><div class="table-wrap"><table><thead><tr><th>No. P.O</th><th>Tanggal</th><th>Pemasok</th><th>Item</th><th class="right">Grand Total</th><th>Status</th><th class="right">Aksi</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
        return;
      }

      if (activePage === 'penerimaan-barang') {
        var rows = state.receipts.map(function (r) {
          var q = r.items.reduce(function(a,i){return a+Number(i.qtyReceived||0);},0);
          return '<tr><td class="mono"><strong>'+esc(r.number)+'</strong></td><td class="tabular">'+esc(r.date)+'</td><td class="mono" style="color:#0d6efd">'+esc(r.poNumber)+'</td><td>'+esc(r.supplierName)+'</td><td>'+esc(r.warehouse)+' · '+esc(r.receiver)+'</td><td class="right tabular">'+q+'</td><td class="right tabular"><strong>'+rp(recTotal(r))+'</strong></td></tr>';
        }).join('');
        el.innerHTML = '<div class="card"><div class="card-head"><h2>Daftar Penerimaan Barang</h2><button class="btn btn-success" onclick="modalReceipt()">+ Catat Penerimaan</button></div><div class="table-wrap"><table><thead><tr><th>No. Terima</th><th>Tanggal</th><th>Ref. P.O</th><th>Pemasok</th><th>Gudang &amp; Penerima</th><th class="right">Qty</th><th class="right">Total Nilai</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
        return;
      }

      if (activePage === 'retur-pembelian') {
        var rows = state.returns.map(function (r) {
          return '<tr><td class="mono"><strong>'+esc(r.number)+'</strong></td><td class="tabular">'+esc(r.date)+'</td><td>'+esc(r.supplierName)+'</td><td><strong>'+esc(r.itemName)+'</strong><div style="font-size:11px;color:#6c757d">'+esc(r.reason)+'</div></td><td class="right tabular">'+r.qty+' '+esc(r.unit)+'</td><td class="right tabular"><strong>'+rp(Number(r.qty)*Number(r.unitPrice))+'</strong></td><td>'+esc(r.status)+'</td></tr>';
        }).join('');
        el.innerHTML = '<div class="card"><div class="card-head"><h2>Daftar Retur Pembelian</h2><button class="btn btn-danger" onclick="modalReturn()">+ Buat Retur</button></div><div class="table-wrap"><table><thead><tr><th>No. Retur</th><th>Tanggal</th><th>Pemasok</th><th>Barang &amp; Alasan</th><th class="right">Qty</th><th class="right">Nilai Retur</th><th>Status</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
        return;
      }

      if (activePage === 'identitas-perusahaan') {
        var c = state.company;
        el.innerHTML = '<form class="card" style="max-width:620px" onsubmit="saveCompany(event)"><div class="card-head"><h2>Pengaturan Identitas Perusahaan</h2></div><div class="card-body" style="display:flex;flex-direction:column;gap:12px">' +
          '<div class="g2"><label class="f">Nama Toko / Perusahaan<input class="input" id="c-name" value="'+esc(c.name)+'" /></label><label class="f">Nama Pemilik Toko<input class="input" id="c-owner" value="'+esc(c.ownerName||OWNER_NAME)+'" /></label></div>' +
          '<label class="f">Alamat<textarea class="textarea" id="c-addr" rows="2">'+esc(c.address)+'</textarea></label>' +
          '<div class="g2"><label class="f">Telepon<input class="input" id="c-phone" value="'+esc(c.phone)+'" /></label><label class="f">Email<input class="input" id="c-email" value="'+esc(c.email)+'" /></label></div>' +
          '<div class="g2"><label class="f">NPWP<input class="input mono" id="c-npwp" value="'+esc(c.npwp)+'" /></label><label class="f">Penandatangan P.O<input class="input" id="c-head" value="'+esc(c.purchasingHead)+'" /></label></div>' +
          '<label class="f">Catatan Kaki P.O<textarea class="textarea" id="c-foot" rows="2">'+esc(c.poFooter)+'</textarea></label>' +
          '</div><div class="mfoot"><button class="btn btn-primary" type="submit">Simpan Identitas</button></div></form>';
        return;
      }

      // All 6 Laporan
      renderReportView(el, activePage);
    }

    function todayLongId() {
      var m = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
      var d = new Date();
      return d.getDate() + ' ' + m[d.getMonth()] + ' ' + d.getFullYear();
    }

    function makeOfficialStamp(storeName) {
      var size = 360, c = document.createElement('canvas');
      c.width = size; c.height = size;
      var ctx = c.getContext('2d');
      if (!ctx) return '';
      var ink = '#1e40af';
      ctx.save(); ctx.translate(size / 2, size / 2); ctx.rotate((-11 * Math.PI) / 180);
      ctx.globalAlpha = 0.78; ctx.strokeStyle = ink; ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(0, 0, 148, 0, Math.PI * 2); ctx.lineWidth = 8; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 134, 0, Math.PI * 2); ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.lineWidth = 2.5; ctx.stroke();
      function arcTxt(txt, r, start, step, flip) {
        ctx.save(); ctx.font = '700 23px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        var arr = txt.split(''), tot = (arr.length - 1) * step;
        arr.forEach(function (ch, idx) {
          var a = start - tot / 2 + idx * step;
          ctx.save();
          if (flip) { ctx.rotate(a - Math.PI / 2); ctx.translate(0, r); ctx.rotate(Math.PI); }
          else { ctx.rotate(a + Math.PI / 2); ctx.translate(0, -r); }
          ctx.fillText(ch, 0, 0); ctx.restore();
        });
        ctx.restore();
      }
      var up = String(storeName || 'Toko Bells').toUpperCase().slice(0, 18);
      arcTxt(up, 113, -Math.PI / 2, Math.min(0.16, 1.8 / Math.max(up.length, 6)), false);
      arcTxt('DIVISI PURCHASING', 113, Math.PI / 2, -0.115, true);
      ctx.font = '700 20px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('★', -113, 2); ctx.fillText('★', 113, 2);
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-88, -26); ctx.lineTo(88, -26); ctx.moveTo(-88, 26); ctx.lineTo(88, 26); ctx.stroke();
      ctx.font = '800 30px Arial, sans-serif'; ctx.fillText('DISAHKAN', 0, 2);
      ctx.font = '700 13px Arial, sans-serif'; ctx.fillText('PEMILIK TOKO', 0, -45); ctx.fillText('★  OFFICIAL  ★', 0, 47);
      ctx.restore();
      return c.toDataURL('image/png');
    }

    function makeOwnerSig() {
      var c = document.createElement('canvas'); c.width = 480; c.height = 160;
      var ctx = c.getContext('2d'); if (!ctx) return '';
      ctx.strokeStyle = '#0f172a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = 4.2; ctx.beginPath();
      ctx.moveTo(58, 126); ctx.bezierCurveTo(68, 88, 92, 34, 118, 24);
      ctx.bezierCurveTo(132, 18, 134, 48, 126, 98); ctx.bezierCurveTo(123, 114, 132, 114, 146, 96); ctx.stroke();
      ctx.lineWidth = 3.4; ctx.beginPath();
      ctx.moveTo(64, 88); ctx.bezierCurveTo(92, 74, 128, 72, 152, 82);
      ctx.bezierCurveTo(160, 86, 156, 108, 168, 106); ctx.bezierCurveTo(180, 104, 184, 78, 190, 74);
      ctx.bezierCurveTo(196, 68, 208, 30, 218, 28); ctx.bezierCurveTo(228, 26, 218, 66, 210, 96);
      ctx.bezierCurveTo(205, 112, 222, 112, 238, 92); ctx.bezierCurveTo(246, 82, 250, 76, 252, 84);
      ctx.bezierCurveTo(254, 96, 252, 108, 264, 106); ctx.bezierCurveTo(278, 104, 288, 76, 304, 78);
      ctx.bezierCurveTo(318, 80, 312, 108, 294, 108); ctx.bezierCurveTo(278, 108, 286, 78, 304, 78);
      ctx.bezierCurveTo(318, 78, 322, 102, 336, 104); ctx.bezierCurveTo(356, 106, 378, 66, 396, 54);
      ctx.bezierCurveTo(408, 46, 404, 74, 392, 92); ctx.bezierCurveTo(386, 100, 412, 94, 434, 80); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(255, 62, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(86, 128); ctx.bezierCurveTo(185, 118, 315, 115, 424, 119); ctx.stroke();
      ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(156, 137); ctx.bezierCurveTo(232, 131, 316, 129, 386, 131); ctx.stroke();
      return c.toDataURL('image/png');
    }

    function buildReportData(kind) {
      var inRange = function (d) { return (!repFrom || d >= repFrom) && (!repTo || d <= repTo); };
      var headers = [], rows = [], csvRows = [], sumText = '', hasSum = true, totalLabel = '';
      var subtitle = 'Seluruh master data pemasok aktif';
      if (kind === 'lap-pemasok') {
        headers = ['Kode','Nama Pemasok','Kelompok','PIC','Telepon','Email','Alamat','Termin'];
        rows = state.suppliers.map(function (s) { return [s.code, s.name, grpName(s.groupId), s.pic, s.phone, s.email, s.address, s.paymentTerms]; });
        csvRows = rows;
        hasSum = false;
        totalLabel = rows.length + ' Pemasok';
      } else if (kind === 'lap-po-periode' || kind === 'lap-po-pemasok') {
        var list = state.pos.filter(function (p) { return kind === 'lap-po-periode' ? inRange(p.date) : (repSup === 'ALL' || p.supplierId === repSup); });
        headers = ['No. PO','Tanggal','Pemasok','Status','Grand Total'];
        var s = 0;
        rows = list.map(function (p) { var t = poTotal(p).grand; s += t; return [p.number, p.date, p.supplierName, p.status, rp(t)]; });
        csvRows = list.map(function (p) { return [p.number, p.date, p.supplierName, p.status, poTotal(p).grand]; });
        sumText = rp(s);
        totalLabel = rows.length + ' Dokumen P.O';
        subtitle = kind === 'lap-po-periode' ? ('Periode ' + repFrom + ' s/d ' + repTo) : ('Pemasok: ' + (repSup === 'ALL' ? 'Semua Pemasok' : ((state.suppliers.find(function(x){return x.id===repSup;}) || {}).name || '-')));
      } else if (kind === 'lap-terima-periode' || kind === 'lap-terima-pemasok') {
        var list = state.receipts.filter(function (r) { return kind === 'lap-terima-periode' ? inRange(r.date) : (repSup === 'ALL' || r.supplierId === repSup); });
        headers = ['No. Terima','Tanggal','Ref. PO','Pemasok','Gudang','Total Nilai'];
        var s = 0;
        rows = list.map(function (r) { var t = recTotal(r); s += t; return [r.number, r.date, r.poNumber, r.supplierName, r.warehouse, rp(t)]; });
        csvRows = list.map(function (r) { return [r.number, r.date, r.poNumber, r.supplierName, r.warehouse, recTotal(r)]; });
        sumText = rp(s);
        totalLabel = rows.length + ' Penerimaan';
        subtitle = kind === 'lap-terima-periode' ? ('Periode ' + repFrom + ' s/d ' + repTo) : ('Pemasok: ' + (repSup === 'ALL' ? 'Semua Pemasok' : ((state.suppliers.find(function(x){return x.id===repSup;}) || {}).name || '-')));
      } else {
        var list = state.returns.filter(function (r) { return inRange(r.date); });
        headers = ['No. Retur','Tanggal','Pemasok','Barang','Qty','Total Retur'];
        var s = 0;
        rows = list.map(function (r) { var t = Number(r.qty)*Number(r.unitPrice); s += t; return [r.number, r.date, r.supplierName, r.itemName, r.qty+' '+r.unit, rp(t)]; });
        csvRows = list.map(function (r) { return [r.number, r.date, r.supplierName, r.itemName, r.qty+' '+r.unit, Number(r.qty)*Number(r.unitPrice)]; });
        sumText = rp(s);
        totalLabel = rows.length + ' Retur';
        subtitle = 'Periode ' + repFrom + ' s/d ' + repTo;
      }
      return { title: TITLES[kind] || kind, subtitle: subtitle, headers: headers, rows: rows, csvRows: csvRows, sumText: sumText, hasSum: hasSum, totalLabel: totalLabel };
    }

    function exportReportCsv(kind) {
      var data = buildReportData(kind);
      function q(v) {
        var s = String(v == null ? '' : v);
        return (s.indexOf(',') >= 0 || s.indexOf('"') >= 0 || s.indexOf('\\n') >= 0) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }
      var lines = [data.headers.map(q).join(',')].concat(data.csvRows.map(function (r) { return r.map(q).join(','); }));
      var blob = new Blob(['\\uFEFF' + lines.join('\\n')], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = kind + '.csv';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast('CSV ' + kind + '.csv berhasil diunduh.');
    }

    function downloadReportPdf(kind) {
      var data = buildReportData(kind);
      if (!window.jspdf || !window.jspdf.jsPDF) {
        toast('Library PDF belum termuat, membuka dialog Cetak / Simpan sebagai PDF.');
        window.print();
        return;
      }
      var isWide = kind === 'lap-pemasok';
      var doc = new window.jspdf.jsPDF({ orientation: isWide ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
      var pageW = doc.internal.pageSize.getWidth();
      var pageH = doc.internal.pageSize.getHeight();
      var mx = 14;
      var compName = state.company.name || 'Toko Bells';
      var owner = (state.company.ownerName || OWNER_NAME).trim();

      doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.setTextColor(33, 37, 41);
      doc.text(compName, mx, 16);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(108, 117, 125);
      var cLine = [state.company.address, state.company.phone, state.company.email].filter(Boolean).join('  |  ');
      if (cLine) doc.text(cLine, mx, 21.5);
      doc.setDrawColor(222, 226, 230); doc.setLineWidth(0.5); doc.line(mx, 24.5, pageW - mx, 24.5);

      doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(33, 37, 41);
      doc.text(data.title, mx, 31.5);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(73, 80, 87);
      doc.text(data.subtitle, mx, 36.5);

      var footRow = data.hasSum
        ? [{ content: 'Total Ringkasan: ' + data.totalLabel, colSpan: data.headers.length - 1, styles: { halign: 'left' } }, { content: data.sumText, styles: { halign: 'right' } }]
        : [{ content: 'Total Ringkasan: ' + data.totalLabel, colSpan: data.headers.length, styles: { halign: 'left' } }];

      doc.autoTable({
        startY: 41,
        margin: { left: mx, right: mx },
        head: [data.headers],
        body: data.rows.length ? data.rows : [[{ content: 'Tidak ada data.', colSpan: data.headers.length, styles: { halign: 'center' } }]],
        foot: [footRow],
        theme: 'grid',
        styles: { fontSize: isWide ? 7.5 : 8, cellPadding: 2.5, textColor: [33, 37, 41], lineColor: [222, 226, 230], lineWidth: 0.2 },
        headStyles: { fillColor: [52, 58, 64], textColor: [255, 255, 255], fontStyle: 'bold' },
        footStyles: { fillColor: [248, 249, 250], textColor: [33, 37, 41], fontStyle: 'bold' },
        columnStyles: data.hasSum ? (function () { var o = {}; o[data.headers.length - 1] = { halign: 'right', fontStyle: 'bold' }; return o; })() : {}
      });

      var finalY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY : 80;
      var sigY = finalY + 12;
      if (sigY + 42 > pageH - 12) { doc.addPage(); sigY = 24; }
      var cx = pageW - mx - 32;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(33, 37, 41);
      doc.text(todayLongId(), cx, sigY, { align: 'center' });
      doc.text('Mengetahui,', cx, sigY + 5, { align: 'center' });
      doc.setFont('helvetica', 'bold');
      doc.text('Pemilik ' + compName, cx, sigY + 10, { align: 'center' });
      var stampImg = makeOfficialStamp(compName);
      var sigImg = makeOwnerSig();
      if (stampImg) doc.addImage(stampImg, 'PNG', cx - 35, sigY + 9, 28, 28);
      if (sigImg) doc.addImage(sigImg, 'PNG', cx - 21, sigY + 13, 44, 15);
      var nameY = sigY + 33;
      doc.setFont('helvetica', 'bold'); doc.setTextColor(33, 37, 41);
      doc.text(owner, cx, nameY, { align: 'center' });
      var nw = Math.max(doc.getTextWidth(owner) + 6, 44);
      doc.setDrawColor(52, 58, 64); doc.setLineWidth(0.3);
      doc.line(cx - nw / 2, nameY + 1.2, cx + nw / 2, nameY + 1.2);
      doc.setFont('helvetica', 'italic'); doc.setFontSize(7.5); doc.setTextColor(108, 117, 125);
      doc.text('Dokumen resmi ' + compName + ' — disahkan secara elektronik dengan tanda tangan & stempel pemilik toko.', mx, pageH - 8);
      doc.save(kind + '.pdf');
      toast('PDF ' + kind + '.pdf berhasil diunduh.');
    }

    function renderReportView(el, kind) {
      var isPer = kind === 'lap-po-periode' || kind === 'lap-terima-periode' || kind === 'lap-retur-periode';
      var isSup = kind === 'lap-po-pemasok' || kind === 'lap-terima-pemasok';
      var data = buildReportData(kind);
      var owner = (state.company.ownerName || OWNER_NAME).trim();
      var compName = state.company.name || 'Toko Bells';
      var stampImg = makeOfficialStamp(compName);
      var sigImg = makeOwnerSig();

      var filterHtml = '';
      if (isPer) filterHtml = '<input class="input" type="date" value="'+repFrom+'" onchange="repFrom=this.value;renderPage()"/> s/d <input class="input" type="date" value="'+repTo+'" onchange="repTo=this.value;renderPage()"/>';
      if (isSup) filterHtml = '<select class="select" onchange="repSup=this.value;renderPage()"><option value="ALL">Semua Pemasok</option>'+state.suppliers.map(function(s){return '<option value="'+esc(s.id)+'" '+(repSup===s.id?'selected':'')+'>'+esc(s.name)+'</option>';}).join('')+'</select>';

      var toolsHtml = '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">' +
        '<button class="btn btn-outline-green" onclick="exportReportCsv(\\''+kind+'\\')">Export CSV</button>' +
        '<button class="btn btn-danger" onclick="downloadReportPdf(\\''+kind+'\\')">Unduh PDF</button>' +
        '<button class="btn btn-primary" onclick="window.print()">Cetak Laporan</button>' +
      '</div>';

      el.innerHTML = '<div class="card"><div class="card-head no-print"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'+filterHtml+'</div>'+toolsHtml+'</div>' +
        '<div style="padding:16px 18px 10px"><strong>'+esc(data.title)+'</strong><div style="font-size:12px;color:#6c757d">'+esc(compName)+' &middot; '+esc(data.subtitle)+'</div></div>' +
        '<div class="table-wrap"><table><thead><tr>'+data.headers.map(function(h,i){return '<th class="'+(data.hasSum&&i===data.headers.length-1?'right':'')+'">'+esc(h)+'</th>';}).join('')+'</tr></thead><tbody>' +
        (data.rows.length ? data.rows.map(function(r){return '<tr>'+r.map(function(c,i){return '<td class="'+(data.hasSum&&i===data.headers.length-1?'right tabular':'')+'">'+esc(c)+'</td>';}).join('')+'</tr>';}).join('') : '<tr><td colspan="'+data.headers.length+'" style="text-align:center;padding:24px;color:#6c757d">Tidak ada data.</td></tr>') +
        '</tbody><tfoot><tr><td colspan="'+(data.hasSum?data.headers.length-1:data.headers.length)+'">Total Ringkasan: '+esc(data.totalLabel)+'</td>'+(data.hasSum?'<td class="right tabular">'+data.sumText+'</td>':'')+'</tr></tfoot></table></div>' +
        '<div class="sig-wrap"><div class="sig-note">Dokumen resmi '+esc(compName)+' &mdash; disahkan secara elektronik dengan tanda tangan &amp; stempel pemilik toko.</div><div class="sig-box"><div style="color:#495057">'+todayLongId()+'</div><div style="margin-top:4px">Mengetahui,</div><div><strong>Pemilik '+esc(compName)+'</strong></div><div class="sig-media"><img class="sig-stamp" src="'+stampImg+'" alt="Stempel '+esc(compName)+'" /><img class="sig-img" src="'+sigImg+'" alt="TTD '+esc(owner)+'" /></div><div class="sig-name">'+esc(owner)+'</div></div></div></div>';
    }

    function nowStamp() {
      var d = new Date();
      function p(n) { return String(n).padStart(2, '0'); }
      return p(d.getDate()) + '-' + p(d.getMonth() + 1) + '-' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
    }
    function pushGroupLog(action, code, groupName, status, note) {
      if (!state.groupLogs) state.groupLogs = [];
      state.groupLogs.unshift({ id: 'log-' + Date.now(), timestamp: nowStamp(), user: CURRENT_USER, action: action, code: code, groupName: groupName, status: status, note: note });
    }
    function delGroup(id) {
      var t = state.groups.find(function(g){return g.id===id;});
      if (!t) return;
      state.groups = state.groups.filter(function(g){return g.id!==id;});
      pushGroupLog('HAPUS', t.code, t.name, t.status || 'Aktif', 'Data kelompok pemasok dihapus.');
      saveState(); renderPage(); toast('Kelompok ' + t.code + ' dihapus.');
    }
    function delSup(id) { state.suppliers = state.suppliers.filter(function(s){return s.id!==id;}); saveState(); renderPage(); toast('Data pemasok dihapus.'); }

    var editingGroupId = '';
    function modalGroup(editId) {
      editingGroupId = editId || '';
      var g = editId ? state.groups.find(function(x){return x.id===editId;}) : null;
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveGroup(event)"><div class="mhead"><span>'+(g?'Ubah Kelompok '+esc(g.code):'Tambah Kelompok Pemasok')+'</span><button type="button" class="btn-icon" onclick="closeModal()">&times;</button></div><div class="mbody">' +
        '<label class="f">Nama Kelompok Pemasok<input class="input" id="g-name" value="'+esc(g?g.name:'')+'" required placeholder="Contoh: Distributor, Agen, Grosir"/></label>' +
        '<label class="f">Status Aktif<select class="select" id="g-status"><option '+(!g||g.status==='Aktif'?'selected':'')+'>Aktif</option><option '+(g&&g.status==='Nonaktif'?'selected':'')+'>Nonaktif</option></select></label>' +
        '<label class="f">Keterangan<textarea class="textarea" id="g-desc" rows="2">'+esc(g?g.description:'')+'</textarea></label>' +
        (g ? '<div style="font-size:11px;color:#6c757d;border-top:1px solid #e9ecef;padding-top:8px">Dibuat oleh: <strong>'+esc(g.createdBy||CURRENT_USER)+'</strong><br/>Diubah oleh: <strong>'+esc(g.updatedBy||'-')+'</strong></div>' : '') +
        '</div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form></div>';
    }
    function saveGroup(e) {
      e.preventDefault();
      var name = document.getElementById('g-name').value.trim();
      var status = document.getElementById('g-status').value;
      var desc = document.getElementById('g-desc').value.trim();
      if (editingGroupId) {
        var target = state.groups.find(function(x){return x.id===editingGroupId;});
        if (target) {
          target.name = name; target.status = status; target.description = desc; target.updatedBy = CURRENT_USER;
          pushGroupLog('UBAH', target.code, name, status, 'Data kelompok pemasok diperbarui.');
          toast('Kelompok ' + target.code + ' diperbarui.');
        }
      } else {
        var o = { id:'grp-'+Date.now(), code:'KLP'+String(state.groups.length+1).padStart(3,'0'), name:name, status:status, createdBy:CURRENT_USER, updatedBy:'-', description:desc };
        state.groups.push(o);
        pushGroupLog('BUAT', o.code, name, status, 'Data kelompok pemasok baru dibuat.');
        toast('Kelompok ' + o.code + ' ditambahkan.');
      }
      editingGroupId = '';
      saveState(); closeModal(); renderPage();
    }

    var editingSupId = '';
    function modalSup(editId) {
      editingSupId = editId || '';
      var s = editId ? state.suppliers.find(function(x){return x.id===editId;}) : null;
      var curGrp = s ? s.groupId : (state.groups[0] ? state.groups[0].id : '');
      var curTerm = s ? s.paymentTerms : 'NET 30';
      var gOpt = state.groups.map(function(g){return '<option value="'+esc(g.id)+'"'+(g.id===curGrp?' selected':'')+'>'+esc(g.name)+'</option>';}).join('');
      var tOpt = ['COD','NET 7','NET 14','NET 30','NET 45'].map(function(t){return '<option'+(t===curTerm?' selected':'')+'>'+t+'</option>';}).join('');
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveSup(event)"><div class="mhead"><span>'+(s?'Ubah Data Pemasok '+esc(s.code):'Tambah Data Pemasok')+'</span><button type="button" class="btn-icon" onclick="closeModal()">&times;</button></div><div class="mbody"><label class="f">Nama Pemasok<input class="input" id="s-name" value="'+esc(s?s.name:'')+'" required/></label><div class="g2"><label class="f">Kelompok<select class="select" id="s-grp">'+gOpt+'</select></label><label class="f">Termin<select class="select" id="s-term">'+tOpt+'</select></label></div><div class="g2"><label class="f">PIC<input class="input" id="s-pic" value="'+esc(s?s.pic:'')+'"/></label><label class="f">Telepon<input class="input" id="s-phone" value="'+esc(s?s.phone:'')+'"/></label></div><label class="f">Email<input class="input" id="s-email" type="email" value="'+esc(s?s.email:'')+'"/></label><label class="f">Alamat<textarea class="textarea" id="s-addr" rows="2">'+esc(s?s.address:'')+'</textarea></label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div></form></div>';
    }
    function saveSup(e) {
      e.preventDefault();
      var payload = {
        groupId: document.getElementById('s-grp').value,
        name: document.getElementById('s-name').value.trim(),
        pic: document.getElementById('s-pic').value.trim(),
        phone: document.getElementById('s-phone').value.trim(),
        email: document.getElementById('s-email').value.trim(),
        address: document.getElementById('s-addr').value.trim(),
        paymentTerms: document.getElementById('s-term').value
      };
      if (editingSupId) {
        var target = state.suppliers.find(function(x){return x.id===editingSupId;});
        if (target) {
          target.groupId = payload.groupId; target.name = payload.name; target.pic = payload.pic;
          target.phone = payload.phone; target.email = payload.email; target.address = payload.address;
          target.paymentTerms = payload.paymentTerms;
          toast('Pemasok ' + target.code + ' diperbarui.');
        }
      } else {
        var o = { id:'sup-'+Date.now(), code:'SUP-'+String(state.suppliers.length+1).padStart(3,'0'), groupId:payload.groupId, name:payload.name, pic:payload.pic, phone:payload.phone, email:payload.email, address:payload.address, paymentTerms:payload.paymentTerms };
        state.suppliers.push(o);
        toast('Pemasok ' + o.code + ' ditambahkan.');
      }
      editingSupId = '';
      saveState(); closeModal(); renderPage();
    }

    function modalPo() {
      var sOpt = state.suppliers.map(function(s){return '<option value="'+esc(s.id)+'">'+esc(s.name)+'</option>';}).join('');
      var today = new Date().toISOString().slice(0,10);
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="savePo(event)"><div class="mhead"><span>Buat Pesanan Pembelian (P.O)</span><button type="button" class="btn-icon" onclick="closeModal()">&times;</button></div><div class="mbody"><div class="g2"><label class="f">Tanggal P.O<input class="input" id="p-date" type="date" value="'+today+'"/></label><label class="f">Pemasok<select class="select" id="p-sup">'+sOpt+'</select></label></div><label class="f">Nama Barang<input class="input" id="p-item" required/></label><div class="g3"><label class="f">Qty<input class="input tabular" id="p-qty" type="number" min="1" value="1" required/></label><label class="f">Satuan<input class="input" id="p-unit" value="Pcs"/></label><label class="f">Harga Satuan<input class="input tabular" id="p-price" type="number" min="0" value="0" required/></label></div><label style="font-size:12px"><input type="checkbox" id="p-ppn" checked/> Kenakan PPN 11%</label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan P.O</button></div></form></div>';
    }
    function savePo(e) { e.preventDefault(); var sid=document.getElementById('p-sup').value; var s=state.suppliers.find(function(x){return x.id===sid;}); var o={ id:'po-'+Date.now(), number:'PO-2026-'+String(state.pos.length+1).padStart(3,'0'), date:document.getElementById('p-date').value, supplierId:sid, supplierName:s?s.name:'', items:[{itemName:document.getElementById('p-item').value.trim(), qty:Number(document.getElementById('p-qty').value), unit:document.getElementById('p-unit').value, unitPrice:Number(document.getElementById('p-price').value)}], applyPpn:document.getElementById('p-ppn').checked, status:'Dipesan', expectedDate:document.getElementById('p-date').value, notes:'' }; state.pos.unshift(o); saveState(); closeModal(); renderPage(); toast(o.number+' tersimpan.'); }

    function modalReceipt() {
      var pOpt = state.pos.map(function(p){return '<option value="'+esc(p.id)+'">'+esc(p.number)+' · '+esc(p.supplierName)+'</option>';}).join('');
      var today = new Date().toISOString().slice(0,10);
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveReceipt(event)"><div class="mhead"><span>Catat Penerimaan Barang</span><button type="button" class="btn-icon" onclick="closeModal()">&times;</button></div><div class="mbody"><div class="g2"><label class="f">Ref. P.O<select class="select" id="r-po">'+pOpt+'</select></label><label class="f">Tanggal Terima<input class="input" id="r-date" type="date" value="'+today+'"/></label></div><div class="g2"><label class="f">Gudang<input class="input" id="r-wh" value="Gudang Utama"/></label><label class="f">Nama Penerima<input class="input" id="r-rec" required/></label></div></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-success">Simpan Penerimaan</button></div></form></div>';
    }
    function saveReceipt(e) { e.preventDefault(); var pid=document.getElementById('r-po').value; var po=state.pos.find(function(x){return x.id===pid;}); if(!po) return; var o={ id:'grn-'+Date.now(), number:'PB-2026-'+String(state.receipts.length+1).padStart(3,'0'), date:document.getElementById('r-date').value, poId:po.id, poNumber:po.number, supplierId:po.supplierId, supplierName:po.supplierName, warehouse:document.getElementById('r-wh').value, receiver:document.getElementById('r-rec').value.trim(), items:po.items.map(function(i){return {itemName:i.itemName,qtyReceived:i.qty,unit:i.unit,unitPrice:i.unitPrice};}), notes:'' }; state.receipts.unshift(o); po.status='Diterima'; saveState(); closeModal(); renderPage(); toast(o.number+' dicatat.'); }

    function modalReturn() {
      var rOpt = state.receipts.map(function(r){return '<option value="'+esc(r.id)+'">'+esc(r.number)+' · '+esc(r.supplierName)+'</option>';}).join('');
      var today = new Date().toISOString().slice(0,10);
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveReturn(event)"><div class="mhead"><span>Buat Retur Pembelian</span><button type="button" class="btn-icon" onclick="closeModal()">&times;</button></div><div class="mbody"><div class="g2"><label class="f">Ref. Penerimaan<select class="select" id="rt-rec">'+rOpt+'</select></label><label class="f">Tanggal Retur<input class="input" id="rt-date" type="date" value="'+today+'"/></label></div><label class="f">Nama Barang<input class="input" id="rt-item" required/></label><div class="g3"><label class="f">Qty Retur<input class="input tabular" id="rt-qty" type="number" min="1" value="1"/></label><label class="f">Satuan<input class="input" id="rt-unit" value="Pcs"/></label><label class="f">Harga Satuan<input class="input tabular" id="rt-price" type="number" min="0" value="0"/></label></div><label class="f">Alasan Retur<textarea class="textarea" id="rt-reason" rows="2" required></textarea></label></div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-danger">Simpan Retur</button></div></form></div>';
    }
    function saveReturn(e) { e.preventDefault(); var rid=document.getElementById('rt-rec').value; var rec=state.receipts.find(function(x){return x.id===rid;}); if(!rec) return; var o={ id:'ret-'+Date.now(), number:'RT-2026-'+String(state.returns.length+1).padStart(3,'0'), date:document.getElementById('rt-date').value, receiptId:rec.id, receiptNumber:rec.number, poNumber:rec.poNumber, supplierId:rec.supplierId, supplierName:rec.supplierName, itemName:document.getElementById('rt-item').value.trim(), qty:Number(document.getElementById('rt-qty').value), unit:document.getElementById('rt-unit').value, unitPrice:Number(document.getElementById('rt-price').value), reason:document.getElementById('rt-reason').value.trim(), status:'Diproses' }; state.returns.unshift(o); saveState(); closeModal(); renderPage(); toast(o.number+' disimpan.'); }

    var editingProductId = '';
    function syncSubCats(catName, selectedSub) {
      var found = TB_CATS.find(function (x) { return x.c === catName; }) || TB_CATS[0];
      var subSel = document.getElementById('pr-sub');
      if (!subSel) return;
      subSel.innerHTML = found.s.map(function (sub) {
        return '<option value="'+esc(sub)+'" '+(sub===selectedSub?'selected':'')+'>'+esc(sub)+'</option>';
      }).join('');
    }
    function modalProduct(editId) {
      editingProductId = editId || '';
      var p = editId ? (state.products || []).find(function (x) { return x.id === editId; }) : null;
      var curCat = p ? p.category : TB_CATS[0].c;
      var catOpts = TB_CATS.map(function (x) { return '<option value="'+esc(x.c)+'" '+(x.c===curCat?'selected':'')+'>'+esc(x.c)+'</option>'; }).join('');
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><form class="modal" onclick="event.stopPropagation()" onsubmit="saveProduct(event)"><div class="mhead"><span>'+(p?'Ubah Produk '+esc(p.sku):'Tambah Produk Toko Bells')+'</span><button type="button" class="btn-icon" onclick="closeModal()">&times;</button></div><div class="mbody">' +
        '<div class="g2"><label class="f">SKU (opsional)<input class="input mono" id="pr-sku" value="'+esc(p?p.sku:'')+'" placeholder="Otomatis"/></label><label class="f">Nama Produk<input class="input" id="pr-name" value="'+esc(p?p.name:'')+'" required/></label></div>' +
        '<div class="g2"><label class="f">Kategori<select class="select" id="pr-cat" onchange="syncSubCats(this.value, \\'\\')">'+catOpts+'</select></label><label class="f">Sub-kategori<select class="select" id="pr-sub"></select></label></div>' +
        '<div class="g3"><label class="f">Satuan<input class="input" id="pr-unit" value="'+esc(p?p.unit:'Pcs')+'"/></label><label class="f">Harga Beli<input class="input tabular" id="pr-buy" type="number" min="0" value="'+(p?p.buyPrice:0)+'"/></label><label class="f">Harga Jual<input class="input tabular" id="pr-sell" type="number" min="0" value="'+(p?p.sellPrice:0)+'"/></label></div>' +
        '<div class="g2"><label class="f">Stok<input class="input tabular" id="pr-stock" type="number" min="0" value="'+(p?p.stock:0)+'"/></label><label class="f">Status<select class="select" id="pr-status"><option '+(!p||p.status==='Aktif'?'selected':'')+'>Aktif</option><option '+(p&&p.status==='Nonaktif'?'selected':'')+'>Nonaktif</option></select></label></div>' +
        '</div><div class="mfoot"><button type="button" class="btn btn-outline" onclick="closeModal()">Batal</button><button type="submit" class="btn btn-primary">Simpan Produk</button></div></form></div>';
      syncSubCats(curCat, p ? p.subcategory : '');
    }
    function saveProduct(e) {
      e.preventDefault();
      if (!state.products) state.products = [];
      var data = {
        sku: document.getElementById('pr-sku').value.trim(),
        name: document.getElementById('pr-name').value.trim(),
        category: document.getElementById('pr-cat').value,
        subcategory: document.getElementById('pr-sub').value,
        unit: document.getElementById('pr-unit').value.trim() || 'Pcs',
        buyPrice: Number(document.getElementById('pr-buy').value || 0),
        sellPrice: Number(document.getElementById('pr-sell').value || 0),
        stock: Number(document.getElementById('pr-stock').value || 0),
        status: document.getElementById('pr-status').value
      };
      if (editingProductId) {
        var tgt = state.products.find(function (x) { return x.id === editingProductId; });
        if (tgt) { Object.assign(tgt, data); tgt.sku = data.sku || tgt.sku; toast('Produk diperbarui.'); }
      } else {
        data.id = 'prd-' + Date.now();
        data.sku = data.sku || ('TB-' + String(state.products.length + 1).padStart(3, '0'));
        state.products.push(data);
        toast('Produk ' + data.sku + ' ditambahkan.');
      }
      editingProductId = '';
      saveState(); closeModal(); renderPage();
    }
    function delProduct(id) {
      state.products = (state.products || []).filter(function (p) { return p.id !== id; });
      saveState(); renderPage(); toast('Produk dihapus.');
    }

    function modalPoDoc(poId) {
      var po = state.pos.find(function(x){return x.id===poId;}); if(!po) return; var t = poTotal(po);
      document.getElementById('modal-root').innerHTML = '<div class="backdrop" onclick="closeModal()"><div class="modal modal-lg" onclick="event.stopPropagation()"><div class="mhead no-print"><span>Dokumen '+esc(po.number)+'</span><div><button class="btn btn-primary" onclick="window.print()">Cetak</button> <button class="btn btn-outline" onclick="closeModal()">Tutup</button></div></div><div class="mbody" style="padding:26px"><div style="display:flex;justify-content:space-between;border-bottom:1px solid #dee2e6;padding-bottom:12px"><div><strong>'+esc(state.company.name)+'</strong><div style="font-size:11px;color:#495057">Pemilik: '+esc(state.company.ownerName||OWNER_NAME)+'</div><div style="font-size:12px;color:#6c757d">'+esc(state.company.address)+'</div></div><div style="text-align:right;font-size:12px"><div style="color:#0d6efd;font-weight:700">PURCHASE ORDER</div><div class="mono"><strong>'+esc(po.number)+'</strong></div><div>'+esc(po.date)+'</div></div></div><div style="font-size:12px">Pemasok: <strong>'+esc(po.supplierName)+'</strong></div><table><thead><tr><th>Barang</th><th class="right">Qty</th><th>Unit</th><th class="right">Harga</th><th class="right">Jumlah</th></tr></thead><tbody>'+po.items.map(function(i){return '<tr><td>'+esc(i.itemName)+'</td><td class="right tabular">'+i.qty+'</td><td>'+esc(i.unit)+'</td><td class="right tabular">'+rp(i.unitPrice)+'</td><td class="right tabular">'+rp(i.qty*i.unitPrice)+'</td></tr>';}).join('')+'</tbody><tfoot><tr><td colspan="4" class="right">Grand Total</td><td class="right tabular">'+rp(t.grand)+'</td></tr></tfoot></table><div style="font-size:11px;color:#6c757d">'+esc(state.company.poFooter)+'</div></div></div></div>';
    }

    function saveCompany(e) {
      e.preventDefault();
      state.company = {
        name: document.getElementById('c-name').value.trim(),
        ownerName: document.getElementById('c-owner').value.trim(),
        address: document.getElementById('c-addr').value.trim(),
        phone: document.getElementById('c-phone').value.trim(),
        email: document.getElementById('c-email').value.trim(),
        npwp: document.getElementById('c-npwp').value.trim(),
        purchasingHead: document.getElementById('c-head').value.trim(),
        poFooter: document.getElementById('c-foot').value.trim()
      };
      saveState(); toast('Identitas perusahaan disimpan.');
    }
` + GAS_MODULES_SCRIPT + `
  </script>
</body>
</html>
`;

export const GAS_DEPLOY_STEPS = [
  {
    step: 1,
    title: 'Salin Code.gs, Purchasing.gs & Modules.gs',
    detail:
      'Di editor Google Apps Script (script.google.com), tempel isi tab Code.gs, lalu buat dua file skrip baru bernama Purchasing.gs dan Modules.gs (klik + -> Script) dan tempel masing-masing kodenya.',
  },
  {
    step: 2,
    title: 'Salin file Index.html terbaru (sudah memuat semua 7 modul)',
    detail:
      'Klik tab Index.html -> Salin Index.html, lalu tempel menggantikan isi lama file Index.html di Apps Script. File ini sudah membuka Inventory, Purchasing, Sales, Fixed Asset, Accounting, HRIS / Payroll, dan User Management.',
  },
  {
    step: 3,
    title: 'Opsional: sambungkan ke Google Sheets (1 klik)',
    detail:
      'Isi spreadsheetId di Code.gs dengan ID Google Sheets Anda, simpan (Ctrl+S), pilih fungsi setupSemuaModul() di dropdown atas editor, lalu klik Run 1x untuk membuat seluruh 21 tab database 7 modul ERP.',
  },
  {
    step: 4,
    title: 'Deploy / perbarui versi Web App',
    detail:
      'Klik Deploy -> Manage deployments -> ikon pensil (Edit) -> Version: New version -> Deploy (atau New deployment jika pertama kali). Sekarang ketujuh modul langsung bisa dibuka semuanya!',
  },
];
