# Security Specification — Toko Bells E-Commerce & ERP Cloud Sync

## 1. Data Invariants
1. Every public product in `/products/{productId}` excludes wholesale cost (`buyPrice`); cost data is strictly isolated in `/productCosts/{productId}` (admin-only).
2. Every customer profile in `/users/{userId}` can only be read by `request.auth.uid == userId` or verified admin (`isAdmin()`). Self-registration always forces `role == 'customer'`.
3. Every order in `/orders/{orderId}` must have `buyerUid == request.auth.uid` on creation, initial `status == 'Menunggu Pembayaran'`, and server timestamp `request.time`.
4. Every order line item in `/orders/{orderId}/items/{itemId}` must reference an existing product in `/products/{productId}`, match its authoritative `sellPrice`, and compute `lineTotal == unitPrice * qty`.
5. Non-admin stock decrements on `/products/{productId}` must strictly decrease stock (`0 <= newStock < oldStock`), only touch `['stock', 'updatedAt', 'lastOrderId']`, and atomically reference an order owned by `request.auth.uid` via `existsAfter` + `getAfter`.
6. Audit logs in `/auditLogs/{logId}` are append-only (`update` and `delete` denied even for admins).
7. Admin identity requires `request.auth.token.email_verified == true` and either verified bootstrapped owner email `auliamiftahazzahra966@gmail.com` or existence of `/admins/{request.auth.uid}`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Self-Assigned Admin Role (`users/u1` create):** `{ "uid": "u1", "displayName": "Attacker", "email": "a@x.com", "role": "admin", "createdAt": "<now>", "updatedAt": "<now>" }`
2. **Unverified Admin Email Spoof:** Auth token `{ email: "auliamiftahazzahra966@gmail.com", email_verified: false }` trying to read `/productCosts/prd-1`.
3. **PII Leak (Read Other Buyer Profile):** Customer `u2` calling `get` on `/users/u1`.
4. **Query Scraping All Orders:** Customer `u2` executing unfiltered `list` on `/orders`.
5. **Shadow Field Injection on Order (`orders/o1` create):** Including `"discountOverride": 999999`.
6. **Order Impersonation (`orders/o1` create):** Customer `u2` submitting `"buyerUid": "u1"`.
7. **State Shortcutting on Order (`orders/o1` create):** Submitting `"status": "Selesai"` at creation.
8. **Price Tampering on Line Item (`orders/o1/items/i1` create):** Submitting `"unitPrice": 1` when product `sellPrice` is `10000`.
9. **Unauthorized Stock Tampering (`products/prd-1` update):** Customer setting `"stock": 9999` or decrementing without atomic `lastOrderId` order.
10. **Wholesale Margin Snooping:** Customer calling `get` or `list` on `/productCosts`.
11. **ID Poisoning:** Creating `/orders/<1500-char string>` or `/orders/bad$id!`.
12. **Audit Log Tampering:** Any user (including admin) calling `update` or `delete` on `/auditLogs/log-1`.
