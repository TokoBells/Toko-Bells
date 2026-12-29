import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  CloudUpload,
  ExternalLink,
  Heart,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Tag,
  Truck,
  UserCheck,
  X,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import {
  TOKO_BELLS_CATEGORIES,
  formatRupiah,
} from '../data/purchasingTypes';
import { useErpStore } from '../data/erpStore';
import {
  CartEntry,
  CloudProduct,
  PREVIEW_CATALOG_PRODUCTS,
  PROMO_VOUCHERS,
  SHIPPING_ZONES,
  STORE_FAQS,
  STORE_HERO_IMAGE,
  STORE_REVIEWS,
  TOKO_BELLS_STORE,
  UserProfile,
  getCategoryImage,
  getDistanceRate,
  getProductDescription,
  getProductImage,
  getProductPromo,
} from '../lib/storefrontTypes';
import {
  isOwnerEmail,
  seedInitialCatalogToCloud,
  subscribeActiveProducts,
} from '../lib/cloudStore';
import { AuthUser } from './LoginScreen';
import { ProductDetailModal } from './ProductDetailModal';
import { CartCheckoutDrawer } from './CartCheckoutDrawer';
import { BuyerOrdersModal } from './BuyerOrdersModal';
import { StorefrontProductModal } from './StorefrontProductModal';

const CART_STORAGE_KEY = 'toko_bells_cart_v1';

interface StorefrontViewProps {
  fbUser: FirebaseUser | null;
  profile: UserProfile | null;
  authReady: boolean;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onProfileUpdated: (next: UserProfile) => void;
  onOpenErpPortal: () => void;
  customerOnly?: boolean;
  erpAuthUser?: AuthUser | null;
}

