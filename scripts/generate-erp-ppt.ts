import fs from 'fs';
import path from 'path';
import PptxGenJS from 'pptxgenjs';

const ASSETS_DIR = path.resolve(process.cwd(), 'scripts/erp_pdf_assets');
const OUT_FILE = path.resolve(
  process.cwd(),
  'public/PPT_ERP_Purchasing_Manual_Book_Toko_Bells.pptx'
);

const TOTAL_SLIDES = 28;
const FONT = 'Calibri';

// Visual palette harmonizing UNIS, Toko Bells, and AdminLTE 4
const C = {
  navy: '1B315E',
  navyDark: '122244',
  plum: '6E3867',
  plumSoft: 'F6EEF5',
  unisGreen: '146C3B',
  unisSoft: 'ECF8F1',
  teal: '0E7490',
  tealSoft: 'ECFEFF',
  amber: 'B45309',
  amberSoft: 'FFFBEB',
  red: 'B91C1C',
  redSoft: 'FEF2F2',
  bg: 'F5F7FB',
  white: 'FFFFFF',
  text: '1F2937',
  muted: '5B6476',
  border: 'D7DEE9',
  tintBlue: 'EEF3FA',
  gold: 'D99A26',
};

interface ImgMeta {
  file: string;
  w: number;
  h: number;
}

const IMG: Record<string, ImgMeta> = {
  logo: { file: 'img_01.jpg', w: 422, h: 420 },
  g1_flow: { file: 'img_02.png', w: 1200, h: 675 },
  g2_login: { file: 'img_03.jpg', w: 1419, h: 759 },
  g3_launcher: { file: 'img_04.jpg', w: 1419, h: 759 },
  g4_dashboard: { file: 'img_05.png', w: 1102, h: 546 },
  g5_kelompok: { file: 'img_06.jpg', w: 1419, h: 756 },
  g6_kelompokForm: { file: 'img_07.jpg', w: 1102, h: 500 },
  g7_audit: { file: 'img_08.png', w: 1480, h: 588 },
  g8_pemasok: { file: 'img_09.jpg', w: 1419, h: 759 },
  g9_pemasokForm: { file: 'img_10.png', w: 1102, h: 495 },
  g10_produk: { file: 'img_11.jpg', w: 1419, h: 759 },
  g11_produkForm: { file: 'img_12.jpg', w: 1102, h: 513 },
  g12_po: { file: 'img_13.jpg', w: 1419, h: 759 },
  g13_poForm: { file: 'img_14.png', w: 1102, h: 485 },
  g14_terima: { file: 'img_15.jpg', w: 1419, h: 759 },
  g15_terimaForm: { file: 'img_16.jpg', w: 1102, h: 490 },
  g16_retur: { file: 'img_17.jpg', w: 1419, h: 759 },
  g17_returForm: { file: 'img_18.png', w: 1102, h: 489 },
  g18_laporanMain: { file: 'img_19.jpg', w: 1419, h: 759 },
  g19_r1: { file: 'img_20.jpg', w: 325, h: 168 },
  g19_r2: { file: 'img_21.png', w: 325, h: 168 },
  g19_r3: { file: 'img_22.png', w: 325, h: 168 },
  g19_r4: { file: 'img_23.png', w: 325, h: 168 },
  g19_r5: { file: 'img_24.png', w: 325, h: 168 },
  g19_r6: { file: 'img_25.png', w: 325, h: 168 },
  g20_identitas: { file: 'img_26.jpg', w: 1419, h: 759 },
};

