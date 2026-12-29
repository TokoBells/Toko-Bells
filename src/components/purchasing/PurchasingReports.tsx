import { useMemo, useState } from 'react';
import { Printer, Download, FileDown } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  OWNER_NAME,
  PurchasingState,
  calcPoTotals,
  calcReceiptTotal,
  calcReturnTotal,
  formatRupiah,
  formatShortDate,
} from '../../data/purchasingTypes';
import {
  createOfficialStampDataUrl,
  createOwnerSignatureDataUrl,
} from '../../utils/officialStamp';

export type ReportKind =
  | 'lap-pemasok'
  | 'lap-po-periode'
  | 'lap-po-pemasok'
  | 'lap-terima-periode'
  | 'lap-terima-pemasok'
  | 'lap-retur-periode';

const REPORT_TITLES: Record<ReportKind, string> = {
  'lap-pemasok': 'Laporan Data Pemasok',
  'lap-po-periode': 'Laporan Pesanan Pembelian per-Periode',
  'lap-po-pemasok': 'Laporan Pesanan Pembelian per-Pemasok',
  'lap-terima-periode': 'Laporan Penerimaan Barang per-Periode',
  'lap-terima-pemasok': 'Laporan Penerimaan Barang per-Pemasok',
  'lap-retur-periode': 'Laporan Retur Barang per-Periode',
};

interface PurchasingReportsProps {
  kind: ReportKind;
  state: PurchasingState;
}

