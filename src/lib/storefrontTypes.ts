import { Timestamp } from 'firebase/firestore';
import { INITIAL_PURCHASING_STATE } from '../data/purchasingTypes';

import storeHeroPinkImg from '../assets/images/store_hero_pink_1798528219688.jpg';
import prodScrunchieImg from '../assets/images/prod_scrunchie_satin_1798528689823.jpg';
import prodIkatRambutImg from '../assets/images/prod_ikat_rambut_1798528688797.jpg';
import prodJepitJedaiImg from '../assets/images/prod_jepit_jedai_1798528689895.jpg';
import prodBandoSirkamImg from '../assets/images/prod_bando_sirkam_1798528690807.jpg';
import prodPulpenPensilImg from '../assets/images/prod_pulpen_pensil_1798528691590.jpg';
import prodBinderNotesImg from '../assets/images/prod_binder_notes_1798528691571.jpg';
import prodKotakPensilImg from '../assets/images/prod_kotak_pensil_1798528692794.jpg';
import prodGantunganTasImg from '../assets/images/prod_gantungan_tas_1798528693134.jpg';
import prodBalonDekorImg from '../assets/images/prod_balon_dekor_1798528694073.jpg';
import prodPiringConfettiImg from '../assets/images/prod_piring_confetti_1798528717253.jpg';
import prodLilinTopperImg from '../assets/images/prod_lilin_topper_1798528719063.jpg';
import prodKotakKadoImg from '../assets/images/prod_kotak_kado_1798528719456.jpg';
import prodBungkusPitaImg from '../assets/images/prod_bungkus_pita_1798528719661.jpg';
import prodTumblerStainlessImg from '../assets/images/prod_tumbler_stainless_1798528718653.jpg';
import prodTumblerSedotanImg from '../assets/images/prod_tumbler_sedotan_1798528721824.jpg';
import prodMainanBalokImg from '../assets/images/prod_mainan_balok_1798528721451.jpg';
import prodBonekaPlushImg from '../assets/images/prod_boneka_plush_1798528722738.jpg';
import prodPuzzleKayuImg from '../assets/images/prod_puzzle_kayu_1798528722825.jpg';
import prodSheetMaskImg from '../assets/images/prod_sheet_mask_1798528752586.jpg';
import prodLipBalmImg from '../assets/images/prod_lip_balm_1798528752071.jpg';
import prodMicellarWaterImg from '../assets/images/prod_micellar_water_1798528751215.jpg';
import prodSunscreenGelImg from '../assets/images/prod_sunscreen_gel_1798528752179.jpg';

export type OrderStatus =
  | 'Menunggu Pembayaran'
  | 'Diproses'
  | 'Dikirim'
  | 'Selesai'
  | 'Dibatalkan';

export type PaymentMethod = 'Transfer Bank' | 'QRIS' | 'COD';
export type DeliveryMethod = 'Kirim ke Rumah' | 'Ambil di Toko';

export interface CloudProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  subcategory: string;
  unit: string;
  sellPrice: number;
  stock: number;
  status: 'Aktif' | 'Nonaktif';
  description?: string;
  imageUrl?: string;
  lastOrderId?: string;
  updatedAt?: Timestamp | null;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  role: 'customer' | 'admin';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CloudOrder {
  id: string;
  orderNumber: string;
  buyerUid: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  postalCode?: string;
  paymentMethod: PaymentMethod;
  deliveryMethod?: DeliveryMethod;
  distanceKm?: number;
  pickupSchedule?: string;
  voucherCode?: string;
  discountAmount?: number;
  notes?: string;
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  itemCount: number;
  status: OrderStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CloudOrderItem {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  unit: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
}

export interface CloudAuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  entity: string;
  entityId: string;
  summary: string;
  createdAt?: Timestamp | null;
}

export interface CartEntry {
  product: CloudProduct;
  qty: number;
}

export const STORE_HERO_IMAGE = storeHeroPinkImg;