function assetPath(meta: ImgMeta): string {
  const full = path.join(ASSETS_DIR, meta.file);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing asset file: ${full}`);
  }
  return full;
}

/** Places an image centered inside a bounding box preserving aspect ratio, with optional crisp frame */
function addFramedImage(
  slide: PptxGenJS.Slide,
  meta: ImgMeta,
  x: number,
  y: number,
  maxW: number,
  maxH: number,
  caption?: string,
  frameBorder = C.border
): void {
  const capH = caption ? 0.28 : 0;
  const pad = 0.08;
  const availW = maxW - pad * 2;
  const availH = maxH - capH - pad * 2;
  const ratio = meta.w / meta.h;

  let drawW = availW;
  let drawH = drawW / ratio;
  if (drawH > availH) {
    drawH = availH;
    drawW = drawH * ratio;
  }

  const boxX = x;
  const boxY = y;
  slide.addShape('roundRect', {
    x: boxX,
    y: boxY,
    w: maxW,
    h: maxH,
    rectRadius: 0.08,
    fill: { color: C.white },
    line: { color: frameBorder, pt: 0.85 },
    shadow: { type: 'outer', blur: 4, offset: 1.5, angle: 90, color: '1B315E', opacity: 0.08 },
  });

  const imgX = boxX + (maxW - drawW) / 2;
  const imgY = boxY + pad + (availH - drawH) / 2;

  slide.addImage({
    path: assetPath(meta),
    x: imgX,
    y: imgY,
    w: drawW,
    h: drawH,
  });

  if (caption) {
    slide.addText(caption, {
      x: boxX + 0.12,
      y: boxY + maxH - capH - 0.02,
      w: maxW - 0.24,
      h: capH,
      fontFace: FONT,
      fontSize: 8.6,
      italic: true,
      color: C.muted,
      align: 'center',
      valign: 'middle',
    });
  }
}

function addCard(
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  opts?: { fill?: string; border?: string; accentTop?: string; accentLeft?: string; radius?: number }
): void {
  slide.addShape('roundRect', {
    x,
    y,
    w,
    h,
    rectRadius: opts?.radius ?? 0.08,
    fill: { color: opts?.fill ?? C.white },
    line: { color: opts?.border ?? C.border, pt: 0.75 },
  });
  if (opts?.accentTop) {
    slide.addShape('rect', {
      x: x + 0.06,
      y,
      w: w - 0.12,
      h: 0.055,
      fill: { color: opts.accentTop },
      line: { type: 'none' },
    });
  }
  if (opts?.accentLeft) {
    slide.addShape('rect', {
      x,
      y: y + 0.08,
      w: 0.06,
      h: h - 0.16,
      fill: { color: opts.accentLeft },
      line: { type: 'none' },
    });
  }
}

function addChrome(
  slide: PptxGenJS.Slide,
  slideNum: number,
  section: string,
  title: string,
  subtitle?: string,
  accentColor = C.navy
): void {
  slide.background = { color: C.bg };

  // Top color ribbon
  slide.addShape('rect', {
    x: 0,
    y: 0,
    w: 13.333,
    h: 0.08,
    fill: { color: accentColor },
    line: { type: 'none' },
  });

  // Subtle section tag
  slide.addShape('roundRect', {
    x: 0.55,
    y: 0.24,
    w: Math.min(Math.max(section.length * 0.088 + 0.34, 1.8), 4.6),
    h: 0.27,
    rectRadius: 0.05,
    fill: { color: accentColor },
    line: { type: 'none' },
  });
  slide.addText(section.toUpperCase(), {
    x: 0.55,
    y: 0.24,
    w: Math.min(Math.max(section.length * 0.088 + 0.34, 1.8), 4.6),
    h: 0.27,
    fontFace: FONT,
    fontSize: 8.2,
    bold: true,
    color: C.white,
    align: 'center',
    valign: 'middle',
  });

  // Title
  slide.addText(title, {
    x: 0.55,
    y: 0.55,
    w: 11.4,
    h: 0.44,
    fontFace: FONT,
    fontSize: 21,
    bold: true,
    color: C.navyDark,
    valign: 'middle',
  });

  // Subtitle
  if (subtitle) {
    slide.addText(subtitle, {
      x: 0.55,
      y: 0.99,
      w: 12.15,
      h: 0.3,
      fontFace: FONT,
      fontSize: 10.6,
      color: C.muted,
      valign: 'top',
    });
  }

  // Mini UNIS emblem top-right
  slide.addImage({
    path: assetPath(IMG.logo),
    x: 12.32,
    y: 0.22,
    w: 0.46,
    h: 0.46,
  });

  // Subtle divider under header
  slide.addShape('rect', {
    x: 0.55,
    y: subtitle ? 1.33 : 1.06,
    w: 12.23,
    h: 0.018,
    fill: { color: C.border },
    line: { type: 'none' },
  });

  // Footer bar
  slide.addShape('rect', {
    x: 0,
    y: 7.12,
    w: 13.333,
    h: 0.38,
    fill: { color: C.white },
    line: { type: 'none' },
  });
  slide.addShape('rect', {
    x: 0,
    y: 7.12,
    w: 13.333,
    h: 0.015,
    fill: { color: C.border },
    line: { type: 'none' },
  });
  slide.addText(
    'Laporan Akhir & Manual Book  ·  Sistem ERP Full Integrated Modul Purchasing — Toko Bells (UNIS 2026)',
    {
      x: 0.55,
      y: 7.14,
      w: 9.8,
      h: 0.33,
      fontFace: FONT,
      fontSize: 8.4,
      color: C.muted,
      valign: 'middle',
    }
  );
  slide.addText(`Slide ${slideNum} / ${TOTAL_SLIDES}`, {
    x: 10.9,
    y: 7.14,
    w: 1.88,
    h: 0.33,
    fontFace: FONT,
    fontSize: 8.5,
    bold: true,
    color: C.navy,
    align: 'right',
    valign: 'middle',
  });
}

function addNumberedSteps(
  slide: PptxGenJS.Slide,
  steps: Array<{ num: string; heading: string; body: string; badgeColor?: string }>,
  x: number,
  y: number,
  w: number,
  itemH: number,
  gap: number
): void {
  steps.forEach((st, i) => {
    const cy = y + i * (itemH + gap);
    addCard(slide, x, cy, w, itemH, { border: C.border, fill: C.white, radius: 0.07 });
    // Number circle (mirrors red callouts in Manual Book)
    const cSize = 0.34;
    slide.addShape('ellipse', {
      x: x + 0.14,
      y: cy + (itemH - cSize) / 2,
      w: cSize,
      h: cSize,
      fill: { color: st.badgeColor ?? C.red },
      line: { type: 'none' },
    });
    slide.addText(st.num, {
      x: x + 0.14,
      y: cy + (itemH - cSize) / 2,
      w: cSize,
      h: cSize,
      fontFace: FONT,
      fontSize: 10.5,
      bold: true,
      color: C.white,
      align: 'center',
      valign: 'middle',
    });
    slide.addText(
      [
        { text: `${st.heading}\n`, options: { bold: true, fontSize: 10.2, color: C.navyDark } },
        { text: st.body, options: { fontSize: 9.2, color: C.text } },
      ],
      {
        x: x + 0.58,
        y: cy + 0.07,
        w: w - 0.72,
        h: itemH - 0.14,
        fontFace: FONT,
        valign: 'middle',
        lineSpacingMultiple: 1.12,
      }
    );
  });
}

function buildPresentation(): void {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in
  pptx.author = 'Aulia Miftah Az-Zahra';
  pptx.company = 'Toko Bells · Universitas Islam Syekh-Yusuf';
  pptx.subject = 'Enterprise Resources Planning (ERP) - Modul Purchasing & Manual Book';
  pptx.title = 'Laporan Akhir & Manual Book Sistem ERP Purchasing Toko Bells';

  // =========================================================
  // SLIDE 1 — COVER RESMI
  // =========================================================
  {
    const s = pptx.addSlide();
    s.background = { color: C.navyDark };

    // Left vertical accent stripes
    s.addShape('rect', { x: 0, y: 0, w: 0.28, h: 7.5, fill: { color: C.unisGreen }, line: { type: 'none' } });
    s.addShape('rect', { x: 0.28, y: 0, w: 0.1, h: 7.5, fill: { color: C.gold }, line: { type: 'none' } });

    // Subtle geometric accent panel right side
    s.addShape('roundRect', {
      x: 9.15,
      y: 0.85,
      w: 3.55,
      h: 5.8,
      rectRadius: 0.18,
      fill: { color: C.white },
      line: { color: C.gold, pt: 1.5 },
    });

    // UNIS Logo inside right white panel
    s.addImage({
      path: assetPath(IMG.logo),
      x: 9.88,
      y: 1.38,
      w: 2.1,
      h: 2.09,
    });

    s.addText('UNIVERSITAS ISLAM\nSYEKH-YUSUF (UNIS)', {
      x: 9.35,
      y: 3.68,
      w: 3.15,
      h: 0.65,
      fontFace: FONT,
      fontSize: 13.5,
      bold: true,
      color: C.unisGreen,
      align: 'center',
    });
    s.addShape('rect', {
      x: 10.1,
      y: 4.44,
      w: 1.65,
      h: 0.03,
      fill: { color: C.gold },
      line: { type: 'none' },
    });
    s.addText(
      'PROGRAM STUDI BISNIS DIGITAL\nFAKULTAS EKONOMI DAN BISNIS\nTANGERANG · 2026',
      {
        x: 9.35,
        y: 4.6,
        w: 3.15,
        h: 0.9,
        fontFace: FONT,
        fontSize: 9.8,
        bold: true,
        color: C.navy,
        align: 'center',
        lineSpacingMultiple: 1.25,
      }
    );

    s.addShape('roundRect', {
      x: 9.7,
      y: 5.75,
      w: 2.45,
      h: 0.48,
      rectRadius: 0.24,
      fill: { color: C.plumSoft },
      line: { color: C.plum, pt: 1 },
    });
    s.addText('28 Slide · Lengkap Bergambar', {
      x: 9.7,
      y: 5.75,
      w: 2.45,
      h: 0.48,
      fontFace: FONT,
      fontSize: 9.5,
      bold: true,
      color: C.plum,
      align: 'center',
      valign: 'middle',
    });

    // Main Cover Titles on Left
    s.addShape('roundRect', {
      x: 0.85,
      y: 0.95,
      w: 3.9,
      h: 0.36,
      rectRadius: 0.06,
      fill: { color: C.plum },
      line: { type: 'none' },
    });
    s.addText('PRESENTASI LAPORAN AKHIR & MANUAL BOOK', {
      x: 0.85,
      y: 0.95,
      w: 3.9,
      h: 0.36,
      fontFace: FONT,
      fontSize: 9.3,
      bold: true,
      color: C.white,
      align: 'center',
      valign: 'middle',
    });

    s.addText(
      'PERANCANGAN DAN IMPLEMENTASI\nSISTEM ERP FULL INTEGRATED\nMODUL PURCHASING PADA TOKO BELLS',
      {
        x: 0.85,
        y: 1.6,
        w: 7.9,
        h: 1.9,
        fontFace: FONT,
        fontSize: 25,
        bold: true,
        color: C.white,
        lineSpacingMultiple: 1.18,
      }
    );

    s.addText(
      'Dilengkapi Manual Book Penggunaan Sistem dari Login hingga Deploy Google Apps Script, Diagram Alur Proses Bisnis, dan 20 Gambar Dokumentasi Aplikasi Asli',
      {
        x: 0.85,
        y: 3.65,
        w: 7.75,
        h: 0.72,
        fontFace: FONT,
        fontSize: 12.2,
        italic: true,
        color: 'D6E1F3',
        lineSpacingMultiple: 1.25,
      }
    );

    s.addShape('rect', { x: 0.85, y: 4.58, w: 7.6, h: 0.03, fill: { color: C.gold }, line: { type: 'none' } });

    // Author & course metadata card
    const metaRows: Array<[string, string]> = [
      ['Disusun Oleh', 'Aulia Miftah Az-Zahra  (NIM: 2306030006)'],
      ['Kelas / Prodi', 'Bisnis Digital 7B  ·  Fakultas Ekonomi dan Bisnis'],
      ['Dosen Pengampu', 'Bapak Achmad Fauzi S.Kom., M.Kom.'],
      ['Mata Kuliah', 'ENTERPRISE RESOURCES PLANNING (ERP)'],
    ];
    metaRows.forEach((mr, i) => {
      const my = 4.86 + i * 0.44;
      s.addText(mr[0], {
        x: 0.85,
        y: my,
        w: 2.05,
        h: 0.34,
        fontFace: FONT,
        fontSize: 10.6,
        color: 'A9BDE0',
        valign: 'middle',
      });
      s.addText(`:  ${mr[1]}`, {
        x: 2.9,
        y: my,
        w: 5.8,
        h: 0.34,
        fontFace: FONT,
        fontSize: 11.2,
        bold: i === 0 || i === 3,
        color: C.white,
        valign: 'middle',
      });
    });
  }

  // =========================================================
  // SLIDE 2 — KATA PENGANTAR & PETA MATERI
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      2,
      'Pengantar',
      'Tentang Laporan & Peta Isi Presentasi',
      'Ringkasan yang disusun agar setiap alur sistem dan Manual Book mudah dipahami siapa saja, termasuk pemula.',
      C.navy
    );

    // Left panel: Kata Pengantar
    addCard(s, 0.55, 1.58, 5.2, 5.22, { accentTop: C.unisGreen });
    s.addText('Kata Pengantar Singkat', {
      x: 0.82,
      y: 1.82,
      w: 4.6,
      h: 0.35,
      fontFace: FONT,
      fontSize: 14,
      bold: true,
      color: C.unisGreen,
    });
    s.addText(
      'Laporan ini mendokumentasikan secara menyeluruh perancangan, struktur data, alur kerja, serta buku panduan penggunaan (Manual Book) Sistem ERP Modul Purchasing milik Toko Bells berbasis web dan Google Apps Script.\n\n' +
        'Di dalamnya dijelaskan pengelolaan master data (Kelompok Pemasok dengan Audit Trail otomatis, Data Pemasok lengkap, dan Data Produk 7 kategori), transaksi pengadaan (P.O, Penerimaan Barang, dan Retur Pembelian), hingga 6 jenis laporan resmi yang mendukung Export CSV, Cetak Laporan, dan Unduh PDF bertanda tangan serta stempel otomatis.\n\n' +
        'Seluruh langkah ditulis runtut dan disertai tangkapan layar aplikasi asli dengan lingkaran merah bernomor agar langsung mudah diikuti saat praktik.',
      {
        x: 0.82,
        y: 2.26,
        w: 4.66,
        h: 3.35,
        fontFace: FONT,
        fontSize: 10.6,
        color: C.text,
        lineSpacingMultiple: 1.24,
        valign: 'top',
      }
    );
    addCard(s, 0.82, 5.75, 4.66, 0.8, { fill: C.unisSoft, border: 'B7E4C7' });
    s.addText(
      'Tangerang, 24 Desember 2026\nAulia Miftah Az-Zahra  ·  Pemilik Toko Bells',
      {
        x: 0.98,
        y: 5.83,
        w: 4.35,
        h: 0.64,
        fontFace: FONT,
        fontSize: 10,
        bold: true,
        color: C.unisGreen,
        align: 'center',
        valign: 'middle',
        lineSpacingMultiple: 1.25,
      }
    );

    // Right panel: Peta 5 BAB
    s.addText('Susunan Materi Presentasi (BAB I – BAB V)', {
      x: 6.08,
      y: 1.62,
      w: 6.6,
      h: 0.34,
      fontFace: FONT,
      fontSize: 13.5,
      bold: true,
      color: C.navyDark,
    });

    const babs = [
      {
        tag: 'BAB I',
        color: C.navy,
        slides: 'Slide 3–5',
        title: 'Pendahuluan',
        desc: 'Latar belakang Toko Bells, 4 rumusan masalah, tujuan penulisan, manfaat sistem, serta ruang lingkup & batasan.',
      },
      {
        tag: 'BAB II',
        color: C.teal,
        slides: 'Slide 6–9',
        title: 'Gambaran Umum & Arsitektur Sistem',
        desc: 'Profil usaha & 7 kategori produk, arsitektur dual-mode + 8 tab Google Sheets, diagram alur proses bisnis (Gambar 1), dan data awal.',
      },
      {
        tag: 'BAB III',
        color: C.plum,
        slides: 'Slide 10–26',
        title: 'Manual Book Lengkap (Login – Deploy GAS)',
        desc: 'Panduan langkah demi langkah 3.1 sampai 3.12 lengkap dengan Gambar 2–20, termasuk popup tambah data, Audit Trail, dan 6 laporan resmi.',
      },
      {
        tag: 'BAB IV',
        color: C.unisGreen,
        slides: 'Slide 27',
        title: 'Hasil, Rekapitulasi Data & Pengujian',
        desc: 'Tabel rekap data aktif (Rp 45,56 jt PO, 34 SKU, 10 pemasok) dan hasil Black-Box Testing 12/12 skenario berstatus Sesuai.',
      },
      {
        tag: 'BAB V',
        color: C.amber,
        slides: 'Slide 28',
        title: 'Penutup, Saran & Daftar Pustaka',
        desc: '4 kesimpulan utama, rencana pengembangan 6 modul ERP selanjutnya, dan referensi yang digunakan.',
      },
    ];

    babs.forEach((b, i) => {
      const cy = 2.04 + i * 0.96;
      addCard(s, 6.08, cy, 6.7, 0.84, { accentLeft: b.color });
      s.addShape('roundRect', {
        x: 6.26,
        y: cy + 0.14,
        w: 0.92,
        h: 0.3,
        rectRadius: 0.05,
        fill: { color: b.color },
        line: { type: 'none' },
      });
      s.addText(b.tag, {
        x: 6.26,
        y: cy + 0.14,
        w: 0.92,
        h: 0.3,
        fontFace: FONT,
        fontSize: 9,
        bold: true,
        color: C.white,
        align: 'center',
        valign: 'middle',
      });
      s.addText(b.slides, {
        x: 6.26,
        y: cy + 0.49,
        w: 0.92,
        h: 0.22,
        fontFace: FONT,
        fontSize: 8.2,
        color: C.muted,
        align: 'center',
      });
      s.addText(b.title, {
        x: 7.32,
        y: cy + 0.1,
        w: 5.28,
        h: 0.26,
        fontFace: FONT,
        fontSize: 11.4,
        bold: true,
        color: C.navyDark,
      });
      s.addText(b.desc, {
        x: 7.32,
        y: cy + 0.36,
        w: 5.28,
        h: 0.42,
        fontFace: FONT,
        fontSize: 9.2,
        color: C.text,
        lineSpacingMultiple: 1.12,
      });
    });
  }

  // =========================================================
  // SLIDE 3 — BAB I: LATAR BELAKANG
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      3,
      'BAB I · Pendahuluan',
      '1.1 Latar Belakang: Mengapa Toko Bells Butuh ERP?',
      'Berawal dari tingginya variasi barang dan banyaknya jenis pemasok yang tidak lagi aman jika dicatat manual.',
      C.navy
    );

    // Top explanation card
    addCard(s, 0.55, 1.56, 12.23, 1.18, { fill: C.tintBlue, border: 'C4D4EB', accentLeft: C.navy });
    s.addText(
      [
        { text: 'Kondisi Usaha Toko Bells: ', options: { bold: true, color: C.navyDark, fontSize: 12 } },
        {
          text:
            'Toko Bells adalah usaha ritel kebutuhan harian dan hadiah dengan 7 kategori utama: Aksesori rambut, Perlengkapan sekolah, Perlengkapan ulang tahun, Perlengkapan kado, Tumbler, Mainan, dan Skincare. Pengadaannya melibatkan banyak jenis pemasok—mulai dari distributor, supplier utama, agen, grosir, importir, produsen lokal, hingga reseller resmi.',
          options: { color: C.text, fontSize: 11.2 },
        },
      ],
      {
        x: 0.85,
        y: 1.72,
        w: 11.65,
        h: 0.88,
        fontFace: FONT,
        valign: 'middle',
        lineSpacingMultiple: 1.25,
      }
    );

    // Left: 5 Risiko Manual
    addCard(s, 0.55, 3.0, 6.0, 3.75, { accentTop: C.red });
    s.addText('Risiko Jika Pengadaan Masih Manual / Terpisah', {
      x: 0.8,
      y: 3.22,
      w: 5.5,
      h: 0.34,
      fontFace: FONT,
      fontSize: 13,
      bold: true,
      color: C.red,
    });
    const risks = [
      'Salah mencatat harga beli dan perhitungan total atau pajak PPN 11%.',
      'Nomor Pesanan Pembelian (P.O) rawan dobel atau tidak berurutan.',
      'Sulit melacak apakah barang yang sudah dipesan benar-benar tiba di gudang.',
      'Pengembalian barang rusak/salah kirim (Retur) sulit dipantau statusnya.',
      'Tidak ada jejak perubahan (Audit Trail) untuk tahu siapa yang membuat, mengubah, atau menghapus data penting.',
    ];
    risks.forEach((rk, i) => {
      const ry = 3.68 + i * 0.58;
      s.addShape('ellipse', { x: 0.82, y: ry + 0.08, w: 0.24, h: 0.24, fill: { color: C.redSoft }, line: { color: C.red, pt: 0.8 } });
      s.addText('!', { x: 0.82, y: ry + 0.08, w: 0.24, h: 0.24, fontFace: FONT, fontSize: 10, bold: true, color: C.red, align: 'center', valign: 'middle' });
      s.addText(rk, {
        x: 1.18,
        y: ry,
        w: 5.1,
        h: 0.44,
        fontFace: FONT,
        fontSize: 10.2,
        color: C.text,
        valign: 'middle',
        lineSpacingMultiple: 1.15,
      });
    });

    // Right: Solusi Sistem ERP
    addCard(s, 6.78, 3.0, 6.0, 3.75, { accentTop: C.unisGreen });
    s.addText('Solusi: Sistem ERP Full Integrated (Modul Purchasing)', {
      x: 7.03,
      y: 3.22,
      w: 5.5,
      h: 0.34,
      fontFace: FONT,
      fontSize: 13,
      bold: true,
      color: C.unisGreen,
    });
    const sols = [
      'Antarmuka web modern bergaya AdminLTE 4 yang rapi dan ramah pemula di laptop maupun ponsel.',
      'Menyatukan Master Data (Kelompok, Pemasok, Produk) dalam satu sumber data yang konsisten.',
      'Mengatur alur utuh: Pesanan Pembelian (P.O) → Penerimaan Barang → Retur Pembelian.',
      'Merekam Audit Trail otomatis pada setiap aksi tambah, ubah, dan hapus Kelompok Pemasok.',
      'Dapat dipasang gratis di Google Workspace (Google Apps Script + Google Sheets) tanpa biaya sewa server bulanan.',
    ];
    sols.forEach((sl, i) => {
      const ry = 3.68 + i * 0.58;
      s.addShape('ellipse', { x: 7.05, y: ry + 0.08, w: 0.24, h: 0.24, fill: { color: C.unisSoft }, line: { color: C.unisGreen, pt: 0.8 } });
      s.addText('✓', { x: 7.05, y: ry + 0.08, w: 0.24, h: 0.24, fontFace: FONT, fontSize: 10, bold: true, color: C.unisGreen, align: 'center', valign: 'middle' });
      s.addText(sl, {
        x: 7.41,
        y: ry,
        w: 5.1,
        h: 0.44,
        fontFace: FONT,
        fontSize: 10.2,
        color: C.text,
        valign: 'middle',
        lineSpacingMultiple: 1.15,
      });
    });
  }

  // =========================================================
  // SLIDE 4 — BAB I: RUMUSAN MASALAH & TUJUAN
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      4,
      'BAB I · Pendahuluan',
      '1.2 Rumusan Masalah & 1.3 Tujuan Penulisan',
      'Empat pertanyaan inti yang dijawab langsung oleh fitur-fitur nyata pada Sistem ERP Toko Bells.',
      C.navy
    );

    const problems = [
      {
        num: '1',
        color: C.navy,
        q: 'Integrasi Master Data',
        desc: 'Bagaimana mengelola data kelompok pemasok, data pemasok lengkap, dan produk Toko Bells dalam satu basis data yang konsisten dan mudah dicari?',
      },
      {
        num: '2',
        color: C.teal,
        q: 'Pengendalian Alur Pembelian',
        desc: 'Bagaimana mendigitalisasi siklus transaksi mulai dari pembuatan Pesanan Pembelian (P.O), pencatatan Penerimaan Barang, hingga Retur Pembelian?',
      },
      {
        num: '3',
        color: C.plum,
        q: 'Transparansi Perubahan (Audit Trail)',
        desc: 'Bagaimana mencatat riwayat aktivitas pengguna secara otomatis setiap kali data kelompok pemasok dibuat, diubah, atau dihapus?',
      },
      {
        num: '4',
        color: C.unisGreen,
        q: 'Pelaporan Resmi Otomatis',
        desc: 'Bagaimana menghasilkan laporan pengadaan dalam format CSV, cetak kertas, dan PDF resmi yang otomatis memuat tanda tangan serta stempel pemilik toko?',
      },
    ];

    problems.forEach((p, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const px = 0.55 + col * 6.23;
      const py = 1.62 + row * 1.66;
      addCard(s, px, py, 6.0, 1.44, { accentLeft: p.color });
      s.addShape('roundRect', { x: px + 0.24, y: py + 0.24, w: 0.44, h: 0.44, rectRadius: 0.08, fill: { color: p.color }, line: { type: 'none' } });
      s.addText(p.num, { x: px + 0.24, y: py + 0.24, w: 0.44, h: 0.44, fontFace: FONT, fontSize: 15, bold: true, color: C.white, align: 'center', valign: 'middle' });
      s.addText(p.q, { x: px + 0.82, y: py + 0.18, w: 4.92, h: 0.3, fontFace: FONT, fontSize: 12.2, bold: true, color: C.navyDark });
      s.addText(p.desc, {
        x: px + 0.82,
        y: py + 0.5,
        w: 4.92,
        h: 0.78,
        fontFace: FONT,
        fontSize: 10,
        color: C.text,
        lineSpacingMultiple: 1.2,
      });
    });

    // Tujuan Penulisan strip at bottom
    addCard(s, 0.55, 5.05, 12.23, 1.78, { fill: C.white, accentTop: C.gold });
    s.addText('1.3 Tujuan Penulisan Laporan Akhir', {
      x: 0.8,
      y: 5.25,
      w: 5.0,
      h: 0.32,
      fontFace: FONT,
      fontSize: 12.8,
      bold: true,
      color: C.navyDark,
    });

    const goals = [
      {
        t: 'Dokumentasi Arsitektur',
        d: 'Merancang dan menjelaskan struktur Sistem ERP Full Integrated Modul Purchasing untuk Toko Bells secara utuh.',
      },
      {
        t: 'Manual Book Bergambar',
        d: 'Menyediakan buku panduan runtut & mudah diikuti mulai dari halaman Login hingga deployment ke Google Apps Script.',
      },
      {
        t: 'Bukti Data & Pengujian',
        d: 'Mendokumentasikan rekapitulasi data operasional dan hasil uji fungsional (black-box testing) seluruh fitur utama.',
      },
    ];
    goals.forEach((g, i) => {
      const gx = 0.8 + i * 3.98;
      addCard(s, gx, 5.66, 3.74, 0.96, { fill: C.tintBlue, border: 'C4D4EB' });
      s.addText(`0${i + 1} · ${g.t}`, { x: gx + 0.16, y: 5.74, w: 3.42, h: 0.25, fontFace: FONT, fontSize: 10.2, bold: true, color: C.navy });
      s.addText(g.d, { x: gx + 0.16, y: 6.0, w: 3.42, h: 0.52, fontFace: FONT, fontSize: 9.2, color: C.text, lineSpacingMultiple: 1.15 });
    });
  }

  // =========================================================
  // SLIDE 5 — BAB I: MANFAAT & RUANG LINGKUP
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      5,
      'BAB I · Pendahuluan',
      '1.4 Manfaat Sistem & 1.5 Ruang Lingkup / Batasan',
      'Siapa saja yang terbantu oleh sistem ini dan bagian mana saja yang diimplementasikan penuh saat ini.',
      C.navy
    );

    // 3 Benefit cards
    const benefits = [
      {
        tag: 'PEMILIK TOKO',
        color: C.plum,
        bg: C.plumSoft,
        title: 'Kontrol Penuh & Laporan Sah Instan',
        body: 'Memudahkan pemilik memantau total nilai pembelian, status setiap Pesanan Pembelian (P.O), penerimaan barang, nilai retur, serta menerbitkan laporan PDF resmi bertanda tangan & berstempel otomatis tanpa menunggu rekap manual.',
      },
      {
        tag: 'STAF ADMINISTRASI',
        color: C.teal,
        bg: C.tealSoft,
        title: 'Input Cepat & Minim Salah Ketik',
        body: 'Mengurangi risiko salah input lewat penomoran kode otomatis (KLP, SUP, PO, PB, RT), pilihan dropdown yang saling terhubung, kotak pencarian cepat, filter kategori/status, serta catatan Audit Trail otomatis.',
      },
      {
        tag: 'PENGEMBANGAN SISTEM',
        color: C.unisGreen,
        bg: C.unisSoft,
        title: 'Siap Dikembangkan ke Modul Lain',
        body: 'Menyediakan pondasi kode modular Google Apps Script (Code.gs, Purchasing.gs, Index.html) yang rapi dan mudah diperluas menuju 6 modul ERP lainnya di masa mendatang tanpa bongkar ulang sistem.',
      },
    ];
    benefits.forEach((b, i) => {
      const bx = 0.55 + i * 4.16;
      addCard(s, bx, 1.62, 3.91, 2.72, { accentTop: b.color });
      s.addShape('roundRect', { x: bx + 0.22, y: 1.88, w: 1.95, h: 0.28, rectRadius: 0.05, fill: { color: b.bg }, line: { color: b.color, pt: 0.7 } });
      s.addText(b.tag, { x: bx + 0.22, y: 1.88, w: 1.95, h: 0.28, fontFace: FONT, fontSize: 8.5, bold: true, color: b.color, align: 'center', valign: 'middle' });
      s.addText(b.title, { x: bx + 0.22, y: 2.28, w: 3.47, h: 0.52, fontFace: FONT, fontSize: 12.6, bold: true, color: C.navyDark, lineSpacingMultiple: 1.15 });
      s.addText(b.body, { x: bx + 0.22, y: 2.86, w: 3.47, h: 1.28, fontFace: FONT, fontSize: 9.8, color: C.text, lineSpacingMultiple: 1.2 });
    });

    // Ruang Lingkup & Batasan
    addCard(s, 0.55, 4.62, 12.23, 2.2, { accentLeft: C.navy });
    s.addText('1.5 Ruang Lingkup dan Batasan Implementasi', {
      x: 0.85,
      y: 4.82,
      w: 6.0,
      h: 0.34,
      fontFace: FONT,
      fontSize: 13.2,
      bold: true,
      color: C.navyDark,
    });
    s.addText(
      'Fokus utama laporan ini adalah implementasi penuh Modul Purchasing (Pengadaan Barang) yang terhubung dengan Launcher 7 modul ERP:',
      {
        x: 0.85,
        y: 5.18,
        w: 11.6,
        h: 0.28,
        fontFace: FONT,
        fontSize: 10.3,
        color: C.text,
      }
    );

    const mods = [
      { name: 'Purchasing (AKTIF PENUH)', active: true },
      { name: 'Inventory', active: false },
      { name: 'Sales', active: false },
      { name: 'Fixed Asset', active: false },
      { name: 'Accounting', active: false },
      { name: 'HRIS / Payroll', active: false },
      { name: 'User Management', active: false },
    ];
    let mx = 0.85;
    mods.forEach((m) => {
      const mw = m.active ? 2.45 : 1.43;
      s.addShape('roundRect', {
        x: mx,
        y: 5.56,
        w: mw,
        h: 0.38,
        rectRadius: 0.19,
        fill: { color: m.active ? C.plum : C.tintBlue },
        line: { color: m.active ? C.plum : 'C4D4EB', pt: 0.8 },
      });
      s.addText(m.name, {
        x: mx,
        y: 5.56,
        w: mw,
        h: 0.38,
        fontFace: FONT,
        fontSize: 9.1,
        bold: m.active,
        color: m.active ? C.white : C.navy,
        align: 'center',
        valign: 'middle',
      });
      mx += mw + 0.11;
    });

    s.addText(
      'Batasan Penyimpanan: Enam modul selain Purchasing ditampilkan sebagai kerangka pratinjau (preview) untuk pengembangan tahap lanjut. Pada mode demo web, data tersimpan otomatis di browser (localStorage), sedangkan pada mode produksi Google Apps Script data tersimpan pada 8 tab Google Sheets.',
      {
        x: 0.85,
        y: 6.1,
        w: 11.65,
        h: 0.56,
        fontFace: FONT,
        fontSize: 9.8,
        color: C.muted,
        lineSpacingMultiple: 1.2,
      }
    );
  }

  // =========================================================
  // SLIDE 6 — BAB II: PROFIL USAHA & 7 KATEGORI PRODUK (TABEL 1)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      6,
      'BAB II · Gambaran Umum',
      '2.1 Profil Usaha & Katalog 7 Kategori Produk Toko Bells',
      'Struktur kategori yang rapi memudahkan pencarian barang, pelaporan stok, dan pemesanan ulang ke pemasok yang tepat.',
      C.teal
    );

    // Top profile strip
    addCard(s, 0.55, 1.54, 12.23, 0.92, { fill: C.plumSoft, border: 'DFC8DC', accentLeft: C.plum });
    s.addText(
      [
        { text: 'Toko Bells  —  ', options: { bold: true, fontSize: 12.5, color: C.plum } },
        {
          text:
            'Dipimpin oleh Aulia Miftah Az-Zahra (auliamiftahazzahra966@gmail.com) dengan fokus pada perlengkapan gaya hidup, hadiah, dan kebutuhan sekolah. Seluruh barang dagangan dikelompokkan menjadi ',
          options: { fontSize: 10.6, color: C.text },
        },
        { text: '7 Kategori Utama dan 17 Sub-Kategori (34 SKU aktif · Total Stok 3.289 unit).', options: { bold: true, fontSize: 10.6, color: C.navyDark } },
      ],
      { x: 0.85, y: 1.66, w: 11.65, h: 0.68, fontFace: FONT, valign: 'middle', lineSpacingMultiple: 1.22 }
    );

    s.addText('Tabel 1. Daftar Kategori dan Sub-Kategori Produk Toko Bells', {
      x: 0.55,
      y: 2.6,
      w: 8.5,
      h: 0.3,
      fontFace: FONT,
      fontSize: 11,
      bold: true,
      color: C.navyDark,
    });

    const th = { fill: { color: C.navy }, color: C.white, bold: true, fontSize: 10.5, valign: 'middle' as const };
    const catRows: PptxGenJS.TableRow[] = [
      [
        { text: 'No.', options: { ...th, align: 'center' as const } },
        { text: 'Kategori Utama', options: th },
        { text: 'Sub-Kategori Produk yang Tersedia di Toko Bells', options: th },
        { text: 'Kegunaan dalam Pengadaan', options: th },
      ],
      ...[
        ['1', 'Aksesori rambut', 'Kunciran rambut, Ikat rambut, Jepitan rambut, Aksesori rambut lainnya', 'Cepat dicari & dipasok dari distributor/produsen lokal'],
        ['2', 'Perlengkapan sekolah', 'Alat tulis, Perlengkapan belajar, Aksesori sekolah', 'Memudahkan restok menjelang tahun ajaran baru'],
        ['3', 'Perlengkapan ulang tahun', 'Dekorasi ulang tahun, Perlengkapan pesta, Aksesori kue ulang tahun', 'Membantu kontrol paket dekorasi & musiman'],
        ['4', 'Perlengkapan kado', 'Kotak kado, Bungkus kado, Pita dan hiasan hadiah', 'Menjaga kelengkapan stok kemasan hadiah'],
        ['5', 'Tumbler', 'Tumbler berbagai model, Aksesori tumbler', 'Memantau barang bernilai tinggi dari importir'],
        ['6', 'Mainan', 'Berbagai jenis mainan anak', 'Memisahkan stok mainan edukasi & mainan anak'],
        ['7', 'Skincare', 'Produk perawatan kulit', 'Memudahkan pelacakan agen resmi & kualitas segel'],
      ].map((r, i): PptxGenJS.TableRow => {
        const bg = i % 2 === 1 ? 'F2F6FB' : C.white;
        return [
          { text: r[0], options: { fill: { color: bg }, bold: true, fontSize: 10.2, color: C.navy, align: 'center' as const, valign: 'middle' as const } },
          { text: r[1], options: { fill: { color: bg }, bold: true, fontSize: 10.2, color: C.navyDark, valign: 'middle' as const } },
          { text: r[2], options: { fill: { color: bg }, fontSize: 10, color: C.text, valign: 'middle' as const } },
          { text: r[3], options: { fill: { color: bg }, fontSize: 9.5, color: C.muted, valign: 'middle' as const } },
        ];
      }),
    ];

    s.addTable(catRows, {
      x: 0.55,
      y: 2.94,
      w: 12.23,
      colW: [0.68, 2.75, 5.15, 3.65],
      rowH: [0.44, ...Array(7).fill(0.49)],
      border: { color: C.border, pt: 0.6 },
      fontFace: FONT,
    });
  }

  // =========================================================
  // SLIDE 7 — BAB II: ARSITEKTUR & 8 TAB GOOGLE SHEETS (TABEL 2)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      7,
      'BAB II · Arsitektur Sistem',
      '2.2 Arsitektur Dual-Mode & Struktur 8 Tab Google Sheets',
      'Didesain agar nyaman diuji lewat web modern sekaligus siap dipakai sungguhan secara gratis di Google Sheets.',
      C.teal
    );

    // 2-Layer Explanation cards on top
    addCard(s, 0.55, 1.54, 5.95, 1.05, { fill: C.tintBlue, border: 'C4D4EB', accentTop: C.navy });
    s.addText('Lapisan 1 · Antarmuka Web Modern (Demo Cepat)', { x: 0.78, y: 1.7, w: 5.5, h: 0.25, fontFace: FONT, fontSize: 10.6, bold: true, color: C.navy });
    s.addText(
      'Dibangun dengan React + TypeScript + Tailwind CSS bergaya AdminLTE 4. Saat diuji di browser, seluruh data otomatis tersimpan di localStorage sehingga cepat dan langsung jalan.',
      { x: 0.78, y: 1.98, w: 5.5, h: 0.52, fontFace: FONT, fontSize: 9.3, color: C.text, lineSpacingMultiple: 1.15 }
    );

    addCard(s, 6.83, 1.54, 5.95, 1.05, { fill: C.unisSoft, border: 'B7E4C7', accentTop: C.unisGreen });
    s.addText('Lapisan 2 · Google Apps Script + Google Sheets (Produksi)', { x: 7.06, y: 1.7, w: 5.5, h: 0.25, fontFace: FONT, fontSize: 10.6, bold: true, color: C.unisGreen });
    s.addText(
      'Paket kode modular siap salin (Code.gs, Purchasing.gs, Index.html) yang terhubung ke 8 tab spreadsheet Google Sheets gratis. Bisa dibuka dari laptop maupun HP kapan saja.',
      { x: 7.06, y: 1.98, w: 5.5, h: 0.52, fontFace: FONT, fontSize: 9.3, color: C.text, lineSpacingMultiple: 1.15 }
    );

    s.addText('Tabel 2. Struktur 8 Tab Basis Data Google Sheets', {
      x: 0.55,
      y: 2.74,
      w: 8.5,
      h: 0.28,
      fontFace: FONT,
      fontSize: 11,
      bold: true,
      color: C.navyDark,
    });

    const th = { fill: { color: C.teal }, color: C.white, bold: true, fontSize: 10, valign: 'middle' as const };
    const tabRows: PptxGenJS.TableRow[] = [
      [
        { text: 'No.', options: { ...th, align: 'center' as const } },
        { text: 'Nama Tab Sheet', options: th },
        { text: 'Fungsi Utama dalam Sistem ERP Toko Bells', options: th },
      ],
      ...[
        ['1', 'KelompokPemasok', 'Menyimpan kode, nama, status aktif, keterangan, serta siapa pembuat dan pengubah kelompok pemasok.'],
        ['2', 'AuditTrail', 'Mencatat otomatis riwayat aksi BUAT, UBAH, dan HAPUS lengkap dengan waktu, email pengguna, dan keterangan.'],
        ['3', 'DataProduk', 'Menyimpan SKU, nama barang, kategori, sub-kategori, satuan, harga beli, harga jual, dan stok barang.'],
        ['4', 'DataPemasok', 'Menyimpan kode pemasok, nama, kelompok, PIC, telepon, email, alamat lengkap, dan termin bayar (COD / NET).'],
        ['5', 'PesananPembelian', 'Menyimpan dokumen Pesanan Pembelian (P.O), daftar item barang, opsi PPN 11%, dan status transaksi.'],
        ['6', 'PenerimaanBarang', 'Mencatat barang masuk yang terhubung ke nomor P.O, gudang tujuan, serta nama penerima barang.'],
        ['7', 'ReturPembelian', 'Mencatat pengembalian barang rusak atau tidak sesuai beserta alasan retur dan status penyelesaian.'],
        ['8', 'IdentitasPerusahaan', 'Menyimpan nama toko, pemilik, alamat, telepon, email, NPWP, kepala pembelian, dan catatan kaki P.O.'],
      ].map((r, i): PptxGenJS.TableRow => {
        const bg = i % 2 === 1 ? 'EEF8FA' : C.white;
        return [
          { text: r[0], options: { fill: { color: bg }, bold: true, fontSize: 9.8, color: C.teal, align: 'center' as const, valign: 'middle' as const } },
          { text: r[1], options: { fill: { color: bg }, bold: true, fontSize: 9.8, color: C.navyDark, valign: 'middle' as const } },
          { text: r[2], options: { fill: { color: bg }, fontSize: 9.6, color: C.text, valign: 'middle' as const } },
        ];
      }),
    ];

    s.addTable(tabRows, {
      x: 0.55,
      y: 3.06,
      w: 12.23,
      colW: [0.68, 2.75, 8.8],
      rowH: [0.42, ...Array(8).fill(0.42)],
      border: { color: C.border, pt: 0.6 },
      fontFace: FONT,
    });
  }

  // =========================================================
  // SLIDE 8 — BAB II: DIAGRAM ALUR PROSES BISNIS (GAMBAR 1)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      8,
      'BAB II · Alur Bisnis',
      '2.3 Diagram Alur Proses Bisnis Modul Purchasing (Gambar 1)',
      'Urutan kerja end-to-end mulai dari masuk sistem sampai terbitnya laporan resmi berstempel Toko Bells.',
      C.teal
    );

    addFramedImage(
      s,
      IMG.g1_flow,
      0.55,
      1.5,
      12.23,
      4.52,
      'Gambar 1. Diagram Alur Proses Bisnis Modul Purchasing Toko Bells (Sumber: Laporan Akhir Hal. 9)'
    );

    // Narrative explanation strip below diagram
    addCard(s, 0.55, 6.14, 12.23, 0.78, { fill: C.tintBlue, border: 'C4D4EB', accentLeft: C.teal });
    s.addText(
      [
        { text: 'Cara Membaca Alur: ', options: { bold: true, color: C.navyDark, fontSize: 10 } },
        {
          text:
            'Pengguna selalu mulai dari Login agar data aman → memilih Modul Purchasing di Launcher → memantau ringkasan di Dashboard → memastikan Master Data lengkap → membuat Pesanan Pembelian (P.O) → mencatat Penerimaan Barang saat tiba → membuat Retur bila ada barang rusak → lalu menerbitkan 6 Laporan Resmi (CSV, Cetak, PDF ber-TTD & stempel). Semua tersimpan terintegrasi bersama Audit Trail otomatis.',
          options: { color: C.text, fontSize: 9.5 },
        },
      ],
      { x: 0.8, y: 6.22, w: 11.75, h: 0.62, fontFace: FONT, valign: 'middle', lineSpacingMultiple: 1.15 }
    );
  }

  // =========================================================
  // SLIDE 9 — BAB II: KOMPOSISI DATA AWAL SISTEM
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      9,
      'BAB II · Data Awal',
      '2.4 Komposisi Data Awal Sistem (Siap Pakai & Diuji)',
      'Sistem sudah terisi contoh data realistis khas Toko Bells sehingga bisa langsung dipresentasikan tanpa input dari nol.',
      C.teal
    );

    const kpis = [
      { n: '7', label: 'Kelompok Pemasok', sub: 'KLP001 s.d. KLP007 (Aktif)', color: C.navy },
      { n: '9', label: 'Log Audit Trail', sub: 'Riwayat BUAT / UBAH selaras', color: C.plum },
      { n: '10', label: 'Pemasok Aktif', sub: 'Email, Alamat, PIC & Termin', color: C.teal },
      { n: '34', label: 'Produk (SKU)', sub: '7 Kategori · 17 Sub-Kategori', color: C.unisGreen },
      { n: '12', label: 'Dokumen P.O', sub: 'Total Nilai Rp 45.561.350', color: '2563EB' },
      { n: '10', label: 'Penerimaan Barang', sub: 'Total Diterima Rp 36.870.000', color: C.amber },
      { n: '5', label: 'Retur Pembelian', sub: 'Total Retur Rp 335.500', color: C.red },
      { n: '6', label: 'Laporan Resmi', sub: 'CSV · Cetak · PDF Berstempel', color: C.navyDark },
    ];

    kpis.forEach((k, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const kx = 0.55 + col * 3.12;
      const ky = 1.68 + row * 1.9;
      addCard(s, kx, ky, 2.88, 1.62, { accentTop: k.color });
      s.addText(k.n, {
        x: kx + 0.16,
        y: ky + 0.24,
        w: 2.56,
        h: 0.65,
        fontFace: FONT,
        fontSize: 36,
        bold: true,
        color: k.color,
        align: 'center',
        valign: 'middle',
      });
      s.addText(k.label, {
        x: kx + 0.16,
        y: ky + 0.9,
        w: 2.56,
        h: 0.3,
        fontFace: FONT,
        fontSize: 12,
        bold: true,
        color: C.navyDark,
        align: 'center',
      });
      s.addText(k.sub, {
        x: kx + 0.16,
        y: ky + 1.2,
        w: 2.56,
        h: 0.28,
        fontFace: FONT,
        fontSize: 9.2,
        color: C.muted,
        align: 'center',
      });
    });

    addCard(s, 0.55, 5.58, 12.23, 1.18, { fill: C.unisSoft, border: 'B7E4C7', accentLeft: C.unisGreen });
    s.addText(
      [
        { text: 'Kenapa Data Awal Ini Penting? ', options: { bold: true, color: C.unisGreen, fontSize: 11 } },
        {
          text:
            'Saat dosen atau pemilik toko membuka aplikasi pertama kali, grafik bulanan, tabel pemasok, status Pesanan Pembelian, hingga laporan PDF resmi bertanda tangan dan berstempel sudah langsung menampilkan data realistis Toko Bells—tidak kosong melompong. Seluruh data tersebut tetap bisa ditambah, diubah, atau dihapus sesuai kebutuhan nyata toko.',
          options: { color: C.text, fontSize: 10.2 },
        },
      ],
      { x: 0.85, y: 5.74, w: 11.65, h: 0.86, fontFace: FONT, valign: 'middle', lineSpacingMultiple: 1.25 }
    );
  }

  // =========================================================
  // SLIDE 10 — PEMBATAS BAB III: MANUAL BOOK
  // =========================================================
  {
    const s = pptx.addSlide();
    s.background = { color: C.plum };
    s.addShape('rect', { x: 0, y: 0, w: 0.28, h: 7.5, fill: { color: C.gold }, line: { type: 'none' } });

    s.addShape('roundRect', { x: 0.85, y: 1.05, w: 2.3, h: 0.36, rectRadius: 0.06, fill: { color: C.gold }, line: { type: 'none' } });
    s.addText('BAB III · BAGIAN INTI', { x: 0.85, y: 1.05, w: 2.3, h: 0.36, fontFace: FONT, fontSize: 9.8, bold: true, color: C.navyDark, align: 'center', valign: 'middle' });

    s.addText('MANUAL BOOK\nPANDUAN PENGGUNAAN SISTEM', {
      x: 0.85,
      y: 1.62,
      w: 11.5,
      h: 1.35,
      fontFace: FONT,
      fontSize: 31,
      bold: true,
      color: C.white,
      lineSpacingMultiple: 1.15,
    });
    s.addText(
      'Panduan langkah demi langkah yang ramah pemula mulai dari Masuk Sistem (Login) hingga cara memasang aplikasi di Google Apps Script — lengkap dengan Gambar 2 sampai Gambar 20.',
      {
        x: 0.85,
        y: 3.1,
        w: 10.6,
        h: 0.65,
        fontFace: FONT,
        fontSize: 13,
        color: 'F3E5F2',
        lineSpacingMultiple: 1.25,
      }
    );

    // Callout Legend card matching PDF page 4
    addCard(s, 0.85, 4.02, 11.6, 0.96, { fill: C.white, border: C.gold });
    [1, 2, 3, 4].forEach((n, i) => {
      s.addShape('ellipse', { x: 1.1 + i * 0.44, y: 4.3, w: 0.36, h: 0.36, fill: { color: C.red }, line: { type: 'none' } });
      s.addText(String(n), { x: 1.1 + i * 0.44, y: 4.3, w: 0.36, h: 0.36, fontFace: FONT, fontSize: 12, bold: true, color: C.white, align: 'center', valign: 'middle' });
    });
    s.addText(
      [
        { text: 'Petunjuk Membaca Tanda Lingkaran Merah Bernomor:  ', options: { bold: true, color: C.navyDark, fontSize: 11.2 } },
        {
          text:
            'Setiap tangkapan layar pada Manual Book ini dilengkapi lingkaran merah bernomor (1, 2, 3, 4) yang menunjuk langsung ke tombol, kolom, atau area penting sesuai urutan langkah pada sisi kanan/bawah slide.',
          options: { color: C.text, fontSize: 10.4 },
        },
      ],
      { x: 3.05, y: 4.16, w: 9.15, h: 0.68, fontFace: FONT, valign: 'middle', lineSpacingMultiple: 1.2 }
    );

    // 12-part roadmap pills
    const parts = [
      '3.1 Login', '3.2 Launcher 7 Modul', '3.3 Dashboard KPI', '3.4 Kelompok & Audit Trail',
      '3.5 Data Pemasok', '3.6 Data Produk', '3.7 Pesanan Pembelian (PO)', '3.8 Penerimaan Barang',
      '3.9 Retur Pembelian', '3.10 6 Laporan & PDF Stempel', '3.11 Identitas & Logout', '3.12 Deploy GAS',
    ];
    parts.forEach((p, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const px = 0.85 + col * 2.94;
      const py = 5.26 + row * 0.56;
      s.addShape('roundRect', { x: px, y: py, w: 2.74, h: 0.42, rectRadius: 0.08, fill: { color: '854C7E' }, line: { color: 'B484AE', pt: 0.7 } });
      s.addText(p, { x: px + 0.1, y: py, w: 2.54, h: 0.42, fontFace: FONT, fontSize: 9.8, bold: true, color: C.white, align: 'center', valign: 'middle' });
    });
  }

  // =========================================================
  // SLIDE 11 — 3.1 LOGIN (GAMBAR 2)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      11,
      'Manual Book · 3.1',
      'Masuk ke Sistem (Halaman Login)',
      'Langkah pertama untuk melindungi data pengadaan Toko Bells agar hanya pengelola berwenang yang dapat masuk.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g2_login,
      0.55,
      1.56,
      7.45,
      4.55,
      'Gambar 2. Tampilan Halaman Login Sistem ERP Toko Bells (Penanda 1, 2, 3)'
    );

    addCard(s, 0.55, 6.22, 7.45, 0.66, { fill: C.plumSoft, border: 'DFC8DC' });
    s.addText(
      'Akun Demo Toko Bells:  Email: auliamiftahazzahra966@gmail.com  ·  Kata Sandi: bells123',
      { x: 0.72, y: 6.28, w: 7.1, h: 0.54, fontFace: FONT, fontSize: 9.8, bold: true, color: C.plum, align: 'center', valign: 'middle' }
    );

    addNumberedSteps(
      s,
      [
        { num: '1', heading: 'Buka Alamat Aplikasi', body: 'Akses tautan Sistem ERP melalui browser Google Chrome, Microsoft Edge, atau Mozilla Firefox.', badgeColor: C.navy },
        { num: '2', heading: 'Isi Email Pengguna [Penanda 1]', body: 'Ketik alamat email pengelola yang terdaftar, yaitu auliamiftahazzahra966@gmail.com.' },
        { num: '3', heading: 'Isi Kata Sandi [Penanda 2]', body: 'Masukkan kata sandi akun Anda. Untuk pengujian demo Toko Bells, ketik bells123.' },
        { num: '4', heading: 'Klik Masuk ke Sistem [Penanda 3]', body: 'Tekan tombol ungu "Masuk ke Sistem". Sesi login disimpan aman dan layar langsung membuka Launcher ERP.' },
      ],
      8.24,
      1.56,
      4.54,
      1.18,
      0.16
    );
  }

  // =========================================================
  // SLIDE 12 — 3.2 LAUNCHER ERP (GAMBAR 3)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      12,
      'Manual Book · 3.2',
      'Halaman Utama (Launcher ERP Full Integrated)',
      'Pusat pintu masuk menuju seluruh 7 modul ERP Toko Bells dari satu layar yang bersih dan mudah dipilih.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g3_launcher,
      0.55,
      1.56,
      7.45,
      4.55,
      'Gambar 3. Tampilan Launcher Sistem ERP Full Integrated (Penanda 1 & 2)'
    );

    addCard(s, 0.55, 6.22, 7.45, 0.66, { fill: C.tintBlue, border: 'C4D4EB' });
    s.addText(
      'Tip Cepat: Gunakan ikon kaca pembesar di kanan atas (atau tekan tombol "/") untuk mencari modul dengan cepat.',
      { x: 0.72, y: 6.28, w: 7.1, h: 0.54, fontFace: FONT, fontSize: 9.6, color: C.navy, align: 'center', valign: 'middle' }
    );

    addNumberedSteps(
      s,
      [
        { num: '★', heading: 'Kenali Daftar 7 Modul ERP', body: 'Layar menampilkan 7 kartu modul: Inventory, Purchasing, Sales, Fixed Asset, Accounting, HRIS/Payroll, dan User Management.', badgeColor: C.navy },
        { num: '1', heading: 'Buka Modul Purchasing [Penanda 1]', body: 'Klik kartu "Purchasing" untuk masuk ke workspace pengadaan barang bergaya AdminLTE 4 yang sudah aktif penuh.' },
        { num: 'i', heading: 'Modul Lainnya (Tahap Lanjut)', body: 'Enam modul selain Purchasing dapat diklik untuk melihat modal pratinjau informasi rencana pengembangan berikutnya.', badgeColor: C.teal },
        { num: '2', heading: 'Tombol Keluar / Logout [Penanda 2]', body: 'Klik tombol merah "Keluar" di pojok kanan atas untuk mengakhiri sesi dengan aman dan kembali ke halaman Login.' },
      ],
      8.24,
      1.56,
      4.54,
      1.18,
      0.16
    );
  }

  // =========================================================
  // SLIDE 13 — 3.3 DASHBOARD KPI & GRAFIK (GAMBAR 4)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      13,
      'Manual Book · 3.3',
      'Dashboard KPI & Grafik Pembelian Bulanan',
      'Tampilan ringkas saat pertama masuk Modul Purchasing agar pemilik langsung tahu kondisi pengadaan hari ini.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g4_dashboard,
      0.55,
      1.56,
      7.45,
      4.55,
      'Gambar 4. Tampilan Dashboard KPI dan Grafik Pembelian Bulanan Toko Bells'
    );

    addCard(s, 0.55, 6.22, 7.45, 0.66, { fill: C.unisSoft, border: 'B7E4C7' });
    s.addText(
      'Di layar HP/tablet, tekan ikon garis tiga (≡) di pojok kiri atas untuk membuka atau menutup sidebar menu.',
      { x: 0.72, y: 6.28, w: 7.1, h: 0.54, fontFace: FONT, fontSize: 9.6, color: C.unisGreen, align: 'center', valign: 'middle' }
    );

    addNumberedSteps(
      s,
      [
        { num: '1', heading: 'Pantau 4 Kartu Ringkasan KPI', body: 'Menampilkan total Pemasok terdaftar (10), jumlah P.O (12), jumlah pembelian barang (2.725 unit), serta total Retur Pembelian (5) langsung dari data terbaru.', badgeColor: C.navy },
        { num: '2', heading: 'Baca Grafik Tren Bulanan', body: 'Grafik area membandingkan nilai Pesanan (P.O) vs Penerimaan Barang tiap bulan sehingga mudah melihat puncak kebutuhan restok.', badgeColor: C.teal },
        { num: '3', heading: 'Panel Ringkasan Nilai Rupiah', body: 'Di kanan grafik tertera nominal total PO (Rp 45,56 jt), Penerimaan (Rp 36,87 jt), dan Retur (Rp 335,5 rb).', badgeColor: C.unisGreen },
        { num: '4', heading: 'Navigasi Sidebar Kiri', body: 'Menu tersusun rapi dalam 4 kelompok: Master, Transaksi, Laporan, dan Pengaturan—mudah diingat oleh pengguna baru.', badgeColor: C.plum },
      ],
      8.24,
      1.56,
      4.54,
      1.18,
      0.16
    );
  }

  // =========================================================
  // SLIDE 14 — 3.4 KELOMPOK PEMASOK (GAMBAR 5)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      14,
      'Manual Book · 3.4',
      'Master Kelompok Pemasok & Panel Audit Trail',
      'Langkah pertama merapikan jenis pemasok Toko Bells (Distributor, Agen, Grosir, Importir, dll.) agar mudah dikelompokkan.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g5_kelompok,
      0.55,
      1.56,
      7.65,
      4.7,
      'Gambar 5. Tampilan Master Kelompok Pemasok dan Audit Trail (Penanda 1 & 2)'
    );

    addCard(s, 0.55, 6.36, 7.65, 0.54, { fill: C.tintBlue, border: 'C4D4EB' });
    s.addText(
      '7 Kelompok Aktif Awal: Distributor · Supplier Utama · Agen · Grosir · Importir · Produsen Lokal · Reseller Resmi',
      { x: 0.72, y: 6.4, w: 7.3, h: 0.45, fontFace: FONT, fontSize: 9.2, bold: true, color: C.navy, align: 'center', valign: 'middle' }
    );

    addNumberedSteps(
      s,
      [
        { num: '1', heading: 'Buka Master → Kelompok Pemasok', body: 'Tabel menampilkan No., Kode otomatis (KLP001–KLP007), Nama & deskripsi, Status Aktif, Dibuat Oleh, Diubah Oleh, dan tombol Aksi.', badgeColor: C.navy },
        { num: '2', heading: 'Tombol + Tambah Kelompok [Penanda 1]', body: 'Klik tombol biru "+ Tambah Kelompok" di kanan atas untuk membuka formulir penambahan kategori pemasok baru.' },
        { num: '3', heading: 'Panel Audit Trail [Penanda 2]', body: 'Tepat di bawah tabel terdapat panel Audit Trail / Log History yang langsung memperbarui riwayat setiap ada perubahan data.' },
      ],
      8.42,
      1.56,
      4.36,
      1.55,
      0.22
    );
  }

  // =========================================================
  // SLIDE 15 — 3.4 FORM TAMBAH KELOMPOK (GAMBAR 6)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      15,
      'Manual Book · 3.4 (Lanjutan)',
      'Formulir Tambah, Ubah & Hapus Kelompok Pemasok',
      'Jendela formulir muncul di tengah layar sehingga proses mengisi atau mengoreksi data terasa fokus dan jelas.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g6_kelompokForm,
      0.55,
      1.56,
      7.65,
      4.45,
      'Gambar 6. Jendela Formulir Tambah Kelompok Pemasok (Sumber: Laporan Akhir Hal. 13)'
    );

    addCard(s, 0.55, 6.14, 7.65, 0.74, { fill: C.amberSoft, border: 'FDE68A' });
    s.addText(
      'Catatan Penting: Kode kelompok (misal KLP008) dibuat otomatis secara berurutan oleh sistem sehingga admin tidak perlu khawatir terjadi nomor dobel.',
      { x: 0.75, y: 6.22, w: 7.25, h: 0.58, fontFace: FONT, fontSize: 9.6, color: C.amber, align: 'center', valign: 'middle', lineSpacingMultiple: 1.15 }
    );

    addNumberedSteps(
      s,
      [
        { num: '1', heading: 'Isi Nama Kelompok Pemasok', body: 'Masukkan nama kelompok yang jelas, misalnya "Distributor", "Agen", atau "Grosir" pada kolom Nama Kelompok Pemasok.', badgeColor: C.navy },
        { num: '2', heading: 'Pilih Status Aktif & Keterangan', body: 'Tentukan status Aktif/Nonaktif, lalu tambahkan deskripsi singkat tentang jenis barang atau pemasok yang masuk kelompok ini.', badgeColor: C.teal },
        { num: '3', heading: 'Klik Tombol Biru "Simpan"', body: 'Data langsung masuk ke tabel Kelompok Pemasok dan tercatat otomatis sebagai aktivitas BUAT di Audit Trail.', badgeColor: C.unisGreen },
        { num: '4', heading: 'Ubah / Hapus & Pencarian Cepat', body: 'Gunakan tombol kuning "Ubah" untuk mengedit, tombol merah "Hapus" untuk menghapus, atau kotak filter status/cari di atas tabel.', badgeColor: C.amber },
      ],
      8.42,
      1.56,
      4.36,
      1.18,
      0.16
    );
  }

  // =========================================================
  // SLIDE 16 — 3.4 AUDIT TRAIL OTOMATIS (GAMBAR 7)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      16,
      'Manual Book · 3.4 (Lanjutan)',
      'Audit Trail / Log History Otomatis (Jejak Perubahan)',
      'Fitur pengawasan otomatis agar pemilik toko selalu tahu siapa yang mengubah data, kapan waktunya, dan apa perubahannya.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g7_audit,
      0.55,
      1.54,
      12.23,
      3.72,
      'Gambar 7. Panel Audit Trail Otomatis yang Merekam Aktivitas BUAT, UBAH, dan HAPUS (Sumber: Laporan Akhir Hal. 13)'
    );

    // 3 Badge Meaning Cards
    const badges = [
      { tag: 'BUAT', bg: C.unisSoft, fg: C.unisGreen, border: '86EFAC', title: 'Aktivitas Penambahan Baru', desc: 'Tercatat otomatis setiap kali pengelola menambah kelompok baru (contoh: KLP001–KLP008). Menyimpan jam, email pelaku, dan status.' },
      { tag: 'UBAH', bg: C.amberSoft, fg: C.amber, border: 'FCD34D', title: 'Aktivitas Pembaruan Data', desc: 'Muncul berwarna kuning setiap kali data kelompok diedit (contoh: KLP004 Grosir atau KLP002 Supplier Utama diperbarui).' },
      { tag: 'HAPUS', bg: C.redSoft, fg: C.red, border: 'FCA5A5', title: 'Aktivitas Penghapusan Data', desc: 'Muncul berwarna merah saat data dihapus (contoh: KLP008 dihapus), sehingga tidak ada data hilang tanpa jejak.' },
    ];
    badges.forEach((b, i) => {
      const bx = 0.55 + i * 4.16;
      addCard(s, bx, 5.44, 3.91, 1.44, { accentLeft: b.fg });
      s.addShape('roundRect', { x: bx + 0.22, y: 5.62, w: 0.92, h: 0.3, rectRadius: 0.15, fill: { color: b.bg }, line: { color: b.border, pt: 0.9 } });
      s.addText(b.tag, { x: bx + 0.22, y: 5.62, w: 0.92, h: 0.3, fontFace: FONT, fontSize: 9.2, bold: true, color: b.fg, align: 'center', valign: 'middle' });
      s.addText(b.title, { x: bx + 1.24, y: 5.62, w: 2.52, h: 0.3, fontFace: FONT, fontSize: 10.2, bold: true, color: C.navyDark, valign: 'middle' });
      s.addText(b.desc, { x: bx + 0.22, y: 6.02, w: 3.48, h: 0.72, fontFace: FONT, fontSize: 9.1, color: C.text, lineSpacingMultiple: 1.15 });
    });
  }

  // =========================================================
  // SLIDE 17 — 3.5 MASTER DATA PEMASOK (GAMBAR 8)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      17,
      'Manual Book · 3.5',
      'Master Data Pemasok Lengkap (10 Kolom Informasi)',
      'Direktori terpusat seluruh supplier Toko Bells lengkap dengan Email, Alamat, PIC, dan Termin Pembayaran.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g8_pemasok,
      0.55,
      1.56,
      7.75,
      4.62,
      'Gambar 8. Tampilan Master Data Pemasok Lengkap (Penanda 1 & 2)'
    );

    addCard(s, 0.55, 6.3, 7.75, 0.58, { fill: C.tintBlue, border: 'C4D4EB' });
    s.addText(
      '10 Kolom Tabel: No. · Kode · Nama Pemasok · Kelompok · PIC · Telepon · Email · Alamat · Termin · Aksi (Ubah/Hapus)',
      { x: 0.7, y: 6.35, w: 7.45, h: 0.48, fontFace: FONT, fontSize: 9.2, bold: true, color: C.navy, align: 'center', valign: 'middle' }
    );

    addNumberedSteps(
      s,
      [
        { num: '★', heading: 'Buka Master → Data Pemasok', body: 'Seluruh 10 pemasok aktif (SUP-001 s.d. SUP-010) tampil lengkap beserta kontak email dan alamat jalan yang jelas.', badgeColor: C.navy },
        { num: '1', heading: 'Tambah Pemasok Baru [Penanda 1]', body: 'Klik tombol biru "+ Tambah Pemasok" untuk mendaftarkan supplier baru beserta termin pembayarannya.' },
        { num: '2', heading: 'Ubah atau Hapus Data [Penanda 2]', body: 'Gunakan tombol kuning "Ubah" untuk memperbarui kontak/email/alamat, atau merah "Hapus" bila kerja sama berakhir.' },
        { num: '🔍', heading: 'Cari & Filter Kelompok', body: 'Ketik nama/PIC/email/alamat di kotak pencarian atau saring per Kelompok Pemasok untuk menemukan data sekejap.', badgeColor: C.teal },
      ],
      8.52,
      1.56,
      4.26,
      1.18,
      0.16
    );
  }

  // =========================================================
  // SLIDE 18 — 3.5 FORM TAMBAH PEMASOK (GAMBAR 9)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      18,
      'Manual Book · 3.5 (Lanjutan)',
      'Formulir Tambah Data Pemasok & Termin Pembayaran',
      'Setiap pemasok langsung dihubungkan dengan Kelompok Pemasok dan syarat jatuh tempo pembayaran (Termin).',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g9_pemasokForm,
      0.55,
      1.56,
      7.75,
      4.45,
      'Gambar 9. Formulir Tambah Data Pemasok (Sumber: Laporan Akhir Hal. 14)'
    );

    addCard(s, 0.55, 6.14, 7.75, 0.74, { fill: C.tealSoft, border: 'A5F3FC' });
    s.addText(
      [
        { text: 'Arti Pilihan Termin:  ', options: { bold: true, color: C.teal } },
        { text: 'COD (Bayar saat barang tiba)  ·  NET 7 (Tempo 7 hari)  ·  NET 14 (Tempo 14 hari)  ·  NET 30 (Tempo 30 hari)', options: { color: C.text } },
      ],
      { x: 0.75, y: 6.24, w: 7.35, h: 0.54, fontFace: FONT, fontSize: 9.6, align: 'center', valign: 'middle' }
    );

    addNumberedSteps(
      s,
      [
        { num: '1', heading: 'Nama Pemasok & Kelompok', body: 'Isi nama resmi toko/PT pemasok lalu pilih kelompoknya dari daftar (otomatis terhubung ke Master Kelompok Pemasok).', badgeColor: C.navy },
        { num: '2', heading: 'Pilih Termin Pembayaran', body: 'Pilih kesepakatan bayar: COD, NET 7, NET 14, atau NET 30 agar staf keuangan dan pemilik mudah mengingat jatuh tempo.', badgeColor: C.teal },
        { num: '3', heading: 'Lengkapi PIC, Telepon & Email', body: 'Catat nama narahubung (PIC), nomor telepon aktif, dan email resmi untuk keperluan koordinasi Pesanan Pembelian.', badgeColor: C.plum },
        { num: '4', heading: 'Isi Alamat Lengkap & Simpan', body: 'Ketik alamat lengkap gudang/toko pemasok lalu klik "Simpan". Data langsung muncul di tabel dan Laporan Data Pemasok.', badgeColor: C.unisGreen },
      ],
      8.52,
      1.56,
      4.26,
      1.18,
      0.16
    );
  }

  // =========================================================
  // SLIDE 19 — 3.6 MASTER DATA PRODUK (GAMBAR 10)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      19,
      'Manual Book · 3.6',
      'Master Data Produk Toko Bells (34 SKU · 7 Kategori)',
      'Katalog lengkap seluruh produk dagangan Toko Bells yang memudahkan penyusunan harga beli pada Pesanan Pembelian.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g10_produk,
      0.55,
      1.56,
      7.75,
      4.62,
      'Gambar 10. Tampilan Master Data Produk Toko Bells (Penanda 1 & 2)'
    );

    addCard(s, 0.55, 6.3, 7.75, 0.58, { fill: C.unisSoft, border: 'B7E4C7' });
    s.addText(
      'Total Awal: 34 SKU Produk  ·  7 Kategori Utama  ·  17 Sub-Kategori  ·  Total Stok Tercatat 3.289 Unit',
      { x: 0.72, y: 6.35, w: 7.4, h: 0.48, fontFace: FONT, fontSize: 9.5, bold: true, color: C.unisGreen, align: 'center', valign: 'middle' }
    );

    addNumberedSteps(
      s,
      [
        { num: '★', heading: 'Buka Master → Data Produk', body: 'Tabel menampilkan SKU, Nama Barang, Kategori & Sub-Kategori, Satuan (Pcs/Set/Pack), Harga Beli, Harga Jual, Stok, dan Status.', badgeColor: C.navy },
        { num: '1', heading: 'Filter 7 Kategori [Penanda 1]', body: 'Klik dropdown "Semua Kategori (7)" untuk langsung menampilkan satu jenis barang saja, misalnya Aksesori rambut atau Skincare.' },
        { num: '2', heading: 'Tombol + Tambah Produk [Penanda 2]', body: 'Klik tombol biru "+ Tambah Produk" di kanan atas untuk menambah item dagangan baru ke katalog Toko Bells.' },
        { num: 'i', heading: 'Manfaat Harga Beli & Jual', body: 'Menyimpan harga beli dan harga jual sekaligus membantu pemilik menjaga margin keuntungan saat melakukan restok.', badgeColor: C.teal },
      ],
      8.52,
      1.56,
      4.26,
      1.18,
      0.16
    );
  }

  // =========================================================
  // SLIDE 20 — 3.6 FORM TAMBAH PRODUK (GAMBAR 11)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      20,
      'Manual Book · 3.6 (Lanjutan)',
      'Formulir Tambah Produk Baru ke Katalog Toko Bells',
      'Menjaga katalog selalu terbaru setiap kali Toko Bells menambah varian produk atau stok musiman baru.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g11_produkForm,
      0.55,
      1.56,
      7.75,
      4.45,
      'Gambar 11. Formulir Tambah Produk Baru pada Data Produk (Sumber: Laporan Akhir Hal. 15)'
    );

    addCard(s, 0.55, 6.14, 7.75, 0.74, { fill: C.tintBlue, border: 'C4D4EB' });
    s.addText(
      'Contoh Penamaan SKU Rapi: TB-AR-001 (Aksesori Rambut), TB-PS-001 (Perlengkapan Sekolah), TB-SK-001 (Skincare). Jika dikosongkan, SKU dapat dibuat opsional.',
      { x: 0.75, y: 6.22, w: 7.35, h: 0.58, fontFace: FONT, fontSize: 9.4, color: C.navy, align: 'center', valign: 'middle', lineSpacingMultiple: 1.15 }
    );

    addNumberedSteps(
      s,
      [
        { num: '1', heading: 'SKU (Opsional) & Nama Produk', body: 'Ketik kode SKU unik bila sudah memiliki kode internal, lalu isi Nama Produk secara spesifik agar tidak tertukar.', badgeColor: C.navy },
        { num: '2', heading: 'Pilih Kategori & Sub-Kategori', body: 'Pilih salah satu dari 7 Kategori Utama; pilihan Sub-Kategori akan otomatis menyesuaikan kategori yang dipilih.', badgeColor: C.teal },
        { num: '3', heading: 'Satuan, Harga Beli & Harga Jual', body: 'Tentukan satuan barang (Pcs, Set, Pack, Box, Botol), isi Harga Beli modal dari pemasok, dan Harga Jual di toko.', badgeColor: C.amber },
        { num: '4', heading: 'Atur Status & Simpan Produk', body: 'Pastikan status "Aktif" agar siap dijual/dipesan, lalu klik tombol biru "Simpan Produk".', badgeColor: C.unisGreen },
      ],
      8.52,
      1.56,
      4.26,
      1.18,
      0.16
    );
  }

  // =========================================================
  // SLIDE 21 — 3.7 TRANSAKSI PESANAN PEMBELIAN / PO (GAMBAR 12)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      21,
      'Manual Book · 3.7',
      'Transaksi Pesanan Pembelian (Purchase Order / P.O)',
      'Dokumen resmi pemesanan barang ke pemasok lengkap dengan status perjalanan transaksi dan tombol cetak dokumen.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g12_po,
      0.55,
      1.56,
      7.75,
      4.55,
      'Gambar 12. Tampilan Transaksi Pesanan Pembelian / P.O (Penanda 1)'
    );

    // Status pill legend under image
    const sts = [
      { label: 'Draft (1)', bg: 'E2E8F0', fg: '334155' },
      { label: 'Dipesan (1)', bg: 'DBEAFE', fg: '1D4ED8' },
      { label: 'Parsial (0)', bg: 'FEF3C7', fg: 'B45309' },
      { label: 'Diterima (7)', bg: 'DCFCE7', fg: '15803D' },
      { label: 'Lunas (3)', bg: 'EDE9FE', fg: '6D28D9' },
    ];
    sts.forEach((st, i) => {
      const sx = 0.55 + i * 1.57;
      s.addShape('roundRect', { x: sx, y: 6.26, w: 1.46, h: 0.36, rectRadius: 0.18, fill: { color: st.bg }, line: { color: st.fg, pt: 0.7 } });
      s.addText(st.label, { x: sx, y: 6.26, w: 1.46, h: 0.36, fontFace: FONT, fontSize: 8.8, bold: true, color: st.fg, align: 'center', valign: 'middle' });
    });
    s.addText('Status warna pada 12 dokumen P.O awal Toko Bells (Total nilai Rp 45.561.350)', {
      x: 0.55,
      y: 6.66,
      w: 7.75,
      h: 0.24,
      fontFace: FONT,
      fontSize: 8.5,
      italic: true,
      color: C.muted,
      align: 'center',
    });

    addNumberedSteps(
      s,
      [
        { num: '★', heading: 'Buka Transaksi → Pesanan Pembelian', body: 'Daftar P.O menampilkan No. PO berurutan, Tanggal, Pemasok, ringkasan Item barang, Grand Total, Status warna, dan aksi Dokumen.', badgeColor: C.navy },
        { num: '1', heading: 'Klik + Buat PO Baru [Penanda 1]', body: 'Tekan tombol biru di pojok kanan atas untuk menyusun dokumen Pesanan Pembelian baru ke pemasok.' },
        { num: '📄', heading: 'Lihat / Cetak Dokumen PO', body: 'Klik tautan "Dokumen" di kolom Aksi untuk membuka pratinjau resmi surat pesanan siap cetak/kirim ke pemasok.', badgeColor: C.teal },
      ],
      8.52,
      1.56,
      4.26,
      1.55,
      0.22
    );
  }

  // =========================================================
  // SLIDE 22 — 3.7 FORM BUAT PO BARU & PPN 11% (GAMBAR 13)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      22,
      'Manual Book · 3.7 (Lanjutan)',
      'Formulir Buat P.O Baru & Kalkulasi PPN 11% Otomatis',
      'Menghilangkan salah hitung manual karena Subtotal, Pajak PPN 11%, dan Grand Total otomatis dikalkulasi oleh sistem.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g13_poForm,
      0.55,
      1.56,
      7.75,
      4.45,
      'Gambar 13. Formulir Buat Pesanan Pembelian (P.O) Baru (Sumber: Laporan Akhir Hal. 16)'
    );

    addCard(s, 0.55, 6.14, 7.75, 0.74, { fill: C.unisSoft, border: 'B7E4C7' });
    s.addText(
      [
        { text: 'Rumus Otomatis PPN 11%:  ', options: { bold: true, color: C.unisGreen } },
        { text: 'Subtotal = Qty × Harga Satuan   |   Jika centang PPN 11%:  Grand Total = Subtotal + (11% × Subtotal)', options: { color: C.text } },
      ],
      { x: 0.72, y: 6.24, w: 7.4, h: 0.54, fontFace: FONT, fontSize: 9.5, align: 'center', valign: 'middle' }
    );

    addNumberedSteps(
      s,
      [
        { num: '1', heading: 'Tentukan Tanggal & Pemasok', body: 'Atur Tanggal P.O dan perkiraan tiba, lalu pilih nama Pemasok dari daftar yang otomatis terhubung ke Data Pemasok.', badgeColor: C.navy },
        { num: '2', heading: 'Isi Barang, Qty, Satuan & Harga', body: 'Masukkan satu atau lebih baris barang yang ingin dipesan lengkap dengan jumlah (Qty), satuan, dan harga beli satuan.', badgeColor: C.teal },
        { num: '3', heading: 'Centang "Kenakan PPN 11%"', body: 'Bila pemasok memungut pajak, centang kotak PPN 11%. Sistem langsung menghitung subtotal, pajak, dan Grand Total akurat.', badgeColor: C.amber },
        { num: '4', heading: 'Klik "Simpan PO"', body: 'Dokumen P.O langsung tercatat dengan nomor urut baru dan siap dirujuk saat barang tiba di menu Penerimaan Barang.', badgeColor: C.unisGreen },
      ],
      8.52,
      1.56,
      4.26,
      1.18,
      0.16
    );
  }

  // =========================================================
  // SLIDE 23 — 3.8 PENERIMAAN BARANG (GAMBAR 14 & 15)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      23,
      'Manual Book · 3.8',
      'Transaksi Penerimaan Barang (Gambar 14 & Gambar 15)',
      'Memastikan barang yang datang dari kurir pemasok benar-benar sesuai jumlah dan tercatat pada nomor P.O yang tepat.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g14_terima,
      0.55,
      1.52,
      6.0,
      3.45,
      'Gambar 14. Daftar Transaksi Penerimaan Barang (Penanda 1)'
    );
    addFramedImage(
      s,
      IMG.g15_terimaForm,
      6.78,
      1.52,
      6.0,
      3.45,
      'Gambar 15. Formulir Catat Penerimaan Barang'
    );

    // 3 step cards across the bottom
    const steps38 = [
      {
        num: '1',
        title: 'Buka Transaksi → Penerimaan Barang',
        body: 'Menampilkan 10 bukti barang masuk lengkap (total nilai Rp 36.870.000) dengan kolom No. Terima, Tanggal, Ref. PO, Pemasok, Gudang, Penerima, Qty, dan Total Nilai.',
        color: C.navy,
      },
      {
        num: '2',
        title: 'Catat Barang Masuk [Penanda 1]',
        body: 'Klik tombol "+ Catat Penerimaan". Pilih Ref. PO yang barangnya tiba, sesuaikan tanggal terima & jumlah diterima (mendukung kirim penuh maupun sebagian/parsial), isi Gudang dan Nama Penerima, lalu Simpan.',
        color: C.red,
      },
      {
        num: '3',
        title: 'Pantau Sinkronisasi Status P.O',
        body: 'Dengan merujuk nomor P.O, pemilik toko tidak perlu menebak apakah pesanan sudah tiba semua atau belum, sehingga risiko selisih saat serah terima dari kurir dapat dicegah.',
        color: C.unisGreen,
      },
    ];
    steps38.forEach((st, i) => {
      const sx = 0.55 + i * 4.16;
      addCard(s, sx, 5.18, 3.91, 1.72, { accentTop: st.color });
      s.addShape('ellipse', { x: sx + 0.18, y: 5.36, w: 0.34, h: 0.34, fill: { color: st.color }, line: { type: 'none' } });
      s.addText(st.num, { x: sx + 0.18, y: 5.36, w: 0.34, h: 0.34, fontFace: FONT, fontSize: 10.5, bold: true, color: C.white, align: 'center', valign: 'middle' });
      s.addText(st.title, { x: sx + 0.62, y: 5.36, w: 3.12, h: 0.36, fontFace: FONT, fontSize: 10.4, bold: true, color: C.navyDark, valign: 'middle' });
      s.addText(st.body, { x: sx + 0.18, y: 5.8, w: 3.55, h: 0.96, fontFace: FONT, fontSize: 9.2, color: C.text, lineSpacingMultiple: 1.15 });
    });
  }

  // =========================================================
  // SLIDE 24 — 3.9 RETUR PEMBELIAN (GAMBAR 16 & 17)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      24,
      'Manual Book · 3.9',
      'Transaksi Retur Pembelian (Gambar 16 & Gambar 17)',
      'Mencatat barang rusak, cacat, atau salah kirim agar nilai klaim pengembalian ke pemasok selalu terkontrol.',
      C.plum
    );

    addFramedImage(
      s,
      IMG.g16_retur,
      0.55,
      1.52,
      6.0,
      3.45,
      'Gambar 16. Daftar Transaksi Retur Pembelian (Penanda 1)'
    );
    addFramedImage(
      s,
      IMG.g17_returForm,
      6.78,
      1.52,
      6.0,
      3.45,
      'Gambar 17. Formulir Buat Retur Pembelian'
    );

    const steps39 = [
      {
        num: '1',
        title: 'Buka Transaksi → Retur Pembelian',
        body: 'Menampilkan 5 riwayat retur (total nilai Rp 335.500) lengkap dengan No. Retur, Tanggal, Pemasok, Nama Barang & alasan kerusakan, Qty, Nilai Retur, serta Status penyelesaian.',
        color: C.navy,
      },
      {
        num: '2',
        title: 'Buat Retur Baru [Penanda 1]',
        body: 'Klik tombol merah "+ Buat Retur". Pilih referensi nomor penerimaan barang, isi nama barang, jumlah (Qty Retur), satuan, harga satuan, dan alasan jelas (contoh: segel bocor, warna salah, kemasan penyok).',
        color: C.red,
      },
      {
        num: '3',
        title: 'Kelola Status: Diproses / Selesai',
        body: 'Gunakan status "Diproses" selama masih menunggu tukar barang/refund dari pemasok. Ubah ke "Selesai" setelah klaim tuntas agar tidak ada kerugian toko yang terlewat.',
        color: C.amber,
      },
    ];
    steps39.forEach((st, i) => {
      const sx = 0.55 + i * 4.16;
      addCard(s, sx, 5.18, 3.91, 1.72, { accentTop: st.color });
      s.addShape('ellipse', { x: sx + 0.18, y: 5.36, w: 0.34, h: 0.34, fill: { color: st.color }, line: { type: 'none' } });
      s.addText(st.num, { x: sx + 0.18, y: 5.36, w: 0.34, h: 0.34, fontFace: FONT, fontSize: 10.5, bold: true, color: C.white, align: 'center', valign: 'middle' });
      s.addText(st.title, { x: sx + 0.62, y: 5.36, w: 3.12, h: 0.36, fontFace: FONT, fontSize: 10.4, bold: true, color: C.navyDark, valign: 'middle' });
      s.addText(st.body, { x: sx + 0.18, y: 5.8, w: 3.55, h: 0.96, fontFace: FONT, fontSize: 9.2, color: C.text, lineSpacingMultiple: 1.15 });
    });
  }

  // =========================================================
  // SLIDE 25 — 3.10 LAPORAN RESMI, CSV, PDF & CETAK (GAMBAR 18 & 19)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      25,
      'Manual Book · 3.10',
      '6 Laporan Resmi: Export CSV, PDF Berstempel & Cetak',
      'Seluruh laporan langsung dilengkapi kop Toko Bells, tanda tangan otomatis pemilik toko, dan stempel bulat biru DISAHKAN.',
      C.plum
    );

    // Left: Main Report Screenshot (Gambar 18)
    addFramedImage(
      s,
      IMG.g18_laporanMain,
      0.55,
      1.5,
      6.45,
      3.8,
      'Gambar 18. Laporan dengan Tombol CSV (1), PDF Resmi (2), Cetak (3) & Blok Pengesahan (4)'
    );

    // Bottom-left: 3 Tool action pills explained
    const tools = [
      { n: '1', t: 'Export CSV (Hijau)', d: 'File .csv UTF-8 BOM yang langsung rapi saat dibuka di Microsoft Excel maupun Google Sheets.', bg: C.unisSoft, c: C.unisGreen },
      { n: '2', t: 'Unduh PDF (Merah)', d: 'PDF ber-kop Toko Bells + tabel rapi + TTD otomatis + stempel bulat biru "DISAHKAN" [Penanda 4].', bg: C.redSoft, c: C.red },
      { n: '3', t: 'Cetak Laporan (Biru)', d: 'Membuka jendela print preview kertas lengkap dengan area pengesahan Pemilik Toko Bells.', bg: C.tintBlue, c: '1D4ED8' },
    ];
    tools.forEach((tl, i) => {
      const tx = 0.55 + i * 2.19;
      addCard(s, tx, 5.42, 2.06, 1.48, { fill: tl.bg, border: tl.c, radius: 0.07 });
      s.addShape('ellipse', { x: tx + 0.14, y: 5.56, w: 0.28, h: 0.28, fill: { color: tl.c }, line: { type: 'none' } });
      s.addText(tl.n, { x: tx + 0.14, y: 5.56, w: 0.28, h: 0.28, fontFace: FONT, fontSize: 9.5, bold: true, color: C.white, align: 'center', valign: 'middle' });
      s.addText(tl.t, { x: tx + 0.48, y: 5.54, w: 1.48, h: 0.32, fontFace: FONT, fontSize: 8.6, bold: true, color: tl.c, valign: 'middle' });
      s.addText(tl.d, { x: tx + 0.14, y: 5.92, w: 1.78, h: 0.88, fontFace: FONT, fontSize: 8.4, color: C.text, lineSpacingMultiple: 1.15 });
    });

    // Right: Gambar 19 — 6 Report Previews in 2x3 crisp grid
    addCard(s, 7.22, 1.5, 5.56, 5.4, { accentTop: C.navy });
    s.addText('Gambar 19. Pratinjau Lengkap 6 Jenis Laporan Purchasing', {
      x: 7.38,
      y: 1.66,
      w: 5.24,
      h: 0.28,
      fontFace: FONT,
      fontSize: 10.6,
      bold: true,
      color: C.navyDark,
      align: 'center',
    });
    s.addText('Gunakan filter rentang tanggal (Dari–s/d) atau pilih pemasok tertentu sebelum ekspor.', {
      x: 7.38,
      y: 1.94,
      w: 5.24,
      h: 0.22,
      fontFace: FONT,
      fontSize: 8.3,
      italic: true,
      color: C.muted,
      align: 'center',
    });

    const reps: Array<{ meta: ImgMeta; title: string }> = [
      { meta: IMG.g19_r1, title: '1. Laporan Data Pemasok' },
      { meta: IMG.g19_r2, title: '2. Laporan PO per-Periode' },
      { meta: IMG.g19_r3, title: '3. Laporan PO per-Pemasok' },
      { meta: IMG.g19_r4, title: '4. Penerimaan per-Periode' },
      { meta: IMG.g19_r5, title: '5. Penerimaan per-Pemasok' },
      { meta: IMG.g19_r6, title: '6. Retur per-Periode' },
    ];
    reps.forEach((rp, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const rx = 7.42 + col * 2.66;
      const ry = 2.24 + row * 1.5;
      addFramedImage(s, rp.meta, rx, ry, 2.52, 1.4, rp.title);
    });
  }

  // =========================================================
  // SLIDE 26 — 3.11 IDENTITAS PERUSAHAAN & 3.12 DEPLOY GAS (GAMBAR 20)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      26,
      'Manual Book · 3.11 & 3.12',
      'Pengaturan Identitas, Logout & Deploy Google Apps Script',
      'Mengubah profil resmi kop dokumen sekaligus 6 langkah memasang aplikasi gratis di akun Google Anda.',
      C.plum
    );

    // Left: Gambar 20 + Explanation
    addFramedImage(
      s,
      IMG.g20_identitas,
      0.55,
      1.52,
      6.05,
      3.52,
      'Gambar 20. Pengaturan Identitas Perusahaan (Penanda 1 Simpan · 2 Keluar)'
    );
    addCard(s, 0.55, 5.16, 6.05, 1.74, { accentLeft: C.plum });
    s.addText('3.11 Pengaturan Identitas & Keluar (Logout)', {
      x: 0.78,
      y: 5.3,
      w: 5.65,
      h: 0.28,
      fontFace: FONT,
      fontSize: 11,
      bold: true,
      color: C.navyDark,
    });
    s.addText(
      '•  Buka Pengaturan → Identitas Perusahaan untuk mengubah Nama Toko, Pemilik, Alamat, Telepon, Email, NPWP, Penandatangan P.O, serta Catatan Kaki P.O.\n' +
        '•  Klik Simpan Identitas [Penanda 1] — perubahan langsung diterapkan ke seluruh kop dokumen P.O, cetak kertas, PDF, dan stempel resmi.\n' +
        '•  Klik tombol merah Keluar [Penanda 2] di kanan atas setelah selesai bekerja untuk menutup sesi dengan aman.',
      {
        x: 0.78,
        y: 5.6,
        w: 5.65,
        h: 1.2,
        fontFace: FONT,
        fontSize: 9.1,
        color: C.text,
        lineSpacingMultiple: 1.2,
      }
    );

    // Right: 3.12 Deploy ke Google Apps Script (6 steps)
    addCard(s, 6.84, 1.52, 5.94, 5.38, { accentTop: C.unisGreen });
    s.addText('3.12 Panduan Singkat Deploy ke Google Apps Script', {
      x: 7.08,
      y: 1.68,
      w: 5.45,
      h: 0.3,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: C.unisGreen,
    });
    s.addText('Pasang gratis di akun Google Drive Anda tanpa sewa server bulanan:', {
      x: 7.08,
      y: 1.98,
      w: 5.45,
      h: 0.24,
      fontFace: FONT,
      fontSize: 9.2,
      italic: true,
      color: C.muted,
    });

    const gasSteps = [
      ['1', 'Buat Google Sheets Baru', 'Buka Google Drive, buat 1 file Google Sheets baru lalu beri nama misalnya "ERP Purchasing Toko Bells".'],
      ['2', 'Buka Editor Apps Script', 'Di menu bagian atas Google Sheets, klik Extensions → Apps Script untuk membuka editor kode.'],
      ['3', 'Salin 3 File dari "Kode GAS"', 'Pada aplikasi ini klik tombol "Kode GAS", lalu salin isi tab Code.gs, Purchasing.gs, dan Index.html ke file yang sama di Apps Script.'],
      ['4', 'Inisialisasi 8 Tab Otomatis', 'Tekan Simpan (Ctrl+S), jalankan fungsi setupPurchasingDatabase() sekali agar 8 tab Google Sheets dan data awal dibuat otomatis.'],
      ['5', 'Deploy sebagai Web App', 'Klik tombol biru Deploy → New deployment → pilih jenis Web app. Atur "Execute as: Me" dan "Who has access" sesuai kebutuhan.'],
      ['6', 'Izinkan Akses & Buka Link', 'Klik Authorize access lalu pilih akun Google Anda. Tautan Web App aktif langsung siap dibuka di laptop maupun ponsel.'],
    ];

    gasSteps.forEach((gs, i) => {
      const gy = 2.3 + i * 0.74;
      s.addShape('roundRect', { x: 7.08, y: gy, w: 5.46, h: 0.64, rectRadius: 0.06, fill: { color: i % 2 === 1 ? C.unisSoft : 'F7FAFC' }, line: { color: C.border, pt: 0.55 } });
      s.addShape('ellipse', { x: 7.22, y: gy + 0.16, w: 0.32, h: 0.32, fill: { color: C.unisGreen }, line: { type: 'none' } });
      s.addText(gs[0], { x: 7.22, y: gy + 0.16, w: 0.32, h: 0.32, fontFace: FONT, fontSize: 10, bold: true, color: C.white, align: 'center', valign: 'middle' });
      s.addText(
        [
          { text: `${gs[1]} — `, options: { bold: true, fontSize: 9.4, color: C.navyDark } },
          { text: gs[2], options: { fontSize: 8.6, color: C.text } },
        ],
        { x: 7.64, y: gy + 0.06, w: 4.78, h: 0.52, fontFace: FONT, valign: 'middle', lineSpacingMultiple: 1.12 }
      );
    });
  }

  // =========================================================
  // SLIDE 27 — BAB IV: REKAP DATA & BLACK-BOX TESTING (TABEL 3 & 4)
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      27,
      'BAB IV · Hasil & Pengujian',
      '4.1 Rekapitulasi Data Aktif & 4.2 Black-Box Testing (12/12 Sesuai)',
      'Ringkasan angka nyata sistem Toko Bells beserta hasil uji fungsional seluruh tombol, formulir, dan ekspor dokumen.',
      C.unisGreen
    );

    // Table 3 compact on left
    s.addText('Tabel 3. Rekapitulasi Data Terintegrasi', {
      x: 0.55,
      y: 1.5,
      w: 5.0,
      h: 0.28,
      fontFace: FONT,
      fontSize: 10.6,
      bold: true,
      color: C.navyDark,
    });
    const th3 = { fill: { color: C.navy }, color: C.white, bold: true, fontSize: 8.8, valign: 'middle' as const };
    const t3Rows: PptxGenJS.TableRow[] = [
      [
        { text: 'Komponen Data', options: th3 },
        { text: 'Jumlah / Nilai', options: { ...th3, align: 'center' as const } },
        { text: 'Keterangan', options: th3 },
      ],
      ...[
        ['Kelompok Pemasok', '7 kelompok', '7 berstatus Aktif'],
        ['Log Audit Trail', '9 catatan', 'Otomatis BUAT/UBAH/HAPUS'],
        ['Data Pemasok', '10 pemasok', 'Email, Alamat, PIC, Termin'],
        ['Kategori & Produk', '7 kat · 34 SKU', '17 sub-kat · 3.289 unit'],
        ['Pesanan (P.O)', '12 dokumen', 'Rp 45.561.350 (Lunas:3, Diterima:7)'],
        ['Penerimaan Barang', '10 dokumen', 'Total diterima Rp 36.870.000'],
        ['Retur Pembelian', '5 dokumen', 'Total nilai Rp 335.500'],
        ['Laporan Resmi', '6 jenis', 'CSV, Cetak & PDF Berstempel'],
      ].map((r, i): PptxGenJS.TableRow => {
        const bg = i % 2 === 1 ? 'F2F6FB' : C.white;
        return [
          { text: r[0], options: { fill: { color: bg }, bold: true, fontSize: 8.5, color: C.navyDark, valign: 'middle' as const } },
          { text: r[1], options: { fill: { color: bg }, bold: true, fontSize: 8.5, color: C.plum, align: 'center' as const, valign: 'middle' as const } },
          { text: r[2], options: { fill: { color: bg }, fontSize: 8.2, color: C.text, valign: 'middle' as const } },
        ];
      }),
    ];
    s.addTable(t3Rows, {
      x: 0.55,
      y: 1.82,
      w: 5.05,
      colW: [1.58, 1.25, 2.22],
      rowH: [0.36, ...Array(8).fill(0.49)],
      border: { color: C.border, pt: 0.55 },
      fontFace: FONT,
    });

    // Success summary badge under Table 3
    addCard(s, 0.55, 6.26, 5.05, 0.66, { fill: C.unisSoft, border: '86EFAC' });
    s.addText('HASIL AKHIR PENGUJIAN:  12 / 12 FITUR BERSTATUS SESUAI (100%)', {
      x: 0.7,
      y: 6.32,
      w: 4.75,
      h: 0.54,
      fontFace: FONT,
      fontSize: 9.8,
      bold: true,
      color: C.unisGreen,
      align: 'center',
      valign: 'middle',
    });

    // Table 4 on right (all 12 Black-Box scenarios)
    s.addText('Tabel 4. Hasil Pengujian Fungsional (Black-Box Testing)', {
      x: 5.82,
      y: 1.5,
      w: 6.95,
      h: 0.28,
      fontFace: FONT,
      fontSize: 10.6,
      bold: true,
      color: C.navyDark,
    });
    const th4 = { fill: { color: C.unisGreen }, color: C.white, bold: true, fontSize: 8.5, valign: 'middle' as const };
    const t4Data = [
      ['1', 'Login & Logout', 'Tolak sandi salah; bells123 buka Launcher; Logout tutup sesi.'],
      ['2', 'Launcher & Pencarian', 'Tampil 7 modul; pencarian menyaring; klik Purchasing aktif.'],
      ['3', 'Dashboard KPI & Grafik', '4 kartu KPI & grafik bulanan akurat mengikuti transaksi.'],
      ['4', 'CRUD Kelompok Pemasok', 'Tambah, ubah, hapus, filter status & hitungan pemasok lancar.'],
      ['5', 'Audit Trail Otomatis', 'Aksi kelompok otomatis catat waktu, user & badge warna.'],
      ['6', 'CRUD Data Pemasok', 'Tampil Email, Alamat, PIC, Termin; tambah/ubah/hapus jalan.'],
      ['7', 'Master Produk (7 Kat)', '7 kategori & 17 sub-kategori benar; filter & tambah jalan.'],
      ['8', 'Transaksi P.O & PPN 11%', 'Subtotal, PPN 11%, Grand Total & cetak P.O akurat.'],
      ['9', 'Penerimaan Barang', 'Catat barang masuk rujuk P.O termasuk penerimaan parsial.'],
      ['10', 'Retur Pembelian', 'Nilai retur, alasan & perubahan status Diproses/Selesai baik.'],
      ['11', 'Export CSV & Cetak', 'CSV UTF-8 rapi di Excel; cetak memuat area TTD pemilik.'],
      ['12', 'PDF Resmi & Stempel', 'Kop toko, tabel rapi, TTD otomatis & stempel DISAHKAN.'],
    ];
    const t4Rows: PptxGenJS.TableRow[] = [
      [
        { text: 'No', options: { ...th4, align: 'center' as const } },
        { text: 'Fitur Diuji', options: th4 },
        { text: 'Hasil Pengujian', options: th4 },
        { text: 'Status', options: { ...th4, align: 'center' as const } },
      ],
      ...t4Data.map((r, i): PptxGenJS.TableRow => {
        const bg = i % 2 === 1 ? 'EEF8F2' : C.white;
        return [
          { text: r[0], options: { fill: { color: bg }, bold: true, fontSize: 8, color: C.navy, align: 'center' as const, valign: 'middle' as const } },
          { text: r[1], options: { fill: { color: bg }, bold: true, fontSize: 8, color: C.navyDark, valign: 'middle' as const } },
          { text: r[2], options: { fill: { color: bg }, fontSize: 7.8, color: C.text, valign: 'middle' as const } },
          { text: 'Sesuai', options: { fill: { color: bg }, bold: true, fontSize: 8, color: C.unisGreen, align: 'center' as const, valign: 'middle' as const } },
        ];
      }),
    ];
    s.addTable(t4Rows, {
      x: 5.82,
      y: 1.82,
      w: 6.96,
      colW: [0.44, 1.88, 3.84, 0.8],
      rowH: [0.34, ...Array(12).fill(0.39)],
      border: { color: C.border, pt: 0.5 },
      fontFace: FONT,
    });
  }

  // =========================================================
  // SLIDE 28 — BAB V: KESIMPULAN, SARAN & PENUTUP
  // =========================================================
  {
    const s = pptx.addSlide();
    addChrome(
      s,
      28,
      'BAB V · Penutup',
      'Kesimpulan, Saran Pengembangan & Terima Kasih',
      'Rangkuman pencapaian implementasi Modul Purchasing Toko Bells dan arah pengembangan berikutnya.',
      C.navyDark
    );

    // Left: 5.1 Kesimpulan
    addCard(s, 0.55, 1.54, 6.0, 4.18, { accentTop: C.navy });
    s.addText('5.1 Kesimpulan', { x: 0.82, y: 1.74, w: 5.4, h: 0.34, fontFace: FONT, fontSize: 13.5, bold: true, color: C.navy });
    const concs = [
      ['1. Sistem Terintegrasi & Mudah Digunakan', 'Berhasil menyatukan Master Data, siklus transaksi pembelian, dan pelaporan resmi dalam satu antarmuka AdminLTE 4 yang rapi dan responsif.'],
      ['2. Akurasi Data & Jejak Audit Terjaga', '7 kategori produk, 7 kelompok pemasok, dan 10 data pemasok tersusun rapi dilengkapi Audit Trail otomatis untuk setiap perubahan kelompok.'],
      ['3. Pelaporan Siap Cetak & Sah Secara Resmi', '6 laporan mendukung Export CSV, Cetak Laporan, dan Unduh PDF yang otomatis memuat TTD serta stempel resmi pemilik toko.'],
      ['4. Siap Dipasang di Google Workspace', 'Paket kode Google Apps Script (Code.gs, Purchasing.gs, Index.html) memungkinkan pemakaian nyata berbasis Google Sheets tanpa biaya server.'],
    ];
    concs.forEach((cc, i) => {
      const cy = 2.18 + i * 0.86;
      s.addText(
        [
          { text: `${cc[0]}\n`, options: { bold: true, fontSize: 10.2, color: C.navyDark } },
          { text: cc[1], options: { fontSize: 9.2, color: C.text } },
        ],
        { x: 0.82, y: cy, w: 5.48, h: 0.76, fontFace: FONT, valign: 'top', lineSpacingMultiple: 1.15 }
      );
    });

    // Right: 5.2 Saran Pengembangan
    addCard(s, 6.78, 1.54, 6.0, 4.18, { accentTop: C.plum });
    s.addText('5.2 Saran Pengembangan', { x: 7.05, y: 1.74, w: 5.4, h: 0.34, fontFace: FONT, fontSize: 13.5, bold: true, color: C.plum });
    const sugs = [
      ['Integrasi 6 Modul ERP Lainnya', 'Utamanya Modul Inventory agar stok produk otomatis bertambah saat Penerimaan Barang dicatat dan berkurang saat Retur Pembelian dilakukan.'],
      ['Hak Akses Bertingkat & Backup', 'Menambahkan peran pengguna (Owner, Admin Purchasing, Staf Gudang) serta jadwal cadangan (backup) otomatis pada Google Sheets.'],
      ['Kirim P.O Otomatis via Email', 'Menambahkan fitur pengiriman dokumen P.O otomatis (GmailApp) langsung ke alamat email pemasok yang tersimpan di Data Pemasok.'],
      ['Peringatan Stok Minimum', 'Mengintegrasikan notifikasi stok menipis untuk produk-produk terlaris Toko Bells agar proses pemesanan ulang lebih tepat waktu.'],
    ];
    sugs.forEach((sg, i) => {
      const cy = 2.18 + i * 0.86;
      s.addShape('ellipse', { x: 7.06, y: cy + 0.04, w: 0.22, h: 0.22, fill: { color: C.plumSoft }, line: { color: C.plum, pt: 0.9 } });
      s.addText('→', { x: 7.06, y: cy + 0.04, w: 0.22, h: 0.22, fontFace: FONT, fontSize: 9.5, bold: true, color: C.plum, align: 'center', valign: 'middle' });
      s.addText(
        [
          { text: `${sg[0]}\n`, options: { bold: true, fontSize: 10.2, color: C.navyDark } },
          { text: sg[1], options: { fontSize: 9.2, color: C.text } },
        ],
        { x: 7.38, y: cy, w: 5.14, h: 0.76, fontFace: FONT, valign: 'top', lineSpacingMultiple: 1.15 }
      );
    });

    // Bottom Thank-You banner
    s.addShape('roundRect', {
      x: 0.55,
      y: 5.9,
      w: 12.23,
      h: 1.02,
      rectRadius: 0.12,
      fill: { color: C.navyDark },
      line: { color: C.gold, pt: 1.2 },
    });
    s.addImage({ path: assetPath(IMG.logo), x: 0.82, y: 6.03, w: 0.76, h: 0.76 });
    s.addText('Terima Kasih', {
      x: 1.82,
      y: 6.02,
      w: 4.5,
      h: 0.42,
      fontFace: FONT,
      fontSize: 22,
      bold: true,
      color: C.white,
    });
    s.addText('Aulia Miftah Az-Zahra  ·  2306030006  ·  Bisnis Digital 7B  ·  UNIS Tangerang 2026', {
      x: 1.82,
      y: 6.46,
      w: 7.5,
      h: 0.3,
      fontFace: FONT,
      fontSize: 10.4,
      color: 'C8D6F0',
    });
    s.addText(
      'Referensi: AdminLTE v4 · Google Apps Script & Sheets Docs · Monk & Wagner (2013)\nPressman & Maxim (2020) · Rosa & Shalahuddin (2018) · jsPDF Documentation (2024)',
      {
        x: 7.6,
        y: 6.1,
        w: 4.95,
        h: 0.62,
        fontFace: FONT,
        fontSize: 8.1,
        color: 'A9BDE0',
        align: 'right',
        valign: 'middle',
        lineSpacingMultiple: 1.25,
      }
    );
  }

  pptx.writeFile({ fileName: OUT_FILE }).then(() => {
    const stat = fs.statSync(OUT_FILE);
    console.log(
      `Generated ${OUT_FILE} (${(stat.size / (1024 * 1024)).toFixed(2)} MB, ${TOTAL_SLIDES} slides)`
    );
  });
}

buildPresentation();