function formatLongIndonesianDate(date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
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
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function PurchasingReports({ kind, state }: PurchasingReportsProps) {
  const [dateFrom, setDateFrom] = useState('2026-07-01');
  const [dateTo, setDateTo] = useState('2026-12-31');
  const [supplierFilter, setSupplierFilter] = useState('ALL');

  const isPeriod =
    kind === 'lap-po-periode' ||
    kind === 'lap-terima-periode' ||
    kind === 'lap-retur-periode';
  const isSupplier =
    kind === 'lap-po-pemasok' || kind === 'lap-terima-pemasok';

  const storeName = state.company.name?.trim() || 'Toko Bells';
  const ownerName = state.company.ownerName?.trim() || OWNER_NAME;
  const todayLabel = useMemo(() => formatLongIndonesianDate(new Date()), []);
  const stampUrl = useMemo(
    () => (typeof document !== 'undefined' ? createOfficialStampDataUrl(storeName) : ''),
    [storeName]
  );
  const signatureUrl = useMemo(
    () => (typeof document !== 'undefined' ? createOwnerSignatureDataUrl() : ''),
    []
  );

  const groupName = (id: string) =>
    state.groups.find((g) => g.id === id)?.name ?? 'Umum';

  const subtitle = useMemo(() => {
    if (isPeriod) {
      return `Periode ${formatShortDate(dateFrom)} – ${formatShortDate(dateTo)}`;
    }
    if (isSupplier) {
      const label =
        supplierFilter === 'ALL'
          ? 'Semua Pemasok'
          : state.suppliers.find((s) => s.id === supplierFilter)?.name ?? '-';
      return `Pemasok: ${label}`;
    }
    return 'Seluruh master data pemasok aktif';
  }, [isPeriod, isSupplier, dateFrom, dateTo, supplierFilter, state.suppliers]);

  const reportData = useMemo(() => {
    const inPeriod = (iso: string) => {
      if (dateFrom && iso < dateFrom) return false;
      if (dateTo && iso > dateTo) return false;
      return true;
    };

    if (kind === 'lap-pemasok') {
      const headers = ['Kode', 'Nama Pemasok', 'Kelompok', 'PIC', 'Telepon', 'Email', 'Alamat', 'Termin'];
      const rows = state.suppliers.map((s) => [
        s.code,
        s.name,
        groupName(s.groupId),
        s.pic,
        s.phone,
        s.email,
        s.address,
        s.paymentTerms,
      ]);
      return { headers, rows, totalLabel: `${rows.length} Pemasok`, totalValue: '' };
    }

    if (kind === 'lap-po-periode' || kind === 'lap-po-pemasok') {
      const filtered = state.pos.filter((po) => {
        if (kind === 'lap-po-periode') return inPeriod(po.date);
        return supplierFilter === 'ALL' || po.supplierId === supplierFilter;
      });
      const headers = ['No. PO', 'Tanggal', 'Pemasok', 'Item', 'Status', 'Grand Total'];
      const rows = filtered.map((po) => [
        po.number,
        formatShortDate(po.date),
        po.supplierName,
        po.items.map((i) => `${i.itemName} (${i.qty} ${i.unit})`).join('; '),
        po.status,
        calcPoTotals(po).grandTotal,
      ]);
      const sum = filtered.reduce((acc, po) => acc + calcPoTotals(po).grandTotal, 0);
      return { headers, rows, totalLabel: `${filtered.length} Dokumen P.O`, totalValue: formatRupiah(sum) };
    }

    if (kind === 'lap-terima-periode' || kind === 'lap-terima-pemasok') {
      const filtered = state.receipts.filter((r) => {
        if (kind === 'lap-terima-periode') return inPeriod(r.date);
        return supplierFilter === 'ALL' || r.supplierId === supplierFilter;
      });
      const headers = ['No. Penerimaan', 'Tanggal', 'Ref. PO', 'Pemasok', 'Gudang', 'Total Nilai'];
      const rows = filtered.map((r) => [
        r.number,
        formatShortDate(r.date),
        r.poNumber,
        r.supplierName,
        r.warehouse,
        calcReceiptTotal(r),
      ]);
      const sum = filtered.reduce((acc, r) => acc + calcReceiptTotal(r), 0);
      return { headers, rows, totalLabel: `${filtered.length} Penerimaan`, totalValue: formatRupiah(sum) };
    }

    const filteredRet = state.returns.filter((r) => inPeriod(r.date));
    const headers = ['No. Retur', 'Tanggal', 'Pemasok', 'Barang', 'Qty', 'Status', 'Total Retur'];
    const rows = filteredRet.map((r) => [
      r.number,
      formatShortDate(r.date),
      r.supplierName,
      r.itemName,
      `${r.qty} ${r.unit}`,
      r.status,
      calcReturnTotal(r),
    ]);
    const sum = filteredRet.reduce((acc, r) => acc + calcReturnTotal(r), 0);
    return { headers, rows, totalLabel: `${filteredRet.length} Retur`, totalValue: formatRupiah(sum) };
  }, [kind, state, dateFrom, dateTo, supplierFilter]);

  const numericColIndex = reportData.headers.length - 1;
  const hasMoneyCol = kind !== 'lap-pemasok';

  const handleDownloadPdf = () => {
    const isLandscape = kind === 'lap-pemasok';
    const doc = new jsPDF({
      orientation: isLandscape ? 'landscape' : 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const marginX = 14;

    // Kop Toko Bells
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(33, 37, 41);
    doc.text(state.company.name || 'Toko Bells', marginX, 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(108, 117, 125);
    const contactLine = [state.company.address, state.company.phone, state.company.email]
      .filter(Boolean)
      .join('  |  ');
    if (contactLine) {
      doc.text(contactLine, marginX, 21.5);
    }

    doc.setDrawColor(222, 226, 230);
    doc.setLineWidth(0.5);
    doc.line(marginX, 24.5, pageW - marginX, 24.5);

    // Judul Laporan
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(33, 37, 41);
    doc.text(REPORT_TITLES[kind], marginX, 31.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(73, 80, 87);
    doc.text(subtitle, marginX, 36.5);

    const bodyRows = reportData.rows.map((row) =>
      row.map((cell, cIdx) =>
        hasMoneyCol && cIdx === numericColIndex ? formatRupiah(Number(cell)) : String(cell ?? '')
      )
    );

    const footRow = hasMoneyCol
      ? [
          {
            content: `Total Ringkasan: ${reportData.totalLabel}`,
            colSpan: reportData.headers.length - 1,
            styles: { halign: 'left' as const },
          },
          {
            content: reportData.totalValue,
            styles: { halign: 'right' as const },
          },
        ]
      : [
          {
            content: `Total Ringkasan: ${reportData.totalLabel}`,
            colSpan: reportData.headers.length,
            styles: { halign: 'left' as const },
          },
        ];

    autoTable(doc, {
      startY: 41,
      margin: { left: marginX, right: marginX },
      head: [reportData.headers],
      body:
        bodyRows.length > 0
          ? bodyRows
          : [[{ content: 'Tidak ada data untuk filter ini.', colSpan: reportData.headers.length, styles: { halign: 'center' } }]],
      foot: [footRow],
      theme: 'grid',
      styles: {
        fontSize: isLandscape ? 7.5 : 8,
        cellPadding: 2.5,
        textColor: [33, 37, 41],
        lineColor: [222, 226, 230],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [52, 58, 64],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      footStyles: {
        fillColor: [248, 249, 250],
        textColor: [33, 37, 41],
        fontStyle: 'bold',
      },
      columnStyles: hasMoneyCol
        ? { [numericColIndex]: { halign: 'right', fontStyle: 'bold' } }
        : {},
    });

    // TTD Otomatis & Stempel Resmi Pemilik Toko
    const finalY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 80;
    let sigY = finalY + 12;
    if (sigY + 42 > pageH - 12) {
      doc.addPage();
      sigY = 24;
    }

    const sigCenterX = pageW - marginX - 32;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(33, 37, 41);
    doc.text(todayLabel, sigCenterX, sigY, { align: 'center' });
    doc.text('Mengetahui,', sigCenterX, sigY + 5, { align: 'center' });
    doc.setFont('helvetica', 'bold');
    doc.text(`Pemilik ${storeName}`, sigCenterX, sigY + 10, {
      align: 'center',
    });

    // Official round stamp (slightly overlapping left side of signature)
    if (stampUrl) {
      doc.addImage(stampUrl, 'PNG', sigCenterX - 35, sigY + 9, 28, 28);
    }

    // Automatic owner handwritten signature
    if (signatureUrl) {
      doc.addImage(signatureUrl, 'PNG', sigCenterX - 21, sigY + 13, 44, 15);
    }

    // Signature line + owner name
    const nameY = sigY + 33;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(33, 37, 41);
    doc.text(ownerName, sigCenterX, nameY, { align: 'center' });
    const nameWidth = Math.max(doc.getTextWidth(ownerName) + 6, 44);
    doc.setDrawColor(52, 58, 64);
    doc.setLineWidth(0.3);
    doc.line(sigCenterX - nameWidth / 2, nameY + 1.2, sigCenterX + nameWidth / 2, nameY + 1.2);

    // Subtle official footer note
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(7.5);
    doc.setTextColor(108, 117, 125);
    doc.text(
      `Dokumen resmi ${storeName} — disahkan secara elektronik dengan tanda tangan & stempel pemilik toko.`,
      marginX,
      pageH - 8
    );

    doc.save(`${kind}.pdf`);
  };

  return (
    <div className="bg-white border border-[#dee2e6] rounded-lg shadow-sm overflow-hidden">
      {/* Header & Filter Bar */}
      <div className="p-4 border-b border-[#dee2e6] flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2.5">
          {isPeriod && (
            <>
              <label className="inline-flex items-center gap-1.5 text-xs text-[#495057]">
                <span>Dari</span>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da] tabular-nums"
                />
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-[#495057]">
                <span>Sampai</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da] tabular-nums"
                />
              </label>
            </>
          )}
          {isSupplier && (
            <label className="inline-flex items-center gap-1.5 text-xs text-[#495057]">
              <span>Pemasok</span>
              <select
                value={supplierFilter}
                onChange={(e) => setSupplierFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded border border-[#ced4da] bg-white"
              >
                <option value="ALL">Semua Pemasok</option>
                {state.suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </label>
          )}
          {kind === 'lap-pemasok' && (
            <span className="text-xs text-[#6c757d]">
              Menampilkan seluruh master data pemasok aktif
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadCsv(`${kind}.csv`, reportData.headers, reportData.rows)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-[#198754] text-[#198754] hover:bg-[#198754] hover:text-white transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-[#dc3545] text-white hover:bg-[#bb2d3b] transition-colors whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5" /> Unduh PDF
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-[#0d6efd] text-white hover:bg-[#0b5ed7] transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak Laporan
          </button>
        </div>
      </div>

      {/* Printable Header */}
      <div className="px-5 pt-5 pb-3 border-b border-[#f1f3f5]">
        <p className="text-base font-bold text-[#212529]">{REPORT_TITLES[kind]}</p>
        <p className="text-xs text-[#6c757d] mt-0.5">
          {state.company.name} · {subtitle}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-[#f8f9fa] text-[#495057] border-b border-[#dee2e6]">
            <tr>
              {reportData.headers.map((h, i) => (
                <th
                  key={h}
                  className={`py-2.5 px-4 font-semibold whitespace-nowrap ${
                    hasMoneyCol && i === numericColIndex ? 'text-right' : 'text-left'
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e9ecef] text-[#212529]">
            {reportData.rows.length === 0 ? (
              <tr>
                <td colSpan={reportData.headers.length} className="py-10 text-center text-[#6c757d]">
                  Tidak ada data untuk filter ini.
                </td>
              </tr>
            ) : (
              reportData.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#f8f9fa]">
                  {row.map((cell, cIdx) => {
                    const isMoney = hasMoneyCol && cIdx === numericColIndex;
                    return (
                      <td
                        key={cIdx}
                        className={`py-2.5 px-4 ${
                          isMoney
                            ? 'text-right font-semibold tabular-nums whitespace-nowrap'
                            : cIdx === 0
                              ? 'font-mono font-medium whitespace-nowrap'
                              : ''
                        }`}
                      >
                        {isMoney ? formatRupiah(Number(cell)) : cell}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr className="bg-[#f8f9fa] border-t border-[#dee2e6] font-bold text-[#212529]">
              <td
                colSpan={hasMoneyCol ? reportData.headers.length - 1 : reportData.headers.length}
                className="py-2.5 px-4 text-xs"
              >
                Total Ringkasan: {reportData.totalLabel}
              </td>
              {hasMoneyCol && (
                <td className="py-2.5 px-4 text-right text-xs tabular-nums whitespace-nowrap">
                  {reportData.totalValue}
                </td>
              )}
            </tr>
          </tfoot>
        </table>
      </div>

      {/* TTD Otomatis & Stempel Resmi Pemilik Toko */}
      <div className="px-6 pt-8 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 break-inside-avoid">
        <p className="text-[11px] italic text-[#6c757d]">
          Dokumen resmi {storeName} — disahkan secara elektronik dengan tanda tangan &amp; stempel pemilik toko.
        </p>
        <div className="w-60 self-end text-center text-xs text-[#212529]">
          <p className="text-[#495057]">{todayLabel}</p>
          <p className="mt-1">Mengetahui,</p>
          <p className="font-semibold">Pemilik {storeName}</p>
          <div className="relative h-20 flex items-center justify-center my-0.5">
            {stampUrl && (
              <img
                src={stampUrl}
                alt={`Stempel resmi ${storeName}`}
                className="w-24 h-24 object-contain absolute -left-1 -top-2 pointer-events-none select-none"
              />
            )}
            {signatureUrl && (
              <img
                src={signatureUrl}
                alt={`Tanda tangan ${ownerName}`}
                className="w-40 h-14 object-contain relative z-10 pointer-events-none select-none"
              />
            )}
          </div>
          <p className="font-bold underline underline-offset-4">{ownerName}</p>
        </div>
      </div>
    </div>
  );
}