export const TOKO_BELLS_STORE = {
  name: 'Toko Bells',
  owner: 'Aulia Miftah Az-Zahra',
  address: 'Belimbing, Kosambi, Kabupaten Tangerang, Banten 15212',
  shortArea: 'Belimbing, Kosambi',
  hours: 'Setiap hari · 09.00 – 20.00 WIB',
  phone: '0812-3456-7890',
  lat: -6.0858224,
  lng: 106.6776374,
  mapsUrl:
    'https://www.google.com/maps/dir//TokoBells,+Belimbing,+Kosambi,+Tangerang+Regency,+Banten+15212/@-6.1374464,106.6991616,12z/data=!4m8!4m7!1m0!1m5!1m1!1s0x2e6a03790e30e0b9:0xf31cd93ee01a1e7d!2m2!1d106.6776374!2d-6.0858224?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D',
};

/** Exact product ID -> matching studio photo */
const PRODUCT_IMAGE_BY_ID: Record<string, string> = {
  'prd-1': prodScrunchieImg,
  'prd-2': prodScrunchieImg,
  'prd-3': prodIkatRambutImg,
  'prd-4': prodIkatRambutImg,
  'prd-5': prodJepitJedaiImg,
  'prd-6': prodJepitJedaiImg,
  'prd-7': prodBandoSirkamImg,
  'prd-8': prodBandoSirkamImg,
  'prd-9': prodPulpenPensilImg,
  'prd-10': prodPulpenPensilImg,
  'prd-11': prodBinderNotesImg,
  'prd-12': prodBinderNotesImg,
  'prd-13': prodKotakPensilImg,
  'prd-14': prodGantunganTasImg,
  'prd-15': prodBalonDekorImg,
  'prd-16': prodBalonDekorImg,
  'prd-17': prodPiringConfettiImg,
  'prd-18': prodPiringConfettiImg,
  'prd-19': prodLilinTopperImg,
  'prd-20': prodKotakKadoImg,
  'prd-21': prodKotakKadoImg,
  'prd-22': prodBungkusPitaImg,
  'prd-23': prodBungkusPitaImg,
  'prd-24': prodBungkusPitaImg,
  'prd-25': prodTumblerStainlessImg,
  'prd-26': prodTumblerSedotanImg,
  'prd-27': prodTumblerSedotanImg,
  'prd-28': prodMainanBalokImg,
  'prd-29': prodBonekaPlushImg,
  'prd-30': prodPuzzleKayuImg,
  'prd-31': prodSheetMaskImg,
  'prd-32': prodLipBalmImg,
  'prd-33': prodMicellarWaterImg,
  'prd-34': prodSunscreenGelImg,
};

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  'Aksesori rambut': prodScrunchieImg,
  'Perlengkapan sekolah': prodPulpenPensilImg,
  'Perlengkapan ulang tahun': prodBalonDekorImg,
  'Perlengkapan kado': prodKotakKadoImg,
  Tumbler: prodTumblerStainlessImg,
  Mainan: prodBonekaPlushImg,
  Skincare: prodSheetMaskImg,
};

export function getCategoryImage(category: string): string {
  return CATEGORY_IMAGE_MAP[category] || STORE_HERO_IMAGE;
}

