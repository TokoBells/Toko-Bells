import { useState } from 'react';
import { Heart, Minus, Plus, ShoppingBag, Store, Truck, X } from 'lucide-react';
import { formatRupiah } from '../data/purchasingTypes';
import {
  CloudProduct,
  getProductDescription,
  getProductImage,
  getProductPromo,
} from '../lib/storefrontTypes';

interface ProductDetailModalProps {
  product: CloudProduct | null;
  onClose: () => void;
  onAddToCart: (product: CloudProduct, qty: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [qty, setQty] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);

  if (!product) return null;

  const maxQty = Math.max(0, product.stock);
  const outOfStock = maxQty <= 0;
  const promo = getProductPromo(product);
  const description = getProductDescription(product);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#3A1F2D]/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdp-title"
        className="w-full max-w-3xl bg-white rounded-3xl border border-[#F4D5E2] shadow-[0_24px_60px_rgba(201,59,114,0.18)] overflow-hidden grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left gallery */}
        <div className="relative aspect-[4/3] md:aspect-auto bg-[#FFF0F6] overflow-hidden">
          {!imgFailed ? (
            <img
              src={getProductImage(product)}
              alt={product.name}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FFF0F6] to-[#FCE2ED]">
              <Heart className="w-10 h-10 text-[#C93B72]/50 mb-2" />
              <p className="text-sm font-medium text-[#785266]">{product.category}</p>
            </div>
          )}
        </div>

        {/* Right purchase module */}
        <div className="p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium text-[#8B6076] tracking-[0.02em]">
                {product.category} <span aria-hidden="true">·</span> {product.subcategory}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail produk"
                className="p-1.5 -mt-1 -mr-1 rounded-xl text-[#8B6076] hover:text-[#3A1F2D] hover:bg-[#FFF0F6] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h2
              id="pdp-title"
              className="mt-2 font-display text-xl font-bold text-[#3A1F2D] leading-snug"
              style={{ textWrap: 'balance' }}
            >
              {product.name}
            </h2>

            <div className="mt-2.5 flex items-baseline gap-2.5 flex-wrap">
              <span className="font-mono text-2xl font-bold text-[#C93B72] tabular-nums">
                {formatRupiah(product.sellPrice)}
              </span>
              {promo && (
                <>
                  <span className="font-mono text-sm text-[#A97E92] line-through tabular-nums">
                    {formatRupiah(promo.originalPrice)}
                  </span>
                  <span className="text-xs font-semibold text-[#B02E61]">
                    {promo.badge}
                  </span>
                </>
              )}
              <span className="text-xs text-[#8B6076]">/ {product.unit}</span>
            </div>

            <p className="mt-3.5 text-sm text-[#6B3B52] leading-relaxed">
              {description}
            </p>

            <div className="mt-4 pt-4 border-t border-[#FCE6EF] space-y-2 text-xs text-[#6B3B52]">
              <div className="flex items-center justify-between">
                <span className="text-[#8B6076]">Kode SKU</span>
                <span className="font-mono text-[#3A1F2D]">{product.sku}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8B6076]">Ketersediaan</span>
                <span
                  className={`font-semibold tabular-nums ${
                    outOfStock ? 'text-[#B91C1C]' : 'text-[#15803D]'
                  }`}
                >
                  {outOfStock ? 'Stok Habis' : `Tersedia ${product.stock} ${product.unit}`}
                </span>
              </div>
              <div className="pt-1.5 flex items-center gap-4 text-[11px] text-[#785266]">
                <span className="inline-flex items-center gap-1">
                  <Store className="w-3.5 h-3.5 text-[#C93B72]" />
                  Ambil di Toko Gratis
                </span>
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#C93B72]" />
                  Ongkir sesuai jarak
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#FCE6EF]">
            {!outOfStock && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#6B3B52]">Jumlah</span>
                <div className="inline-flex items-center border border-[#F0C9DA] rounded-xl overflow-hidden bg-[#FFF7FA]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Kurangi jumlah"
                    className="w-9 h-9 flex items-center justify-center text-[#6B3B52] hover:bg-[#FCE6EF] transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-11 text-center text-sm font-semibold tabular-nums text-[#3A1F2D]">
                    {Math.min(qty, maxQty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                    aria-label="Tambah jumlah"
                    className="w-9 h-9 flex items-center justify-center text-[#6B3B52] hover:bg-[#FCE6EF] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                onAddToCart(product, Math.min(qty, maxQty));
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#C93B72] hover:bg-[#B02E61] text-white text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_6px_16px_rgba(201,59,114,0.22)]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{outOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
