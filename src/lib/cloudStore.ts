import { User as FirebaseUser } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_PURCHASING_STATE,
  TokoBellsProduct,
} from '../data/purchasingTypes';
import {
  OWNER_ADMIN_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
} from './firebase';
import {
  CartEntry,
  CloudAuditLog,
  CloudOrder,
  CloudOrderItem,
  CloudProduct,
  DeliveryMethod,
  OrderStatus,
  PaymentMethod,
  TOKO_BELLS_STORE,
  UserProfile,
  calcShippingFee,
  evaluateVoucher,
} from './storefrontTypes';

function safeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || `id-${Date.now()}`;
}

function clampStr(val: string, max: number): string {
  return (val || '').trim().slice(0, max);
}

export function isOwnerEmail(email?: string | null): boolean {
  return (email || '').trim().toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase();
}

export async function ensureUserProfile(fbUser: FirebaseUser): Promise<UserProfile> {
  const path = `users/${fbUser.uid}`;
  const ref = doc(db, 'users', fbUser.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const cleanEmail = clampStr(fbUser.email || '', 120);
    const cleanName = clampStr(fbUser.displayName || cleanEmail.split('@')[0] || 'Pembeli', 100);
    const payload = {
      uid: fbUser.uid,
      displayName: cleanName,
      email: cleanEmail,
      phone: '',
      address: '',
      city: '',
      postalCode: '',
      role: 'customer' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return {
      ...payload,
      createdAt: null,
      updatedAt: null,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  patch: {
    displayName: string;
    phone: string;
    address: string;
    city: string;
    postalCode: string;
  }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampStr(patch.displayName, 100) || 'Pembeli',
      phone: clampStr(patch.phone, 30),
      address: clampStr(patch.address, 300),
      city: clampStr(patch.city, 80),
      postalCode: clampStr(patch.postalCode, 12),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

/** Public storefront listener: active products only (satisfies allow list rule) */
export function subscribeActiveProducts(
  onData: (products: CloudProduct[]) => void,
  onError: (err: unknown) => void
): () => void {
  const q = query(
    collection(db, 'products'),
    where('status', '==', 'Aktif'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: CloudProduct[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CloudProduct, 'id'>),
      }));
      items.sort((a, b) => a.sku.localeCompare(b.sku));
      onData(items);
    },
    (err) => onError(err)
  );
}

/** Admin listener: all products (active + nonaktif) */
export function subscribeAllProductsAdmin(
  onData: (products: CloudProduct[]) => void,
  onError: (err: unknown) => void
): () => void {
  const q = query(collection(db, 'products'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const items: CloudProduct[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CloudProduct, 'id'>),
      }));
      items.sort((a, b) => a.sku.localeCompare(b.sku));
      onData(items);
    },
    (err) => onError(err)
  );
}