/** Matches photo to the exact product name & ID (handles renamed/new ERP products gracefully). */
export function getProductImage(
  product: Pick<CloudProduct, 'id' | 'name' | 'category' | 'imageUrl'>
): string {
  if (product.imageUrl && product.imageUrl.trim()) {
    return product.imageUrl.trim();
  }
  if (PRODUCT_IMAGE_BY_ID[product.id]) {
    return PRODUCT_IMAGE_BY_ID[product.id];
  }
  const n = product.name.toLowerCase();
  if (n.includes('scrunchie') || n.includes('pita velvet') || n.includes('kuncir')) return prodScrunchieImg;
  if (n.includes('karet') || n.includes('spiral') || n.includes('donat')) return prodIkatRambutImg;
  if (n.includes('jedai') || n.includes('jepit') || n.includes('bebek')) return prodJepitJedaiImg;
  if (n.includes('bando') || n.includes('sirkam')) return prodBandoSirkamImg;
  if (n.includes('pulpen') || n.includes('pensil mekanik') || n.includes('penghapus')) return prodPulpenPensilImg;
  if (n.includes('binder') || n.includes('catatan') || n.includes('sticky')) return prodBinderNotesImg;
  if (n.includes('kotak pensil')) return prodKotakPensilImg;
  if (n.includes('gantungan') && n.includes('tas')) return prodGantunganTasImg;
  if (n.includes('balon') || n.includes('tirai') || n.includes('backdrop')) return prodBalonDekorImg;
  if (n.includes('piring') || n.includes('topi') || n.includes('confetti')) return prodPiringConfettiImg;
  if (n.includes('lilin') || n.includes('topper')) return prodLilinTopperImg;
  if (n.includes('hardbox') || n.includes('kotak kado')) return prodKotakKadoImg;
  if (n.includes('kertas') || n.includes('bungkus') || n.includes('paper bag') || n.includes('pita satin')) return prodBungkusPitaImg;
  if (n.includes('stainless') || n.includes('insulated')) return prodTumblerStainlessImg;
  if (n.includes('sedotan') || n.includes('strap') || n.includes('tumbler')) return prodTumblerSedotanImg;
  if (n.includes('blok') || n.includes('susun')) return prodMainanBalokImg;
  if (n.includes('boneka') || n.includes('plush')) return prodBonekaPlushImg;
  if (n.includes('puzzle')) return prodPuzzleKayuImg;
  if (n.includes('sheet mask') || n.includes('mask')) return prodSheetMaskImg;
  if (n.includes('lip balm')) return prodLipBalmImg;
  if (n.includes('micellar')) return prodMicellarWaterImg;
  if (n.includes('sunscreen')) return prodSunscreenGelImg;
  return getCategoryImage(product.category);
}

