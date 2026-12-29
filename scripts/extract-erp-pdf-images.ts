import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import crypto from 'crypto';

const PDF_PATH = path.resolve(
  process.cwd(),
  'public/assets/aistudio/Laporan_Akhir_ERP_Purchasing_Toko_Bells_Aulia_Miftah_d706636f.pdf'
);
const OUT_DIR = path.resolve(process.cwd(), 'scripts/erp_pdf_assets');

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const f of fs.readdirSync(OUT_DIR)) {
  fs.unlinkSync(path.join(OUT_DIR, f));
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width: number, height: number, raw: Buffer, colorType: 2 | 0 | 6): Buffer {
  const bpp = colorType === 6 ? 4 : colorType === 2 ? 3 : 1;
  const stride = width * bpp;
  const filtered = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    filtered[y * (stride + 1)] = 0;
    raw.copy(filtered, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = colorType;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const idat = zlib.deflateSync(filtered, { level: 6 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function unfilterPngRow(
  data: Buffer,
  width: number,
  height: number,
  bpp: number
): Buffer<ArrayBuffer> {
  const stride = width * bpp;
  const out = Buffer.alloc(height * stride);
  let src = 0;
  for (let y = 0; y < height; y++) {
    const f = data[src++];
    const rowStart = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[rowStart + x - bpp] : 0;
      const b = y > 0 ? out[rowStart - stride + x] : 0;
      const c = y > 0 && x >= bpp ? out[rowStart - stride + x - bpp] : 0;
      let val = data[src++];
      if (f === 1) val = (val + a) & 0xff;
      else if (f === 2) val = (val + b) & 0xff;
      else if (f === 3) val = (val + ((a + b) >> 1)) & 0xff;
      else if (f === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        const pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        val = (val + pr) & 0xff;
      }
      out[rowStart + x] = val;
    }
  }
  return out;
}

const pdf = fs.readFileSync(PDF_PATH);
const pdfLatin = pdf.toString('latin1');

// Parse all indirect objects that are Image XObjects
const objRe = /(\d+)\s+0\s+obj\s*([\s\S]*?)stream\r?\n/g;
const seenHashes = new Set<string>();
const manifest: Array<{
  file: string;
  objNum: number;
  width: number;
  height: number;
  filter: string;
  bytes: number;
}> = [];

interface RawImageObj {
  objNum: number;
  dict: string;
  stream: Buffer;
  width: number;
  height: number;
  filter: string;
  colorSpace: string;
  bpc: number;
  smaskRef: number | null;
  predictor: number;
}

const images = new Map<number, RawImageObj>();

let m: RegExpExecArray | null;
while ((m = objRe.exec(pdfLatin)) !== null) {
  const objNum = Number(m[1]);
  const dict = m[2];
  if (!/\/Subtype\s*\/Image\b/.test(dict)) continue;

  const streamStart = m.index + m[0].length;
  const endMarker = pdf.indexOf(Buffer.from('endstream'), streamStart);
  if (endMarker === -1) continue;

  let streamEnd = endMarker;
  while (
    streamEnd > streamStart &&
    (pdf[streamEnd - 1] === 0x0a || pdf[streamEnd - 1] === 0x0d)
  ) {
    streamEnd--;
  }

  const lenMatch = dict.match(/\/Length\s+(\d+)\b/);
  const stream = lenMatch
    ? pdf.subarray(streamStart, Math.min(streamStart + Number(lenMatch[1]), endMarker))
    : pdf.subarray(streamStart, streamEnd);

  const wMatch = dict.match(/\/Width\s+(\d+)/);
  const hMatch = dict.match(/\/Height\s+(\d+)/);
  if (!wMatch || !hMatch) continue;

  const width = Number(wMatch[1]);
  const height = Number(hMatch[1]);
  const bpcMatch = dict.match(/\/BitsPerComponent\s+(\d+)/);
  const bpc = bpcMatch ? Number(bpcMatch[1]) : 8;
  const smaskMatch = dict.match(/\/SMask\s+(\d+)\s+0\s+R/);
  const smaskRef = smaskMatch ? Number(smaskMatch[1]) : null;
  const predMatch = dict.match(/\/Predictor\s+(\d+)/);
  const predictor = predMatch ? Number(predMatch[1]) : 1;

  let filter = 'Raw';
  if (/\/DCTDecode\b/.test(dict)) filter = 'DCTDecode';
  else if (/\/FlateDecode\b/.test(dict)) filter = 'FlateDecode';
  else if (/\/JPXDecode\b/.test(dict)) filter = 'JPXDecode';

  let colorSpace = 'RGB';
  if (/\/DeviceGray\b/.test(dict)) colorSpace = 'Gray';
  else if (/\/DeviceCMYK\b/.test(dict)) colorSpace = 'CMYK';
  else if (/\/Indexed\b/.test(dict)) colorSpace = 'Indexed';

  images.set(objNum, {
    objNum,
    dict,
    stream: Buffer.from(stream),
    width,
    height,
    filter,
    colorSpace,
    bpc,
    smaskRef,
    predictor,
  });
}

// Track which object numbers are SMasks so we don't export masks as standalone images
const smaskSet = new Set<number>();
for (const img of images.values()) {
  if (img.smaskRef) smaskSet.add(img.smaskRef);
}

// Export in ascending object order, skipping tiny masks / duplicate hashes
let idx = 0;
const sorted = Array.from(images.values()).sort((a, b) => a.objNum - b.objNum);
for (const img of sorted) {
  if (smaskSet.has(img.objNum)) continue;
  if (img.width < 60 || img.height < 60) continue;

  const hash = crypto
    .createHash('sha1')
    .update(`${img.width}x${img.height}:${img.filter}:`)
    .update(img.stream)
    .digest('hex');
  if (seenHashes.has(hash)) continue;
  seenHashes.add(hash);

  try {
    if (img.filter === 'DCTDecode') {
      idx++;
      const fname = `img_${String(idx).padStart(2, '0')}.jpg`;
      fs.writeFileSync(path.join(OUT_DIR, fname), img.stream);
      manifest.push({
        file: fname,
        objNum: img.objNum,
        width: img.width,
        height: img.height,
        filter: img.filter,
        bytes: img.stream.length,
      });
    } else if (img.filter === 'FlateDecode' && img.bpc === 8) {
      let raw: Buffer = Buffer.from(zlib.inflateSync(img.stream));
      const bpp = img.colorSpace === 'Gray' ? 1 : img.colorSpace === 'RGB' ? 3 : 0;
      if (bpp === 0) {
        console.log(`Skipping unsupported colorspace ${img.colorSpace} obj ${img.objNum}`);
        continue;
      }
      if (img.predictor >= 10 && raw.length === img.height * (img.width * bpp + 1)) {
        raw = unfilterPngRow(raw, img.width, img.height, bpp);
      }

      // Check SMask alpha
      let pngBuf: Buffer;
      if (img.smaskRef && images.has(img.smaskRef) && bpp === 3) {
        const mask = images.get(img.smaskRef)!;
        if (mask.filter === 'FlateDecode' && mask.width === img.width && mask.height === img.height) {
          let mRaw: Buffer = Buffer.from(zlib.inflateSync(mask.stream));
          if (mask.predictor >= 10 && mRaw.length === mask.height * (mask.width + 1)) {
            mRaw = unfilterPngRow(mRaw, mask.width, mask.height, 1);
          }
          if (mRaw.length >= img.width * img.height && raw.length >= img.width * img.height * 3) {
            const rgba = Buffer.alloc(img.width * img.height * 4);
            for (let p = 0; p < img.width * img.height; p++) {
              rgba[p * 4] = raw[p * 3];
              rgba[p * 4 + 1] = raw[p * 3 + 1];
              rgba[p * 4 + 2] = raw[p * 3 + 2];
              rgba[p * 4 + 3] = mRaw[p];
            }
            pngBuf = encodePng(img.width, img.height, rgba, 6);
          } else {
            pngBuf = encodePng(img.width, img.height, raw, 2);
          }
        } else {
          pngBuf = encodePng(img.width, img.height, raw, 2);
        }
      } else {
        const expected = img.width * img.height * bpp;
        if (raw.length < expected) {
          console.log(`Skipping short Flate stream obj ${img.objNum}: ${raw.length} < ${expected}`);
          continue;
        }
        pngBuf = encodePng(img.width, img.height, raw.subarray(0, expected), bpp === 1 ? 0 : 2);
      }

      idx++;
      const fname = `img_${String(idx).padStart(2, '0')}.png`;
      fs.writeFileSync(path.join(OUT_DIR, fname), pngBuf);
      manifest.push({
        file: fname,
        objNum: img.objNum,
        width: img.width,
        height: img.height,
        filter: img.filter,
        bytes: pngBuf.length,
      });
    } else {
      console.log(`Skipping obj ${img.objNum}: filter=${img.filter}, cs=${img.colorSpace}, ${img.width}x${img.height}`);
    }
  } catch (err) {
    console.log(`Failed obj ${img.objNum}:`, (err as Error).message);
  }
}

console.log(`Extracted ${manifest.length} unique images into ${OUT_DIR}:`);
for (const item of manifest) {
  console.log(
    `  ${item.file} | obj ${item.objNum} | ${item.width}x${item.height} | ${item.filter} | ${(item.bytes / 1024).toFixed(1)} KB`
  );
}