/** Explicit one-click admin action to publish the 34 Toko Bells SKUs to Cloud Firestore */
export async function seedInitialCatalogToCloud(adminUid: string, adminEmail: string): Promise<number> {
  const products = INITIAL_PURCHASING_STATE.products;
  try {
    // 34 products * 2 docs (public product + admin productCosts) = 68 writes + 1 audit log (< 500 batch limit)
    const batch = writeBatch(db);
    for (const p of products) {
      const pid = safeId(p.id);
      batch.set(doc(db, 'products', pid), {
        sku: safeId(p.sku).slice(0, 40),
        name: clampStr(p.name, 120),
        category: clampStr(p.category, 60),
        subcategory: clampStr(p.subcategory, 80),
        unit: clampStr(p.unit, 24),
        sellPrice: Math.max(0, Math.round(p.sellPrice)),
        stock: Math.max(0, Math.round(p.stock)),
        status: p.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'productCosts', pid), {
        sku: safeId(p.sku).slice(0, 40),
        buyPrice: Math.max(0, Math.round(p.buyPrice)),
        updatedAt: serverTimestamp(),
      });
    }
    const logId = `log-seed-${Date.now()}`;
    batch.set(doc(db, 'auditLogs', logId), {
      actorUid: adminUid,
      actorEmail: clampStr(adminEmail, 120),
      action: 'SINKRON_KATALOG',
      entity: 'products',
      entityId: 'katalog-awal',
      summary: `Menerbitkan ${products.length} SKU produk Toko Bells ke Database Cloud.`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
    return products.length;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'products');
  }
}

export interface SyncProductInput extends Omit<TokoBellsProduct, 'description'> {
  description?: string;
  imageUrl?: string;
}

export async function compressImageToDataUrl(file: File, maxDim = 720, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Browser gagal memproses gambar.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length > 290000) {
          resolve(canvas.toDataURL('image/jpeg', 0.52));
        } else {
          resolve(dataUrl);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function syncProductToCloud(product: SyncProductInput): Promise<void> {
  const pid = safeId(product.id);
  try {
    const publicPayload: Record<string, unknown> = {
      sku: safeId(product.sku).slice(0, 40),
      name: clampStr(product.name, 120),
      category: clampStr(product.category, 60) || 'Aksesori Rambut',
      subcategory: clampStr(product.subcategory, 80) || 'Umum',
      unit: clampStr(product.unit, 24) || 'Pcs',
      sellPrice: Math.max(0, Math.round(product.sellPrice)),
      stock: Math.max(0, Math.round(product.stock)),
      status: product.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
      updatedAt: serverTimestamp(),
    };
    if (product.description && product.description.trim()) {
      publicPayload.description = clampStr(product.description, 600);
    }
    if (product.imageUrl && product.imageUrl.trim() && product.imageUrl.trim().length <= 300000) {
      publicPayload.imageUrl = product.imageUrl.trim();
    }

    const batch = writeBatch(db);
    batch.set(doc(db, 'products', pid), publicPayload);
    batch.set(doc(db, 'productCosts', pid), {
      sku: safeId(product.sku).slice(0, 40),
      buyPrice: Math.max(0, Math.round(product.buyPrice)),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `products/${pid}`);
  }
}

export async function deleteProductFromCloud(productId: string): Promise<void> {
  const pid = safeId(productId);
  try {
    await deleteDoc(doc(db, 'products', pid));
    await deleteDoc(doc(db, 'productCosts', pid));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `products/${pid}`);
  }
}

export interface PlaceOrderInput {
  buyerUid: string;
  buyerEmail: string;
  buyerName: string;
  buyerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  deliveryMethod: DeliveryMethod;
  distanceKm: number;
  pickupSchedule: string;
  voucherCode: string;
  notes: string;
  cart: CartEntry[];
}

/**
 * Atomic checkout transaction:
 * 1. Reads authoritative live stock & sellPrice from Cloud Firestore
 * 2. Validates stock sufficiency for every item
 * 3. Creates /orders/{orderId} (status: Menunggu Pembayaran, buyerUid: auth.uid)
 * 4. Creates /orders/{orderId}/items/{itemId} with authoritative sellPrice
 * 5. Decrements /products/{productId} stock atomically with lastOrderId = orderId
 * 6. Writes immutable audit log entry
 */
export async function placeAuthorizedOrder(
  input: PlaceOrderInput
): Promise<{ orderId: string; orderNumber: string; totalAmount: number }> {
  if (!input.cart.length) {
    throw new Error('Keranjang belanja masih kosong.');
  }
  const nowMs = Date.now();
  const shortCode = String(nowMs).slice(-6);
  const orderId = safeId(`ord-${nowMs}-${Math.floor(Math.random() * 900 + 100)}`);
  const orderNumber = `TB-EC-${shortCode}`;

  try {
    const result = await runTransaction(db, async (tx) => {
      const resolvedItems: Array<{
        productId: string;
        sku: string;
        productName: string;
        unit: string;
        unitPrice: number;
        qty: number;
        lineTotal: number;
        nextStock: number;
      }> = [];

      // ALL reads first (Firestore transaction contract)
      for (const entry of input.cart) {
        const pRef = doc(db, 'products', entry.product.id);
        const pSnap = await tx.get(pRef);
        if (!pSnap.exists()) {
          throw new Error(`Produk "${entry.product.name}" tidak lagi tersedia.`);
        }
        const pData = pSnap.data() as Omit<CloudProduct, 'id'>;
        if (pData.status !== 'Aktif') {
          throw new Error(`Produk "${pData.name}" sedang nonaktif.`);
        }
        const qty = Math.max(1, Math.min(500, Math.round(entry.qty)));
        if (qty > pData.stock) {
          throw new Error(
            `Stok "${pData.name}" tersisa ${pData.stock} ${pData.unit}, tidak cukup untuk ${qty}.`
          );
        }
        resolvedItems.push({
          productId: pSnap.id,
          sku: pData.sku,
          productName: pData.name,
          unit: pData.unit,
          unitPrice: Math.round(pData.sellPrice),
          qty,
          lineTotal: Math.round(pData.sellPrice) * qty,
          nextStock: pData.stock - qty,
        });
      }

      const subtotal = resolvedItems.reduce((sum, it) => sum + it.lineTotal, 0);
      const isPickup = input.deliveryMethod === 'Ambil di Toko';
      const safeDistance = isPickup ? 0 : Math.max(0, Math.min(2000, Math.round(input.distanceKm)));
      const rawShipping = calcShippingFee(subtotal, input.deliveryMethod, safeDistance);
      const voucherEval = evaluateVoucher(
        input.voucherCode || '',
        subtotal,
        rawShipping,
        input.deliveryMethod
      );
      const discountAmount = voucherEval.valid ? Math.min(25000, voucherEval.productDiscount) : 0;
      const shippingFee = isPickup ? 0 : Math.max(0, rawShipping - voucherEval.shippingDiscount);
      const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);
      const itemCount = resolvedItems.reduce((sum, it) => sum + it.qty, 0);

      // Writes after all reads
      tx.set(doc(db, 'orders', orderId), {
        orderNumber,
        buyerUid: input.buyerUid,
        buyerName: clampStr(input.buyerName, 100),
        buyerEmail: clampStr(input.buyerEmail, 120),
        buyerPhone: clampStr(input.buyerPhone, 30),
        shippingAddress: isPickup
          ? clampStr(`Ambil di ${TOKO_BELLS_STORE.name} - ${TOKO_BELLS_STORE.address}`, 300)
          : clampStr(input.shippingAddress, 300),
        shippingCity: isPickup ? 'Tangerang' : clampStr(input.shippingCity, 80),
        postalCode: clampStr(input.postalCode, 12),
        paymentMethod: input.paymentMethod,
        deliveryMethod: input.deliveryMethod,
        distanceKm: safeDistance,
        pickupSchedule: isPickup ? clampStr(input.pickupSchedule, 80) : '',
        voucherCode: voucherEval.valid && voucherEval.voucher ? voucherEval.voucher.code : '',
        discountAmount,
        notes: clampStr(input.notes, 300),
        subtotal,
        shippingFee,
        totalAmount,
        itemCount,
        status: 'Menunggu Pembayaran',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      resolvedItems.forEach((it, idx) => {
        const itemId = safeId(`item-${idx + 1}-${it.productId}`);
        tx.set(doc(db, 'orders', orderId, 'items', itemId), {
          productId: it.productId,
          sku: it.sku,
          productName: it.productName,
          unit: it.unit,
          unitPrice: it.unitPrice,
          qty: it.qty,
          lineTotal: it.lineTotal,
        });
        tx.update(doc(db, 'products', it.productId), {
          stock: it.nextStock,
          lastOrderId: orderId,
          updatedAt: serverTimestamp(),
        });
      });

      tx.set(doc(db, 'auditLogs', safeId(`log-${orderId}`)), {
        actorUid: input.buyerUid,
        actorEmail: clampStr(input.buyerEmail, 120),
        action: 'CHECKOUT_ONLINE',
        entity: 'orders',
        entityId: orderId,
        summary: `Pesanan ${orderNumber} (${itemCount} item, Rp ${totalAmount.toLocaleString('id-ID')}) masuk ke ERP Sales.`,
        createdAt: serverTimestamp(),
      });

      return { orderId, orderNumber, totalAmount };
    });

    return result;
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes('Stok') ||
        err.message.includes('tidak lagi') ||
        err.message.includes('nonaktif'))
    ) {
      throw err;
    }
    handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
  }
}

export function subscribeBuyerOrders(
  uid: string,
  onData: (orders: CloudOrder[]) => void,
  onError: (err: unknown) => void
): () => void {
  const q = query(
    collection(db, 'orders'),
    where('buyerUid', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const orders = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CloudOrder, 'id'>),
      }));
      orders.sort((a, b) => {
        const ta = (a.createdAt as Timestamp | null)?.toMillis?.() ?? 0;
        const tb = (b.createdAt as Timestamp | null)?.toMillis?.() ?? 0;
        return tb - ta;
      });
      onData(orders);
    },
    (err) => onError(err)
  );
}