const PRODUCT_DESCRIPTIONS: Record<string, string> = {
  'prd-1': 'Scrunchie berbahan satin halus yang lembut di rambut, tidak mudah meninggalkan bekas ikatan, dan manis untuk dipakai harian.',
  'prd-2': 'Kunciran dengan aksen pita velvet lembut yang membuat tampilan rambut langsung rapi, anggun, dan menggemaskan.',
  'prd-3': 'Satu pack isi 50 karet rambut elastis warna pastel khas Jepang. Awet, lentur, dan cocok untuk kepang atau kuncir anak.',
  'prd-4': 'Set ikat rambut model spiral donat anti-patah dan tahan air, nyaman dipakai saat beraktivitas maupun santai.',
  'prd-5': 'Jedai cengkeram kuat dengan hiasan mutiara pastel berkilau lembut. Cocok untuk rambut tipis hingga tebal.',
  'prd-6': 'Set jepit bebek akrilik ala Korea dengan warna manis yang mudah dipadukan dengan outfit kasual hingga pesta.',
  'prd-7': 'Bando kain motif polkadot lembut dengan simpul pita manis, ringan dipakai seharian tanpa membuat kepala sakit.',
  'prd-8': 'Sirkam hias bunga mini detail cantik untuk sanggul rendah, half-updo, atau acara spesial.',
  'prd-9': 'Set 6 pulpen gel tinta lancar warna pastel yang nyaman digenggam untuk mencatat pelajaran dan journaling.',
  'prd-10': 'Paket lengkap pensil mekanik desain estetik dan penghapus lembut bebas debu untuk kebutuhan sekolah & kantor.',
  'prd-11': 'Binder ukuran A5 isi kertas kotak-kotak (grid) halus yang cocok untuk catatan rapi, bujo, dan planner harian.',
  'prd-12': 'Sticky notes 4 warna pastel dengan daya rekat baik untuk pengingat tugas, pembatas buku, dan catatan kecil.',
  'prd-13': 'Kotak pensil kanvas berkapasitas lega dengan resleting kokoh, muat banyak pulpen, spidol, dan alat tulis.',
  'prd-14': 'Gantungan kunci akrilik karakter lucu dengan pengait emas rapi untuk menghias tas sekolah maupun tote bag.',
  'prd-15': 'Paket lengkap balon foil dan banner Happy Birthday bernuansa pastel untuk dekorasi ulang tahun instan di rumah.',
  'prd-16': 'Tirai foil metalik mengilap ukuran lebar sebagai latar foto pesta yang meriah dan mudah ditempel di dinding.',
  'prd-17': 'Set 10 piring kertas tepi scalloped & topi pesta polkadot lucu agar momen tiup lilin makin berkesan.',
  'prd-18': 'Tabung confetti popper warna-warni yang aman digunakan di dalam ruangan untuk memeriahkan kejutan ulang tahun.',
  'prd-19': 'Lilin ulir spiral berkilau lengkap dengan topper kue akrilik estetik untuk sentuhan akhir kue ulang tahun.',
  'prd-20': 'Kotak kado hardbox tebal dengan tutup magnet rapi, sangat pas untuk hadiah skincare, aksesori, atau tumbler.',
  'prd-21': 'Kotak kado bahan kraft lipat ukuran besar yang kokoh, ramah lingkungan, dan mudah dirakit tanpa lem.',
  'prd-22': 'Kertas kado motif floral lembut dengan ketebalan pas sehingga tidak mudah robek saat melipat sudut hadiah.',
  'prd-23': 'Tas kado paper bag cantik bertali pita satin yang praktis membawa hadiah tanpa perlu dibungkus rumit.',
  'prd-24': 'Roll pita satin lebar 2,5 cm bertekstur mengilap lengkap dengan kartu hang tag untuk menulis ucapan manis.',
  'prd-25': 'Tumbler stainless steel 500 ml double-wall yang menjaga minuman tetap dingin atau hangat lebih lama dan anti bocor.',
  'prd-26': 'Tumbler pastel berkapasitas besar 750 ml lengkap dengan sedotan, nyaman menemani belajar, kuliah, dan kerja.',
  'prd-27': 'Set ujung sedotan silikon food-grade higienis dan tali strap botol anyam yang memudahkan dibawa ke mana saja.',
  'prd-28': '120 pcs blok susun warna pastel untuk melatih kreativitas, fokus, dan motorik halus anak sambil bermain.',
  'prd-29': 'Gantungan kunci boneka plush mini berbulu lembut dengan pengait emas lucu, cocok jadi kado atau hiasan tas.',
  'prd-30': 'Papan puzzle kayu cat halus berisi huruf dan angka warna pastel untuk mengenalkan alfabet & berhitung sejak dini.',
  'prd-31': 'Sheet mask hydrating ekstrak aloe vera yang menenangkan dan melembapkan kulit wajah dalam 15 menit.',
  'prd-32': 'Lip balm aroma beri manis dengan pelembap lembut yang menjaga bibir tetap kenyal dan tampak segar alami.',
  'prd-33': 'Micellar water formula lembut 100 ml untuk mengangkat debu dan riasan ringan tanpa membuat kulit terasa kering.',
  'prd-34': 'Sunscreen gel ringan SPF 50+ 40 ml yang cepat meresap, tidak lengket, dan nyaman dipakai sebelum beraktivitas.',
};

export function getProductDescription(product: CloudProduct): string {
  if (product.description && product.description.trim()) {
    return product.description.trim();
  }
  return (
    PRODUCT_DESCRIPTIONS[product.id] ||
    `${product.name} pilihan Toko Bells kategori ${product.category} (${product.subcategory}), dikemas rapi dan siap dikirim maupun diambil langsung di toko.`
  );
}

/** Selected cute promo products (strikethrough original price -> authoritative sellPrice). */
const PROMO_ORIGINAL_PRICE_BY_ID: Record<string, { originalPrice: number; badge: string }> = {
  'prd-1': { originalPrice: 13000, badge: 'Hemat 23%' },
  'prd-5': { originalPrice: 19000, badge: 'Hemat 21%' },
  'prd-9': { originalPrice: 32000, badge: 'Hemat 22%' },
  'prd-13': { originalPrice: 36000, badge: 'Hemat 19%' },
  'prd-15': { originalPrice: 49000, badge: 'Hemat 20%' },
  'prd-20': { originalPrice: 38000, badge: 'Hemat 21%' },
  'prd-25': { originalPrice: 105000, badge: 'Hemat 19%' },
  'prd-26': { originalPrice: 79000, badge: 'Hemat 18%' },
  'prd-29': { originalPrice: 32000, badge: 'Hemat 22%' },
  'prd-31': { originalPrice: 18000, badge: 'Hemat 22%' },
  'prd-34': { originalPrice: 59000, badge: 'Hemat 17%' },
};

