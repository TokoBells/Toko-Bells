import QRCode from 'qrcode';
import { formatRupiah } from '../data/purchasingTypes';
import { CloudOrder, CloudOrderItem, TOKO_BELLS_STORE, formatCloudTimestamp } from './storefrontTypes';

function esc(raw: unknown): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function printHtmlViaHiddenIframe(html: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    window.print();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1500);
  };

  iframe.onload = () => {
    window.setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        window.print();
      } finally {
        cleanup();
      }
    }, 180);
  };

  // Fallback jika onload tidak terpicu pada sebagian browser
  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      // ignore
    } finally {
      cleanup();
    }
  }, 900);
}

export interface PrintablePosReceipt {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  number: string;
  dateTime: string;
  cashier: string;
  customerName: string;
  paymentMethod: string;
  lines: { name: string; sku: string; qty: number; price: number; lineTotal: number }[];
  subtotal: number;
  discount: number;
  total: number;
  paidAmount: number;
  change: number;
}

export function printThermalPosReceipt(
  receipt: PrintablePosReceipt,
  paperWidth: '58mm' | '80mm' = '58mm'
): void {
  const is80 = paperWidth === '80mm';
  const contentWidth = is80 ? '72mm' : '48mm';
  const fontSize = is80 ? '12px' : '11px';

  const linesHtml = receipt.lines
    .map(
      (l) => `
      <div class="item">
        <div class="item-name">${esc(l.name)}</div>
        <div class="row">
          <span>${esc(l.qty)} x ${esc(formatRupiah(l.price))}</span>
          <span>${esc(formatRupiah(l.lineTotal))}</span>
        </div>
      </div>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Struk ${esc(receipt.number)}</title>
  <style>
    @page { size: ${paperWidth} auto; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: ${contentWidth};
      margin: 0 auto;
      padding: 6px 4px 16px;
      font-family: 'Courier New', Courier, monospace;
      font-size: ${fontSize};
      line-height: 1.35;
      color: #000;
      background: #fff;
    }
    .center { text-align: center; }
    .bold { font-weight: 700; }
    .store-title { font-size: ${is80 ? '16px' : '14px'}; font-weight: 700; letter-spacing: 0.4px; }
    .muted { font-size: 10px; }
    .divider { border-top: 1px dashed #000; margin: 6px 0; }
    .row { display: flex; justify-content: space-between; gap: 6px; }
    .item { margin-bottom: 4px; }
    .item-name { font-weight: 700; word-break: break-word; }
    .total-row { font-size: ${is80 ? '14px' : '12.5px'}; font-weight: 700; margin-top: 3px; }
    .foot { margin-top: 8px; text-align: center; font-size: 10px; }
  </style>
</head>
<body>
  <div class="center">
    <div class="store-title">${esc(receipt.storeName)}</div>
    <div class="muted">${esc(receipt.storeAddress)}</div>
    ${receipt.storePhone ? `<div class="muted">WA: ${esc(receipt.storePhone)}</div>` : ''}
  </div>
  <div class="divider"></div>
  <div class="muted">
    <div class="row"><span>No. Struk</span><span class="bold">${esc(receipt.number)}</span></div>
    <div class="row"><span>Waktu</span><span>${esc(receipt.dateTime)}</span></div>
    <div class="row"><span>Kasir</span><span>${esc(receipt.cashier)}</span></div>
    <div class="row"><span>Pelanggan</span><span>${esc(receipt.customerName)}</span></div>
  </div>
  <div class="divider"></div>
  ${linesHtml}
  <div class="divider"></div>
  <div class="row"><span>Subtotal</span><span>${esc(formatRupiah(receipt.subtotal))}</span></div>
  ${receipt.discount > 0 ? `<div class="row"><span>Diskon</span><span>-${esc(formatRupiah(receipt.discount))}</span></div>` : ''}
  <div class="row total-row"><span>TOTAL</span><span>${esc(formatRupiah(receipt.total))}</span></div>
  <div class="row"><span>Bayar (${esc(receipt.paymentMethod)})</span><span>${esc(formatRupiah(receipt.paidAmount))}</span></div>
  <div class="row"><span>Kembalian</span><span>${esc(formatRupiah(receipt.change))}</span></div>
  <div class="divider"></div>
  <div class="foot">
    <div>Terima kasih telah berbelanja</div>
    <div class="bold">di ${esc(receipt.storeName)}!</div>
    <div style="margin-top:4px;">Barang yang sudah dibeli tidak dapat ditukar kecuali cacat produksi.</div>
  </div>
</body>
</html>`;

  printHtmlViaHiddenIframe(html);
}

export async function printEcommerceResi(
  order: CloudOrder,
  items: CloudOrderItem[],
  paperFormat: 'thermal100' | 'a4' = 'thermal100',
  storePhone = ''
): Promise<void> {
  const qrDataUrl = await QRCode.toDataURL(order.orderNumber, {
    width: 180,
    margin: 1,
    errorCorrectionLevel: 'M',
  }).catch(() => '');

  const isThermal = paperFormat === 'thermal100';
  const isPickup = order.deliveryMethod === 'Ambil di Toko';
  const isCod = order.paymentMethod === 'COD' && !isPickup;
  const totalQty = items.reduce((s, it) => s + it.qty, 0) || order.itemCount;

  const itemsRows = items.length
    ? items
        .map(
          (it, idx) => `
          <tr>
            <td style="width:22px;">${idx + 1}.</td>
            <td><strong>${esc(it.productName)}</strong><br/><span class="muted">${esc(it.sku)} · ${esc(formatRupiah(it.unitPrice))}</span></td>
            <td class="right bold">${esc(it.qty)} ${esc(it.unit)}</td>
            <td class="right mono">${esc(formatRupiah(it.lineTotal))}</td>
          </tr>`
        )
        .join('')
    : `<tr><td colspan="4" class="muted">Total ${esc(order.itemCount)} item pesanan ${esc(order.orderNumber)}</td></tr>`;

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Resi ${esc(order.orderNumber)}</title>
  <style>
    @page { size: ${isThermal ? '100mm 150mm' : 'A4 portrait'}; margin: ${isThermal ? '3mm' : '12mm'}; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      color: #111;
      background: #fff;
      font-size: ${isThermal ? '10.5px' : '12px'};
      line-height: 1.38;
    }
    .label {
      width: ${isThermal ? '94mm' : '100%'};
      max-width: ${isThermal ? '94mm' : '720px'};
      margin: 0 auto;
      border: 2px solid #111;
      padding: ${isThermal ? '8px' : '16px'};
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #111;
      padding-bottom: 6px;
      margin-bottom: 8px;
      gap: 8px;
    }
    .brand { font-size: ${isThermal ? '16px' : '20px'}; font-weight: 800; letter-spacing: 0.3px; }
    .badge {
      display: inline-block;
      border: 1.5px solid #111;
      padding: 2px 7px;
      font-size: 9.5px;
      font-weight: 700;
      text-transform: uppercase;
      background: ${isCod ? '#111' : '#fff'};
      color: ${isCod ? '#fff' : '#111'};
    }
    .resi-box {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border: 1.5px dashed #111;
      padding: 6px 8px;
      margin-bottom: 8px;
      gap: 8px;
    }
    .resi-num { font-family: 'Courier New', monospace; font-size: ${isThermal ? '14px' : '18px'}; font-weight: 800; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px; }
    .card { border: 1px solid #333; padding: 6px 8px; }
    .card-title { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #444; margin-bottom: 2px; }
    .muted { font-size: 9.5px; color: #444; }
    .bold { font-weight: 700; }
    .right { text-align: right; }
    .mono { font-family: 'Courier New', monospace; }
    table { width: 100%; border-collapse: collapse; margin: 6px 0; font-size: ${isThermal ? '9.5px' : '11px'}; }
    th, td { border-bottom: 1px solid #bbb; padding: 4px 3px; vertical-align: top; }
    th { background: #f2f2f2; text-align: left; font-size: 9px; text-transform: uppercase; }
    .totals { margin-top: 6px; border-top: 2px solid #111; padding-top: 5px; }
    .trow { display: flex; justify-content: space-between; padding: 1.5px 0; }
    .tgrand { font-size: ${isThermal ? '13px' : '15px'}; font-weight: 800; border-top: 1px dashed #111; margin-top: 3px; padding-top: 4px; }
    .cod-strip {
      margin-top: 6px;
      padding: 5px 8px;
      background: #111;
      color: #fff;
      font-weight: 800;
      text-align: center;
      font-size: ${isThermal ? '11.5px' : '13px'};
    }
    .note { margin-top: 6px; padding: 5px 7px; background: #f7f7f7; border: 1px solid #ccc; font-size: 9.5px; }
  </style>
</head>
<body>
  <div class="label">
    <div class="header">
      <div>
        <div class="brand">${esc(TOKO_BELLS_STORE.name)}</div>
        <div class="muted">${isPickup ? 'BUKTI PENGAMBILAN DI TOKO' : 'RESI PENGIRIMAN E-COMMERCE'} · ${esc(formatCloudTimestamp(order.createdAt))}</div>
      </div>
      <div class="right">
        <span class="badge">${isPickup ? 'AMBIL DI TOKO' : isCod ? 'COD' : 'NON-COD'}</span>
        <div class="muted" style="margin-top:2px;">${esc(order.paymentMethod)}</div>
      </div>
    </div>

    <div class="resi-box">
      <div>
        <div class="card-title">No. Resi / No. Pesanan</div>
        <div class="resi-num">${esc(order.orderNumber)}</div>
        <div class="muted">Status: <strong>${esc(order.status)}</strong> · Total Qty: <strong>${esc(totalQty)} pcs</strong></div>
      </div>
      ${qrDataUrl ? `<img src="${qrDataUrl}" alt="QR Resi" style="width:${isThermal ? '60px' : '74px'};height:${isThermal ? '60px' : '74px'};" />` : ''}
    </div>

    <div class="grid2">
      <div class="card">
        <div class="card-title">Pengirim (Identitas Toko)</div>
        <div class="bold">${esc(TOKO_BELLS_STORE.name)}</div>
        <div class="muted">${esc(TOKO_BELLS_STORE.address)}</div>
        <div class="muted">Pemilik: ${esc(TOKO_BELLS_STORE.owner)}</div>
        ${storePhone ? `<div class="muted">Telp/WA: ${esc(storePhone)}</div>` : ''}
      </div>
      <div class="card">
        <div class="card-title">Penerima (Identitas Pembeli)</div>
        <div class="bold">${esc(order.buyerName)}</div>
        <div class="muted">Telp/WA: <strong>${esc(order.buyerPhone)}</strong></div>
        <div class="muted">${esc(order.shippingAddress)}, ${esc(order.shippingCity)} ${esc(order.postalCode || '')}</div>
        ${isPickup && order.pickupSchedule ? `<div class="muted">Jadwal Ambil: <strong>${esc(order.pickupSchedule)}</strong></div>` : ''}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Produk</th>
          <th class="right">Qty</th>
          <th class="right">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        ${itemsRows}
      </tbody>
    </table>

    <div class="totals">
      <div class="trow"><span>Subtotal Barang (${esc(totalQty)} item)</span><span class="mono">${esc(formatRupiah(order.subtotal))}</span></div>
      ${(order.discountAmount || 0) > 0 ? `<div class="trow"><span>Diskon ${esc(order.voucherCode || 'Promo')}</span><span class="mono">-${esc(formatRupiah(order.discountAmount || 0))}</span></div>` : ''}
      <div class="trow"><span>Ongkos Kirim${typeof order.distanceKm === 'number' && order.distanceKm > 0 ? ` (±${esc(order.distanceKm)} km)` : ''}</span><span class="mono">${order.shippingFee === 0 ? 'GRATIS' : esc(formatRupiah(order.shippingFee))}</span></div>
      <div class="trow tgrand"><span>TOTAL KESELURUHAN</span><span class="mono">${esc(formatRupiah(order.totalAmount))}</span></div>
    </div>

    ${isCod ? `<div class="cod-strip">TAGIH COD: ${esc(formatRupiah(order.totalAmount))}</div>` : ''}
    ${order.notes ? `<div class="note"><strong>Catatan:</strong> ${esc(order.notes)}</div>` : ''}
  </div>
</body>
</html>`;

  printHtmlViaHiddenIframe(html);
}