export function subscribeAllOrdersAdmin(
  onData: (orders: CloudOrder[]) => void,
  onError: (err: unknown) => void
): () => void {
  const q = query(collection(db, 'orders'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const orders = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CloudOrder, 'id'>),
      }));
      orders.sort((a, b) => {
        const ta = (a.createdAt as Timestamp | null)?.toMillis?.() ?? 0;
        const tb = (b.createdAt as Timestamp | null)?.toMillis?.() ?? 0;
        return tb - ta;
      });
      onData(orders);
    },
    (err) => onError(err)
  );
}

export async function loadOrderItems(orderId: string): Promise<CloudOrderItem[]> {
  const path = `orders/${orderId}/items`;
  try {
    const snap = await getDocs(query(collection(db, 'orders', orderId, 'items'), limit(100)));
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CloudOrderItem, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateOrderStatusAdmin(
  order: CloudOrder,
  nextStatus: OrderStatus,
  adminUid: string,
  adminEmail: string
): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', order.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'auditLogs', safeId(`log-sts-${order.id}-${Date.now()}`)), {
      actorUid: adminUid,
      actorEmail: clampStr(adminEmail, 120),
      action: 'UBAH_STATUS',
      entity: 'orders',
      entityId: order.id,
      summary: `Status ${order.orderNumber} diubah dari "${order.status}" ke "${nextStatus}".`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function cancelBuyerOrder(
  order: CloudOrder,
  buyerUid: string,
  buyerEmail: string
): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'orders', order.id), {
      status: 'Dibatalkan',
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'auditLogs', safeId(`log-cnl-${order.id}-${Date.now()}`)), {
      actorUid: buyerUid,
      actorEmail: clampStr(buyerEmail, 120),
      action: 'BATAL_PESANAN',
      entity: 'orders',
      entityId: order.id,
      summary: `Pembeli membatalkan pesanan ${order.orderNumber}.`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export function subscribeAllCustomersAdmin(
  onData: (users: UserProfile[]) => void,
  onError: (err: unknown) => void
): () => void {
  const q = query(collection(db, 'users'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => d.data() as UserProfile);
      list.sort((a, b) => a.displayName.localeCompare(b.displayName));
      onData(list);
    },
    (err) => onError(err)
  );
}

export function subscribeAuditLogsAdmin(
  onData: (logs: CloudAuditLog[]) => void,
  onError: (err: unknown) => void
): () => void {
  const q = query(collection(db, 'auditLogs'), limit(80));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CloudAuditLog, 'id'>),
      }));
      list.sort((a, b) => {
        const ta = (a.createdAt as Timestamp | null)?.toMillis?.() ?? 0;
        const tb = (b.createdAt as Timestamp | null)?.toMillis?.() ?? 0;
        return tb - ta;
      });
      onData(list);
    },
    (err) => onError(err)
  );
}