export function getProductPromo(
  product: Pick<CloudProduct, 'id' | 'sellPrice'>
): { originalPrice: number; badge: string } | null {
  const promo = PROMO_ORIGINAL_PRICE_BY_ID[product.id];
  if (!promo || promo.originalPrice <= product.sellPrice) return null;
  return promo;
}

/** Public storefront starter catalog (strictly omits wholesale buyPrice). */
export const PREVIEW_CATALOG_PRODUCTS: CloudProduct[] =
  INITIAL_PURCHASING_STATE.products
    .filter((p) => p.status === 'Aktif')
    .map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      category: p.category,
      subcategory: p.subcategory,
      unit: p.unit,
      sellPrice: p.sellPrice,
      stock: p.stock,
      status: p.status,
    }));

/** Distance-based shipping zones from Toko Bells (Belimbing, Kosambi, Kab. Tangerang) */
export interface ShippingZone {
  id: string;
  label: string;
  distanceKm: number;
  eta: string;
}

export const SHIPPING_ZONES: ShippingZone[] = [
  { id: 'kosambi-belimbing', label: 'Belimbing / Kosambi / Dadap / Salembaran', distanceKm: 3, eta: 'Same Day (2–4 jam)' },
  { id: 'teluknaga-soetta', label: 'Teluknaga / Pakuhaji / Area Soetta', distanceKm: 6, eta: 'Same Day' },
  { id: 'benda-kalideres', label: 'Benda / Batuceper / Kalideres', distanceKm: 8, eta: '1 hari' },
  { id: 'cengkareng-pik', label: 'Neglasari / Cengkareng / PIK', distanceKm: 11, eta: '1 hari' },
  { id: 'tng-kota', label: 'Kota Tangerang / Karawaci / Cipondoh', distanceKm: 14, eta: '1 hari' },
  { id: 'jkt-barat-utara', label: 'Jakarta Barat / Jakarta Utara lainnya', distanceKm: 18, eta: '1–2 hari' },
  { id: 'tangsel-bsd', label: 'Alam Sutera / BSD / Serpong', distanceKm: 21, eta: '1–2 hari' },
  { id: 'jkt-pussel', label: 'Jakarta Pusat / Jakarta Selatan / Bintaro', distanceKm: 27, eta: '1–2 hari' },
  { id: 'jkt-timur', label: 'Jakarta Timur', distanceKm: 32, eta: '2 hari' },
  { id: 'bks-dpk', label: 'Bekasi / Depok', distanceKm: 40, eta: '2–3 hari' },
  { id: 'bgr', label: 'Bogor & Sekitarnya', distanceKm: 58, eta: '2–3 hari' },
  { id: 'jawa', label: 'Luar Jabodetabek (Pulau Jawa)', distanceKm: 120, eta: '3–5 hari' },
  { id: 'luar-jawa', label: 'Luar Pulau Jawa', distanceKm: 450, eta: '4–7 hari' },
];

export const FREE_SHIPPING_THRESHOLD = 150000;

export function calcHaversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(1, Math.round(R * c));
}

export function getDistanceRate(distanceKm: number): number {
  const km = Math.max(0, Math.round(distanceKm));
  if (km <= 3) return 5000;
  if (km <= 7) return 9000;
  if (km <= 12) return 13000;
  if (km <= 20) return 18000;
  if (km <= 35) return 24000;
  if (km <= 60) return 30000;
  if (km <= 200) return 38000;
  return 48000;
}

export function getDistanceEta(distanceKm: number): string {
  if (distanceKm <= 5) return 'Same Day';
  if (distanceKm <= 15) return '1 hari';
  if (distanceKm <= 35) return '1–2 hari';
  if (distanceKm <= 60) return '2–3 hari';
  if (distanceKm <= 200) return '3–5 hari';
  return '4–7 hari';
}

