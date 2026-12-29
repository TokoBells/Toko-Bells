import fs from 'node:fs';
import path from 'node:path';
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import {
  DEFAULT_USER_EMAIL,
  INITIAL_PURCHASING_STATE,
  OWNER_NAME,
  STORE_NAME,
  TOKO_BELLS_CATEGORIES,
  calcPoTotals,
  calcReceiptTotal,
  calcReturnTotal,
  formatRupiah,
} from '../src/data/purchasingTypes';

const FONT = 'Times New Roman';
const COLOR_TEXT = '111111';
const COLOR_MUTED = '4A5568';
const COLOR_PRIMARY = '1F3864';
const COLOR_ACCENT = '6E3867';
const COLOR_BORDER = '94A3B8';
const COLOR_HEADER_BG = '1F3864';
const COLOR_ZEBRA = 'F4F6F9';
const COLOR_CALLOUT_BG = 'F8F5FA';

const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const THIN_BORDER = { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER };

// A4: 210mm x 297mm = 11906 x 16838 twips
// Margin: Left 4cm (2268), Top/Bottom/Right 3cm (1701)
// Usable content width = 11906 - 2268 - 1701 = 7937 twips (~14 cm)
const CONTENT_W = 7937;

const ROOT = process.cwd();
const IMG_AGILE = path.join(ROOT, 'src/assets/images/diagram_agile_scrum_clean_1798314638774.jpg');
const IMG_ROADMAP = path.join(ROOT, 'src/assets/images/diagram_roadmap_bells_1798315397512.jpg');
const IMG_ARCH = path.join(ROOT, 'src/assets/images/diagram_arsitektur_sheets_1798314684320.jpg');
const IMG_FLOW = path.join(ROOT, 'src/assets/images/diagram_flowchart_erp_1798314617789.jpg');

function loadImg(filePath: string): Buffer {
  return fs.readFileSync(filePath);
}

// Body paragraph: Times New Roman 12pt (size: 24), line spacing 1.5 (360), Justified
function bodyP(
  text: string,
  opts?: {
    bold?: boolean;
    italics?: boolean;
    size?: number;
    color?: string;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    spaceBefore?: number;
    spaceAfter?: number;
    firstLineIndent?: number;
    line?: number;
  }
): Paragraph {
  return new Paragraph({
    alignment: opts?.align ?? AlignmentType.JUSTIFIED,
    spacing: {
      before: opts?.spaceBefore ?? 0,
      after: opts?.spaceAfter ?? 120,
      line: opts?.line ?? 360,
    },
    indent: opts?.firstLineIndent ? { firstLine: opts.firstLineIndent } : undefined,
    children: [
      new TextRun({
        text,
        font: FONT,
        size: opts?.size ?? 24,
        bold: opts?.bold ?? false,
        italics: opts?.italics ?? false,
        color: opts?.color ?? COLOR_TEXT,
      }),
    ],
  });
}

function richP(
  runs: { text: string; bold?: boolean; italics?: boolean; color?: string; size?: number }[],
  opts?: {
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
    spaceBefore?: number;
    spaceAfter?: number;
    leftIndent?: number;
    hanging?: number;
    firstLineIndent?: number;
    line?: number;
  }
): Paragraph {
  return new Paragraph({
    alignment: opts?.align ?? AlignmentType.JUSTIFIED,
    spacing: {
      before: opts?.spaceBefore ?? 0,
      after: opts?.spaceAfter ?? 90,
      line: opts?.line ?? 360,
    },
    indent:
      opts?.leftIndent || opts?.hanging || opts?.firstLineIndent
        ? {
            left: opts?.leftIndent,
            hanging: opts?.hanging,
            firstLine: opts?.firstLineIndent,
          }
        : undefined,
    children: runs.map(
      (r) =>
        new TextRun({
          text: r.text,
          font: FONT,
          size: r.size ?? 24,
          bold: r.bold ?? false,
          italics: r.italics ?? false,
          color: r.color ?? COLOR_TEXT,
        })
    ),
  });
}

function bulletP(lead: string, text: string, prefix = '• '): Paragraph {
  const runs = [{ text: prefix, bold: true, color: COLOR_PRIMARY }];
  if (lead) runs.push({ text: `${lead} `, bold: true, color: COLOR_TEXT });
  runs.push({ text, bold: false, color: COLOR_TEXT });
  return richP(runs, { leftIndent: 480, hanging: 220, spaceAfter: 80, line: 360 });
}

function numStepP(num: number, lead: string, text: string): Paragraph {
  return richP(
    [
      { text: `${num}. `, bold: true, color: COLOR_PRIMARY },
      { text: `${lead}: `, bold: true, color: COLOR_TEXT },
      { text, bold: false, color: COLOR_TEXT },
    ],
    { leftIndent: 480, hanging: 260, spaceAfter: 90, line: 360 }
  );
}

// Chapter Heading: 14pt bold (size: 28)
function babHeading(numeral: string, title: string): Paragraph[] {
  return [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { before: 80, after: 40, line: 320 },
      children: [
        new TextRun({
          text: `BAB ${numeral}`,
          font: FONT,
          size: 28,
          bold: true,
          color: COLOR_PRIMARY,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 280, line: 320 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 12, color: COLOR_PRIMARY, space: 6 },
      },
      children: [
        new TextRun({
          text: title,
          font: FONT,
          size: 28,
          bold: true,
          color: COLOR_PRIMARY,
        }),
      ],
    }),
  ];
}

// Standalone Section Heading (Kata Pengantar, Daftar Isi, Daftar Pustaka): 14pt bold
function majorHeading(title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 260, line: 320 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 12, color: COLOR_PRIMARY, space: 6 },
    },
    children: [
      new TextRun({
        text: title,
        font: FONT,
        size: 28,
        bold: true,
        color: COLOR_PRIMARY,
      }),
    ],
  });
}

// Sub Heading: 12pt bold (e.g. 2.1 Product Vision)
function subHeading(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    alignment: AlignmentType.LEFT,
    spacing: { before: 280, after: 100, line: 320 },
    keepNext: true,
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1', space: 3 },
    },
    children: [
      new TextRun({
        text,
        font: FONT,
        size: 24,
        bold: true,
        color: COLOR_PRIMARY,
      }),
    ],
  });
}

// Label Heading inside each section: "a. Penjelasan Materi" / "b. Keterkaitan dengan Sistem ERP Toko Bells"
function partLabel(text: string, isSystem = false): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 140, after: 60, line: 320 },
    keepNext: true,
    children: [
      new TextRun({
        text,
        font: FONT,
        size: 24,
        bold: true,
        color: isSystem ? COLOR_ACCENT : COLOR_PRIMARY,
      }),
    ],
  });
}

function tableTitle(text: string): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 140, after: 80, line: 280 },
    keepNext: true,
    children: [
      new TextRun({
        text,
        font: FONT,
        size: 20,
        bold: true,
        color: COLOR_PRIMARY,
      }),
    ],
  });
}

// Styled Table: 10pt Times New Roman (size: 20)
function styledTable(
  headers: string[],
  rows: string[][],
  colWidths: number[],
  aligns?: (typeof AlignmentType)[keyof typeof AlignmentType][]
): Table {
  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: headers.map(
      (h, idx) =>
        new TableCell({
          width: { size: colWidths[idx], type: WidthType.DXA },
          shading: { type: ShadingType.CLEAR, fill: COLOR_HEADER_BG },
          verticalAlign: VerticalAlign.CENTER,
          borders: {
            top: THIN_BORDER,
            bottom: THIN_BORDER,
            left: THIN_BORDER,
            right: THIN_BORDER,
          },
          margins: { top: 80, bottom: 80, left: 100, right: 100 },
          children: [
            new Paragraph({
              alignment: aligns?.[idx] ?? AlignmentType.LEFT,
              spacing: { before: 0, after: 0, line: 260 },
              children: [
                new TextRun({
                  text: h,
                  font: FONT,
                  size: 20, // 10pt
                  bold: true,
                  color: 'FFFFFF',
                }),
              ],
            }),
          ],
        })
    ),
  });

  const bodyRows = rows.map(
    (cells, rIdx) =>
      new TableRow({
        cantSplit: true,
        children: cells.map(
          (val, cIdx) =>
            new TableCell({
              width: { size: colWidths[cIdx], type: WidthType.DXA },
              shading:
                rIdx % 2 === 1
                  ? { type: ShadingType.CLEAR, fill: COLOR_ZEBRA }
                  : undefined,
              verticalAlign: VerticalAlign.TOP,
              borders: {
                top: THIN_BORDER,
                bottom: THIN_BORDER,
                left: THIN_BORDER,
                right: THIN_BORDER,
              },
              margins: { top: 70, bottom: 70, left: 100, right: 100 },
              children: [
                new Paragraph({
                  alignment: aligns?.[cIdx] ?? AlignmentType.LEFT,
                  spacing: { before: 0, after: 0, line: 260 },
                  children: [
                    new TextRun({
                      text: val,
                      font: FONT,
                      size: 20, // 10pt
                      bold: cIdx === 0 && val.length <= 16 && headers[0] === 'ID',
                      color: COLOR_TEXT,
                    }),
                  ],
                }),
              ],
            })
        ),
      })
  );

  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    rows: [headerRow, ...bodyRows],
  });
}

