import fs from 'node:fs';
import path from 'node:path';
import PptxGenJS from 'pptxgenjs';

const ROOT = process.cwd();
const ASSETS = path.join(ROOT, 'scripts/pdf_assets');
const OUT_FILE = path.join(ROOT, 'public', 'PPT_Agile_Scrum_ERP_Purchasing_Toko_Bells.pptx');

// Palette: cohesive academic navy + Toko Bells plum + Purchasing teal + UNIS green
const C = {
  navy: '1B365D',
  navyDark: '122645',
  plum: '6E3867',
  teal: '0F766E',
  green: '14532D',
  greenOk: '15803D',
  amber: 'B45309',
  red: 'B91C1C',
  bg: 'F8F9FC',
  white: 'FFFFFF',
  border: 'DCE2EE',
  borderSoft: 'E6E9F2',
  tintNavy: 'EEF3FA',
  tintPlum: 'F8F1F7',
  tintTeal: 'ECFDF8',
  tintGreen: 'F0FDF4',
  tintAmber: 'FFFBEB',
  tintRed: 'FEF2F2',
  text: '1E293B',
  muted: '475569',
  lightText: 'E2E8F0',
};

const FONT = 'Calibri';

function img(name: string): string {
  return path.join(ASSETS, name);
}

// Helper: calculate contain-fit rectangle keeping natural aspect ratio
function fitBox(imgW: number, imgH: number, maxW: number, maxH: number, x: number, y: number) {
  const ratio = Math.min(maxW / imgW, maxH / imgH);
  const w = imgW * ratio;
  const h = imgH * ratio;
  return {
    x: x + (maxW - w) / 2,
    y: y + (maxH - h) / 2,
    w,
    h,
  };
}

function addContentChrome(
  slide: PptxGenJS.Slide,
  sectionTag: string,
  title: string,
  slideNum: number,
  totalSlides: number,
  accentColor = C.navy
) {
  slide.background = { color: C.bg };

  // Subtle top accent bar
  slide.addShape('rect', {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.09,
    fill: { color: accentColor },
    line: { color: accentColor, width: 0 },
  });

  // Section pill tag
  slide.addShape('roundRect', {
    x: 0.55,
    y: 0.25,
    w: Math.max(1.9, sectionTag.length * 0.1 + 0.4),
    h: 0.29,
    rectRadius: 0.08,
    fill: { color: accentColor },
    line: { color: accentColor, width: 0 },
  });
  slide.addText(sectionTag.toUpperCase(), {
    x: 0.55,
    y: 0.25,
    w: Math.max(1.9, sectionTag.length * 0.1 + 0.4),
    h: 0.29,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: C.white,
    align: 'center',
    valign: 'middle',
  });

  // Main slide title
  slide.addText(title, {
    x: 0.55,
    y: 0.58,
    w: 12.23,
    h: 0.48,
    fontFace: FONT,
    fontSize: 22,
    bold: true,
    color: C.navyDark,
    valign: 'middle',
  });

  // Hairline divider
  slide.addShape('rect', {
    x: 0.55,
    y: 1.09,
    w: 12.23,
    h: 0.02,
    fill: { color: C.border },
    line: { color: C.border, width: 0 },
  });

  // Footer bar
  slide.addShape('rect', {
    x: 0.55,
    y: 7.05,
    w: 12.23,
    h: 0.015,
    fill: { color: C.border },
    line: { color: C.border, width: 0 },
  });
  slide.addText(
    'Agile and Scrum Methods · Sistem ERP Full Integrated Modul Purchasing — Toko Bells  |  Aulia Miftah Az-Zahra (2306030006)',
    {
      x: 0.55,
      y: 7.1,
      w: 10.6,
      h: 0.28,
      fontFace: FONT,
      fontSize: 8.5,
      color: C.muted,
      valign: 'middle',
    }
  );
  slide.addText(`${slideNum} / ${totalSlides}`, {
    x: 11.78,
    y: 7.1,
    w: 1.0,
    h: 0.28,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: C.navy,
    align: 'right',
    valign: 'middle',
  });
}

function addCard(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  fill = C.white,
  borderColor = C.border,
  topAccent?: string
) {
  slide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: 0.08,
    fill: { color: fill },
    line: { color: borderColor, width: 0.9 },
  });
  if (topAccent) {
    slide.addShape('rect', {
      x: x + 0.02,
      y,
      w: w - 0.04,
      h: 0.075,
      fill: { color: topAccent },
      line: { color: topAccent, width: 0 },
    });
  }
}

function addImageFrame(
  slide: PptxGenJS.Slide,
  fileName: string,
  natW: number,
  natH: number,
  x: number,
  y: number,
  w: number,
  h: number,
  caption?: string
) {
  const capH = caption ? 0.34 : 0;
  addCard(slide, x, y, w, h, C.white, C.border);
  const pad = 0.09;
  const box = fitBox(natW, natH, w - pad * 2, h - capH - pad * 2, x + pad, y + pad);
  slide.addImage({
    path: img(fileName),
    x: box.x,
    y: box.y,
    w: box.w,
    h: box.h,
  });
  if (caption) {
    slide.addText(caption, {
      x: x + 0.1,
      y: y + h - capH - 0.03,
      w: w - 0.2,
      h: capH,
      fontFace: FONT,
      fontSize: 9,
      italic: true,
      color: C.muted,
      align: 'center',
      valign: 'middle',
    });
  }
}

function addNumberedBadgeText(
  slide: PptxGenJS.Slide,
  num: string,
  heading: string,
  desc: string,
  x: number,
  y: number,
  w: number,
  h: number,
  badgeColor = C.red
) {
  slide.addShape('ellipse', {
    x,
    y: y + 0.04,
    w: 0.34,
    h: 0.34,
    fill: { color: badgeColor },
    line: { color: C.white, width: 1.2 },
  });
  slide.addText(num, {
    x,
    y: y + 0.04,
    w: 0.34,
    h: 0.34,
    fontFace: FONT,
    fontSize: 10.5,
    bold: true,
    color: C.white,
    align: 'center',
    valign: 'middle',
  });
  slide.addText(
    [
      { text: `${heading}\n`, options: { bold: true, fontSize: 11.5, color: C.navyDark } },
      { text: desc, options: { fontSize: 10.2, color: C.text } },
    ],
    {
      x: x + 0.44,
      y,
      w: w - 0.44,
      h,
      fontFace: FONT,
      valign: 'top',
      lineSpacingMultiple: 1.18,
    }
  );
}