export function calcShippingFee(
  subtotal: number,
  deliveryMethod: DeliveryMethod = 'Kirim ke Rumah',
  distanceKm = 5
): number {
  if (subtotal <= 0) return 0;
  if (deliveryMethod === 'Ambil di Toko') return 0;
  if (subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return getDistanceRate(distanceKm);
}

export interface PromoVoucher {
  code: string;
  title: string;
  subtitle: string;
  minSpend: number;
  type: 'fixed' | 'percent' | 'shipping';
  value: number; // rupiah for fixed/shipping, % for percent
  maxDiscount: number;
}

export const PROMO_VOUCHERS: PromoVoucher[] = [
  {
    code: 'BELLSMANIS',
    title: 'Potongan Rp 10.000',
    subtitle: 'Min. belanja Rp 50.000 untuk semua produk.',
    minSpend: 50000,
    type: 'fixed',
    value: 10000,
    maxDiscount: 10000,
  },
  {
    code: 'NEWBELLS',
    title: 'Diskon Pembeli Baru Rp 15.000',
    subtitle: 'Min. belanja Rp 60.000, langsung potong total!',
    minSpend: 60000,
    type: 'fixed',
    value: 15000,
    maxDiscount: 15000,
  },
  {
    code: 'KADOPINK',
    title: 'Diskon 10% s/d Rp 20.000',
    subtitle: 'Min. belanja Rp 75.000 untuk koleksi kado & pesta.',
    minSpend: 75000,
    type: 'percent',
    value: 10,
    maxDiscount: 20000,
  },
  {
    code: 'CANTIK15',
    title: 'Diskon 15% s/d Rp 25.000',
    subtitle: 'Min. belanja Rp 100.000 semua kategori Toko Bells.',
    minSpend: 100000,
    type: 'percent',
    value: 15,
    maxDiscount: 25000,
  },
  {
    code: 'ONGKIRFREE',
    title: 'Subsidi Ongkir s/d Rp 15.000',
    subtitle: 'Min. belanja Rp 80.000 khusus Kirim ke Rumah.',
    minSpend: 80000,
    type: 'shipping',
    value: 15000,
    maxDiscount: 15000,
  },
];

export interface VoucherEvaluation {
  valid: boolean;
  voucher: PromoVoucher | null;
  productDiscount: number;
  shippingDiscount: number;
  reason?: string;
}

export function evaluateVoucher(
  rawCode: string,
  subtotal: number,
  rawShippingFee: number,
  deliveryMethod: DeliveryMethod
): VoucherEvaluation {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, voucher: null, productDiscount: 0, shippingDiscount: 0 };
  }
  const voucher = PROMO_VOUCHERS.find((v) => v.code === code) || null;
  if (!voucher) {
    return {
      valid: false,
      voucher: null,
      productDiscount: 0,
      shippingDiscount: 0,
      reason: 'Kode voucher tidak ditemukan.',
    };
  }
  if (subtotal < voucher.minSpend) {
    return {
      valid: false,
      voucher,
      productDiscount: 0,
      shippingDiscount: 0,
      reason: `Minimal belanja Rp ${voucher.minSpend.toLocaleString('id-ID')} untuk memakai ${voucher.code}.`,
    };
  }
  if (voucher.type === 'shipping') {
    if (deliveryMethod === 'Ambil di Toko' || rawShippingFee <= 0) {
      return {
        valid: false,
        voucher,
        productDiscount: 0,
        shippingDiscount: 0,
        reason: 'Ongkir sudah gratis! Pilih voucher potongan harga lainnya.',
      };
    }
    return {
      valid: true,
      voucher,
      productDiscount: 0,
      shippingDiscount: Math.min(rawShippingFee, voucher.maxDiscount),
    };
  }
  if (voucher.type === 'percent') {
    const raw = Math.round((subtotal * voucher.value) / 100);
    return {
      valid: true,
      voucher,
      productDiscount: Math.min(raw, voucher.maxDiscount, subtotal),
      shippingDiscount: 0,
    };
  }
  return {
    valid: true,
    voucher,
    productDiscount: Math.min(voucher.value, voucher.maxDiscount, subtotal),
    shippingDiscount: 0,
  };
}