function calloutBox(title: string, lines: string[]): Table {
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        cantSplit: true,
        children: [
          new TableCell({
            width: { size: CONTENT_W, type: WidthType.DXA },
            shading: { type: ShadingType.CLEAR, fill: COLOR_CALLOUT_BG },
            borders: {
              top: { style: BorderStyle.SINGLE, size: 4, color: 'D9CBE0' },
              bottom: { style: BorderStyle.SINGLE, size: 4, color: 'D9CBE0' },
              right: { style: BorderStyle.SINGLE, size: 4, color: 'D9CBE0' },
              left: { style: BorderStyle.SINGLE, size: 20, color: COLOR_ACCENT },
            },
            margins: { top: 100, bottom: 100, left: 160, right: 150 },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 50, line: 280 },
                children: [
                  new TextRun({
                    text: title,
                    font: FONT,
                    size: 22,
                    bold: true,
                    color: COLOR_ACCENT,
                  }),
                ],
              }),
              ...lines.map(
                (ln) =>
                  new Paragraph({
                    alignment: AlignmentType.JUSTIFIED,
                    spacing: { before: 0, after: 40, line: 300 },
                    children: [
                      new TextRun({
                        text: ln,
                        font: FONT,
                        size: 21,
                        color: COLOR_TEXT,
                      }),
                    ],
                  })
              ),
            ],
          }),
        ],
      }),
    ],
  });
}