function ProductCard({
  product,
  onOpenDetail,
  onQuickAdd,
  canEdit = false,
  onEdit,
}: {
  product: CloudProduct;
  onOpenDetail: (p: CloudProduct) => void;
  onQuickAdd: (p: CloudProduct) => void;
  canEdit?: boolean;
  onEdit?: (p: CloudProduct) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const outOfStock = product.stock <= 0;
  const promo = getProductPromo(product);
  const shortDesc = getProductDescription(product);

  return (
    <article className="group flex flex-col bg-white rounded-2xl border border-[#F4D5E2] overflow-hidden transition-all duration-200 hover:-translate-y-[3px] hover:shadow-[0_14px_30px_rgba(201,59,114,0.12)]">
      <div className="relative aspect-[4/3] w-full bg-[#FFF0F6] overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B72]/40"
        >
          {!imgFailed ? (
            <img
              src={getProductImage(product)}
              alt={product.name}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#FFF0F6] to-[#FCE2ED]">
              <Heart className="w-8 h-8 text-[#C93B72]/45 mb-1.5" />
              <span className="text-xs font-medium text-[#785266]">{product.category}</span>
            </div>
          )}
        </button>
        {canEdit && onEdit && (
          <button
            type="button"
            onClick={() => onEdit(product)}
            title={`Edit ${product.name}`}
            aria-label={`Edit ${product.name}`}
            className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/95 hover:bg-white text-[#9A2756] text-[11px] font-semibold border border-[#F0C9DA] shadow-sm transition-colors"
          >
            <Pencil className="w-3 h-3" />
            <span>Edit</span>
          </button>
        )}
      </div>

      <div className="flex-1 p-5 flex flex-col justify-between gap-3.5">
        <div>
          <p className="text-[11px] font-medium text-[#8B6076] tracking-[0.02em] flex items-center justify-between gap-2">
            <span className="truncate">{product.subcategory}</span>
            <span
              className={`shrink-0 tabular-nums ${
                outOfStock ? 'text-[#B91C1C]' : 'text-[#785266]'
              }`}
            >
              {outOfStock ? 'Habis' : `Stok ${product.stock}`}
            </span>
          </p>
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="mt-1.5 text-left font-display text-[15px] font-semibold text-[#3A1F2D] leading-snug line-clamp-2 hover:text-[#C93B72] transition-colors"
          >
            {product.name}
          </button>
          <p className="mt-1 text-xs text-[#785266] leading-relaxed line-clamp-2">
            {shortDesc}
          </p>
        </div>

        <div className="flex items-end justify-between gap-3 pt-3 border-t border-[#FCE6EF]">
          <div>
            {promo && (
              <p className="text-[11px] text-[#A97E92] leading-none mb-1 flex items-center gap-1.5">
                <span className="line-through font-mono tabular-nums">
                  {formatRupiah(promo.originalPrice)}
                </span>
                <span className="font-semibold text-[#B02E61]">{promo.badge}</span>
              </p>
            )}
            <span className="font-mono text-[15px] font-bold text-[#C93B72] tabular-nums">
              {formatRupiah(product.sellPrice)}
            </span>
          </div>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onQuickAdd(product)}
            className="px-3.5 py-2 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed shadow-[0_4px_12px_rgba(201,59,114,0.2)]"
          >
            {outOfStock ? 'Habis' : 'Tambah'}
          </button>
        </div>
      </div>
    </article>
  );
}

export function StorefrontView({
  fbUser,
  profile,
  authReady,
  onSignInGoogle,
  onSignOut,
  onProfileUpdated,
  onOpenErpPortal,
  customerOnly = false,
  erpAuthUser = null,
}: StorefrontViewProps) {
  const { state: erpState } = useErpStore();
  const [cloudProducts, setCloudProducts] = useState<CloudProduct[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [cloudConnected, setCloudConnected] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [category, setCategory] = useState('ALL');
  const [onlyPromo, setOnlyPromo] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<CloudProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<CloudProduct | null>(null);
  const [appliedVoucherCode, setAppliedVoucherCode] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [toast, setToast] = useState('');

  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CartEntry[];
    } catch {
      // Ignore storage error
    }
    return [];
  });

  const catalogRef = useRef<HTMLElement>(null);
  const promoRef = useRef<HTMLElement>(null);
  const pickupRef = useRef<HTMLElement>(null);
  const isOwner = isOwnerEmail(fbUser?.email);
  const canManageCatalog = !customerOnly && (isOwner || Boolean(erpAuthUser));

  const isCloudLive = cloudConnected && cloudProducts.length > 0;
  const products = useMemo<CloudProduct[]>(() => {
    const base = isCloudLive ? cloudProducts : PREVIEW_CATALOG_PRODUCTS;
    if (customerOnly) return base;
    // Sinkronkan produk baru/edit dari ERP Inventory langsung ke tampilan Toko Online
    const map = new Map<string, CloudProduct>();
    base.forEach((p) => map.set(p.id, p));
    erpState.inventory.items.forEach((invItem) => {
      const mapped: CloudProduct = {
        id: invItem.id,
        sku: invItem.sku,
        name: invItem.name,
        category: invItem.category,
        subcategory: invItem.subCategory || 'Umum',
        unit: invItem.unit,
        sellPrice: invItem.sellPrice,
        stock: invItem.stock,
        status: invItem.status,
        description: invItem.description,
        imageUrl: invItem.imageUrl,
      };
      const existing = map.get(invItem.id) || Array.from(map.values()).find((x) => x.sku === invItem.sku);
      if (existing) {
        // Prioritaskan data Cloud jika tersedia, namun selalu tampilkan foto/deskripsi/update baru dari ERP
        map.set(existing.id, {
          ...existing,
          name: isCloudLive ? existing.name : mapped.name,
          sellPrice: isCloudLive ? existing.sellPrice : mapped.sellPrice,
          stock: isCloudLive ? existing.stock : mapped.stock,
          description: mapped.description || existing.description,
          imageUrl: mapped.imageUrl || existing.imageUrl,
        });
      } else if (invItem.status === 'Aktif') {
        map.set(mapped.id, mapped);
      }
    });
    return Array.from(map.values());
  }, [isCloudLive, cloudProducts, customerOnly, erpState.inventory.items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota
    }
  }, [cart]);

  useEffect(() => {
    setLoadingProducts(true);
    const unsub = subscribeActiveProducts(
      (list) => {
        setCloudProducts(list);
        setCloudConnected(true);
        setLoadingProducts(false);
        if (list.length > 0) {
          setCart((prev) =>
            prev
              .map((entry) => {
                const live = list.find((p) => p.id === entry.product.id);
                if (!live) return null;
                return {
                  product: live,
                  qty: Math.min(entry.qty, Math.max(0, live.stock)),
                };
              })
              .filter((x): x is CartEntry => Boolean(x && x.qty > 0))
          );
        }
      },
      () => {
        setCloudConnected(false);
        setLoadingProducts(false);
      }
    );
    return unsub;
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2800);
  };

  const handleAddToCart = (product: CloudProduct, qty = 1) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((it) => it.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.qty + qty);
        return prev.map((it) =>
          it.product.id === product.id ? { product, qty: nextQty } : it
        );
      }
      return [...prev, { product, qty: Math.min(product.stock, qty) }];
    });
    showToast(`${product.name} masuk ke keranjang.`);
  };

  const handleUpdateQty = (productId: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((it) => it.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((it) =>
        it.product.id === productId
          ? { ...it, qty: Math.min(it.product.stock, nextQty) }
          : it
      )
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((it) => it.product.id !== productId));
  };

  const handleSeedCatalog = async () => {
    if (!fbUser) return;
    setSeeding(true);
    try {
      const count = await seedInitialCatalogToCloud(fbUser.uid, fbUser.email || '');
      showToast(`${count} produk Toko Bells berhasil tayang real-time di Cloud.`);
    } catch {
      showToast('Gagal menerbitkan katalog. Pastikan masuk dengan akun pemilik.');
    } finally {
      setSeeding(false);
    }
  };

  const handleClaimVoucher = (code: string) => {
    setAppliedVoucherCode(code);
    try {
      void navigator.clipboard?.writeText(code);
    } catch {
      // Ignore clipboard error
    }
    showToast(`Voucher ${code} disalin & otomatis dipasang di keranjang!`);
  };

  const promoProducts = useMemo(
    () => products.filter((p) => Boolean(getProductPromo(p))).slice(0, 6),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'ALL' && p.category !== category) return false;
      if (onlyPromo && !getProductPromo(p)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q) ||
        getProductDescription(p).toLowerCase().includes(q)
      );
    });
  }, [products, category, onlyPromo, searchQuery]);

  const totalBagCount = cart.reduce((sum, it) => sum + it.qty, 0);

  const scrollTo = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FFF7FA] text-[#3A1F2D] flex flex-col">
      {/* Strict 3-Zone Cute Pink Boutique Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#F4D5E2]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-[#C93B72] whitespace-nowrap shrink-0"
          >
            <Heart className="w-4 h-4 fill-[#F4A7C3] text-[#C93B72]" aria-hidden="true" />
            <span>Toko Bells</span>
          </button>

          <nav
            aria-label="Navigasi Toko"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#785266]"
          >
            <button
              type="button"
              onClick={() => scrollTo(promoRef)}
              className="hover:text-[#C93B72] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Promo
            </button>
            <button
              type="button"
              onClick={() => scrollTo(catalogRef)}
              className="hover:text-[#C93B72] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Katalog
            </button>
            <button
              type="button"
              onClick={() => scrollTo(pickupRef)}
              className="hover:text-[#C93B72] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Ambil di Toko
            </button>
            {!customerOnly && (
              <button
                type="button"
                onClick={onOpenErpPortal}
                className="hover:text-[#C93B72] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                Portal ERP
              </button>
            )}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 shadow-[0_4px_12px_rgba(201,59,114,0.22)]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Keranjang ({totalBagCount})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Section 1: Cute Pink Boutique Hero */}
        <section className="relative bg-gradient-to-b from-[#FFF0F6] via-[#FFF6FA] to-[#FFF7FA]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-center gap-5 py-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C93B72] tracking-[0.03em]">
                  <Sparkles className="w-3.5 h-3.5 text-[#E86D9E]" aria-hidden="true" />
                  <span>Koleksi Harian · Kado &amp; Gaya Hidup</span>
                </p>
                <h1
                  className="font-display font-bold text-[#3A1F2D] leading-[1.12] tracking-tight"
                  style={{
                    fontSize: 'clamp(2rem, 3.6vw, 3rem)',
                    textWrap: 'balance',
                  }}
                >
                  Teman manis untuk setiap hari &amp; kado spesialmu.
                </h1>
                <p className="text-[15px] text-[#785266] leading-relaxed max-w-md">
                  Belanja aksesori rambut, alat tulis, perlengkapan pesta, kotak kado, tumbler, mainan, dan skincare pilihan. Bisa kirim sesuai jarak atau <strong>ambil langsung di toko gratis ongkir</strong>!
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollTo(catalogRef)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-sm font-semibold transition-colors whitespace-nowrap shadow-[0_8px_20px_rgba(201,59,114,0.24)]"
                  >
                    <span>Belanja Sekarang</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {authReady && !fbUser ? (
                    <button
                      type="button"
                      onClick={() => void onSignInGoogle()}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A2756] hover:text-[#C93B72] underline underline-offset-4 transition-colors whitespace-nowrap"
                    >
                      <span>Masuk Akun Pembeli</span>
                    </button>
                  ) : fbUser ? (
                    <button
                      type="button"
                      onClick={() => setOrdersOpen(true)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A2756] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>{profile?.displayName || fbUser.displayName || 'Akun Saya'}</span>
                    </button>
                  ) : null}
                </div>

                <div className="pt-5 border-t border-[#F4D5E2] grid grid-cols-3 gap-4 text-left">
                  <div>
                    <p className="font-mono text-lg font-bold text-[#C93B72] tabular-nums">
                      {products.length}
                    </p>
                    <p className="text-xs text-[#785266]">Produk Pilihan</p>
                  </div>
                  <div>
                    <p className="font-mono text-lg font-bold text-[#C93B72] tabular-nums">
                      Rp 5rb
                    </p>
                    <p className="text-xs text-[#785266]">Ongkir Mulai</p>
                  </div>
                  <div>
                    <p className="font-mono text-lg font-bold text-[#15803D] tabular-nums">
                      Rp 0
                    </p>
                    <p className="text-xs text-[#785266]">Ambil di Toko</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="h-full min-h-[260px] aspect-[16/9] lg:aspect-auto rounded-3xl overflow-hidden bg-[#FCE8F0] border border-[#F4D5E2] shadow-[0_18px_40px_rgba(201,59,114,0.12)]">
                  <img
                    src={STORE_HERO_IMAGE}
                    alt="Koleksi pastel pink Toko Bells"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Voucher & Diskon Menarik */}
        <section
          ref={promoRef}
          className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 border-t border-[#F4D5E2]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#3A1F2D] tracking-tight flex items-center gap-2">
                <Tag className="w-5 h-5 text-[#C93B72]" />
                <span>Voucher Diskon Spesial</span>
              </h2>
              <p className="mt-1 text-sm text-[#785266]">
                Klik kartu voucher untuk langsung dipakai otomatis di keranjang belanjamu.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {PROMO_VOUCHERS.map((v) => {
              const isSelected = appliedVoucherCode === v.code;
              return (
                <button
                  key={v.code}
                  type="button"
                  onClick={() => handleClaimVoucher(v.code)}
                  className={`text-left rounded-2xl p-4 border transition-all duration-150 flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#FFF0F6] border-[#C93B72] shadow-[0_8px_18px_rgba(201,59,114,0.12)]'
                      : 'bg-white border-[#F4D5E2] hover:border-[#E293B4] hover:bg-[#FFF7FA]'
                  }`}
                >
                  <div>
                    <p className="font-mono text-xs font-bold text-[#C93B72] tracking-wider">
                      {v.code}
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-[#3A1F2D] leading-snug">
                      {v.title}
                    </p>
                    <p className="mt-1 text-[11px] text-[#785266] leading-relaxed">
                      {v.subtitle}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold text-[#9A2756]">
                    {isSelected ? 'Terpasang di Keranjang' : 'Pakai Voucher →'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Shop by Category Showcase */}
        <section className="bg-[#FFF0F6] border-t border-b border-[#F4D5E2]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-11">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-[#3A1F2D] tracking-tight">
                Jelajahi 7 Kategori Lucu
              </h2>
              <p className="mt-1 text-sm text-[#785266]">
                Pilih kategori favoritmu untuk melihat koleksi lengkapnya.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3.5">
              {TOKO_BELLS_CATEGORIES.map((cat) => {
                const count = products.filter((p) => p.category === cat.category).length;
                return (
                  <button
                    key={cat.category}
                    type="button"
                    onClick={() => {
                      setCategory(cat.category);
                      setOnlyPromo(false);
                      scrollTo(catalogRef);
                    }}
                    className="group bg-white rounded-2xl border border-[#F4D5E2] overflow-hidden text-left hover:-translate-y-[2px] hover:shadow-[0_10px_22px_rgba(201,59,114,0.12)] transition-all"
                  >
                    <div className="aspect-square w-full bg-[#FFF7FA] overflow-hidden">
                      <img
                        src={getCategoryImage(cat.category)}
                        alt={cat.category}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="p-3">
                      <p className="font-display text-xs font-bold text-[#3A1F2D] leading-snug line-clamp-2">
                        {cat.category}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#8B6076] tabular-nums">
                        {count} produk
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 4: Spotlight Produk Diskon */}
        {promoProducts.length > 0 && (
          <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-11">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#3A1F2D] tracking-tight">
                  Sedang Diskon Spesial
                </h2>
                <p className="mt-1 text-sm text-[#785266]">
                  Harga spesial hemat hingga 23% untuk item favorit pembeli Toko Bells.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCategory('ALL');
                  setOnlyPromo(true);
                  scrollTo(catalogRef);
                }}
                className="text-sm font-semibold text-[#C93B72] hover:underline whitespace-nowrap"
              >
                Lihat Semua Promo →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {promoProducts.map((product) => (
                <ProductCard
                  key={`promo-${product.id}`}
                  product={product}
                  onOpenDetail={(p) => setSelectedProduct(p)}
                  onQuickAdd={(p) => handleAddToCart(p, 1)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Section 5: Full Catalog & Filter */}
        <section
          ref={catalogRef}
          className="max-w-[1280px] mx-auto px-5 sm:px-8 py-11 border-t border-[#F4D5E2]"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#3A1F2D] tracking-tight">
                Semua Produk Toko Bells
              </h2>
              <p className="mt-1 text-sm text-[#785266]">
                {isCloudLive
                  ? 'Foto, deskripsi, harga, dan stok tersinkron real-time dengan sistem ERP.'
                  : 'Menampilkan 34 produk lengkap dengan foto & deskripsi sesuai nama barang.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
              {canManageCatalog && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setProductModalOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 shadow-[0_6px_16px_rgba(201,59,114,0.22)]"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Barang</span>
                </button>
              )}

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-[#B47A95] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari barang atau deskripsi..."
                  aria-label="Cari produk Toko Bells"
                  className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl border border-[#F0C9DA] bg-white text-[#3A1F2D] placeholder:text-[#A97E92] focus:outline-none focus:border-[#C93B72] focus:ring-2 focus:ring-[#C93B72]/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className="p-1 text-[#A97E92] hover:text-[#3A1F2D] absolute right-2.5 top-1/2 -translate-y-1/2"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {!loadingProducts && !isCloudLive && (
            <div className="mb-6 rounded-2xl bg-[#FFF0F6] border border-[#F4CFE0] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#6B3B52] leading-relaxed">
                {isOwner
                  ? 'Mode pratinjau: tekan tombol di samping untuk menerbitkan 34 produk ini ke Database Cloud agar checkout pembeli langsung aktif.'
                  : customerOnly
                    ? 'Katalog produk Toko Bells sedang ditampilkan. Pemesanan real-time segera aktif.'
                    : 'Katalog produk Toko Bells sedang ditampilkan. Pemilik toko dapat mengaktifkan checkout real-time melalui Portal ERP.'}
              </p>
              {isOwner ? (
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeedCatalog()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  {seeding ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CloudUpload className="w-3.5 h-3.5" />
                  )}
                  <span>{seeding ? 'Menerbitkan...' : 'Terbitkan ke Cloud'}</span>
                </button>
              ) : !customerOnly ? (
                <button
                  type="button"
                  onClick={onOpenErpPortal}
                  className="text-xs font-semibold text-[#C93B72] hover:underline whitespace-nowrap shrink-0"
                >
                  Aktivasi di Portal ERP
                </button>
              ) : null}
            </div>
          )}

          {/* Category + Promo filter strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6">
            <button
              type="button"
              onClick={() => {
                setCategory('ALL');
                setOnlyPromo(false);
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                category === 'ALL' && !onlyPromo
                  ? 'bg-[#C93B72] text-white shadow-[0_4px_12px_rgba(201,59,114,0.2)]'
                  : 'bg-white border border-[#F0C9DA] text-[#6B3B52] hover:bg-[#FFF0F6]'
              }`}
            >
              Semua ({products.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setCategory('ALL');
                setOnlyPromo((prev) => !prev);
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                onlyPromo
                  ? 'bg-[#C93B72] text-white shadow-[0_4px_12px_rgba(201,59,114,0.2)]'
                  : 'bg-white border border-[#F0C9DA] text-[#9A2756] hover:bg-[#FFF0F6]'
              }`}
            >
              Diskon Spesial
            </button>
            {TOKO_BELLS_CATEGORIES.map((c) => (
              <button
                key={c.category}
                type="button"
                onClick={() => {
                  setCategory(c.category);
                  setOnlyPromo(false);
                }}
                className={`px-4 py-2 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                  category === c.category
                    ? 'bg-[#C93B72] text-white shadow-[0_4px_12px_rgba(201,59,114,0.2)]'
                    : 'bg-white border border-[#F0C9DA] text-[#6B3B52] hover:bg-[#FFF0F6]'
                }`}
              >
                {c.category}
              </button>
            ))}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-14 text-center bg-white rounded-2xl border border-[#F4D5E2] p-8 space-y-3">
              <Heart className="w-8 h-8 text-[#E5A3BE] mx-auto" />
              <p className="text-sm text-[#785266]">
                Tidak ada produk yang cocok dengan pencarian Anda.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('ALL');
                  setOnlyPromo(false);
                  setSearchQuery('');
                }}
                className="text-xs font-semibold text-[#C93B72] hover:underline"
              >
                Tampilkan semua produk
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpenDetail={(p) => setSelectedProduct(p)}
                  onQuickAdd={(p) => handleAddToCart(p, 1)}
                  canEdit={canManageCatalog}
                  onEdit={(p) => {
                    setEditingProduct(p);
                    setProductModalOpen(true);
                  }}
                />
              ))}
            </div>
          )}
        </section>

        {/* Section 6: Ambil di Toko (Gratis Ongkir) & Tarif Ongkir Jarak */}
        <section
          ref={pickupRef}
          className="bg-[#FFF0F6] border-t border-b border-[#F4D5E2]"
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            <div className="bg-white rounded-3xl border border-[#F4D5E2] p-6 sm:p-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-[#C93B72]">
                <Store className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Gratis Ongkir Pasti
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#3A1F2D] leading-snug">
                Pesan Online, Ambil Sendiri di Toko Bells
              </h2>
              <p className="text-sm text-[#785266] leading-relaxed">
                Mau lebih hemat dan cepat? Pesan barangmu dari rumah sekarang, kami siapkan &amp; kemas rapi, lalu kamu tinggal ambil langsung di toko tanpa biaya ongkos kirim sepeser pun (<strong>Rp 0</strong>)!
              </p>

              <div className="pt-2 space-y-2.5 text-sm text-[#3A1F2D] border-t border-[#FCE6EF]">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#C93B72] shrink-0 mt-0.5" />
                  <span>
                    {TOKO_BELLS_STORE.address}{' '}
                    <a
                      href={TOKO_BELLS_STORE.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#C93B72] hover:text-[#B02E61] underline underline-offset-2 ml-1"
                    >
                      <span>Buka Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#C93B72] shrink-0" />
                  <span>{TOKO_BELLS_STORE.hours}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCartOpen(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-xs font-semibold transition-colors"
              >
                <span>Buka Keranjang &amp; Pilih Ambil di Toko</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-[#F4D5E2] p-6 sm:p-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-[#C93B72]">
                <Truck className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Tarif Berdasarkan Jarak
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#3A1F2D]">
                Ongkir Kirim ke Rumah dari Toko Bells
              </h3>
              <p className="text-xs text-[#785266] leading-relaxed">
                Tidak flat Rp 15.000 — ongkos kirim dihitung adil mengikuti jarak dari TokoBells, Belimbing, Kosambi, Kabupaten Tangerang ke rumahmu (otomatis via GPS atau pilihan wilayah saat checkout). Gratis ongkir belanja min. Rp 150.000!
              </p>

              <div className="divide-y divide-[#FCE6EF] text-xs">
                {SHIPPING_ZONES.slice(0, 7).map((z) => (
                  <div
                    key={z.id}
                    className="py-2.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#3A1F2D] truncate">{z.label}</p>
                      <p className="text-[11px] text-[#8B6076]">
                        ±{z.distanceKm} km · {z.eta}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-[#C93B72] tabular-nums shrink-0">
                      {formatRupiah(getDistanceRate(z.distanceKm))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 7: Cerita Pembeli & FAQ */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 space-y-12">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#3A1F2D] tracking-tight mb-6">
              Kata Pembeli Toko Bells
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STORE_REVIEWS.map((rev) => (
                <article
                  key={rev.name}
                  className="bg-white rounded-2xl border border-[#F4D5E2] p-5 space-y-3"
                >
                  <div className="flex items-center gap-0.5 text-[#E86D9E]" aria-label="5 bintang">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#E86D9E]" />
                    ))}
                  </div>
                  <p className="text-sm text-[#6B3B52] leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  <p className="text-xs text-[#8B6076]">
                    <span className="font-semibold text-[#3A1F2D]">{rev.name}</span> · {rev.area}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-bold text-[#3A1F2D] tracking-tight mb-4">
              Pertanyaan Umum
            </h2>
            <div className="divide-y divide-[#F4D5E2] bg-white rounded-2xl border border-[#F4D5E2] overflow-hidden">
              {STORE_FAQS.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FFF7FA] transition-colors"
                    >
                      <span className="text-sm font-semibold text-[#3A1F2D]">{item.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#C93B72] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#8B6076] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="px-5 pb-4 text-sm text-[#785266] leading-relaxed">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Clean Cute Pink Footer */}
      <footer className="bg-white border-t border-[#F4D5E2]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#785266]">
          <p className="inline-flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 fill-[#F4A7C3] text-[#C93B72]" aria-hidden="true" />
            <span>
              <span className="font-semibold text-[#3A1F2D]">Toko Bells</span> · {TOKO_BELLS_STORE.address} · {TOKO_BELLS_STORE.owner}
            </span>
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setOrdersOpen(true)}
              className="hover:text-[#C93B72] transition-colors"
            >
              Pesanan Saya
            </button>
            {!customerOnly && (
              <button
                type="button"
                onClick={onOpenErpPortal}
                className="font-semibold text-[#C93B72] hover:underline transition-colors"
              >
                Portal ERP Toko Bells
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Mobile bottom quick bar */}
      <div className="md:hidden sticky bottom-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#F4D5E2] px-5 py-2.5 flex items-center justify-around text-xs font-semibold text-[#785266]">
        <button type="button" onClick={() => scrollTo(promoRef)} className="hover:text-[#C93B72]">
          Promo
        </button>
        <button type="button" onClick={() => scrollTo(catalogRef)} className="hover:text-[#C93B72]">
          Katalog
        </button>
        <button type="button" onClick={() => setOrdersOpen(true)} className="hover:text-[#C93B72]">
          Pesanan
        </button>
        {!customerOnly && (
          <button type="button" onClick={onOpenErpPortal} className="text-[#C93B72]">
            ERP
          </button>
        )}
      </div>

      {/* Modals & Drawers */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartCheckoutDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCart([])}
        fbUser={fbUser}
        profile={profile}
        isCloudLive={isCloudLive}
        isOwner={isOwner}
        onSeedCatalog={handleSeedCatalog}
        seeding={seeding}
        appliedVoucherCode={appliedVoucherCode}
        onVoucherChange={setAppliedVoucherCode}
        onSignInGoogle={onSignInGoogle}
        onProfileUpdated={onProfileUpdated}
        onOpenMyOrders={() => setOrdersOpen(true)}
      />

      <BuyerOrdersModal
        open={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        fbUser={fbUser}
        profile={profile}
        onSignInGoogle={onSignInGoogle}
        onSignOut={onSignOut}
        onProfileUpdated={onProfileUpdated}
      />

      {canManageCatalog && (
        <StorefrontProductModal
          open={productModalOpen}
          editingProduct={editingProduct}
          actorEmail={erpAuthUser?.email || fbUser?.email || 'Administrator'}
          isCloudOwner={isOwner}
          onClose={() => {
            setProductModalOpen(false);
            setEditingProduct(null);
          }}
          onSaved={(msg) => showToast(msg)}
        />
      )}

      {toast && (
        <div className="fixed bottom-16 md:bottom-6 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#3A1F2D] text-white text-xs font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