export const PICKUP_TIME_SLOTS = [
  'Hari ini · 13.00 – 16.00 WIB',
  'Hari ini · 16.00 – 20.00 WIB',
  'Besok · 09.00 – 13.00 WIB',
  'Besok · 13.00 – 16.00 WIB',
  'Besok · 16.00 – 20.00 WIB',
];

export const STORE_REVIEWS = [
  {
    name: 'Nabila R.',
    area: 'Kosambi, Kab. Tangerang',
    rating: 5,
    comment: 'Pesan scrunchie dan kotak kado online, terus ambil langsung ke toko. Gratis ongkir dan barangnya sudah dipacking rapi banget!',
  },
  {
    name: 'Salsa P.',
    area: 'Kalideres, Jakarta Barat',
    rating: 5,
    comment: 'Ongkir sesuai jarak jadi lebih hemat, apalagi pakai voucher BELLSMANIS. Pulpen pastel sama bindernya lucu banget.',
  },
  {
    name: 'Dinda M.',
    area: 'Dadap, Kab. Tangerang',
    rating: 5,
    comment: 'Langganan beli skincare dan kado ulang tahun di Toko Bells. Respon cepat, warna sesuai foto, dan sering ada diskon!',
  },
];

export const STORE_FAQS = [
  {
    q: 'Bagaimana cara ambil pesanan langsung di Toko Bells?',
    a: 'Pilih metode "Ambil di Toko (Gratis Ongkir)" saat checkout, tentukan jadwal pengambilan, lalu tunjukkan nomor pesanan saat datang ke TokoBells, Belimbing, Kosambi, Kabupaten Tangerang, Banten 15212.',
  },
  {
    q: 'Bagaimana perhitungan ongkos kirim ke rumah?',
    a: 'Ongkir dihitung berdasarkan jarak dari Toko Bells ke lokasi Anda (mulai dari Rp 5.000 untuk jarak ≤ 3 km). Anda dapat memilih wilayah terdekat atau menekan tombol "Gunakan Lokasi Saya (GPS)".',
  },
  {
    q: 'Apakah voucher diskon bisa dipakai bersama Ambil di Toko?',
    a: 'Bisa! Voucher potongan harga seperti BELLSMANIS, NEWBELLS, KADOPINK, dan CANTIK15 tetap berlaku saat Ambil di Toko sehingga makin hemat.',
  },
];

export function formatCloudTimestamp(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(ts.toDate());
}

export function orderStatusMeta(status: OrderStatus): {
  label: string;
  textClass: string;
  hint: string;
} {
  switch (status) {
    case 'Menunggu Pembayaran':
      return {
        label: 'Menunggu Pembayaran',
        textClass: 'text-[#9A6300]',
        hint: 'Pesanan masuk. Menunggu konfirmasi pembayaran pembeli.',
      };
    case 'Diproses':
      return {
        label: 'Diproses',
        textClass: 'text-[#1D4ED8]',
        hint: 'Pesanan sedang disiapkan & dikemas oleh Toko Bells.',
      };
    case 'Dikirim':
      return {
        label: 'Dikirim',
        textClass: 'text-[#0E7490]',
        hint: 'Paket sedang menuju alamat Anda atau siap diambil di toko.',
      };
    case 'Selesai':
      return {
        label: 'Selesai',
        textClass: 'text-[#15803D]',
        hint: 'Pesanan telah diterima dengan baik.',
      };
    case 'Dibatalkan':
      return {
        label: 'Dibatalkan',
        textClass: 'text-[#B91C1C]',
        hint: 'Pesanan dibatalkan.',
      };
  }
}

export const NEXT_ADMIN_STATUSES: OrderStatus[] = [
  'Menunggu Pembayaran',
  'Diproses',
  'Dikirim',
  'Selesai',
  'Dibatalkan',
];

export interface BankAccountOption {
  id: string;
  bankName: string;
  shortName: string;
  accountNumber: string;
  accountHolder: string;
  accentColor: string;
  branch: string;
}

/**
 * Daftar rekening resmi Toko Bells untuk pembayaran Transfer Bank e-commerce.
 * Ganti nomor rekening di bawah ini dengan nomor rekening asli toko bila perlu.
 */