function tocTable(entries: { label: string; ref: string; bold?: boolean; indent?: number }[]): Table {
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    rows: entries.map(
      (e) =>
        new TableRow({
          cantSplit: true,
          children: [
            new TableCell({
              width: { size: 6837, type: WidthType.DXA },
              borders: {
                top: NO_BORDER,
                left: NO_BORDER,
                right: NO_BORDER,
                bottom: { style: BorderStyle.DOTTED, size: 2, color: 'CBD5E1' },
              },
              margins: { top: 45, bottom: 45, left: e.indent ?? 0, right: 60 },
              children: [
                new Paragraph({
                  spacing: { before: 0, after: 0, line: 280 },
                  children: [
                    new TextRun({
                      text: e.label,
                      font: FONT,
                      size: e.bold ? 22 : 21,
                      bold: e.bold ?? false,
                      color: e.bold ? COLOR_PRIMARY : COLOR_TEXT,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 1100, type: WidthType.DXA },
              borders: {
                top: NO_BORDER,
                left: NO_BORDER,
                right: NO_BORDER,
                bottom: { style: BorderStyle.DOTTED, size: 2, color: 'CBD5E1' },
              },
              margins: { top: 45, bottom: 45, left: 40, right: 0 },
              children: [
                new Paragraph({
                  alignment: AlignmentType.RIGHT,
                  spacing: { before: 0, after: 0, line: 280 },
                  children: [
                    new TextRun({
                      text: e.ref,
                      font: FONT,
                      size: 21,
                      bold: e.bold ?? false,
                      color: e.bold ? COLOR_PRIMARY : COLOR_MUTED,
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
    ),
  });
}

function figureBlock(imgPath: string, caption: string, note?: string): Paragraph[] {
  const buf = loadImg(imgPath);
  const out: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 60 },
      keepNext: true,
      children: [
        new ImageRun({
          type: 'jpg',
          data: buf,
          transformation: {
            width: 525,
            height: 295,
          },
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 20, after: note ? 40 : 160, line: 260 },
      children: [
        new TextRun({
          text: caption,
          font: FONT,
          size: 20,
          bold: true,
          italics: true,
          color: COLOR_PRIMARY,
        }),
      ],
    }),
  ];
  if (note) {
    out.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 160, line: 240 },
        children: [
          new TextRun({
            text: note,
            font: FONT,
            size: 18,
            italics: true,
            color: COLOR_MUTED,
          }),
        ],
      })
    );
  }
  return out;
}

function pageBreak(): Paragraph {
  return new Paragraph({ children: [new PageBreak()] });
}

function spacer(after = 120): Paragraph {
  return new Paragraph({ spacing: { before: 0, after }, children: [] });
}

async function main() {
  const state = INITIAL_PURCHASING_STATE;
  const totalSub = TOKO_BELLS_CATEGORIES.reduce((a, c) => a + c.subcategories.length, 0);
  const totalStock = state.products.reduce((a, p) => a + p.stock, 0);
  const poSum = state.pos.reduce((a, p) => a + calcPoTotals(p).grandTotal, 0);
  const rcSum = state.receipts.reduce((a, r) => a + calcReceiptTotal(r), 0);
  const rtSum = state.returns.reduce((a, r) => a + calcReturnTotal(r), 0);

  const poStatusCount = (['Draft', 'Dipesan', 'Parsial', 'Diterima', 'Lunas'] as const)
    .map((st) => `${st}: ${state.pos.filter((p) => p.status === st).length}`)
    .join(', ');

  const doc = new Document({
    creator: OWNER_NAME,
    title: 'Makalah Laporan Akhir Agile Scrum & Dokumentasi Sistem ERP Purchasing Toko Bells',
    description:
      'Laporan akhir berbentuk makalah dengan setiap poin Agile Scrum dijelaskan lalu langsung dikaitkan dengan Sistem ERP Full Integrated Modul Purchasing Toko Bells beserta diagram dan dokumentasi lengkap.',
    styles: {
      default: {
        document: {
          run: {
            font: FONT,
            size: 24,
            color: COLOR_TEXT,
          },
          paragraph: {
            alignment: AlignmentType.JUSTIFIED,
            spacing: { line: 360, after: 120 },
          },
        },
      },
    },
    sections: [
      {
        properties: {
          titlePage: true,
          page: {
            size: { width: 11906, height: 16838 }, // A4
            margin: {
              top: 1701, // 3 cm
              right: 1701, // 3 cm
              bottom: 1701, // 3 cm
              left: 2268, // 4 cm
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                border: {
                  bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1', space: 4 },
                },
                children: [
                  new TextRun({
                    text: `Laporan Akhir Agile Scrum · Sistem ERP Purchasing ${STORE_NAME}`,
                    font: FONT,
                    size: 18,
                    italics: true,
                    color: COLOR_MUTED,
                  }),
                ],
              }),
            ],
          }),
          first: new Header({ children: [] }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                border: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1', space: 4 },
                },
                children: [
                  new TextRun({ text: 'Halaman ', font: FONT, size: 18, color: COLOR_MUTED }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT,
                    size: 18,
                    bold: true,
                    color: COLOR_PRIMARY,
                  }),
                  new TextRun({ text: ' dari ', font: FONT, size: 18, color: COLOR_MUTED }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: FONT,
                    size: 18,
                    color: COLOR_MUTED,
                  }),
                ],
              }),
            ],
          }),
          first: new Footer({ children: [] }),
        },
        children: [
          // =========================================================
          // HALAMAN SAMPUL (COVER)
          // =========================================================
          bodyP('MAKALAH / LAPORAN AKHIR', {
            align: AlignmentType.CENTER,
            bold: true,
            size: 28,
            color: COLOR_PRIMARY,
            spaceBefore: 360,
            spaceAfter: 140,
            line: 320,
          }),
          bodyP(
            'PENERAPAN METODE AGILE SCRUM PADA PERANCANGAN DAN IMPLEMENTASI SISTEM ERP FULL INTEGRATED MODUL PURCHASING PADA TOKO BELLS',
            {
              align: AlignmentType.CENTER,
              bold: true,
              size: 28, // 14pt bold
              color: COLOR_TEXT,
              spaceAfter: 160,
              line: 360,
            }
          ),
          bodyP(
            'Penjelasan 8 Tahap Agile Scrum yang Langsung Dikaitkan dengan Sistem, Dilengkapi Diagram Visual, Dokumentasi Teknis, dan Manual Book',
            {
              align: AlignmentType.CENTER,
              italics: true,
              size: 24,
              color: COLOR_MUTED,
              spaceAfter: 560,
              line: 320,
            }
          ),

          // Emblem Box "B — Toko Bells"
          new Table({
            width: { size: 3200, type: WidthType.DXA },
            alignment: AlignmentType.CENTER,
            layout: TableLayoutType.FIXED,
            rows: [
              new TableRow({
                cantSplit: true,
                children: [
                  new TableCell({
                    width: { size: 3200, type: WidthType.DXA },
                    shading: { type: ShadingType.CLEAR, fill: COLOR_ACCENT },
                    borders: {
                      top: { style: BorderStyle.SINGLE, size: 12, color: COLOR_PRIMARY },
                      bottom: { style: BorderStyle.SINGLE, size: 12, color: COLOR_PRIMARY },
                      left: { style: BorderStyle.SINGLE, size: 12, color: COLOR_PRIMARY },
                      right: { style: BorderStyle.SINGLE, size: 12, color: COLOR_PRIMARY },
                    },
                    margins: { top: 260, bottom: 260, left: 200, right: 200 },
                    children: [
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 0, after: 60, line: 260 },
                        children: [
                          new TextRun({
                            text: 'B',
                            font: FONT,
                            size: 96,
                            bold: true,
                            color: 'FFFFFF',
                          }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 0, after: 20, line: 240 },
                        children: [
                          new TextRun({
                            text: 'TOKO BELLS',
                            font: FONT,
                            size: 28,
                            bold: true,
                            color: 'FFFFFF',
                          }),
                        ],
                      }),
                      new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 0, after: 0, line: 220 },
                        children: [
                          new TextRun({
                            text: 'SISTEM ERP · MODUL PURCHASING',
                            font: FONT,
                            size: 18,
                            color: 'F3E8FF',
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),

          spacer(620),

          bodyP('DISUSUN OLEH:', {
            align: AlignmentType.CENTER,
            bold: true,
            size: 24,
            color: COLOR_PRIMARY,
            spaceAfter: 100,
          }),
          bodyP(OWNER_NAME, {
            align: AlignmentType.CENTER,
            bold: true,
            size: 26,
            color: COLOR_TEXT,
            spaceAfter: 40,
          }),
          bodyP('Peran: Pemilik Usaha / Product Owner', {
            align: AlignmentType.CENTER,
            size: 22,
            color: COLOR_TEXT,
            spaceAfter: 40,
          }),
          bodyP(DEFAULT_USER_EMAIL, {
            align: AlignmentType.CENTER,
            size: 22,
            color: COLOR_MUTED,
            spaceAfter: 40,
          }),
          bodyP('NIM / Kelas: [Isi sesuai NIM / Kelas Anda]', {
            align: AlignmentType.CENTER,
            italics: true,
            size: 22,
            color: COLOR_MUTED,
            spaceAfter: 820,
          }),

          bodyP('[PROGRAM STUDI / JURUSAN]', {
            align: AlignmentType.CENTER,
            bold: true,
            size: 24,
            color: COLOR_PRIMARY,
            spaceAfter: 60,
          }),
          bodyP('[NAMA UNIVERSITAS / SEKOLAH]', {
            align: AlignmentType.CENTER,
            bold: true,
            size: 24,
            color: COLOR_TEXT,
            spaceAfter: 60,
          }),
          bodyP('Indonesia, Desember 2026', {
            align: AlignmentType.CENTER,
            bold: true,
            size: 24,
            color: COLOR_MUTED,
            spaceAfter: 0,
          }),

          pageBreak(),

          // =========================================================
          // KATA PENGANTAR
          // =========================================================
          majorHeading('KATA PENGANTAR'),
          bodyP(
            'Puji dan syukur penulis panjatkan ke hadirat Tuhan Yang Maha Esa atas segala rahmat dan karunia-Nya, sehingga makalah laporan akhir berjudul “Penerapan Metode Agile Scrum pada Perancangan dan Implementasi Sistem ERP Full Integrated Modul Purchasing pada Toko Bells” ini dapat diselesaikan dengan baik.',
            { firstLineIndent: 567 }
          ),
          bodyP(
            'Agar mudah dipahami, pembahasan pada makalah ini disusun secara berpasangan: setiap poin dalam kerangka kerja Agile Scrum—yaitu Product Vision, Product Roadmap, Product Backlog, Sprint Backlog, Sprint Review, Sprint Retrospective, Agile Documentation, dan Final Project Report—dijelaskan terlebih dahulu secara ringkas, kemudian langsung dikaitkan dengan penerapan nyatanya pada Sistem ERP Full Integrated Modul Purchasing milik Toko Bells beserta tabel dan diagram visual.',
            { firstLineIndent: 567 }
          ),
          bodyP(
            'Di dalam bagian dokumentasi sistem (poin Agile Documentation), disertakan pula arsitektur aplikasi, struktur delapan tab basis data Google Sheets, diagram alur proses bisnis (flowchart), katalog tujuh kategori dan tujuh belas sub-kategori produk Toko Bells, serta panduan penggunaan (Manual Book) langkah demi langkah mulai dari Login hingga pemasangan pada Google Apps Script.',
            { firstLineIndent: 567 }
          ),
          bodyP(
            'Penulis menyadari bahwa makalah ini masih memiliki ruang untuk pengembangan lebih lanjut. Kritik dan saran yang membangun sangat diharapkan demi penyempurnaan sistem pada modul ERP lainnya di masa mendatang.',
            { firstLineIndent: 567 }
          ),
          spacer(360),
          bodyP('Indonesia, Desember 2026', {
            align: AlignmentType.RIGHT,
            spaceAfter: 40,
          }),
          bodyP('Penyusun,', {
            align: AlignmentType.RIGHT,
            spaceAfter: 720,
          }),
          bodyP(OWNER_NAME, {
            align: AlignmentType.RIGHT,
            bold: true,
            spaceAfter: 20,
          }),
          bodyP(`Pemilik ${STORE_NAME}`, {
            align: AlignmentType.RIGHT,
            size: 22,
            color: COLOR_MUTED,
            spaceAfter: 0,
          }),

          pageBreak(),

          // =========================================================
          // DAFTAR ISI
          // =========================================================
          majorHeading('DAFTAR ISI'),
          tocTable([
            { label: 'HALAMAN SAMPUL', ref: 'i', bold: true },
            { label: 'KATA PENGANTAR', ref: 'ii', bold: true },
            { label: 'DAFTAR ISI', ref: 'iii', bold: true },
            { label: 'DAFTAR GAMBAR & DAFTAR TABEL', ref: 'iv', bold: true },
            { label: 'BAB I  PENDAHULUAN', ref: 'Bag. I', bold: true },
            { label: '1.1  Latar Belakang', ref: '1.1', indent: 260 },
            { label: '1.2  Rumusan Masalah', ref: '1.2', indent: 260 },
            { label: '1.3  Tujuan Penulisan', ref: '1.3', indent: 260 },
            { label: '1.4  Manfaat Penulisan', ref: '1.4', indent: 260 },
            { label: '1.5  Ruang Lingkup', ref: '1.5', indent: 260 },
            { label: 'BAB II  PEMBAHASAN: 8 POIN AGILE SCRUM & PENERAPANNYA', ref: 'Bag. II', bold: true },
            { label: '2.1  Product Vision (Penjelasan & Keterkaitan)', ref: '2.1', indent: 260 },
            { label: '2.2  Product Roadmap (Penjelasan & Keterkaitan)', ref: '2.2', indent: 260 },
            { label: '2.3  Product Backlog (Penjelasan & Keterkaitan)', ref: '2.3', indent: 260 },
            { label: '2.4  Sprint Backlog (Penjelasan & Keterkaitan)', ref: '2.4', indent: 260 },
            { label: '2.5  Sprint Review (Penjelasan & Keterkaitan)', ref: '2.5', indent: 260 },
            { label: '2.6  Sprint Retrospective (Penjelasan & Keterkaitan)', ref: '2.6', indent: 260 },
            { label: '2.7  Agile Documentation (Penjelasan, Dokumentasi & Manual Book)', ref: '2.7', indent: 260 },
            { label: '2.8  Final Project Report (Penjelasan, Rekapitulasi & Pengujian)', ref: '2.8', indent: 260 },
            { label: 'BAB III  PENUTUP', ref: 'Bag. III', bold: true },
            { label: '3.1  Kesimpulan', ref: '3.1', indent: 260 },
            { label: '3.2  Saran', ref: '3.2', indent: 260 },
            { label: 'DAFTAR PUSTAKA', ref: 'Akhir', bold: true },
          ]),

          pageBreak(),

          // =========================================================
          // DAFTAR GAMBAR & TABEL
          // =========================================================
          majorHeading('DAFTAR GAMBAR DAN DAFTAR TABEL'),
          subHeading('Daftar Gambar'),
          tocTable([
            { label: 'Gambar 1. Alur 8 Tahap Kerangka Kerja Agile Scrum', ref: 'BAB II' },
            { label: 'Gambar 2. Product Roadmap Sistem ERP - Toko Bells (Rilis 1 s.d. Rilis 4)', ref: '2.2' },
            { label: 'Gambar 3. Arsitektur Sistem ERP Purchasing Toko Bells & 8 Tab Google Sheets', ref: '2.7' },
            { label: 'Gambar 4. Flowchart Sistem ERP Modul Purchasing Toko Bells', ref: '2.7' },
          ]),
          spacer(200),
          subHeading('Daftar Tabel'),
          tocTable([
            { label: 'Tabel 1. Penerapan Elemen Product Vision pada Toko Bells', ref: '2.1' },
            { label: 'Tabel 2. Peta Jalan Pengembangan (Product Roadmap) Toko Bells', ref: '2.2' },
            { label: 'Tabel 3. Daftar Product Backlog Sistem ERP Purchasing Toko Bells', ref: '2.3' },
            { label: 'Tabel 4. Rincian Sprint Backlog (Sprint 1 s.d. Sprint 4)', ref: '2.4' },
            { label: 'Tabel 5. Hasil Sprint Review Bersama Product Owner', ref: '2.5' },
            { label: 'Tabel 6. Arsitektur dan Teknologi Sistem ERP Toko Bells', ref: '2.7' },
            { label: 'Tabel 7. Struktur 8 Tab Basis Data Google Sheets', ref: '2.7' },
            { label: 'Tabel 8. Katalog 7 Kategori dan 17 Sub-Kategori Produk Toko Bells', ref: '2.7' },
            { label: 'Tabel 9. Rekapitulasi Data Aktif Sistem ERP Purchasing Toko Bells', ref: '2.8' },
            { label: 'Tabel 10. Hasil Pengujian Fungsional (Black-Box Testing)', ref: '2.8' },
          ]),

          pageBreak(),

          // =========================================================
          // BAB I — PENDAHULUAN
          // =========================================================
          ...babHeading('I', 'PENDAHULUAN'),
          subHeading('1.1 Latar Belakang'),
          bodyP(
            'Perkembangan teknologi informasi mendorong usaha ritel untuk beralih dari pencatatan manual menuju sistem informasi terintegrasi berbasis web. Toko Bells merupakan usaha ritel yang menyediakan beragam kebutuhan harian dan hadiah dalam 7 kategori utama dan 17 sub-kategori, yaitu aksesori rambut, perlengkapan sekolah, perlengkapan ulang tahun, perlengkapan kado, tumbler, mainan, serta skincare. Keberagaman produk tersebut membutuhkan koordinasi pengadaan yang rapi bersama berbagai jenis pemasok—mulai dari distributor, supplier utama, agen, grosir, importir, produsen lokal, hingga reseller resmi.',
            { firstLineIndent: 567 }
          ),
          bodyP(
            'Proses pengadaan (purchasing) yang belum terintegrasi berisiko menimbulkan duplikasi nomor pesanan, kesalahan perhitungan harga maupun pajak PPN 11%, sulitnya melacak status barang masuk serta retur barang rusak, ketiadaan jejak perubahan data (Audit Trail), hingga lambatnya pembuatan laporan resmi bertanda tangan pemilik toko. Oleh karena itu, dikembangkan Sistem ERP Full Integrated — Modul Purchasing menggunakan metode Agile Scrum agar pembangunan sistem berjalan bertahap, terukur, dan senantiasa selaras dengan kebutuhan nyata pemilik usaha.',
            { firstLineIndent: 567 }
          ),

          subHeading('1.2 Rumusan Masalah'),
          numStepP(1, 'Konsep & Keterkaitan Agile Scrum', 'Apa pengertian kedelapan poin Agile Scrum (Product Vision, Product Roadmap, Product Backlog, Sprint Backlog, Sprint Review, Sprint Retrospective, Agile Documentation, dan Final Project Report) serta bagaimana penerapannya langsung pada Sistem ERP Purchasing Toko Bells?'),
          numStepP(2, 'Dokumentasi & Panduan Sistem', 'Bagaimana arsitektur sistem, struktur basis data Google Sheets, diagram alur proses bisnis, dan panduan penggunaan (Manual Book) sistem mulai dari Login hingga pemasangan ke Google Apps Script?'),
          numStepP(3, 'Evaluasi Hasil Proyek', 'Bagaimana rekapitulasi data operasional dan hasil pengujian fungsional (black-box testing) sistem yang telah dibangun?'),

          subHeading('1.3 Tujuan Penulisan'),
          bulletP('', 'Menjelaskan teori dasar setiap poin Agile Scrum dan langsung mengaitkannya dengan penerapan nyata pada Sistem ERP Purchasing Toko Bells agar mudah dipahami.'),
          bulletP('', 'Menyajikan dokumentasi sistem lengkap beserta diagram visual dan Manual Book langkah demi langkah.'),
          bulletP('', 'Mendokumentasikan rekapitulasi data aktif serta hasil pengujian fungsional sistem.'),

          subHeading('1.4 Manfaat Penulisan'),
          bulletP('Manfaat Teoritis:', 'Menjadi referensi akademik yang praktis mengenai penerapan delapan komponen Agile Scrum dalam studi kasus nyata.'),
          bulletP('Manfaat Praktis:', 'Menjadi panduan operasional bagi pemilik dan staf Toko Bells dalam mengelola pengadaan barang secara digital, akurat, terlacak, dan siap cetak secara resmi.'),

          subHeading('1.5 Ruang Lingkup'),
          bodyP(
            'Pembahasan berfokus pada implementasi penuh Modul Purchasing beserta gerbang Login dan Launcher tujuh modul ERP (Inventory, Purchasing, Sales, Fixed Asset, Accounting, HRIS / Payroll, dan User Management). Enam modul selain Purchasing disediakan sebagai kerangka pratinjau launcher untuk pengembangan tahap berikutnya. Akses pengembangan tersedia pada https://ais-dev-v2gc4cqn5yphz2tjfaeesq-1041546925562.asia-southeast1.run.app dan tautan bersama pada https://ais-pre-v2gc4cqn5yphz2tjfaeesq-1041546925562.asia-southeast1.run.app.',
            { firstLineIndent: 567 }
          ),

          pageBreak(),

          // =========================================================
          // BAB II — PEMBAHASAN (SETIAP POIN: TEORI -> LANGSUNG DIKAITKAN DENGAN SISTEM)
          // =========================================================
          ...babHeading('II', 'PEMBAHASAN: 8 POIN AGILE SCRUM & PENERAPANNYA'),
          bodyP(
            'Agile Scrum merupakan kerangka kerja pengembangan perangkat lunak yang bersifat iteratif (berulang dalam siklus pendek bernama Sprint) dan inkremental (menghasilkan bagian sistem yang dapat langsung dipakai secara bertahap). Untuk memudahkan pemahaman, setiap poin di bawah ini dibagi menjadi dua bagian yang langsung berdampingan: (a) Penjelasan Materi dan (b) Keterkaitan dengan Sistem ERP Purchasing Toko Bells. Gambar 1 merangkum urutan kedelapan tahap tersebut.',
            { firstLineIndent: 567 }
          ),
          ...figureBlock(
            IMG_AGILE,
            'Gambar 1. Alur 8 Tahap Kerangka Kerja Agile Scrum',
            'Setiap tahap saling berkesinambungan mulai dari perumusan visi hingga laporan akhir proyek.'
          ),

          // ---------------- 2.1 PRODUCT VISION ----------------
          subHeading('2.1 Product Vision'),
          partLabel('a. Penjelasan Materi'),
          bodyP(
            'Product Vision adalah pernyataan strategis jangka panjang yang menggambarkan tujuan utama dibuatnya suatu produk atau sistem, siapa penggunanya, masalah apa yang ingin diselesaikan, serta nilai manfaat yang membedakannya dari cara kerja sebelumnya. Fungsi utamanya adalah menjadi kompas agar pemilik produk (Product Owner) dan tim pengembang tetap berada pada satu arah serta memudahkan penentuan prioritas fitur.',
            { firstLineIndent: 567 }
          ),
          partLabel('b. Keterkaitan dengan Sistem ERP Toko Bells', true),
          bodyP(
            'Pada proyek Toko Bells, Product Vision dirumuskan agar pemilik toko dan staf admin memiliki satu aplikasi pengadaan yang cepat, akurat, terlacak, dan siap cetak secara resmi tanpa biaya server bulanan. Penerapan tiap elemen visi dirangkum pada Tabel 1.',
            { firstLineIndent: 567 }
          ),
          tableTitle('Tabel 1. Penerapan Elemen Product Vision pada Toko Bells'),
          styledTable(
            ['Elemen Visi', 'Penerapan Nyata pada Sistem ERP Toko Bells'],
            [
              ['Target Pengguna', `Pemilik ${STORE_NAME} (${OWNER_NAME}, ${DEFAULT_USER_EMAIL}) dan staf administrasi pengadaan.`],
              ['Masalah Utama', 'Pencatatan pengadaan lintas 7 kategori yang rawan salah hitung, data email/alamat pemasok belum tampil utuh, ketiadaan jejak perubahan (Audit Trail), dan lambatnya penyusunan laporan resmi.'],
              ['Solusi Produk', 'Sistem ERP Full Integrated — Modul Purchasing berbasis web modern (gaya AdminLTE 4) sekaligus paket kode Google Apps Script + Google Sheets.'],
              ['Nilai Unggul (Value Proposition)', 'Satu Launcher untuk 7 modul ERP, Audit Trail otomatis, kalkulasi PPN 11% otomatis, 6 laporan multi-format (Export CSV, Cetak, Unduh PDF bertanda tangan & stempel bulat biru DISAHKAN), serta bebas biaya server bulanan di Google Sheets.'],
              ['Tujuan Bisnis', 'Mempercepat pengadaan, menjaga akurasi harga dan stok, meningkatkan transparansi aktivitas pengguna, dan menerbitkan laporan resmi siap arsip.'],
            ],
            [2400, 5537]
          ),

          // ---------------- 2.2 PRODUCT ROADMAP ----------------
          subHeading('2.2 Product Roadmap'),
          partLabel('a. Penjelasan Materi'),
          bodyP(
            'Product Roadmap adalah peta jalan strategis yang memetakan tahapan rilis (release) pengembangan sistem secara bertahap dari versi awal yang paling penting (Minimum Viable Product / MVP) hingga fitur lanjutan di masa depan. Komponennya mencakup fase/rilis, estimasi periode, tema utama, dan luaran (deliverables) yang diharapkan.',
            { firstLineIndent: 567 }
          ),
          partLabel('b. Keterkaitan dengan Sistem ERP Toko Bells', true),
          bodyP(
            'Peta jalan Toko Bells dibagi menjadi 4 rilis agar Modul Purchasing dapat segera digunakan sambil menyiapkan fondasi bagi 6 modul ERP lainnya, sebagaimana divisualisasikan pada Gambar 2 dan dirinci pada Tabel 2.',
            { firstLineIndent: 567 }
          ),
          ...figureBlock(
            IMG_ROADMAP,
            'Gambar 2. Product Roadmap Sistem ERP - Toko Bells (Rilis 1 s.d. Rilis 4)',
            'Rilis 1–3 (Modul Purchasing penuh) telah selesai; Rilis 4 menjadi rencana ekspansi lintas modul ERP.'
          ),
          tableTitle('Tabel 2. Peta Jalan Pengembangan (Product Roadmap) Toko Bells'),
          styledTable(
            ['Fase / Rilis', 'Periode', 'Tema Utama', 'Luaran (Deliverables)', 'Status'],
            [
              ['Rilis 1 (Fondasi & Master)', 'Sprint 1–2', 'Keamanan akses, Launcher 7 modul & Master Data', 'Halaman Login, Launcher ERP, Kelompok Pemasok + Audit Trail, Data Pemasok lengkap (Email & Alamat), Data Produk 7 kategori.', 'Selesai'],
              ['Rilis 2 (Transaksi Inti)', 'Sprint 3', 'Siklus transaksi pengadaan barang', 'Dashboard KPI & Grafik bulanan, Transaksi PO (PPN 11% & cetak PO), Penerimaan Barang, Retur Pembelian.', 'Selesai'],
              ['Rilis 3 (Laporan & GAS)', 'Sprint 4', 'Pelaporan resmi & integrasi cloud', '6 Laporan Resmi (CSV, Cetak, PDF ber-TTD & stempel DISAHKAN), Identitas Perusahaan, paket Code.gs / Purchasing.gs / Index.html.', 'Selesai'],
              ['Rilis 4 (Ekspansi ERP)', 'Tahap Lanjut', 'Integrasi penuh lintas modul', 'Aktivasi Inventory (stok otomatis dari Penerimaan & Retur), Sales, Accounting, Fixed Asset, HRIS/Payroll, User Management.', 'Rencana'],
            ],
            [1500, 1000, 1550, 2987, 900],
            [AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER]
          ),

          // ---------------- 2.3 PRODUCT BACKLOG ----------------
          subHeading('2.3 Product Backlog'),
          partLabel('a. Penjelasan Materi'),
          bodyP(
            'Product Backlog adalah daftar terurut dan dinamis berisi seluruh kebutuhan fitur, perbaikan, dan peningkatan sistem yang dikelola oleh Product Owner. Umumnya kebutuhan ditulis dalam format User Story (“Sebagai [peran], saya ingin [fitur], agar [manfaat]”), diberi prioritas MoSCoW (Must Have, Should Have, Could Have, Won’t Have), serta bobot usaha berupa Story Points.',
            { firstLineIndent: 567 }
          ),
          partLabel('b. Keterkaitan dengan Sistem ERP Toko Bells', true),
          bodyP(
            'Seluruh kebutuhan Toko Bells dicatat menjadi 15 item Product Backlog (PB-01 s.d. PB-15) pada Tabel 3. Sebanyak 14 item cakupan Modul Purchasing (73 Story Points) telah selesai dikerjakan, sedangkan 1 epik ekspansi modul lainnya (PB-15, 21 Story Points) disimpan untuk Rilis 4.',
            { firstLineIndent: 567 }
          ),
          tableTitle('Tabel 3. Daftar Product Backlog Sistem ERP Purchasing Toko Bells'),
          styledTable(
            ['ID', 'Modul', 'User Story', 'Prioritas', 'Poin', 'Status'],
            [
              ['PB-01', 'Autentikasi', 'Sebagai pemilik toko, saya ingin halaman Login agar data pengadaan Toko Bells terlindungi.', 'Must Have', '3', 'Done'],
              ['PB-02', 'Launcher ERP', 'Sebagai pengguna, saya ingin Launcher berisi 7 modul ERP dan pencarian cepat agar navigasi mudah.', 'Must Have', '3', 'Done'],
              ['PB-03', 'Dashboard', 'Sebagai pemilik toko, saya ingin 4 kartu KPI dan grafik pembelian bulanan untuk memantau tren.', 'Should Have', '5', 'Done'],
              ['PB-04', 'Kelompok Pemasok', 'Sebagai admin, saya ingin CRUD Kelompok Pemasok lengkap dengan deskripsi, filter status, dan jumlah pemasok.', 'Must Have', '5', 'Done'],
              ['PB-05', 'Audit Trail', 'Sebagai pemilik toko, saya ingin aksi buat, ubah, dan hapus kelompok otomatis tercatat di Audit Trail.', 'Must Have', '5', 'Done'],
              ['PB-06', 'Data Pemasok', 'Sebagai admin, saya ingin tabel pemasok memuat 10 kolom lengkap (Email & Alamat) beserta tombol Ubah/Hapus.', 'Must Have', '5', 'Done'],
              ['PB-07', 'Data Produk', 'Sebagai admin, saya ingin mengelola 34 produk lintas 7 kategori dan 17 sub-kategori khas Toko Bells.', 'Must Have', '5', 'Done'],
              ['PB-08', 'Pesanan Pembelian', 'Sebagai admin, saya ingin membuat PO multi-item dengan PPN 11% otomatis dan cetak dokumen PO.', 'Must Have', '8', 'Done'],
              ['PB-09', 'Penerimaan Barang', 'Sebagai admin gudang, saya ingin mencatat barang masuk merujuk nomor PO (penuh/parsial).', 'Must Have', '5', 'Done'],
              ['PB-10', 'Retur Pembelian', 'Sebagai admin, saya ingin mencatat retur barang rusak lengkap dengan alasan dan status klaim.', 'Must Have', '5', 'Done'],
              ['PB-11', '6 Laporan Resmi', 'Sebagai pemilik toko, saya ingin 6 laporan yang bisa difilter, Export CSV, Cetak, dan Unduh PDF.', 'Must Have', '8', 'Done'],
              ['PB-12', 'TTD & Stempel PDF', 'Sebagai pemilik toko, saya ingin PDF laporan otomatis memuat TTD pemilik dan stempel bulat biru DISAHKAN.', 'Should Have', '5', 'Done'],
              ['PB-13', 'Identitas Toko', 'Sebagai pemilik toko, saya ingin mengatur profil toko, NPWP, kepala pembelian, dan catatan kaki PO.', 'Should Have', '3', 'Done'],
              ['PB-14', 'Integrasi GAS', 'Sebagai pengelola, saya ingin kode Code.gs, Purchasing.gs, dan Index.html siap salin untuk Google Sheets.', 'Must Have', '8', 'Done'],
              ['PB-15', 'Ekspansi Modul', 'Sebagai pemilik toko, saya ingin 6 modul ERP lainnya diaktifkan secara bertahap.', 'Could Have', '21', 'Backlog'],
            ],
            [700, 1250, 3437, 1050, 600, 900],
            [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER]
          ),

          // ---------------- 2.4 SPRINT BACKLOG ----------------
          subHeading('2.4 Sprint Backlog'),
          partLabel('a. Penjelasan Materi'),
          bodyP(
            'Sprint Backlog adalah sekumpulan item prioritas tertinggi yang dipilih dari Product Backlog untuk dikerjakan dalam satu siklus Sprint tertentu (lazimnya berdurasi 1–4 minggu). Di dalamnya terdapat tujuan Sprint (Sprint Goal) dan daftar tugas teknis harian (task) agar progres pekerjaan mudah dipantau hingga tuntas.',
            { firstLineIndent: 567 }
          ),
          partLabel('b. Keterkaitan dengan Sistem ERP Toko Bells', true),
          bodyP(
            'Item PB-01 hingga PB-14 pada Toko Bells dipecah ke dalam 4 siklus Sprint mingguan yang terfokus, dimulai dari fondasi akses hingga pelaporan PDF resmi berstempel, sebagaimana dirinci pada Tabel 4.',
            { firstLineIndent: 567 }
          ),
          tableTitle('Tabel 4. Rincian Sprint Backlog (Sprint 1 s.d. Sprint 4)'),
          styledTable(
            ['Sprint', 'Sprint Goal', 'Tugas Utama (Task)', 'Status'],
            [
              ['Sprint 1', 'Fondasi akses, Launcher 7 modul & struktur GAS', '(1) Halaman Login (bells123), (2) Launcher 7 modul + pencarian cepat, (3) Modal viewer Kode GAS, (4) Fungsi setupPurchasingSheets() untuk 8 tab Google Sheets.', 'Selesai'],
              ['Sprint 2', 'Melengkapi Master Data & sinkronisasi Audit Trail', '(1) Seed 7 kategori, 17 sub-kategori, 34 produk, (2) Penyelarasan 7 kelompok pemasok (KLP001–007) dengan 9 log Audit Trail, (3) Penambahan kolom Email, Alamat, PIC, Termin, dan aksi Ubah/Hapus pada Data Pemasok.', 'Selesai'],
              ['Sprint 3', 'Dashboard KPI & siklus transaksi pengadaan', '(1) 4 kartu KPI & grafik area bulanan, (2) CRUD PO multi-item + PPN 11% + cetak PO, (3) CRUD Penerimaan Barang & Retur Pembelian, (4) Seed 12 PO, 10 Penerimaan, dan 5 Retur.', 'Selesai'],
              ['Sprint 4', '6 Laporan resmi multi-format & penyempurnaan UI', '(1) 6 laporan + kolom Alamat pada Laporan Pemasok, (2) Export CSV UTF-8 BOM & Cetak Laporan, (3) Unduh PDF otomatis TTD + stempel DISAHKAN, (4) Sinkronisasi ke template GAS & penghapusan tombol Laporan Word dari tampilan website.', 'Selesai'],
            ],
            [950, 1950, 4137, 900],
            [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER]
          ),

          // ---------------- 2.5 SPRINT REVIEW ----------------
          subHeading('2.5 Sprint Review'),
          partLabel('a. Penjelasan Materi'),
          bodyP(
            'Sprint Review adalah pertemuan demonstrasi di akhir setiap Sprint ketika tim menampilkan fitur yang telah selesai (Increment) kepada Product Owner atau pemangku kepentingan. Tujuannya adalah memperoleh umpan balik langsung agar kekurangan atau kebutuhan baru dapat segera diperbaiki sebelum proyek berlanjut.',
            { firstLineIndent: 567 }
          ),
          partLabel('b. Keterkaitan dengan Sistem ERP Toko Bells', true),
          bodyP(
            'Pada pengembangan sistem Toko Bells, setiap selesai Sprint dilakukan peninjauan langsung bersama pemilik toko. Masukan nyata dari sesi review inilah yang menghasilkan perbaikan Audit Trail, penambahan kolom Email & Alamat pada tabel Data Pemasok, serta fitur Unduh PDF berstempel resmi (Tabel 5).',
            { firstLineIndent: 567 }
          ),
          tableTitle('Tabel 5. Hasil Sprint Review Bersama Product Owner'),
          styledTable(
            ['Sprint', 'Hasil Demo (Increment)', 'Umpan Balik Product Owner (Toko Bells)', 'Keputusan'],
            [
              ['Sprint 1', 'Login, Launcher 7 modul, modal Kode GAS', 'Tampilan rapi dan mudah dipakai; kode GAS mudah disalin.', 'Diterima'],
              ['Sprint 2', 'Master Kelompok, Audit Trail, Data Pemasok, Produk', 'Ditemukan ketidakselarasan awal antara Kelompok Pemasok & Audit Trail, permintaan memperkaya isi data, penyesuaian tampilan Kelompok, serta penambahan kolom Email & Alamat pada tabel Data Pemasok. Seluruh revisi langsung diselesaikan.', 'Diterima (revisi selesai)'],
              ['Sprint 3', 'Dashboard KPI, PO, Penerimaan, Retur', 'Perhitungan subtotal, PPN 11%, dan total transaksi akurat; pratinjau cetak PO jelas.', 'Diterima'],
              ['Sprint 4', '6 Laporan Resmi (CSV, PDF berstempel, Cetak)', 'Diminta menambah Export CSV & Unduh PDF otomatis berisi TTD pemilik & stempel resmi, serta tidak menampilkan tombol Laporan Word di dalam website. Seluruh permintaan telah diterapkan.', 'Diterima'],
            ],
            [950, 1850, 3987, 1150],
            [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER]
          ),

          // ---------------- 2.6 SPRINT RETROSPECTIVE ----------------
          subHeading('2.6 Sprint Retrospective'),
          partLabel('a. Penjelasan Materi'),
          bodyP(
            'Sprint Retrospective adalah sesi evaluasi internal tim setelah Sprint Review selesai. Fokus utamanya adalah menilai dan memperbaiki proses kerja menggunakan tiga pertanyaan sederhana: apa yang sudah baik dan perlu dipertahankan (Continue), apa yang kurang efektif dan perlu dihentikan (Stop), serta langkah perbaikan baru apa yang akan diterapkan berikutnya (Start).',
            { firstLineIndent: 567 }
          ),
          partLabel('b. Keterkaitan dengan Sistem ERP Toko Bells', true),
          bodyP(
            'Hasil refleksi dari empat siklus Sprint pengembangan sistem Toko Bells dirangkum sebagai berikut:',
            { firstLineIndent: 567 }
          ),
          bulletP('Continue (Dipertahankan):', 'Demonstrasi rutin di akhir tiap sprint bersama pemilik toko membuat revisi tepat sasaran; sinkronisasi berkala antara tampilan web React dan template Google Apps Script menjaga kesamaan fitur; pemeriksaan build dan sintaks otomatis mencegah terjadinya error.'),
          bulletP('Stop (Dihentikan):', 'Menambahkan tombol atau fitur tambahan di dalam tampilan website apabila kebutuhannya hanya berupa dokumen laporan eksternal (contoh: tombol Laporan Word yang kemudian dihapus bersih dari tampilan website ERP).'),
          bulletP('Start (Mulai Diterapkan):', 'Menerapkan checklist konsistensi Form Input ↔ Kolom Tabel ↔ Laporan ↔ Export CSV/PDF sebelum sebuah User Story dinyatakan selesai, serta menyiapkan pengujian end-to-end langsung di Google Sheets pada Rilis 4.'),

          // ---------------- 2.7 AGILE DOCUMENTATION (LENGKAP + DIAGRAM + MANUAL BOOK) ----------------
          subHeading('2.7 Agile Documentation'),
          partLabel('a. Penjelasan Materi'),
          bodyP(
            'Agile Documentation adalah praktik menyusun dokumentasi teknis dan panduan pengguna secara ringkas, jelas, akurat, dan selalu selaras dengan kondisi sistem aktif (prinsip just enough documentation). Dokumentasi ini mencakup informasi penting yang dibutuhkan untuk pemeliharaan, instalasi, serta penggunaan sehari-hari—seperti arsitektur sistem, struktur basis data, diagram alur (flowchart), dan Manual Book.',
            { firstLineIndent: 567 }
          ),
          partLabel('b. Keterkaitan dengan Sistem ERP Toko Bells (Dokumentasi Sistem & Manual Book)', true),
          bodyP(
            'Berikut dokumentasi lengkap Sistem ERP Full Integrated — Modul Purchasing Toko Bells yang disusun langsung mengikuti kondisi sistem aktif:',
            { firstLineIndent: 567 }
          ),

          calloutBox('1) Arsitektur Sistem & Teknologi', [
            'Sistem dirancang dalam arsitektur dual-mode sehingga dapat dijalankan sebagai aplikasi web modern untuk demonstrasi maupun dipasang sebagai Google Apps Script Web App berbasis Google Sheets tanpa biaya sewa server bulanan.',
          ]),
          ...figureBlock(
            IMG_ARCH,
            'Gambar 3. Arsitektur Sistem ERP Purchasing Toko Bells & 8 Tab Google Sheets',
            'Keterhubungan antara antarmuka web AdminLTE 4, modul ekspor PDF/CSV berstempel, Google Apps Script, dan basis data.'
          ),
          tableTitle('Tabel 6. Arsitektur dan Teknologi Sistem ERP Toko Bells'),
          styledTable(
            ['Lapisan', 'Teknologi yang Digunakan', 'Peran dalam Sistem'],
            [
              ['Antarmuka Web (UI)', 'React 19, TypeScript, Tailwind CSS, Lucide Icons', 'Launcher 7 modul ERP & workspace Purchasing bergaya AdminLTE 4 yang responsif di laptop maupun ponsel.'],
              ['Pelaporan & Pengesahan', 'jsPDF, jspdf-autotable, HTML5 Canvas', 'Menghasilkan CSV UTF-8 BOM, pratinjau cetak kertas, serta PDF resmi bertanda tangan otomatis & stempel bulat biru DISAHKAN.'],
              ['Penyimpanan Mode Demo', 'Browser localStorage', 'Menyimpan perubahan data otomatis secara lokal selama pengujian di browser web.'],
              ['Backend & Cloud Database', 'Google Apps Script (Code.gs, Purchasing.gs, Index.html) + Google Sheets', 'Mode produksi berbasis 8 tab Google Sheets yang mudah dicadangkan dan diakses lintas perangkat.'],
            ],
            [1900, 2600, 3437]
          ),

          spacer(100),
          calloutBox('2) Struktur 8 Tab Basis Data Google Sheets', [
            'Seluruh tab di bawah ini dibuat secara otomatis ketika pengelola menjalankan fungsi setupPurchasingSheets() satu kali di editor Google Apps Script.',
          ]),
          tableTitle('Tabel 7. Struktur 8 Tab Basis Data Google Sheets'),
          styledTable(
            ['No.', 'Nama Tab Sheet', 'Kolom Utama (Header)', 'Fungsi'],
            [
              ['1', 'DB_Kelompok_Pemasok', 'ID, Kode, Nama_Kelompok, Status_Aktif, Dibuat_Oleh, Diubah_Oleh, Deskripsi', 'Master kelompok pemasok.'],
              ['2', 'DB_Audit_Kelompok', 'ID, Waktu, Pengguna, Aktivitas, Kode, Nama_Kelompok, Status, Keterangan', 'Log otomatis BUAT, UBAH, HAPUS.'],
              ['3', 'DB_Produk', 'ID, SKU, Nama_Produk, Kategori, Sub_Kategori, Satuan, Harga_Beli, Harga_Jual, Stok, Status', 'Katalog produk Toko Bells.'],
              ['4', 'DB_Pemasok', 'ID, Kode, Group_ID, Nama_Pemasok, PIC, Telepon, Email, Alamat, Termin_Bayar', 'Data lengkap pemasok.'],
              ['5', 'DB_PO', 'ID, No_PO, Tanggal, Supplier_ID, Nama_Pemasok, Items_JSON, PPN_11, Subtotal, Total_PPN, Grand_Total, Status, Tgl_Est_Kirim, Catatan', 'Dokumen Pesanan Pembelian.'],
              ['6', 'DB_Penerimaan', 'ID, No_Penerimaan, Tanggal, PO_ID, No_PO, Supplier_ID, Nama_Pemasok, Gudang, Penerima, Items_JSON, Total_Nilai, Catatan', 'Pencatatan barang masuk.'],
              ['7', 'DB_Retur', 'ID, No_Retur, Tanggal, Receipt_ID, No_Penerimaan, No_PO, Supplier_ID, Nama_Pemasok, Nama_Barang, Qty, Satuan, Harga_Satuan, Total_Retur, Alasan, Status', 'Pengembalian barang rusak.'],
              ['8', 'DB_Identitas', 'Key, Value', 'Profil toko pada kop dokumen.'],
            ],
            [500, 1750, 3837, 1850],
            [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT]
          ),

          spacer(100),
          calloutBox('3) Diagram Alur Proses Bisnis (Flowchart)', [
            'Alur operasional sistem dimulai dari proses Login, masuk ke Launcher 7 modul, memilih Modul Purchasing, mengelola master data beserta Audit Trail otomatis, menjalankan transaksi PO → Penerimaan → Retur, lalu menerbitkan 6 laporan resmi.',
          ]),
          ...figureBlock(
            IMG_FLOW,
            'Gambar 4. Flowchart Sistem ERP Modul Purchasing Toko Bells',
            'Alur end-to-end mulai dari proses Login hingga pelaporan resmi (CSV, Cetak, PDF berstempel) dan Logout.'
          ),

          calloutBox('4) Katalog Kategori dan Sub-Kategori Produk Toko Bells', [
            `Seluruh barang dagangan ${STORE_NAME} dikelompokkan dalam ${TOKO_BELLS_CATEGORIES.length} kategori utama dan ${totalSub} sub-kategori (total ${state.products.length} SKU produk awal).`,
          ]),
          tableTitle('Tabel 8. Katalog 7 Kategori dan 17 Sub-Kategori Produk Toko Bells'),
          styledTable(
            ['No.', 'Kategori Utama', 'Sub-Kategori Produk', 'Jumlah SKU'],
            TOKO_BELLS_CATEGORIES.map((c, idx) => [
              String(idx + 1),
              c.category,
              c.subcategories.join(', '),
              `${state.products.filter((p) => p.category === c.category).length} SKU`,
            ]),
            [550, 2200, 4087, 1100],
            [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER]
          ),

          spacer(100),
          calloutBox('5) Manual Book Penggunaan Sistem (Login hingga Deploy Google Apps Script)', [
            'Panduan langkah demi langkah berikut dirancang ramah pemula agar seluruh menu Sistem ERP Purchasing Toko Bells mudah dioperasikan.',
          ]),
          spacer(60),
          numStepP(1, 'Masuk ke Sistem (Login)', `Buka alamat aplikasi melalui browser (Chrome, Edge, atau Firefox). Masukkan Email Pengguna (${DEFAULT_USER_EMAIL}) dan Kata Sandi demo (bells123), lalu klik tombol Masuk ke Sistem.`),
          numStepP(2, 'Halaman Utama (Launcher 7 Modul)', 'Klik kartu Purchasing untuk masuk ke workspace pengadaan Toko Bells. Gunakan ikon kaca pembesar (atau tombol “/”) untuk mencari modul, tombol Kode GAS untuk menyalin kode Google Apps Script, atau ikon profil di pojok kanan atas untuk Keluar (Logout).'),
          numStepP(3, 'Dashboard KPI & Grafik Bulanan', 'Pantau 4 kartu ringkasan KPI (total Pemasok, Pesanan Pembelian, Penerimaan Barang, dan Retur Pembelian) serta grafik area tren pembelian bulanan. Gunakan sidebar kiri (atau ikon garis tiga ☰ di layar ponsel) untuk berpindah menu.'),
          numStepP(4, 'Master Kelompok Pemasok & Audit Trail', 'Buka Master → Kelompok pemasok. Klik + Tambah Kelompok untuk menambahkan data baru (kode, nama, deskripsi, dan status Aktif/Nonaktif). Gunakan tombol Ubah/Hapus dan filter status sesuai kebutuhan. Setiap perubahan otomatis masuk ke panel Audit Trail / Log History ber-badge warna BUAT (hijau), UBAH (kuning), atau HAPUS (merah).'),
          numStepP(5, 'Master Data Pemasok', 'Buka Master → Data pemasok. Tabel menampilkan 10 kolom lengkap: No., Kode, Nama Pemasok, Kelompok, PIC, Telepon, Email, Alamat, Termin, dan Aksi. Klik + Tambah Pemasok untuk menambah data atau gunakan tombol Ubah dan Hapus untuk mengelola pemasok.'),
          numStepP(6, 'Master Data Produk Toko Bells', 'Buka Master → Data produk. Saring 34 produk menggunakan filter 7 kategori atau ketik SKU/nama barang di kotak pencarian. Klik + Tambah Produk untuk menambah barang baru beserta harga beli, harga jual, dan stok.'),
          numStepP(7, 'Transaksi Pesanan Pembelian (P.O)', 'Buka Transaksi → Pesanan pembelian. Klik + Buat PO, pilih pemasok, tambahkan item barang, centang PPN 11% bila perlu (subtotal, PPN, dan Grand Total terhitung otomatis), pilih status (Draft, Dipesan, Parsial, Diterima, atau Lunas), lalu simpan. Klik Lihat / Cetak PO untuk mencetak dokumen resmi pesanan.'),
          numStepP(8, 'Transaksi Penerimaan Barang', 'Buka Transaksi → Penerimaan barang. Klik + Catat Penerimaan, pilih nomor PO yang barangnya tiba, sesuaikan kuantitas yang diterima (mendukung penuh maupun parsial), isi nama gudang dan penerima, lalu klik Simpan.'),
          numStepP(9, 'Transaksi Retur Pembelian', 'Buka Transaksi → Retur pembelian. Klik + Buat Retur, pilih pemasok atau referensi nomor penerimaan, isi nama barang, jumlah retur, harga satuan, alasan kerusakan/ketidaksesuaian, dan status (Diproses atau Selesai).'),
          numStepP(10, 'Enam Laporan Resmi (CSV, PDF & Cetak)', 'Buka menu Laporan dan pilih salah satu dari 6 laporan: Laporan Data Pemasok, PO per-Periode, PO per-Pemasok, Penerimaan per-Periode, Penerimaan per-Pemasok, atau Retur per-Periode. Atur filter tanggal/pemasok, lalu pilih: (a) Export CSV (hijau) untuk file Excel UTF-8 BOM, (b) Unduh PDF (merah) untuk PDF resmi ber-kop Toko Bells lengkap dengan tanda tangan otomatis pemilik toko dan stempel bulat biru DISAHKAN, atau (c) Cetak Laporan (biru) untuk pratinjau cetak kertas.'),
          numStepP(11, 'Pengaturan Identitas & Logout', 'Buka Pengaturan → Identitas perusahaan untuk mengubah Nama Toko, Nama Pemilik, Alamat, Telepon, Email, NPWP, Kepala Pembelian, serta catatan kaki PO, lalu klik Simpan Identitas. Setelah selesai, klik tombol merah Keluar di kanan atas.'),
          numStepP(12, 'Deploy ke Google Apps Script', 'Buat Google Sheets baru di Google Drive → buka Extensions → Apps Script → pada aplikasi web klik Kode GAS lalu salin ketiga file: Code.gs (isi spreadsheetId Anda), Purchasing.gs, dan Index.html → simpan (Ctrl+S) → jalankan fungsi setupPurchasingSheets() sekali untuk membuat 8 tab otomatis → klik Deploy → New deployment → Web app → izinkan akses akun Google Anda → buka tautan Web App aktif.'),

          // ---------------- 2.8 FINAL PROJECT REPORT ----------------
          subHeading('2.8 Final Project Report'),
          partLabel('a. Penjelasan Materi'),
          bodyP(
            'Final Project Report adalah laporan akhir menyeluruh yang merangkum keseluruhan perjalanan proyek dari perumusan visi hingga evaluasi hasil, meliputi capaian terhadap Product Roadmap, rekapitulasi hasil kerja nyata, hasil pengujian fungsional (testing), serta evaluasi risiko sebagai pertanggungjawaban resmi.',
            { firstLineIndent: 567 }
          ),
          partLabel('b. Keterkaitan dengan Sistem ERP Toko Bells', true),
          bodyP(
            `Pelaksanaan Sprint 1 hingga Sprint 4 berhasil menuntaskan 100% kebutuhan Modul Purchasing (PB-01 s.d. PB-14; 73 Story Points). Seluruh data aktif yang terverifikasi pada sistem dirangkum pada Tabel 9, dan hasil pengujian fungsional menggunakan metode Black-Box Testing (12/12 valid) tercantum pada Tabel 10.`,
            { firstLineIndent: 567 }
          ),
          tableTitle(`Tabel 9. Rekapitulasi Data Aktif Sistem ERP Purchasing ${STORE_NAME}`),
          styledTable(
            ['Komponen Data', 'Jumlah / Nilai', 'Rincian'],
            [
              ['Kelompok Pemasok', `${state.groups.length} kelompok`, 'KLP001–KLP007 (seluruhnya berstatus Aktif)'],
              ['Audit Trail Kelompok', `${state.groupLogs.length} catatan`, `Riwayat BUAT & UBAH otomatis oleh ${DEFAULT_USER_EMAIL}`],
              ['Data Pemasok', `${state.suppliers.length} pemasok`, 'SUP-001–SUP-010 (termin COD, NET 7, NET 14, NET 30)'],
              ['Data Produk', `${state.products.length} SKU`, `${TOKO_BELLS_CATEGORIES.length} kategori, ${totalSub} sub-kategori, total stok ${totalStock.toLocaleString('id-ID')} unit`],
              ['Pesanan Pembelian (PO)', `${state.pos.length} dokumen`, `Total ${formatRupiah(poSum)} (${poStatusCount})`],
              ['Penerimaan Barang', `${state.receipts.length} dokumen`, `Total nilai diterima ${formatRupiah(rcSum)}`],
              ['Retur Pembelian', `${state.returns.length} dokumen`, `Total nilai retur ${formatRupiah(rtSum)}`],
              ['Laporan Resmi', '6 jenis laporan', 'Export CSV, Unduh PDF (TTD + Stempel), dan Cetak Laporan'],
            ],
            [2200, 1900, 3837]
          ),

          tableTitle('Tabel 10. Hasil Pengujian Fungsional (Black-Box Testing)'),
          styledTable(
            ['No.', 'Fitur yang Diuji', 'Hasil yang Diharapkan', 'Status'],
            [
              ['1', 'Login & Logout', 'Menolak sandi salah; sandi bells123 membuka Launcher; Logout mengakhiri sesi.', 'Valid'],
              ['2', 'Launcher 7 Modul & Pencarian', 'Seluruh 7 modul tampil; pencarian menyaring modul; klik Purchasing membuka workspace.', 'Valid'],
              ['3', 'Dashboard KPI & Grafik', '4 kartu KPI dan grafik area bulanan tampil akurat mengikuti data transaksi.', 'Valid'],
              ['4', 'CRUD Kelompok Pemasok', 'Tambah, ubah, hapus, deskripsi, filter status, dan jumlah pemasok berjalan akurat.', 'Valid'],
              ['5', 'Audit Trail Otomatis', 'Setiap tambah/ubah/hapus kelompok otomatis tercatat lengkap dengan badge aktivitas.', 'Valid'],
              ['6', 'CRUD Data Pemasok', 'Tabel menampilkan 10 kolom (termasuk Email & Alamat); form tambah/ubah & hapus berfungsi.', 'Valid'],
              ['7', 'Master Produk 7 Kategori', '34 produk tersaring sesuai 7 kategori dan kata kunci SKU/nama barang.', 'Valid'],
              ['8', 'Transaksi PO & PPN 11%', 'Subtotal, PPN 11%, dan Grand Total akurat; pratinjau cetak dokumen PO berfungsi.', 'Valid'],
              ['9', 'Penerimaan Barang', 'Mencatat barang masuk penuh maupun parsial merujuk nomor PO.', 'Valid'],
              ['10', 'Retur Pembelian', 'Nilai retur terhitung otomatis; alasan dan status Diproses/Selesai tersimpan rapi.', 'Valid'],
              ['11', 'Export CSV & Cetak Laporan', 'CSV UTF-8 rapi di Excel; pratinjau cetak memuat area TTD pemilik toko.', 'Valid'],
              ['12', 'Unduh PDF Resmi & Stempel', 'PDF otomatis berisi kop Toko Bells, tabel rapi, TTD otomatis, dan stempel DISAHKAN.', 'Valid'],
            ],
            [550, 2100, 4437, 850],
            [AlignmentType.CENTER, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.CENTER]
          ),

          pageBreak(),

          // =========================================================
          // BAB III — PENUTUP
          // =========================================================
          ...babHeading('III', 'PENUTUP'),
          subHeading('3.1 Kesimpulan'),
          numStepP(1, 'Penyajian Berpasangan Mempermudah Pemahaman', 'Dengan memaparkan penjelasan teori setiap poin Agile Scrum lalu langsung mengaitkannya dengan Sistem ERP Purchasing Toko Bells, terlihat jelas bagaimana Product Vision, Product Roadmap, Product Backlog, Sprint Backlog, Sprint Review, Sprint Retrospective, Agile Documentation, dan Final Project Report saling bekerja sama secara nyata.'),
          numStepP(2, 'Keberhasilan Implementasi Sistem', `Seluruh cakupan Modul Purchasing untuk ${STORE_NAME} (73 Story Points) telah selesai dibangun, mencakup keamanan Login, Launcher 7 modul, Master Data lengkap beserta Audit Trail otomatis, siklus transaksi PO–Penerimaan–Retur, serta 6 laporan resmi multi-format (Export CSV, Cetak, dan Unduh PDF ber-TTD serta stempel bulat biru DISAHKAN).`),
          numStepP(3, 'Kesiapan Operasional & Pengujian', 'Seluruh 12 skenario Black-Box Testing dinyatakan valid (100% sesuai) dan sistem dilengkapi paket kode Google Apps Script (Code.gs, Purchasing.gs, Index.html) yang siap dihubungkan ke 8 tab Google Sheets.'),

          subHeading('3.2 Saran'),
          bulletP('', 'Segera lakukan deployment ke Google Apps Script untuk operasional harian Toko Bells agar seluruh data tersimpan aman di cloud Google Sheets dan dapat diakses dari berbagai perangkat.'),
          bulletP('', 'Prioritaskan pengembangan Modul Inventory pada Rilis 4 agar stok produk otomatis bertambah saat Penerimaan Barang dicatat dan berkurang saat Retur Pembelian dilakukan.'),
          bulletP('', 'Tambahkan fitur pengiriman dokumen PO otomatis melalui email (GmailApp) kepada pemasok serta lakukan pencadangan (backup) file Google Sheets secara berkala setiap akhir bulan.'),

          spacer(360),

          // =========================================================
          // DAFTAR PUSTAKA
          // =========================================================
          majorHeading('DAFTAR PUSTAKA'),
          richP(
            [
              { text: 'AdminLTE. (2024). ' },
              { text: 'AdminLTE v4 Documentation & Layout Guidelines', italics: true },
              { text: '. Diakses dari https://adminlte.io/themes/v4/' },
            ],
            { leftIndent: 567, hanging: 567, spaceAfter: 100, line: 340 }
          ),
          richP(
            [
              { text: 'Google Developers. (2025). ' },
              { text: 'Google Apps Script Web Apps & HTML Service Guide', italics: true },
              { text: '. Diakses dari https://developers.google.com/apps-script' },
            ],
            { leftIndent: 567, hanging: 567, spaceAfter: 100, line: 340 }
          ),
          richP(
            [
              { text: 'Google Workspace. (2025). ' },
              { text: 'Spreadsheet Service Reference (SpreadsheetApp)', italics: true },
              { text: '. Diakses dari https://developers.google.com/apps-script/reference/spreadsheet' },
            ],
            { leftIndent: 567, hanging: 567, spaceAfter: 100, line: 340 }
          ),
          richP(
            [
              { text: 'Monk, E. F., & Wagner, B. J. (2013). ' },
              { text: 'Concepts in Enterprise Resource Planning (4th ed.)', italics: true },
              { text: '. Boston: Cengage Learning.' },
            ],
            { leftIndent: 567, hanging: 567, spaceAfter: 100, line: 340 }
          ),
          richP(
            [
              { text: 'Parallax. (2024). ' },
              { text: 'jsPDF & jsPDF-AutoTable Documentation', italics: true },
              { text: '. Diakses dari https://github.com/parallax/jsPDF' },
            ],
            { leftIndent: 567, hanging: 567, spaceAfter: 100, line: 340 }
          ),
          richP(
            [
              { text: 'Pressman, R. S., & Maxim, B. R. (2020). ' },
              { text: 'Software Engineering: A Practitioner’s Approach (9th ed.)', italics: true },
              { text: '. New York: McGraw-Hill Education.' },
            ],
            { leftIndent: 567, hanging: 567, spaceAfter: 100, line: 340 }
          ),
          richP(
            [
              { text: 'Rosa, A. S., & Shalahuddin, M. (2018). ' },
              { text: 'Rekayasa Perangkat Lunak Terstruktur dan Berorientasi Objek', italics: true },
              { text: '. Bandung: Informatika.' },
            ],
            { leftIndent: 567, hanging: 567, spaceAfter: 100, line: 340 }
          ),
          richP(
            [
              { text: 'Schwaber, K., & Sutherland, J. (2020). ' },
              { text: 'The Scrum Guide: The Definitive Guide to Scrum', italics: true },
              { text: '. Diakses dari https://scrumguides.org/' },
            ],
            { leftIndent: 567, hanging: 567, spaceAfter: 100, line: 340 }
          ),
        ],
      },
    ],
  });

  const outPath = path.join(ROOT, 'public', 'Laporan_Akhir_Agile_Scrum_Toko_Bells.docx');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  const stats = fs.statSync(outPath);
  console.log(`Generated: ${outPath} (${stats.size} bytes)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