async function main() {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
  pptx.author = 'Aulia Miftah Az-Zahra';
  pptx.company = 'Universitas Islam Syekh-Yusuf — Toko Bells';
  pptx.title = 'Penerapan Metode Agile Scrum pada Sistem ERP Purchasing Toko Bells';
  pptx.subject = 'Presentasi Laporan Akhir Agile and Scrum Methods';

  const TOTAL = 24;

  // =========================================================
  // SLIDE 1 — COVER SLIDE
  // =========================================================
  {
    const s = pptx.addSlide();
    s.background = { color: C.navyDark };

    // Geometric accents
    s.addShape('rect', { x: 0, y: 0, w: 0.28, h: 7.5, fill: { color: C.plum }, line: { width: 0 } });
    s.addShape('rect', { x: 9.75, y: 0, w: 3.583, h: 7.5, fill: { color: '1F4068' }, line: { width: 0 } });
    s.addShape('rect', { x: 9.75, y: 0, w: 0.08, h: 7.5, fill: { color: C.teal }, line: { width: 0 } });

    // Top course label
    s.addShape('roundRect', {
      x: 0.85,
      y: 0.72,
      w: 4.55,
      h: 0.4,
      rectRadius: 0.08,
      fill: { color: C.plum },
      line: { width: 0 },
    });
    s.addText('MATA KULIAH: AGILE AND SCRUM METHODS', {
      x: 0.85,
      y: 0.72,
      w: 4.55,
      h: 0.4,
      fontFace: FONT,
      fontSize: 10.5,
      bold: true,
      color: C.white,
      align: 'center',
      valign: 'middle',
    });

    // Title
    s.addText(
      'Penerapan Metode Agile Scrum\npada Perancangan & Implementasi\nSistem ERP Full Integrated\nModul Purchasing — Toko Bells',
      {
        x: 0.85,
        y: 1.48,
        w: 8.4,
        h: 2.85,
        fontFace: FONT,
        fontSize: 31,
        bold: true,
        color: C.white,
        lineSpacingMultiple: 1.16,
      }
    );

    s.addText(
      'Presentasi Lengkap Laporan Akhir: Penjelasan 8 Tahap Agile Scrum, Keterkaitan Nyata dengan Sistem, Dokumentasi Teknis, dan Panduan Penggunaan (Manual Book)',
      {
        x: 0.85,
        y: 4.35,
        w: 8.1,
        h: 0.8,
        fontFace: FONT,
        fontSize: 13.5,
        color: C.lightText,
        lineSpacingMultiple: 1.25,
      }
    );

    // Presenter details card
    s.addShape('roundRect', {
      x: 0.85,
      y: 5.45,
      w: 8.2,
      h: 1.42,
      rectRadius: 0.1,
      fill: { color: '10213A' },
      line: { color: '33537D', width: 1 },
    });
    s.addText(
      [
        { text: 'Disusun Oleh:  ', options: { color: '93C5FD', bold: true, fontSize: 11.5 } },
        { text: 'Aulia Miftah Az-Zahra  ·  NIM: 2306030006  ·  Bisnis Digital 7B\n', options: { color: C.white, bold: true, fontSize: 12.5 } },
        { text: 'Dosen Pengampu:  ', options: { color: '93C5FD', bold: true, fontSize: 11.5 } },
        { text: 'Bapak Achmad Fauzi S.Kom., M.Kom.\n', options: { color: C.white, fontSize: 12 } },
        { text: 'Tanggal / Tempat:  ', options: { color: '93C5FD', bold: true, fontSize: 11.5 } },
        { text: 'Tangerang, 25 Desember 2026', options: { color: C.lightText, fontSize: 11.5 } },
      ],
      {
        x: 1.15,
        y: 5.56,
        w: 7.7,
        h: 1.2,
        fontFace: FONT,
        valign: 'middle',
        lineSpacingMultiple: 1.38,
      }
    );

    // Right panel: UNIS Logo card + University info
    s.addShape('roundRect', {
      x: 10.32,
      y: 1.5,
      w: 2.46,
      h: 2.46,
      rectRadius: 0.16,
      fill: { color: C.white },
      line: { color: C.border, width: 1 },
    });
    s.addImage({
      path: img('img_01.jpg'),
      x: 10.52,
      y: 1.7,
      w: 2.06,
      h: 2.05,
    });
    s.addText(
      [
        { text: 'PROGRAM STUDI\nBISNIS DIGITAL\n\n', options: { bold: true, fontSize: 13, color: C.white } },
        { text: 'Fakultas Ekonomi dan Bisnis\n', options: { fontSize: 11.5, color: C.lightText } },
        { text: 'Universitas Islam\nSyekh-Yusuf (UNIS)\n\n', options: { bold: true, fontSize: 12.5, color: 'A7F3D0' } },
        { text: '2026', options: { bold: true, fontSize: 16, color: C.white } },
      ],
      {
        x: 10.05,
        y: 4.25,
        w: 3.0,
        h: 2.5,
        fontFace: FONT,
        align: 'center',
        valign: 'top',
        lineSpacingMultiple: 1.18,
      }
    );
  }

  // =========================================================
  // SLIDE 2 — LATAR BELAKANG & RUMUSAN MASALAH
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'BAB I · Pendahuluan', 'Latar Belakang, Rumusan Masalah & Tujuan', 2, TOTAL, C.navy);

    // Left column: Latar Belakang card
    addCard(s, 0.55, 1.32, 6.25, 3.65, C.white, C.border, C.navy);
    s.addText('Mengapa Toko Bells Membutuhkan Sistem Ini?', {
      x: 0.82,
      y: 1.5,
      w: 5.7,
      h: 0.36,
      fontFace: FONT,
      fontSize: 14,
      bold: true,
      color: C.navy,
    });
    s.addText(
      'Toko Bells adalah usaha ritel yang menjual kebutuhan harian dan hadiah dalam 7 kategori utama dan 17 sub-kategori (aksesori rambut, perlengkapan sekolah, ulang tahun, kado, tumbler, mainan, dan skincare). Keragaman ini menuntut kerja sama rapi dengan banyak jenis pemasok—mulai dari distributor, supplier utama, agen, grosir, importir, produsen lokal, hingga reseller resmi.\n\n' +
        'Jika pencatatan belanja stok masih manual atau terpisah-pisah, muncul risiko nyata: nomor pesanan ganda, salah hitung harga dan PPN 11%, sulit melacak barang masuk atau retur rusak, tidak ada catatan siapa yang mengubah data (Audit Trail), serta lambatnya membuat laporan resmi bertanda tangan pemilik toko.',
      {
        x: 0.82,
        y: 1.94,
        w: 5.72,
        h: 2.85,
        fontFace: FONT,
        fontSize: 11.4,
        color: C.text,
        lineSpacingMultiple: 1.24,
        valign: 'top',
      }
    );

    // Bottom left: Ruang Lingkup highlight
    addCard(s, 0.55, 5.15, 6.25, 1.65, C.tintTeal, '99F6E4', C.teal);
    s.addText('Ruang Lingkup & Solusi', {
      x: 0.82,
      y: 5.32,
      w: 5.7,
      h: 0.32,
      fontFace: FONT,
      fontSize: 12.5,
      bold: true,
      color: C.teal,
    });
    s.addText(
      'Sistem yang dibangun mencakup gerbang Login, Launcher 7 modul ERP (Inventory, Purchasing, Sales, Fixed Asset, Accounting, HRIS/Payroll, User Management), serta implementasi penuh Modul Purchasing berbasis web dan Google Apps Script (Google Sheets).',
      {
        x: 0.82,
        y: 5.68,
        w: 5.7,
        h: 1.0,
        fontFace: FONT,
        fontSize: 10.8,
        color: C.text,
        lineSpacingMultiple: 1.22,
      }
    );

    // Right column: Rumusan Masalah + Tujuan & Manfaat
    addCard(s, 7.05, 1.32, 5.73, 2.85, C.white, C.border, C.plum);
    s.addText('3 Rumusan Masalah', {
      x: 7.32,
      y: 1.5,
      w: 5.2,
      h: 0.34,
      fontFace: FONT,
      fontSize: 13.5,
      bold: true,
      color: C.plum,
    });
    addNumberedBadgeText(s, '1', 'Konsep & Penerapan Agile Scrum', 'Apa arti 8 poin Agile Scrum dan bagaimana penerapannya langsung pada Sistem ERP Purchasing Toko Bells?', 7.32, 1.92, 5.2, 0.72, C.plum);
    addNumberedBadgeText(s, '2', 'Dokumentasi & Panduan Penggunaan', 'Bagaimana arsitektur, struktur database Google Sheets, flowchart, dan Manual Book dari Login hingga Deploy GAS?', 7.32, 2.68, 5.2, 0.72, C.plum);
    addNumberedBadgeText(s, '3', 'Evaluasi Hasil Proyek', 'Bagaimana rekapitulasi data operasional dan hasil pengujian fungsional (black-box testing) sistem?', 7.32, 3.44, 5.2, 0.65, C.plum);

    addCard(s, 7.05, 4.35, 5.73, 2.45, C.white, C.border, C.greenOk);
    s.addText('Tujuan & Manfaat Utama', {
      x: 7.32,
      y: 4.52,
      w: 5.2,
      h: 0.34,
      fontFace: FONT,
      fontSize: 13.5,
      bold: true,
      color: C.greenOk,
    });
    s.addText(
      [
        { text: '• Teoritis: ', options: { bold: true, color: C.navyDark } },
        { text: 'Memahami alur kerja Agile Scrum secara nyata dari perumusan visi hingga laporan akhir.\n', options: { color: C.text } },
        { text: '• Praktis (Pemilik): ', options: { bold: true, color: C.navyDark } },
        { text: 'Memantau pengadaan barang dan menerbitkan laporan resmi bertanda tangan & stempel secara instan.\n', options: { color: C.text } },
        { text: '• Praktis (Staf): ', options: { bold: true, color: C.navyDark } },
        { text: 'Mengurangi salah input lewat form terstruktur, kalkulasi otomatis PPN 11%, dan Audit Trail.', options: { color: C.text } },
      ],
      {
        x: 7.32,
        y: 4.92,
        w: 5.2,
        h: 1.78,
        fontFace: FONT,
        fontSize: 10.8,
        lineSpacingMultiple: 1.28,
        valign: 'top',
      }
    );
  }

  // =========================================================
  // SLIDE 3 — OVERVIEW AGILE SCRUM (GAMBAR 1)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'BAB II · Gambaran Umum', 'Apa Itu Agile Scrum? Alur 8 Tahap Pengerjaan', 3, TOTAL, C.navy);

    // Big diagram centered top
    addImageFrame(s, 'img_02.jpg', 1376, 768, 0.55, 1.3, 12.23, 3.85, 'Gambar 1. Alur 8 Tahap Kerangka Kerja Agile Scrum pada Proyek Toko Bells');

    // Bottom explanation strip: 3 simple takeaways
    const boxes = [
      {
        title: 'Bersifat Iteratif (Berulang)',
        color: C.navy,
        fill: C.tintNavy,
        desc: 'Aplikasi dikerjakan dalam putaran pendek (disebut Sprint, misalnya 1–2 minggu), sehingga progres cepat terlihat dan mudah dicek.',
      },
      {
        title: 'Bertahap (Inkremental)',
        color: C.plum,
        fill: C.tintPlum,
        desc: 'Tidak menunggu semua 7 modul selesai dulu. Modul Purchasing diselesaikan lebih awal supaya bisa langsung dipakai Toko Bells.',
      },
      {
        title: 'Fleksibel Terima Masukan',
        color: C.teal,
        fill: C.tintTeal,
        desc: 'Jika pemilik toko menemukan kekurangan saat pengecekan (Sprint Review), tim bisa langsung memperbaiki di putaran berikutnya.',
      },
    ];
    boxes.forEach((b, i) => {
      const bx = 0.55 + i * 4.15;
      addCard(s, bx, 5.34, 3.93, 1.48, b.fill, C.border, b.color);
      s.addText(b.title, {
        x: bx + 0.22,
        y: 5.5,
        w: 3.49,
        h: 0.32,
        fontFace: FONT,
        fontSize: 12.5,
        bold: true,
        color: b.color,
      });
      s.addText(b.desc, {
        x: bx + 0.22,
        y: 5.84,
        w: 3.49,
        h: 0.88,
        fontFace: FONT,
        fontSize: 10.3,
        color: C.text,
        lineSpacingMultiple: 1.2,
      });
    });
  }

  // =========================================================
  // SLIDE 4 — POIN 1: PRODUCT VISION
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Poin 1 dari 8', '1. Product Vision — Tujuan Utama Aplikasi', 4, TOTAL, C.navy);

    // Top explanation card
    addCard(s, 0.55, 1.32, 12.23, 1.32, C.tintNavy, 'BFDBFE', C.navy);
    s.addText('Penjelasan Materi (Bahasa Sederhana)', {
      x: 0.82,
      y: 1.47,
      w: 11.7,
      h: 0.3,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: C.navy,
    });
    s.addText(
      'Product Vision adalah jawaban dari pertanyaan: “Kenapa sih aplikasi ini dibuat?”. Ia ibarat kompas agar pemilik usaha (Product Owner) dan tim pengembang tetap berada di jalur yang sama—mencakup siapa penggunanya, masalah apa yang ingin diselesaikan, apa solusinya, serta manfaat bisnis yang diharapkan.',
      {
        x: 0.82,
        y: 1.8,
        w: 11.7,
        h: 0.72,
        fontFace: FONT,
        fontSize: 11.8,
        color: C.text,
        lineSpacingMultiple: 1.24,
      }
    );

    // Label: Keterkaitan
    s.addText('Keterkaitan Langsung pada Sistem ERP Toko Bells:', {
      x: 0.55,
      y: 2.82,
      w: 12.23,
      h: 0.34,
      fontFace: FONT,
      fontSize: 13.5,
      bold: true,
      color: C.plum,
    });

    // 5 element cards in 2 rows (3 + 2 wide)
    const itemsTop = [
      {
        t: 'Target Pengguna',
        c: C.navy,
        d: 'Pemilik Toko Bells (Aulia Miftah Az-Zahra · auliamiftahazzahra966@gmail.com) dan staf administrasi yang mengelola pengadaan barang.',
      },
      {
        t: 'Masalah Utama',
        c: C.red,
        d: 'Pencatatan belanja 7 kategori rawan salah hitung, data email & alamat pemasok belum lengkap, tidak ada Audit Trail, dan laporan resmi lambat dibuat.',
      },
      {
        t: 'Solusi Produk',
        c: C.teal,
        d: 'Sistem ERP Full Integrated — Modul Purchasing berbasis web modern (gaya AdminLTE 4) sekaligus paket Google Apps Script & Google Sheets.',
      },
    ];
    itemsTop.forEach((it, i) => {
      const ix = 0.55 + i * 4.15;
      addCard(s, ix, 3.24, 3.93, 1.65, C.white, C.border, it.c);
      s.addText(it.t, { x: ix + 0.22, y: 3.44, w: 3.5, h: 0.32, fontFace: FONT, fontSize: 13, bold: true, color: it.c });
      s.addText(it.d, { x: ix + 0.22, y: 3.82, w: 3.5, h: 0.95, fontFace: FONT, fontSize: 10.7, color: C.text, lineSpacingMultiple: 1.24 });
    });

    const itemsBot = [
      {
        t: 'Keunggulan Dibanding Cara Manual (Value Proposition)',
        c: C.plum,
        d: 'Satu pintu Launcher untuk 7 modul ERP, riwayat Audit Trail otomatis, hitung PPN 11% otomatis, 6 laporan resmi (CSV, Cetak, Unduh PDF bertanda tangan & stempel biru DISAHKAN), serta bebas biaya server bulanan saat dipasang di Google Sheets.',
      },
      {
        t: 'Tujuan Bisnis yang Dicapai',
        c: C.greenOk,
        d: 'Proses pengadaan lebih cepat dan rapi, meminimalisir salah catat harga maupun stok barang, menjaga transparansi aktivitas staf, dan menghasilkan laporan resmi yang siap diarsipkan sewaktu-waktu.',
      },
    ];
    itemsBot.forEach((it, i) => {
      const ix = 0.55 + i * 6.23;
      addCard(s, ix, 5.1, 6.0, 1.68, C.white, C.border, it.c);
      s.addText(it.t, { x: ix + 0.24, y: 5.3, w: 5.52, h: 0.32, fontFace: FONT, fontSize: 13, bold: true, color: it.c });
      s.addText(it.d, { x: ix + 0.24, y: 5.68, w: 5.52, h: 0.95, fontFace: FONT, fontSize: 10.8, color: C.text, lineSpacingMultiple: 1.24 });
    });
  }

  // =========================================================
  // SLIDE 5 — POIN 2: PRODUCT ROADMAP (GAMBAR 2)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Poin 2 dari 8', '2. Product Roadmap — Tahapan Rilis Sistem', 5, TOTAL, C.plum);

    // Top explanation strip
    addCard(s, 0.55, 1.3, 12.23, 0.98, C.tintPlum, 'E9D5FF', C.plum);
    s.addText(
      [
        { text: 'Penjelasan Materi: ', options: { bold: true, color: C.plum } },
        {
          text: 'Product Roadmap adalah peta jalan urutan pengerjaan proyek dari tahap paling penting (MVP) sampai fitur lanjutan. Tujuannya agar fitur tidak dikerjakan sekaligus sampai kewalahan, melainkan dibagi ke beberapa rilis dengan target dan hasil yang jelas.',
          options: { color: C.text },
        },
      ],
      {
        x: 0.8,
        y: 1.4,
        w: 11.73,
        h: 0.78,
        fontFace: FONT,
        fontSize: 11.3,
        valign: 'middle',
        lineSpacingMultiple: 1.22,
      }
    );

    // Diagram image (Gambar 2)
    addImageFrame(s, 'img_03.jpg', 1376, 768, 0.55, 2.44, 7.65, 4.3, 'Gambar 2. Product Roadmap Sistem ERP — Toko Bells (Rilis 1 s.d. Rilis 4)');

    // Right column: 4 crisp release detail rows
    const releases = [
      { tag: 'RILIS 1 · SPRINT 1–2', status: 'SELESAI', sc: C.greenOk, t: 'Fondasi & Master Data', d: 'Membangun halaman Login, Launcher 7 modul, Kelompok Pemasok + Audit Trail, Data Pemasok lengkap (Email & Alamat), dan katalog 34 produk.' },
      { tag: 'RILIS 2 · SPRINT 3', status: 'SELESAI', sc: C.greenOk, t: 'Transaksi Pengadaan Inti', d: 'Dashboard KPI & grafik bulanan, Pesanan Pembelian (PO + PPN 11%), Penerimaan Barang, serta Retur Pembelian.' },
      { tag: 'RILIS 3 · SPRINT 4', status: 'SELESAI', sc: C.greenOk, t: 'Laporan Resmi & Cloud GAS', d: '6 laporan (Export CSV, Cetak, PDF otomatis TTD & stempel DISAHKAN), Identitas Toko, dan kode Google Sheets.' },
      { tag: 'RILIS 4 · LANJUTAN', status: 'RENCANA', sc: C.muted, t: 'Ekspansi Lintas Modul ERP', d: 'Aktivasi Inventory (stok otomatis), Sales, Accounting, Fixed Asset, HRIS/Payroll, dan User Management.' },
    ];
    releases.forEach((r, i) => {
      const ry = 2.44 + i * 1.1;
      addCard(s, 8.42, ry, 4.36, 1.0, C.white, C.border, r.sc);
      s.addText(r.tag, { x: 8.62, y: ry + 0.12, w: 2.8, h: 0.22, fontFace: FONT, fontSize: 9, bold: true, color: C.navy });
      s.addShape('roundRect', { x: 11.65, y: ry + 0.1, w: 0.96, h: 0.24, rectRadius: 0.06, fill: { color: r.sc }, line: { width: 0 } });
      s.addText(r.status, { x: 11.65, y: ry + 0.1, w: 0.96, h: 0.24, fontFace: FONT, fontSize: 7.5, bold: true, color: C.white, align: 'center', valign: 'middle' });
      s.addText(r.t, { x: 8.62, y: ry + 0.34, w: 3.96, h: 0.24, fontFace: FONT, fontSize: 11.2, bold: true, color: C.navyDark });
      s.addText(r.d, { x: 8.62, y: ry + 0.56, w: 3.96, h: 0.4, fontFace: FONT, fontSize: 8.6, color: C.muted, lineSpacingMultiple: 1.1 });
    });
  }

  // =========================================================
  // SLIDE 6 — POIN 3: PRODUCT BACKLOG
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Poin 3 dari 8', '3. Product Backlog — Daftar Lengkap Fitur yang Dibutuhkan', 6, TOTAL, C.navy);

    // Concise explanation
    addCard(s, 0.55, 1.28, 12.23, 0.88, C.tintNavy, 'BFDBFE', C.navy);
    s.addText(
      [
        { text: 'Penjelasan Materi: ', options: { bold: true, color: C.navy } },
        {
          text: 'Product Backlog ibarat daftar keinginan semua fitur aplikasi yang diurutkan dari yang paling wajib (Must Have), penting (Should Have), hingga tambahan nanti (Could Have). Bobot pengerjaannya dinilai dengan Story Points. Di Toko Bells, 14 fitur Modul Purchasing (73 poin) selesai 100%, dan 1 ekspansi modul disimpan untuk Rilis 4.',
          options: { color: C.text },
        },
      ],
      { x: 0.8, y: 1.37, w: 11.73, h: 0.7, fontFace: FONT, fontSize: 10.7, valign: 'middle', lineSpacingMultiple: 1.2 }
    );

    const headerStyle = { fill: { color: C.navy }, color: C.white, bold: true, fontFace: FONT, fontSize: 9.5, align: 'center' as const, valign: 'middle' as const };
    const mkRow = (id: string, mod: string, story: string, pri: string, pts: string, st: string, zebra: boolean): PptxGenJS.TableRow => {
      const bg = zebra ? 'F1F5F9' : C.white;
      const stCol = st === 'Done' ? C.greenOk : C.muted;
      return [
        { text: id, options: { fill: { color: bg }, bold: true, fontSize: 8.8, color: C.navy, align: 'center', valign: 'middle' } },
        { text: mod, options: { fill: { color: bg }, bold: true, fontSize: 8.8, color: C.text, valign: 'middle' } },
        { text: story, options: { fill: { color: bg }, fontSize: 8.7, color: C.text, valign: 'middle' } },
        { text: pri, options: { fill: { color: bg }, fontSize: 8.5, color: pri === 'Must Have' ? C.plum : C.muted, align: 'center', valign: 'middle', bold: pri === 'Must Have' } },
        { text: pts, options: { fill: { color: bg }, fontSize: 8.8, color: C.text, align: 'center', valign: 'middle' } },
        { text: st, options: { fill: { color: bg }, bold: true, fontSize: 8.7, color: stCol, align: 'center', valign: 'middle' } },
      ];
    };

    const rows: PptxGenJS.TableRow[] = [
      [
        { text: 'ID', options: headerStyle },
        { text: 'Modul', options: { ...headerStyle, align: 'left' } },
        { text: 'Kebutuhan Fitur (User Story)', options: { ...headerStyle, align: 'left' } },
        { text: 'Prioritas', options: headerStyle },
        { text: 'Poin', options: headerStyle },
        { text: 'Status', options: headerStyle },
      ],
      mkRow('PB-01', 'Autentikasi', 'Halaman Login agar data pengadaan Toko Bells aman dari akses sembarang orang.', 'Must Have', '3', 'Done', false),
      mkRow('PB-02', 'Launcher ERP', 'Menu utama 7 modul ERP dan pencarian cepat agar navigasi mudah.', 'Must Have', '3', 'Done', true),
      mkRow('PB-03', 'Dashboard', '4 kartu KPI dan grafik pembelian bulanan untuk memantau tren pengadaan.', 'Should Have', '5', 'Done', false),
      mkRow('PB-04', 'Kelompok Pemasok', 'Tambah/ubah/hapus kelompok lengkap dengan deskripsi, filter & jumlah pemasok.', 'Must Have', '5', 'Done', true),
      mkRow('PB-05', 'Audit Trail', 'Catat otomatis setiap aksi buat, ubah, dan hapus kelompok pemasok.', 'Must Have', '5', 'Done', false),
      mkRow('PB-06', 'Data Pemasok', 'Tabel 10 kolom lengkap (PIC, Telepon, Email, Alamat, Termin) + Ubah/Hapus.', 'Must Have', '5', 'Done', true),
      mkRow('PB-07', 'Data Produk', 'Kelola 34 produk dalam 7 kategori & 17 sub-kategori khas Toko Bells.', 'Must Have', '5', 'Done', false),
      mkRow('PB-08', 'Pesanan Pembelian', 'Buat PO multi-item, hitung PPN 11% otomatis, dan cetak dokumen PO resmi.', 'Must Have', '8', 'Done', true),
      mkRow('PB-09', 'Penerimaan Barang', 'Catat barang masuk merujuk nomor PO (mendukung penuh maupun parsial).', 'Must Have', '5', 'Done', false),
      mkRow('PB-10', 'Retur Pembelian', 'Catat retur barang rusak lengkap dengan alasan dan status penyelesaian.', 'Must Have', '5', 'Done', true),
      mkRow('PB-11', '6 Laporan Resmi', '6 laporan yang bisa difilter, Export CSV, Cetak Laporan, dan Unduh PDF.', 'Must Have', '8', 'Done', false),
      mkRow('PB-12', 'TTD & Stempel PDF', 'PDF otomatis menampilkan tanda tangan pemilik & stempel bulat biru DISAHKAN.', 'Should Have', '5', 'Done', true),
      mkRow('PB-13', 'Identitas Toko', 'Pengaturan profil toko, NPWP, kepala pembelian, dan catatan kaki PO.', 'Should Have', '3', 'Done', false),
      mkRow('PB-14', 'Integrasi GAS', 'Kode Code.gs, Purchasing.gs & Index.html siap dipasang ke Google Sheets.', 'Must Have', '8', 'Done', true),
      mkRow('PB-15', 'Ekspansi Modul', 'Aktivasi bertahap 6 modul ERP lainnya (Inventory, Sales, Accounting, dll.).', 'Could Have', '21', 'Backlog', false),
    ];

    s.addTable(rows, {
      x: 0.55,
      y: 2.3,
      w: 12.23,
      colW: [0.88, 1.95, 6.2, 1.25, 0.8, 1.15],
      rowH: [0.33, ...Array(15).fill(0.268)],
      border: { color: C.border, pt: 0.5 },
      fontFace: FONT,
    });

    s.addText('Total Selesai (PB-01 s.d. PB-14): 73 Story Points (100% Modul Purchasing)  ·  Total Keseluruhan Roadmap: 94 Story Points', {
      x: 0.55,
      y: 6.72,
      w: 12.23,
      h: 0.25,
      fontFace: FONT,
      fontSize: 9.5,
      bold: true,
      color: C.greenOk,
      align: 'right',
    });
  }

  // =========================================================
  // SLIDE 7 — POIN 4: SPRINT BACKLOG
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Poin 4 dari 8', '4. Sprint Backlog — Pembagian Tugas per Putaran', 7, TOTAL, C.teal);

    addCard(s, 0.55, 1.3, 12.23, 0.98, C.tintTeal, '99F6E4', C.teal);
    s.addText(
      [
        { text: 'Penjelasan Materi: ', options: { bold: true, color: C.teal } },
        {
          text: 'Sprint Backlog adalah beberapa fitur prioritas dari Product Backlog yang dipilih untuk dikerjakan dalam 1 putaran kerja (Sprint = 1 minggu). Supaya rapi, setiap Sprint punya satu tujuan utama (Sprint Goal) dan daftar tugas kecil yang bisa dipantau sampai selesai.',
          options: { color: C.text },
        },
      ],
      { x: 0.8, y: 1.4, w: 11.73, h: 0.78, fontFace: FONT, fontSize: 11.2, valign: 'middle', lineSpacingMultiple: 1.22 }
    );

    const sprints = [
      {
        num: 'SPRINT 1',
        goal: 'Fondasi Akses & Struktur GAS',
        col: C.navy,
        tasks: [
          'Halaman Login dengan email pemilik & kata sandi demo (bells123).',
          'Launcher 7 modul ERP lengkap dengan kotak pencarian cepat.',
          'Modal Kode GAS agar mudah disalin pengguna.',
          'Fungsi setupPurchasingSheets() pembuat 8 tab Google Sheets otomatis.',
        ],
      },
      {
        num: 'SPRINT 2',
        goal: 'Master Data & Audit Trail',
        col: C.plum,
        tasks: [
          'Pengisian 7 kategori, 17 sub-kategori, dan 34 produk Toko Bells.',
          'Penyelarasan 7 kelompok pemasok (KLP001–007) dengan 9 log Audit Trail.',
          'Penambahan kolom Email, Alamat, PIC, Termin & tombol Ubah/Hapus di Data Pemasok.',
          'Penyesuaian deskripsi, filter status, dan hitungan pemasok.',
        ],
      },
      {
        num: 'SPRINT 3',
        goal: 'Dashboard & Transaksi Inti',
        col: C.teal,
        tasks: [
          '4 kartu ringkasan KPI & grafik area pembelian bulanan.',
          'Transaksi Pesanan Pembelian (PO) multi-item + PPN 11% otomatis + cetak PO.',
          'Pencatatan Penerimaan Barang (penuh / parsial) & Retur Pembelian.',
          'Data awal realistis: 12 PO, 10 Penerimaan, dan 5 Retur.',
        ],
      },
      {
        num: 'SPRINT 4',
        goal: '6 Laporan Resmi & Polish UI',
        col: C.greenOk,
        tasks: [
          '6 jenis laporan + kolom Alamat di Laporan Data Pemasok.',
          'Tambahan tombol Export CSV (rapi di Excel) & Cetak Laporan.',
          'Unduh PDF resmi otomatis TTD pemilik & stempel biru DISAHKAN.',
          'Sinkronisasi kode GAS & penghapusan tombol Laporan Word dari web.',
        ],
      },
    ];

    sprints.forEach((sp, i) => {
      const sx = 0.55 + i * 3.12;
      addCard(s, sx, 2.52, 2.88, 4.18, C.white, C.border, sp.col);
      // Header band
      s.addShape('roundRect', { x: sx + 0.16, y: 2.74, w: 1.38, h: 0.3, rectRadius: 0.06, fill: { color: sp.col }, line: { width: 0 } });
      s.addText(sp.num, { x: sx + 0.16, y: 2.74, w: 1.38, h: 0.3, fontFace: FONT, fontSize: 9.5, bold: true, color: C.white, align: 'center', valign: 'middle' });
      s.addText('SELESAI', { x: sx + 1.85, y: 2.74, w: 0.85, h: 0.3, fontFace: FONT, fontSize: 8.5, bold: true, color: C.greenOk, align: 'right', valign: 'middle' });

      s.addText(sp.goal, { x: sx + 0.18, y: 3.16, w: 2.52, h: 0.55, fontFace: FONT, fontSize: 12.5, bold: true, color: C.navyDark, lineSpacingMultiple: 1.15 });
      s.addShape('rect', { x: sx + 0.18, y: 3.74, w: 2.52, h: 0.015, fill: { color: C.border }, line: { width: 0 } });

      const runs: PptxGenJS.TextProps[] = [];
      sp.tasks.forEach((tk, idx) => {
        runs.push({ text: `${idx + 1}. `, options: { bold: true, color: sp.col } });
        runs.push({ text: `${tk}${idx < sp.tasks.length - 1 ? '\n\n' : ''}`, options: { color: C.text } });
      });
      s.addText(runs, {
        x: sx + 0.18,
        y: 3.9,
        w: 2.52,
        h: 2.6,
        fontFace: FONT,
        fontSize: 9.8,
        valign: 'top',
        lineSpacingMultiple: 1.18,
      });

      if (i < 3) {
        s.addText('→', { x: sx + 2.86, y: 4.35, w: 0.28, h: 0.4, fontFace: FONT, fontSize: 18, bold: true, color: C.muted, align: 'center', valign: 'middle' });
      }
    });
  }

  // =========================================================
  // SLIDE 8 — POIN 5: SPRINT REVIEW
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Poin 5 dari 8', '5. Sprint Review — Cek Hasil & Umpan Balik Pemilik Toko', 8, TOTAL, C.plum);

    addCard(s, 0.55, 1.3, 12.23, 0.98, C.tintPlum, 'E9D5FF', C.plum);
    s.addText(
      [
        { text: 'Penjelasan Materi: ', options: { bold: true, color: C.plum } },
        {
          text: 'Sprint Review adalah momen “demo hasil kerja” di akhir setiap Sprint kepada pemilik usaha (Product Owner). Tujuannya sederhana: supaya pemilik toko bisa langsung mencoba hasilnya dan memberi masukan jika ada bagian yang kurang sesuai—jadi perbaikan dilakukan lebih cepat sebelum proyek selesai.',
          options: { color: C.text },
        },
      ],
      { x: 0.8, y: 1.4, w: 11.73, h: 0.78, fontFace: FONT, fontSize: 11.2, valign: 'middle', lineSpacingMultiple: 1.22 }
    );

    const hOpt = { fill: { color: C.plum }, color: C.white, bold: true, fontFace: FONT, fontSize: 11, valign: 'middle' as const };
    const rData = [
      ['Sprint 1', 'Login, Launcher 7 modul,\n& modal Kode GAS', 'Tampilan dinilai bersih, rapi, dan mudah digunakan. Kode Google Apps Script juga mudah disalin.', 'Diterima'],
      ['Sprint 2', 'Kelompok Pemasok,\nAudit Trail, Data Pemasok\n& Data Produk', 'Ditemukan ketidakselarasan awal antara Kelompok Pemasok & Audit Trail, permintaan memperkaya isi data, penyesuaian tampilan Kelompok, serta kolom Email & Alamat yang belum muncul di tabel Pemasok. Semua langsung diperbaiki.', 'Diterima\n(revisi tuntas)'],
      ['Sprint 3', 'Dashboard KPI, PO,\nPenerimaan & Retur', 'Perhitungan subtotal, PPN 11%, dan Grand Total sudah akurat. Pratinjau cetak dokumen PO terlihat jelas dan rapi.', 'Diterima'],
      ['Sprint 4', '6 Laporan Resmi\n(CSV, PDF Berstempel\n& Cetak)', 'Diminta menambahkan Export CSV & Unduh PDF yang otomatis berisi TTD pemilik & stempel resmi biru DISAHKAN, serta menghapus tombol Laporan Word dari tampilan website. Seluruhnya diterapkan.', 'Diterima'],
    ];

    const tableRows: PptxGenJS.TableRow[] = [
      [
        { text: 'Sprint', options: { ...hOpt, align: 'center' } },
        { text: 'Hasil yang Didemokan', options: hOpt },
        { text: 'Umpan Balik Pemilik Toko Bells (Product Owner)', options: hOpt },
        { text: 'Keputusan', options: { ...hOpt, align: 'center' } },
      ],
      ...rData.map((r, i): PptxGenJS.TableRow => {
        const bg = i % 2 === 1 ? 'F8F1F7' : C.white;
        return [
          { text: r[0], options: { fill: { color: bg }, bold: true, fontSize: 11, color: C.navy, align: 'center' as const, valign: 'middle' as const } },
          { text: r[1], options: { fill: { color: bg }, bold: true, fontSize: 10.2, color: C.text, valign: 'middle' as const } },
          { text: r[2], options: { fill: { color: bg }, fontSize: 10.3, color: C.text, valign: 'middle' as const } },
          { text: r[3], options: { fill: { color: bg }, bold: true, fontSize: 10, color: C.greenOk, align: 'center' as const, valign: 'middle' as const } },
        ];
      }),
    ];

    s.addTable(tableRows, {
      x: 0.55,
      y: 2.52,
      w: 12.23,
      colW: [1.3, 2.7, 6.63, 1.6],
      rowH: [0.46, 0.78, 1.25, 0.82, 1.0],
      border: { color: C.border, pt: 0.6 },
      fontFace: FONT,
    });
  }

  // =========================================================
  // SLIDE 9 — POIN 6: SPRINT RETROSPECTIVE
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Poin 6 dari 8', '6. Sprint Retrospective — Evaluasi Cara Kerja Tim', 9, TOTAL, C.greenOk);

    addCard(s, 0.55, 1.3, 12.23, 0.98, C.tintGreen, 'BBF7D0', C.greenOk);
    s.addText(
      [
        { text: 'Penjelasan Materi: ', options: { bold: true, color: C.greenOk } },
        {
          text: 'Kalau Sprint Review memeriksa hasil aplikasinya, Sprint Retrospective adalah evaluasi tentang cara kerja kita selama Sprint. Menggunakan 3 pertanyaan sederhana: apa yang sudah bagus (Continue), apa yang sebaiknya dihentikan (Stop), dan apa kebiasaan baru yang mau dimulai (Start).',
          options: { color: C.text },
        },
      ],
      { x: 0.8, y: 1.4, w: 11.73, h: 0.78, fontFace: FONT, fontSize: 11.2, valign: 'middle', lineSpacingMultiple: 1.22 }
    );

    const cols = [
      {
        title: 'CONTINUE (Dipertahankan)',
        sub: 'Hal baik yang terus dilakukan',
        col: C.greenOk,
        fill: C.tintGreen,
        points: [
          'Rutin menampilkan hasil kerja ke pemilik Toko Bells di setiap akhir Sprint agar revisi langsung tepat sasaran.',
          'Menjaga kesamaan fitur antara tampilan web modern dan kode Google Apps Script (Google Sheets).',
          'Selalu melakukan pengecekan build dan sintaks sebelum menyatakan fitur selesai supaya bebas error.',
        ],
      },
      {
        title: 'STOP (Dihentikan)',
        sub: 'Hal kurang efektif yang dihentikan',
        col: C.red,
        fill: C.tintRed,
        points: [
          'Menambahkan tombol atau halaman laporan eksternal (seperti tombol Laporan Word) di dalam website ERP jika memang tidak diminta tampil di web.',
          'Meloloskan tampilan tabel tanpa mengecek ulang apakah semua kolom pada form input (seperti Email & Alamat) sudah ikut tampil di tabel.',
        ],
      },
      {
        title: 'START (Mulai Diterapkan)',
        sub: 'Perbaikan untuk tahap selanjutnya',
        col: C.navy,
        fill: C.tintNavy,
        points: [
          'Memakai checklist konsistensi sebelum fitur dianggap selesai: Form Input ↔ Kolom Tabel ↔ Laporan ↔ Export CSV/PDF.',
          'Menjadwalkan pengujian langsung (end-to-end) di akun Google Sheets Toko Bells saat mengembangkan Rilis 4 (Modul Inventory).',
          'Rutin mencadangkan (backup) file Google Sheets setiap akhir bulan.',
        ],
      },
    ];

    cols.forEach((c, i) => {
      const cx = 0.55 + i * 4.15;
      addCard(s, cx, 2.55, 3.93, 4.1, c.fill, C.border, c.col);
      s.addText(c.title, { x: cx + 0.24, y: 2.78, w: 3.45, h: 0.34, fontFace: FONT, fontSize: 13, bold: true, color: c.col });
      s.addText(c.sub, { x: cx + 0.24, y: 3.12, w: 3.45, h: 0.26, fontFace: FONT, fontSize: 9.8, italic: true, color: C.muted });
      s.addShape('rect', { x: cx + 0.24, y: 3.46, w: 3.45, h: 0.015, fill: { color: C.border }, line: { width: 0 } });

      const runs: PptxGenJS.TextProps[] = [];
      c.points.forEach((pt, idx) => {
        runs.push({ text: '• ', options: { bold: true, color: c.col } });
        runs.push({ text: `${pt}${idx < c.points.length - 1 ? '\n\n' : ''}`, options: { color: C.text } });
      });
      s.addText(runs, { x: cx + 0.24, y: 3.64, w: 3.45, h: 2.8, fontFace: FONT, fontSize: 10.6, lineSpacingMultiple: 1.26, valign: 'top' });
    });
  }

  // =========================================================
  // SLIDE 10 — POIN 7: AGILE DOCUMENTATION (ARSITEKTUR + GAMBAR 3)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Poin 7 dari 8 · Dokumentasi', '7. Agile Documentation — Arsitektur & Teknologi Sistem', 10, TOTAL, C.teal);

    addCard(s, 0.55, 1.3, 12.23, 0.88, C.tintTeal, '99F6E4', C.teal);
    s.addText(
      [
        { text: 'Penjelasan Materi: ', options: { bold: true, color: C.teal } },
        {
          text: 'Agile Documentation adalah catatan & panduan sistem yang ringkas, jelas, dan selalu sama dengan kondisi aplikasi asli (tidak menumpuk teori kaku yang cepat usang). Di Toko Bells, isinya mencakup arsitektur, 8 tab Google Sheets, flowchart, katalog produk, dan Manual Book.',
          options: { color: C.text },
        },
      ],
      { x: 0.8, y: 1.38, w: 11.73, h: 0.72, fontFace: FONT, fontSize: 10.8, valign: 'middle', lineSpacingMultiple: 1.2 }
    );

    // Diagram 3 on left
    addImageFrame(s, 'img_04.jpg', 1376, 768, 0.55, 2.34, 7.35, 4.42, 'Gambar 3. Arsitektur Sistem ERP Purchasing Toko Bells & 8 Tab Google Sheets');

    // Tech stack cards on right
    const layers = [
      { t: 'Antarmuka Web (UI)', c: C.navy, tech: 'React 19 · TypeScript · Tailwind CSS', d: 'Tampilan Launcher 7 modul dan workspace Purchasing bergaya AdminLTE 4 yang nyaman di laptop maupun ponsel.' },
      { t: 'Pelaporan & Pengesahan', c: C.plum, tech: 'jsPDF · jspdf-autotable · Canvas', d: 'Membuat file CSV rapi untuk Excel, pratinjau cetak kertas, serta PDF resmi bertanda tangan & stempel bulat biru DISAHKAN.' },
      { t: 'Penyimpanan Demo Web', c: C.amber, tech: 'Browser localStorage', d: 'Menyimpan perubahan data sementara selama dicoba langsung di browser.' },
      { t: 'Cloud Backend & Database', c: C.teal, tech: 'Google Apps Script + Google Sheets', d: 'Mode operasional harian memakai Code.gs, Purchasing.gs, Index.html, dan 8 tab Google Sheets gratis tanpa biaya server.' },
    ];
    layers.forEach((l, i) => {
      const ly = 2.34 + i * 1.13;
      addCard(s, 8.12, ly, 4.66, 1.03, C.white, C.border, l.c);
      s.addText(l.t, { x: 8.34, y: ly + 0.12, w: 4.22, h: 0.25, fontFace: FONT, fontSize: 11.2, bold: true, color: l.c });
      s.addText(l.tech, { x: 8.34, y: ly + 0.36, w: 4.22, h: 0.2, fontFace: FONT, fontSize: 8.8, bold: true, color: C.muted });
      s.addText(l.d, { x: 8.34, y: ly + 0.56, w: 4.22, h: 0.42, fontFace: FONT, fontSize: 9, color: C.text, lineSpacingMultiple: 1.13 });
    });
  }

  // =========================================================
  // SLIDE 11 — 8 TAB GOOGLE SHEETS
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Poin 7 · Database Cloud', 'Struktur 8 Tab Basis Data Google Sheets', 11, TOTAL, C.teal);

    s.addText(
      'Ketika skrip dipasang di Google Sheets lalu fungsi setupPurchasingSheets() dijalankan satu kali, sistem otomatis membuat 8 lembar (tab) database terstruktur di bawah ini:',
      { x: 0.55, y: 1.24, w: 12.23, h: 0.4, fontFace: FONT, fontSize: 11.5, color: C.text }
    );

    const tabs = [
      { no: '1', name: 'DB_Kelompok_Pemasok', desc: 'Menyimpan kode, nama kelompok, status aktif, deskripsi, serta pembuat & pengubah data.', cols: 'ID, Kode, Nama_Kelompok, Status_Aktif, Dibuat_Oleh, Diubah_Oleh, Deskripsi', c: C.navy },
      { no: '2', name: 'DB_Audit_Kelompok', desc: 'Mencatat otomatis riwayat BUAT, UBAH, dan HAPUS kelompok lengkap dengan waktu & email.', cols: 'ID, Waktu, Pengguna, Aktivitas, Kode, Nama_Kelompok, Status, Keterangan', c: C.plum },
      { no: '3', name: 'DB_Produk', desc: 'Katalog lengkap barang Toko Bells beserta kategori, harga beli, harga jual, dan stok.', cols: 'ID, SKU, Nama_Produk, Kategori, Sub_Kategori, Satuan, Harga_Beli, Harga_Jual, Stok', c: C.teal },
      { no: '4', name: 'DB_Pemasok', desc: 'Data lengkap pemasok termasuk PIC, nomor telepon, email, alamat, dan termin bayar.', cols: 'ID, Kode, Group_ID, Nama_Pemasok, PIC, Telepon, Email, Alamat, Termin_Bayar', c: C.greenOk },
      { no: '5', name: 'DB_PO', desc: 'Dokumen Pesanan Pembelian (PO), daftar barang, opsi PPN 11%, dan status transaksi.', cols: 'ID, No_PO, Tanggal, Supplier_ID, Items_JSON, PPN_11, Subtotal, Grand_Total, Status', c: C.navy },
      { no: '6', name: 'DB_Penerimaan', desc: 'Bukti barang masuk dari pemasok yang terhubung ke nomor PO beserta penerima & gudang.', cols: 'ID, No_Penerimaan, Tanggal, PO_ID, No_PO, Gudang, Penerima, Total_Nilai', c: C.plum },
      { no: '7', name: 'DB_Retur', desc: 'Catatan pengembalian barang rusak atau tidak sesuai beserta alasan dan status klaim.', cols: 'ID, No_Retur, Tanggal, No_Penerimaan, Nama_Barang, Qty, Total_Retur, Alasan, Status', c: C.red },
      { no: '8', name: 'DB_Identitas', desc: 'Profil resmi Toko Bells (nama, pemilik, alamat, NPWP, catatan kaki PO) pada kop laporan.', cols: 'Key, Value', c: C.amber },
    ];

    tabs.forEach((tb, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const tx = 0.55 + col * 6.23;
      const ty = 1.76 + row * 1.28;
      addCard(s, tx, ty, 6.0, 1.15, C.white, C.border, tb.c);
      s.addShape('ellipse', { x: tx + 0.18, y: ty + 0.22, w: 0.36, h: 0.36, fill: { color: tb.c }, line: { width: 0 } });
      s.addText(tb.no, { x: tx + 0.18, y: ty + 0.22, w: 0.36, h: 0.36, fontFace: FONT, fontSize: 10, bold: true, color: C.white, align: 'center', valign: 'middle' });
      s.addText(tb.name, { x: tx + 0.66, y: ty + 0.14, w: 5.15, h: 0.26, fontFace: 'Consolas', fontSize: 11.5, bold: true, color: C.navyDark });
      s.addText(tb.desc, { x: tx + 0.66, y: ty + 0.4, w: 5.15, h: 0.36, fontFace: FONT, fontSize: 9.7, color: C.text, lineSpacingMultiple: 1.14 });
      s.addText(`Kolom: ${tb.cols}`, { x: tx + 0.66, y: ty + 0.78, w: 5.15, h: 0.28, fontFace: FONT, fontSize: 8.1, italic: true, color: C.muted });
    });
  }

  // =========================================================
  // SLIDE 12 — FLOWCHART PROSES BISNIS (GAMBAR 4)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Poin 7 · Alur Sistem', 'Flowchart Proses Bisnis Modul Purchasing', 12, TOTAL, C.teal);

    addImageFrame(s, 'img_05.jpg', 1376, 768, 0.55, 1.3, 12.23, 3.85, 'Gambar 4. Flowchart Sistem ERP Modul Purchasing — Toko Bells');

    // 4 step narrative cards underneath
    const steps = [
      { n: '1', c: C.navy, t: 'Akses Aman', d: 'Pengguna masuk lewat halaman Login (email & sandi), lalu memilih Modul Purchasing dari 7 modul di Launcher ERP.' },
      { n: '2', c: C.plum, t: 'Kelola Data Master', d: 'Melengkapi Kelompok Pemasok (tercatat otomatis di Audit Trail), Data Pemasok lengkap, serta katalog Data Produk.' },
      { n: '3', c: C.teal, t: 'Jalankan Transaksi', d: 'Membuat Pesanan Pembelian (PO) → mencatat Penerimaan Barang saat tiba → membuat Retur jika ada barang rusak.' },
      { n: '4', c: C.greenOk, t: 'Cetak Laporan Resmi', d: 'Menarik 6 jenis laporan pengadaan dalam format CSV, Cetak kertas, atau PDF otomatis bertanda tangan & stempel DISAHKAN.' },
    ];
    steps.forEach((st, i) => {
      const sx = 0.55 + i * 3.12;
      addCard(s, sx, 5.34, 2.88, 1.48, C.white, C.border, st.c);
      addNumberedBadgeText(s, st.n, st.t, st.d, sx + 0.16, 5.52, 2.56, 1.15, st.c);
    });
  }

  // =========================================================
  // SLIDE 13 — KATALOG 7 KATEGORI PRODUK
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Poin 7 · Katalog Toko', 'Katalog 7 Kategori & 17 Sub-Kategori Produk Toko Bells', 13, TOTAL, C.plum);

    s.addText(
      'Seluruh barang yang dikelola pada Sistem ERP Modul Purchasing disusun sesuai lini usaha nyata Toko Bells sehingga pencarian produk dan pencatatan pesanan ke pemasok menjadi sangat rapi:',
      { x: 0.55, y: 1.24, w: 12.23, h: 0.42, fontFace: FONT, fontSize: 11.4, color: C.text }
    );

    const hOpt = { fill: { color: C.navy }, color: C.white, bold: true, fontFace: FONT, fontSize: 11, valign: 'middle' as const };
    const cats = [
      ['1', 'Aksesori rambut', 'Kunciran rambut, Ikat rambut, Jepitan rambut, Aksesori rambut lainnya', '8 SKU'],
      ['2', 'Perlengkapan sekolah', 'Alat tulis, Perlengkapan belajar, Aksesori sekolah', '6 SKU'],
      ['3', 'Perlengkapan ulang tahun', 'Dekorasi ulang tahun, Perlengkapan pesta, Aksesori kue ulang tahun', '5 SKU'],
      ['4', 'Perlengkapan kado', 'Kotak kado, Bungkus kado, Pita dan hiasan hadiah', '5 SKU'],
      ['5', 'Tumbler', 'Tumbler berbagai model, Aksesori tumbler', '3 SKU'],
      ['6', 'Mainan', 'Berbagai jenis mainan anak', '3 SKU'],
      ['7', 'Skincare', 'Produk perawatan kulit', '4 SKU'],
    ];

    s.addTable(
      [
        [
          { text: 'No.', options: { ...hOpt, align: 'center' } },
          { text: 'Kategori Utama', options: hOpt },
          { text: 'Daftar Sub-Kategori Produk', options: hOpt },
          { text: 'Jumlah SKU', options: { ...hOpt, align: 'center' } },
        ],
        ...cats.map((c, i): PptxGenJS.TableRow => {
          const bg = i % 2 === 1 ? 'F1F5F9' : C.white;
          return [
            { text: c[0], options: { fill: { color: bg }, bold: true, fontSize: 11, color: C.navy, align: 'center' as const, valign: 'middle' as const } },
            { text: c[1], options: { fill: { color: bg }, bold: true, fontSize: 11, color: C.navyDark, valign: 'middle' as const } },
            { text: c[2], options: { fill: { color: bg }, fontSize: 10.8, color: C.text, valign: 'middle' as const } },
            { text: c[3], options: { fill: { color: bg }, bold: true, fontSize: 10.8, color: C.teal, align: 'center' as const, valign: 'middle' as const } },
          ];
        }),
        [
          { text: '', options: { fill: { color: C.tintPlum } } },
          { text: 'TOTAL KESELURUHAN', options: { fill: { color: C.tintPlum }, bold: true, fontSize: 11, color: C.plum, valign: 'middle' as const } },
          { text: '7 Kategori Utama  ·  17 Sub-Kategori Produk  ·  Total Stok 3.289 Unit', options: { fill: { color: C.tintPlum }, bold: true, fontSize: 10.8, color: C.plum, valign: 'middle' as const } },
          { text: '34 SKU', options: { fill: { color: C.tintPlum }, bold: true, fontSize: 11, color: C.plum, align: 'center' as const, valign: 'middle' as const } },
        ],
      ],
      {
        x: 0.55,
        y: 1.85,
        w: 12.23,
        colW: [0.85, 3.05, 6.73, 1.6],
        rowH: [0.46, ...Array(7).fill(0.55), 0.5],
        border: { color: C.border, pt: 0.6 },
        fontFace: FONT,
      }
    );
  }

  // =========================================================
  // SLIDE 14 — MANUAL BOOK 1: LOGIN (GAMBAR 5)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Manual Book · 1 / 9', 'Langkah 1: Masuk ke Sistem (Halaman Login)', 14, TOTAL, C.navy);

    addImageFrame(s, 'img_06.jpg', 1419, 759, 0.55, 1.38, 7.85, 4.95, 'Gambar 5. Tampilan Halaman Login Sistem ERP Toko Bells');

    addCard(s, 8.62, 1.38, 4.16, 4.95, C.white, C.border, C.navy);
    s.addText('Cara Menggunakan:', { x: 8.86, y: 1.62, w: 3.68, h: 0.34, fontFace: FONT, fontSize: 14, bold: true, color: C.navy });
    addNumberedBadgeText(s, '1', 'Isi Email Pengguna', 'Masukkan email pemilik yang terdaftar:\nauliamiftahazzahra966@gmail.com', 8.86, 2.15, 3.68, 0.9, C.red);
    addNumberedBadgeText(s, '2', 'Isi Kata Sandi', 'Masukkan kata sandi demo: bells123.\nKlik ikon mata untuk mengecek ketikan sandi.', 8.86, 3.15, 3.68, 0.9, C.red);
    addNumberedBadgeText(s, '3', 'Klik Masuk ke Sistem', 'Tekan tombol ungu. Jika benar, sistem menyimpan sesi login lalu langsung membuka Launcher ERP.', 8.86, 4.15, 3.68, 0.95, C.red);

    addCard(s, 8.84, 5.28, 3.72, 0.82, C.tintNavy, 'BFDBFE');
    s.addText('Catatan Keamanan: Sandi yang salah otomatis ditolak dengan pesan peringatan agar data pengadaan tetap aman.', {
      x: 9.0,
      y: 5.36,
      w: 3.4,
      h: 0.66,
      fontFace: FONT,
      fontSize: 9.2,
      color: C.navyDark,
      valign: 'middle',
      lineSpacingMultiple: 1.18,
    });
  }

  // =========================================================
  // SLIDE 15 — MANUAL BOOK 2: LAUNCHER (GAMBAR 6)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Manual Book · 2 / 9', 'Langkah 2: Halaman Utama (Launcher 7 Modul ERP)', 15, TOTAL, C.navy);

    addImageFrame(s, 'img_07.jpg', 1419, 759, 0.55, 1.38, 7.85, 4.95, 'Gambar 6. Tampilan Launcher Sistem ERP Full Integrated (7 Modul)');

    addCard(s, 8.62, 1.38, 4.16, 4.95, C.white, C.border, C.teal);
    s.addText('Navigasi Launcher:', { x: 8.86, y: 1.62, w: 3.68, h: 0.34, fontFace: FONT, fontSize: 14, bold: true, color: C.teal });
    addNumberedBadgeText(s, '1', 'Buka Modul Purchasing', 'Klik ikon Purchasing berwarna tosca untuk masuk ke ruang kerja pengadaan Toko Bells (AdminLTE 4).', 8.86, 2.15, 3.68, 1.0, C.red);
    addNumberedBadgeText(s, '2', 'Profil & Tombol Keluar', 'Di pojok kanan atas tampil nama pemilik aktif (Aulia Miftah Az-Zahra) beserta tombol merah Keluar untuk menutup sesi.', 8.86, 3.25, 3.68, 1.05, C.red);

    addCard(s, 8.84, 4.5, 3.72, 1.6, C.tintTeal, '99F6E4');
    s.addText('7 Modul pada Launcher:', { x: 9.0, y: 4.62, w: 3.4, h: 0.25, fontFace: FONT, fontSize: 10, bold: true, color: C.teal });
    s.addText(
      '• Inventory   • Purchasing (Aktif Penuh)\n• Sales          • Fixed Asset\n• Accounting  • HRIS / Payroll\n• User Management\n(6 modul lainnya tampil sebagai pratinjau rencana Rilis 4)',
      { x: 9.0, y: 4.9, w: 3.4, h: 1.1, fontFace: FONT, fontSize: 9.2, color: C.text, lineSpacingMultiple: 1.25 }
    );
  }

  // =========================================================
  // SLIDE 16 — MANUAL BOOK 3: DASHBOARD (GAMBAR 7)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Manual Book · 3 / 9', 'Langkah 3: Dashboard KPI & Grafik Pembelian Bulanan', 16, TOTAL, C.teal);

    addImageFrame(s, 'img_08.png', 1102, 546, 0.55, 1.38, 7.85, 4.95, 'Gambar 7. Tampilan Dashboard KPI dan Grafik Pembelian Bulanan Toko Bells');

    addCard(s, 8.62, 1.38, 4.16, 4.95, C.white, C.border, C.navy);
    s.addText('Yang Tampil di Dashboard:', { x: 8.86, y: 1.6, w: 3.68, h: 0.34, fontFace: FONT, fontSize: 13.5, bold: true, color: C.navy });

    const kpis = [
      ['10', 'Data Pemasok', C.navy],
      ['12', 'Jumlah PO', C.greenOk],
      ['2.725', 'Qty Barang Dibeli', C.amber],
      ['5', 'Retur Pembelian', C.red],
    ];
    kpis.forEach((k, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const kx = 8.86 + col * 1.9;
      const ky = 2.08 + row * 0.92;
      addCard(s, kx, ky, 1.78, 0.8, C.bg, C.border, k[2]);
      s.addText(k[0], { x: kx + 0.12, y: ky + 0.12, w: 1.54, h: 0.36, fontFace: FONT, fontSize: 18, bold: true, color: k[2] });
      s.addText(k[1], { x: kx + 0.12, y: ky + 0.48, w: 1.54, h: 0.24, fontFace: FONT, fontSize: 8.5, color: C.muted });
    });

    s.addText(
      [
        { text: 'Grafik Pembelian Bulanan:\n', options: { bold: true, color: C.navyDark, fontSize: 10.8 } },
        { text: 'Membandingkan tren nominal PO vs Penerimaan Barang dari Juli s.d. Desember 2026 sehingga bulan dengan kebutuhan restok tertinggi mudah terlihat.\n\n', options: { color: C.text, fontSize: 9.8 } },
        { text: 'Ringkasan Nilai:\n', options: { bold: true, color: C.navyDark, fontSize: 10.8 } },
        { text: '• Total Nilai PO: Rp 45.561.350\n• Total Penerimaan: Rp 36.870.000\n• Total Retur: Rp 335.500', options: { color: C.teal, bold: true, fontSize: 10 } },
      ],
      { x: 8.86, y: 4.02, w: 3.68, h: 2.15, fontFace: FONT, lineSpacingMultiple: 1.24, valign: 'top' }
    );
  }

  // =========================================================
  // SLIDE 17 — MANUAL BOOK 4: KELOMPOK PEMASOK & AUDIT TRAIL (GAMBAR 8)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Manual Book · 4 / 9', 'Langkah 4: Master Kelompok Pemasok & Audit Trail', 17, TOTAL, C.plum);

    addImageFrame(s, 'img_09.jpg', 1419, 756, 0.55, 1.38, 7.85, 4.95, 'Gambar 8. Tampilan Master Kelompok Pemasok dan Audit Trail Otomatis');

    addCard(s, 8.62, 1.38, 4.16, 4.95, C.white, C.border, C.plum);
    s.addText('Penjelasan Fitur:', { x: 8.86, y: 1.62, w: 3.68, h: 0.34, fontFace: FONT, fontSize: 14, bold: true, color: C.plum });
    addNumberedBadgeText(s, '1', 'Tambah Kelompok Pemasok', 'Klik + Tambah Kelompok untuk membuat kategori baru (kode, nama, deskripsi, dan status Aktif/Nonaktif). Tersedia juga tombol Ubah & Hapus serta filter status.', 8.86, 2.1, 3.68, 1.15, C.red);
    addNumberedBadgeText(s, '2', 'Panel Audit Trail Otomatis', 'Setiap perubahan langsung tercatat otomatis bersama waktu, email pengguna, kode, dan keterangan.', 8.86, 3.35, 3.68, 1.0, C.red);

    addCard(s, 8.84, 4.46, 3.72, 1.64, C.bg, C.border);
    s.addText('Arti Warna Badge Log:', { x: 9.0, y: 4.58, w: 3.4, h: 0.26, fontFace: FONT, fontSize: 10, bold: true, color: C.navyDark });
    const badges = [
      ['BUAT', C.greenOk, 'Data kelompok baru ditambahkan'],
      ['UBAH', C.amber, 'Data kelompok diperbarui'],
      ['HAPUS', C.red, 'Data kelompok dihapus'],
    ];
    badges.forEach((b, i) => {
      const by = 4.92 + i * 0.36;
      s.addShape('roundRect', { x: 9.0, y: by, w: 0.72, h: 0.25, rectRadius: 0.05, fill: { color: b[1] }, line: { width: 0 } });
      s.addText(b[0], { x: 9.0, y: by, w: 0.72, h: 0.25, fontFace: FONT, fontSize: 8, bold: true, color: C.white, align: 'center', valign: 'middle' });
      s.addText(b[2], { x: 9.82, y: by, w: 2.6, h: 0.25, fontFace: FONT, fontSize: 9.2, color: C.text, valign: 'middle' });
    });
  }

  // =========================================================
  // SLIDE 18 — MANUAL BOOK 5: DATA PEMASOK (GAMBAR 9)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Manual Book · 5 / 9', 'Langkah 5: Master Data Pemasok Lengkap (10 Kolom)', 18, TOTAL, C.navy);

    addImageFrame(s, 'img_10.jpg', 1419, 759, 0.55, 1.38, 7.85, 4.95, 'Gambar 9. Tampilan Master Data Pemasok Lengkap (Termasuk Email & Alamat)');

    addCard(s, 8.62, 1.38, 4.16, 4.95, C.white, C.border, C.navy);
    s.addText('Penjelasan Fitur:', { x: 8.86, y: 1.62, w: 3.68, h: 0.34, fontFace: FONT, fontSize: 14, bold: true, color: C.navy });
    addNumberedBadgeText(s, '1', 'Tambah Pemasok Baru', 'Klik + Tambah Pemasok lalu isi nama, kelompok, PIC, telepon, email/gmail, alamat lengkap, dan termin pembayaran (COD, NET 7, NET 14, NET 30).', 8.86, 2.12, 3.68, 1.25, C.red);
    addNumberedBadgeText(s, '2', 'Tombol Ubah & Hapus', 'Setiap baris dilengkapi tombol kuning Ubah untuk mengoreksi kontak/alamat dan tombol merah Hapus.', 8.86, 3.45, 3.68, 1.0, C.red);

    addCard(s, 8.84, 4.6, 3.72, 1.5, C.tintNavy, 'BFDBFE');
    s.addText('Hasil Perbaikan Sprint 2:', { x: 9.0, y: 4.72, w: 3.4, h: 0.26, fontFace: FONT, fontSize: 10, bold: true, color: C.navy });
    s.addText(
      'Tabel kini menampilkan 10 kolom utuh: No., Kode, Nama Pemasok, Kelompok, PIC, Telepon, Email, Alamat, Termin, dan Aksi — dilengkapi kotak pencarian & filter kelompok.',
      { x: 9.0, y: 5.0, w: 3.4, h: 0.98, fontFace: FONT, fontSize: 9.5, color: C.text, lineSpacingMultiple: 1.22 }
    );
  }

  // =========================================================
  // SLIDE 19 — MANUAL BOOK 6: DATA PRODUK (GAMBAR 10)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Manual Book · 6 / 9', 'Langkah 6: Master Data Produk Toko Bells', 19, TOTAL, C.teal);

    addImageFrame(s, 'img_11.jpg', 1419, 759, 0.55, 1.38, 7.85, 4.95, 'Gambar 10. Tampilan Master Data Produk Toko Bells (Filter 7 Kategori)');

    addCard(s, 8.62, 1.38, 4.16, 4.95, C.white, C.border, C.teal);
    s.addText('Penjelasan Fitur:', { x: 8.86, y: 1.62, w: 3.68, h: 0.34, fontFace: FONT, fontSize: 14, bold: true, color: C.teal });
    addNumberedBadgeText(s, '1', 'Filter 7 Kategori Produk', 'Pilih kategori langsung dari dropdown (Aksesori rambut, Sekolah, Ulang tahun, Kado, Tumbler, Mainan, Skincare) atau cari SKU/nama barang.', 8.86, 2.12, 3.68, 1.25, C.red);
    addNumberedBadgeText(s, '2', 'Tambah Produk Baru', 'Klik + Tambah Produk untuk menambahkan barang baru lengkap dengan SKU, kategori, sub-kategori, satuan, harga beli, harga jual, dan stok.', 8.86, 3.45, 3.68, 1.15, C.red);

    addCard(s, 8.84, 4.72, 3.72, 1.38, C.tintTeal, '99F6E4');
    s.addText('Data Awal Aktif:', { x: 9.0, y: 4.84, w: 3.4, h: 0.25, fontFace: FONT, fontSize: 10, bold: true, color: C.teal });
    s.addText(
      '• 34 SKU produk khas Toko Bells\n• 7 kategori & 17 sub-kategori\n• Total stok awal: 3.289 unit\n• Memudahkan referensi harga saat membuat PO',
      { x: 9.0, y: 5.12, w: 3.4, h: 0.9, fontFace: FONT, fontSize: 9.5, color: C.text, lineSpacingMultiple: 1.22 }
    );
  }

  // =========================================================
  // SLIDE 20 — MANUAL BOOK 7: PO & PENERIMAAN BARANG (GAMBAR 11 & 12)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Manual Book · 7 / 9', 'Langkah 7 & 8: Pesanan Pembelian (PO) & Penerimaan Barang', 20, TOTAL, C.navy);

    // Left: PO
    addImageFrame(s, 'img_12.jpg', 1419, 759, 0.55, 1.3, 5.95, 3.45, 'Gambar 11. Transaksi Pesanan Pembelian (PO)');
    addCard(s, 0.55, 4.92, 5.95, 1.9, C.white, C.border, C.navy);
    s.addText('Pesanan Pembelian (P.O) — 12 Dokumen', { x: 0.78, y: 5.08, w: 5.48, h: 0.3, fontFace: FONT, fontSize: 12, bold: true, color: C.navy });
    s.addText(
      'Klik + Buat PO Baru (①), pilih pemasok, tambahkan satu atau beberapa baris barang, dan centang PPN 11% bila perlu—subtotal, PPN, dan Grand Total dihitung otomatis. Status tersedia: Draft, Dipesan, Parsial, Diterima, dan Lunas. Tombol Dokumen menampilkan lembar PO resmi siap cetak.',
      { x: 0.78, y: 5.42, w: 5.48, h: 1.25, fontFace: FONT, fontSize: 10.1, color: C.text, lineSpacingMultiple: 1.24 }
    );

    // Right: Penerimaan
    addImageFrame(s, 'img_13.jpg', 1419, 759, 6.83, 1.3, 5.95, 3.45, 'Gambar 12. Transaksi Penerimaan Barang');
    addCard(s, 6.83, 4.92, 5.95, 1.9, C.white, C.border, C.teal);
    s.addText('Penerimaan Barang — 10 Dokumen', { x: 7.06, y: 5.08, w: 5.48, h: 0.3, fontFace: FONT, fontSize: 12, bold: true, color: C.teal });
    s.addText(
      'Klik + Catat Penerimaan (①) saat barang tiba dari kurir pemasok. Pilih nomor PO yang menjadi referensi, sesuaikan jumlah barang yang benar-benar diterima (bisa penuh atau sebagian/parsial), lalu isi nama gudang dan penerima (Aulia Miftah Az-Zahra). Total nilai otomatis dihitung.',
      { x: 7.06, y: 5.42, w: 5.48, h: 1.25, fontFace: FONT, fontSize: 10.1, color: C.text, lineSpacingMultiple: 1.24 }
    );
  }

  // =========================================================
  // SLIDE 21 — MANUAL BOOK 8: RETUR & IDENTITAS (GAMBAR 13 & 15)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Manual Book · 8 / 9', 'Langkah 9 & 11: Retur Pembelian & Identitas Perusahaan', 21, TOTAL, C.plum);

    // Left: Retur
    addImageFrame(s, 'img_14.jpg', 1419, 759, 0.55, 1.3, 5.95, 3.45, 'Gambar 13. Transaksi Retur Pembelian');
    addCard(s, 0.55, 4.92, 5.95, 1.9, C.white, C.border, C.red);
    s.addText('Retur Pembelian — 5 Dokumen (Rp 335.500)', { x: 0.78, y: 5.08, w: 5.48, h: 0.3, fontFace: FONT, fontSize: 12, bold: true, color: C.red });
    s.addText(
      'Klik + Buat Retur (①) jika ditemukan barang rusak/tidak sesuai saat pengecekan (contoh: sudut kotak penyok, lilin patah, tumbler tergores, tutup bocor). Isi alasan jelas dan atur status: Diproses selama menunggu ganti/refund, lalu ubah ke Selesai saat tuntas.',
      { x: 0.78, y: 5.42, w: 5.48, h: 1.25, fontFace: FONT, fontSize: 10.1, color: C.text, lineSpacingMultiple: 1.24 }
    );

    // Right: Identitas
    addImageFrame(s, 'img_21.jpg', 1419, 759, 6.83, 1.3, 5.95, 3.45, 'Gambar 15. Pengaturan Identitas Perusahaan');
    addCard(s, 6.83, 4.92, 5.95, 1.9, C.white, C.border, C.navy);
    s.addText('Pengaturan Identitas & Logout', { x: 7.06, y: 5.08, w: 5.48, h: 0.3, fontFace: FONT, fontSize: 12, bold: true, color: C.navy });
    s.addText(
      'Ubah Nama Toko, Nama Pemilik, Alamat, Telepon, Email, NPWP, Penandatangan PO, dan catatan kaki PO, lalu klik Simpan Identitas (①). Semua perubahan langsung dipakai oleh kop laporan PDF, cetak kertas, dan stempel resmi. Gunakan tombol Keluar (②) saat selesai.',
      { x: 7.06, y: 5.42, w: 5.48, h: 1.25, fontFace: FONT, fontSize: 10.1, color: C.text, lineSpacingMultiple: 1.24 }
    );
  }

  // =========================================================
  // SLIDE 22 — MANUAL BOOK 9: 6 LAPORAN RESMI + DEPLOY GAS (GAMBAR 14)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Manual Book · 9 / 9', 'Langkah 10 & 12: 6 Laporan Resmi Berstempel & Deploy GAS', 22, TOTAL, C.greenOk);

    // 6 real report thumbnails in a clean 3x2 grid
    const reports = [
      { f: 'img_15.jpg', t: 'Laporan Data Pemasok' },
      { f: 'img_16.png', t: 'Laporan PO per-Periode' },
      { f: 'img_17.png', t: 'Laporan PO per-Pemasok' },
      { f: 'img_18.png', t: 'Penerimaan per-Periode' },
      { f: 'img_19.png', t: 'Penerimaan per-Pemasok' },
      { f: 'img_20.png', t: 'Laporan Retur per-Periode' },
    ];
    reports.forEach((rp, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const rx = 0.55 + col * 2.66;
      const ry = 1.32 + row * 1.98;
      addCard(s, rx, ry, 2.52, 1.84, C.white, C.border);
      s.addImage({ path: img(rp.f), x: rx + 0.08, y: ry + 0.08, w: 2.36, h: 1.22 });
      s.addText(rp.t, { x: rx + 0.08, y: ry + 1.36, w: 2.36, h: 0.36, fontFace: FONT, fontSize: 9.2, bold: true, color: C.navyDark, align: 'center', valign: 'middle' });
    });

    s.addText('Gambar 14. Pratinjau 6 Laporan Resmi Purchasing (sudah dilengkapi tanda tangan & stempel bulat biru otomatis)', {
      x: 0.55,
      y: 5.26,
      w: 7.84,
      h: 0.28,
      fontFace: FONT,
      fontSize: 8.8,
      italic: true,
      color: C.muted,
      align: 'center',
    });

    // Bottom left: 3 report action pills
    const tools = [
      ['Export CSV', C.greenOk, 'File Excel rapi (UTF-8 BOM) untuk olah data lanjutan.'],
      ['Unduh PDF Resmi', C.red, 'Otomatis berisi kop toko, tabel, TTD pemilik & stempel DISAHKAN.'],
      ['Cetak Laporan', C.navy, 'Pratinjau cetak kertas lengkap dengan kolom tanda tangan.'],
    ];
    tools.forEach((tl, i) => {
      const tx = 0.55 + i * 2.66;
      addCard(s, tx, 5.62, 2.52, 1.18, C.white, C.border, tl[1]);
      s.addText(tl[0], { x: tx + 0.14, y: 5.76, w: 2.24, h: 0.28, fontFace: FONT, fontSize: 10.5, bold: true, color: tl[1], align: 'center' });
      s.addText(tl[2], { x: tx + 0.14, y: 6.06, w: 2.24, h: 0.6, fontFace: FONT, fontSize: 8.6, color: C.text, align: 'center', lineSpacingMultiple: 1.16 });
    });

    // Right panel: Deploy Google Apps Script steps
    addCard(s, 8.62, 1.32, 4.16, 5.48, C.white, C.border, C.greenOk);
    s.addText('Cara Deploy ke\nGoogle Apps Script', { x: 8.86, y: 1.54, w: 3.68, h: 0.62, fontFace: FONT, fontSize: 14, bold: true, color: C.greenOk, lineSpacingMultiple: 1.12 });
    const gasSteps = [
      ['Buat Google Sheets', 'Buka Google Drive, buat 1 file Google Sheets baru, lalu salin ID spreadsheet-nya.'],
      ['Buka Editor Skrip', 'Di Google Sheets klik menu Extensions → Apps Script.'],
      ['Salin 3 File Kode', 'Ambil dari tombol Kode GAS: tempel Code.gs (isi spreadsheetId), buat Purchasing.gs & Index.html.'],
      ['Buat 8 Tab Otomatis', 'Simpan (Ctrl+S), lalu jalankan fungsi setupPurchasingSheets() satu kali.'],
      ['Terbitkan Web App', 'Klik Deploy → New deployment → Web app → izinkan akses akun Google Anda. Tautan siap dipakai!'],
    ];
    gasSteps.forEach((gs, i) => {
      addNumberedBadgeText(s, String(i + 1), gs[0], gs[1], 8.86, 2.32 + i * 0.86, 3.68, 0.78, C.greenOk);
    });
  }

  // =========================================================
  // SLIDE 23 — POIN 8: FINAL PROJECT REPORT (REKAP + BLACK-BOX TESTING)
  // =========================================================
  {
    const s = pptx.addSlide();
    addContentChrome(s, 'Poin 8 dari 8', '8. Final Project Report — Rekapitulasi & Pengujian Sistem', 23, TOTAL, C.navy);

    addCard(s, 0.55, 1.28, 12.23, 0.82, C.tintNavy, 'BFDBFE', C.navy);
    s.addText(
      [
        { text: 'Penjelasan Materi: ', options: { bold: true, color: C.navy } },
        {
          text: 'Final Project Report adalah rangkuman akhir seluruh proyek: apakah tujuan tercapai, berapa data yang dikelola, dan apakah semua tombol/fitur sudah lulus uji. Di Toko Bells, 100% Modul Purchasing selesai dan 12 dari 12 skenario pengujian dinyatakan VALID.',
          options: { color: C.text },
        },
      ],
      { x: 0.8, y: 1.36, w: 11.73, h: 0.66, fontFace: FONT, fontSize: 10.6, valign: 'middle', lineSpacingMultiple: 1.18 }
    );

    // Top metric strip (7 live counts)
    const stats = [
      ['7', 'Kelompok\nPemasok', C.navy],
      ['9', 'Catatan\nAudit Trail', C.plum],
      ['10', 'Data\nPemasok', C.teal],
      ['34 SKU', '3.289 Unit\nStok', C.greenOk],
      ['12 PO', 'Rp 45,56 jt', C.navy],
      ['10 PB', 'Rp 36,87 jt', C.teal],
      ['5 Retur', 'Rp 335,5 rb', C.red],
    ];
    stats.forEach((st, i) => {
      const sx = 0.55 + i * 1.77;
      addCard(s, sx, 2.26, 1.63, 0.96, C.white, C.border, st[2]);
      s.addText(st[0], { x: sx + 0.08, y: 2.38, w: 1.47, h: 0.36, fontFace: FONT, fontSize: 15, bold: true, color: st[2], align: 'center' });
      s.addText(st[1], { x: sx + 0.08, y: 2.74, w: 1.47, h: 0.4, fontFace: FONT, fontSize: 8.6, color: C.muted, align: 'center', valign: 'middle' });
    });

    // Black-Box Testing table (split cleanly side by side 6 + 6!)
    s.addText('Hasil Pengujian Fungsional (Black-Box Testing) — 12 / 12 Valid (100%)', {
      x: 0.55,
      y: 3.38,
      w: 12.23,
      h: 0.3,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: C.greenOk,
    });

    const th = { fill: { color: C.navy }, color: C.white, bold: true, fontSize: 9, align: 'center' as const, valign: 'middle' as const };
    const mkTestRows = (items: [string, string, string][]): PptxGenJS.TableRow[] => [
      [
        { text: 'No', options: th },
        { text: 'Fitur yang Diuji', options: { ...th, align: 'left' } },
        { text: 'Hasil Singkat', options: { ...th, align: 'left' } },
        { text: 'Status', options: th },
      ],
      ...items.map((it, i): PptxGenJS.TableRow => {
        const bg = i % 2 === 1 ? 'F1F5F9' : C.white;
        return [
          { text: it[0], options: { fill: { color: bg }, bold: true, fontSize: 8.8, color: C.navy, align: 'center' as const, valign: 'middle' as const } },
          { text: it[1], options: { fill: { color: bg }, bold: true, fontSize: 8.8, color: C.text, valign: 'middle' as const } },
          { text: it[2], options: { fill: { color: bg }, fontSize: 8.6, color: C.text, valign: 'middle' as const } },
          { text: 'Valid', options: { fill: { color: bg }, bold: true, fontSize: 8.8, color: C.greenOk, align: 'center' as const, valign: 'middle' as const } },
        ];
      }),
    ];

    s.addTable(
      mkTestRows([
        ['1', 'Login & Logout', 'Tolak sandi salah; bells123 masuk; Logout tutup sesi.'],
        ['2', 'Launcher 7 Modul', 'Semua modul tampil; pencarian & klik Purchasing lancar.'],
        ['3', 'Dashboard KPI & Grafik', '4 kartu KPI & grafik bulanan sesuai data transaksi.'],
        ['4', 'CRUD Kelompok Pemasok', 'Tambah, ubah, hapus, filter status & jumlah pemasok akurat.'],
        ['5', 'Audit Trail Otomatis', 'Aksi kelompok langsung menambah log & badge warna.'],
        ['6', 'CRUD Data Pemasok', '10 kolom lengkap (Email & Alamat) + Ubah/Hapus jalan.'],
      ]),
      { x: 0.55, y: 3.74, w: 6.0, colW: [0.46, 1.85, 2.94, 0.75], rowH: [0.35, ...Array(6).fill(0.45)], border: { color: C.border, pt: 0.5 }, fontFace: FONT }
    );

    s.addTable(
      mkTestRows([
        ['7', 'Master Produk 7 Kategori', '34 produk tersaring rapi sesuai kategori & SKU.'],
        ['8', 'Transaksi PO & PPN 11%', 'Subtotal, PPN 11% & Grand Total akurat; cetak PO jalan.'],
        ['9', 'Penerimaan Barang', 'Mencatat barang masuk penuh / parsial dari nomor PO.'],
        ['10', 'Retur Pembelian', 'Nilai retur otomatis, alasan & status tersimpan rapi.'],
        ['11', 'Export CSV & Cetak', 'CSV rapi di Excel; cetak memuat blok TTD pemilik.'],
        ['12', 'Unduh PDF & Stempel', 'PDF ber-kop, TTD otomatis & stempel biru DISAHKAN.'],
      ]),
      { x: 6.78, y: 3.74, w: 6.0, colW: [0.46, 1.85, 2.94, 0.75], rowH: [0.35, ...Array(6).fill(0.45)], border: { color: C.border, pt: 0.5 }, fontFace: FONT }
    );
  }

  // =========================================================
  // SLIDE 24 — PENUTUP: KESIMPULAN, SARAN & TERIMA KASIH
  // =========================================================
  {
    const s = pptx.addSlide();
    s.background = { color: C.navyDark };
    s.addShape('rect', { x: 0, y: 0, w: 0.25, h: 7.5, fill: { color: C.plum }, line: { width: 0 } });
    s.addShape('rect', { x: 0, y: 0, w: 13.333, h: 0.08, fill: { color: C.teal }, line: { width: 0 } });

    s.addText('BAB III · PENUTUP', { x: 0.7, y: 0.42, w: 4, h: 0.3, fontFace: FONT, fontSize: 10.5, bold: true, color: 'A7F3D0' });
    s.addText('Kesimpulan & Saran Pengembangan', { x: 0.7, y: 0.72, w: 9, h: 0.52, fontFace: FONT, fontSize: 25, bold: true, color: C.white });

    // Kesimpulan card
    s.addShape('roundRect', { x: 0.7, y: 1.48, w: 5.85, h: 3.65, rectRadius: 0.12, fill: { color: '10213A' }, line: { color: '33537D', width: 1 } });
    s.addText('Kesimpulan Utama', { x: 1.0, y: 1.72, w: 5.2, h: 0.36, fontFace: FONT, fontSize: 15, bold: true, color: '93C5FD' });
    s.addText(
      [
        { text: '1. Alur Agile Scrum Mudah Dipahami\n', options: { bold: true, color: C.white, fontSize: 12 } },
        { text: 'Ke-8 poin (Vision, Roadmap, Product Backlog, Sprint Backlog, Review, Retrospective, Documentation, Final Report) saling terhubung membentuk proses kerja yang rapi.\n\n', options: { color: C.lightText, fontSize: 10.8 } },
        { text: '2. Sistem Berjalan Penuh & Teruji 100%\n', options: { bold: true, color: C.white, fontSize: 12 } },
        { text: 'Modul Purchasing Toko Bells siap digunakan—dari Login, Master Data & Audit Trail, PO/Penerimaan/Retur, hingga 6 laporan resmi (CSV, Cetak, PDF ber-TTD & stempel DISAHKAN). Seluruh 12 uji Black-Box VALID.\n\n', options: { color: C.lightText, fontSize: 10.8 } },
        { text: '3. Siap Dipasang ke Google Sheets\n', options: { bold: true, color: C.white, fontSize: 12 } },
        { text: 'Paket Google Apps Script lengkap tersedia untuk 8 tab database tanpa biaya server bulanan.', options: { color: C.lightText, fontSize: 10.8 } },
      ],
      { x: 1.0, y: 2.18, w: 5.25, h: 2.75, fontFace: FONT, lineSpacingMultiple: 1.18, valign: 'top' }
    );

    // Saran card
    s.addShape('roundRect', { x: 6.8, y: 1.48, w: 5.83, h: 3.65, rectRadius: 0.12, fill: { color: '10213A' }, line: { color: '33537D', width: 1 } });
    s.addText('Saran Pengembangan Selanjutnya', { x: 7.1, y: 1.72, w: 5.2, h: 0.36, fontFace: FONT, fontSize: 15, bold: true, color: 'A7F3D0' });
    s.addText(
      [
        { text: '1. Gunakan Google Apps Script untuk Harian\n', options: { bold: true, color: C.white, fontSize: 12 } },
        { text: 'Pasang sistem di akun Google Toko Bells agar data tersimpan aman di cloud Google Sheets dan bisa diakses dari HP maupun laptop.\n\n', options: { color: C.lightText, fontSize: 10.8 } },
        { text: '2. Prioritaskan Modul Inventory (Rilis 4)\n', options: { bold: true, color: C.white, fontSize: 12 } },
        { text: 'Hubungkan stok produk agar otomatis bertambah saat Penerimaan Barang dan berkurang saat Retur Pembelian dicatat.\n\n', options: { color: C.lightText, fontSize: 10.8 } },
        { text: '3. Email PO Otomatis & Backup Bulanan\n', options: { bold: true, color: C.white, fontSize: 12 } },
        { text: 'Kirim dokumen PO langsung ke email pemasok (GmailApp) dan lakukan cadangan file Google Sheets rutin setiap akhir bulan.', options: { color: C.lightText, fontSize: 10.8 } },
      ],
      { x: 7.1, y: 2.18, w: 5.23, h: 2.75, fontFace: FONT, lineSpacingMultiple: 1.18, valign: 'top' }
    );

    // Bottom Thank You banner
    s.addShape('roundRect', { x: 0.7, y: 5.42, w: 11.93, h: 1.48, rectRadius: 0.14, fill: { color: C.plum }, line: { width: 0 } });
    s.addShape('roundRect', { x: 1.0, y: 5.65, w: 1.02, h: 1.02, rectRadius: 0.1, fill: { color: C.white }, line: { width: 0 } });
    s.addImage({ path: img('img_01.jpg'), x: 1.08, y: 5.73, w: 0.86, h: 0.86 });
    s.addText(
      [
        { text: 'TERIMA KASIH\n', options: { bold: true, fontSize: 28, color: C.white } },
        { text: 'Sesi Diskusi & Tanya Jawab — Mata Kuliah Agile and Scrum Methods', options: { fontSize: 12.5, color: 'F3E8FF' } },
      ],
      { x: 2.25, y: 5.62, w: 6.4, h: 1.08, fontFace: FONT, valign: 'middle' }
    );
    s.addText(
      [
        { text: 'Aulia Miftah Az-Zahra\n', options: { bold: true, fontSize: 12.5, color: C.white } },
        { text: '2306030006 · Bisnis Digital 7B\n', options: { fontSize: 10.5, color: 'F3E8FF' } },
        { text: 'auliamiftahazzahra966@gmail.com', options: { fontSize: 9.8, color: 'F3E8FF' } },
      ],
      { x: 8.65, y: 5.62, w: 3.7, h: 1.08, fontFace: FONT, align: 'right', valign: 'middle', lineSpacingMultiple: 1.24 }
    );
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  await pptx.writeFile({ fileName: OUT_FILE });
  const stat = fs.statSync(OUT_FILE);
  console.log(`Generated PPTX: ${OUT_FILE} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