export const TOKO_BELLS_BANK_ACCOUNTS: BankAccountOption[] = [
  {
    id: 'bca',
    bankName: 'Bank Central Asia (BCA)',
    shortName: 'BCA',
    accountNumber: '7410829412',
    accountHolder: 'Aulia Miftah Az-Zahra',
    accentColor: '#0060AF',
    branch: 'KCP Tangerang Kota',
  },
  {
    id: 'bri',
    bankName: 'Bank Rakyat Indonesia (BRI)',
    shortName: 'BRI',
    accountNumber: '034101048291530',
    accountHolder: 'Aulia Miftah Az-Zahra',
    accentColor: '#00529C',
    branch: 'KC Tangerang',
  },
  {
    id: 'mandiri',
    bankName: 'Bank Mandiri',
    shortName: 'Mandiri',
    accountNumber: '1550012849037',
    accountHolder: 'Aulia Miftah Az-Zahra',
    accentColor: '#003D79',
    branch: 'KCP Kosambi Tangerang',
  },
  {
    id: 'bni',
    bankName: 'Bank Negara Indonesia (BNI)',
    shortName: 'BNI',
    accountNumber: '1284903715',
    accountHolder: 'Aulia Miftah Az-Zahra',
    accentColor: '#F15A23',
    branch: 'KC Tangerang',
  },
  {
    id: 'seabank',
    bankName: 'SeaBank Indonesia',
    shortName: 'SeaBank',
    accountNumber: '901482910384',
    accountHolder: 'Aulia Miftah Az-Zahra',
    accentColor: '#EE4D2D',
    branch: 'Digital Banking',
  },
];

export const TOKO_BELLS_QRIS_INFO = {
  merchantName: 'TOKO BELLS',
  city: 'TANGERANG',
  postalCode: '15212',
  nmid: 'ID1026000000001',
};

function tlv(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

function calcCrc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Mengubah string QRIS statis (dari VITE_TOKO_BELLS_QRIS_BASE) menjadi QRIS dinamis
 * dengan nominal tepat sesuai total belanja (Tag 54) + checksum CRC-16 baru (Tag 63).
 * Jika env var belum diisi, otomatis membentuk format EMVCo QRIS Toko Bells.
 */
export function buildDynamicQrisPayload(amount: number, orderRef = 'TOKO-BELLS'): string {
  const safeAmount = Math.max(1, Math.round(amount));
  const amountStr = String(safeAmount);
  const envBase = (
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_TOKO_BELLS_QRIS_BASE as string | undefined)
      : undefined
  )?.trim();

  if (envBase && envBase.startsWith('000201')) {
    const withoutCrc = envBase.replace(/6304[0-9A-Fa-f]{4}$/, '');
    const dynamicBase = withoutCrc.replace('010211', '010212');
    const withoutAmount = dynamicBase.replace(/54\d{2}\d+(?=5802ID)/, '');
    const injected = withoutAmount.includes('5802ID')
      ? withoutAmount.replace('5802ID', `${tlv('54', amountStr)}5802ID`)
      : `${withoutAmount}${tlv('54', amountStr)}`;
    const body = `${injected}6304`;
    return `${body}${calcCrc16Ccitt(body)}`;
  }

  const merchantAccount = tlv('00', 'ID.CO.QRIS.WWW') + tlv('01', TOKO_BELLS_QRIS_INFO.nmid) + tlv('03', 'UMI');
  const additional = tlv('01', orderRef.slice(0, 25));
  const body =
    tlv('00', '01') +
    tlv('01', '12') +
    tlv('26', merchantAccount) +
    tlv('52', '5999') +
    tlv('53', '360') +
    tlv('54', amountStr) +
    tlv('58', 'ID') +
    tlv('59', TOKO_BELLS_QRIS_INFO.merchantName) +
    tlv('60', TOKO_BELLS_QRIS_INFO.city) +
    tlv('61', TOKO_BELLS_QRIS_INFO.postalCode) +
    tlv('62', additional) +
    '6304';
  return `${body}${calcCrc16Ccitt(body)}`;
}

