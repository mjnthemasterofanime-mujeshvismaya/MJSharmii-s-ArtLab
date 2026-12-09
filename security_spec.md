# MJSharmii's ArtLab — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Catalogue Separation**: Public visitors can ONLY read `products` where `status == 'published'` and `marketplace_links` where `isVisible == true` on a published parent product. Draft, unavailable, and archived products are exclusively readable by verified administrators.
2. **PII Isolation**: Customer emails and avatars are isolated inside `/users/{userId}/private/{docId}` and readable/writable only by `request.auth.uid == userId` or verified admins. Newsletter subscribers and contact messages are write-only for visitors and readable/manageable exclusively by verified admins.
3. **Admin RBAC Integrity**: Only `black0warrior0143@gmail.com` (when `email_verified == true`) or documents explicitly registered in `/admins/{uid}` have administrative permissions. Customers cannot self-assign roles or write to `/admins`.
4. **No Download Assets & Safe External URLs**: No `downloads` or `digital_files` collection exists. All `productUrl` and `destinationUrl` fields MUST match `^https://.*` and are size-bounded to prevent `javascript:` / `data:` injection or payload exhaustion.
5. **Temporal & Relational Integrity**: All `createdAt` / `updatedAt` / `clickedAt` / `subscribedAt` fields written from client SDKs are validated against `request.time` (or immutable `createdAt == existing().createdAt` on updates), and all document IDs match `^[a-zA-Z0-9_\\-]+$` with `.size() <= 128`.
6. **Public Analytics Counters**: Public users cannot overwrite arbitrary product metadata; only `viewCount` (+1) or `clickCount` (+1) single-field increments are permitted when a product is published, or full edits by admins.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: `{ email: "black0warrior0143@gmail.com", email_verified: false }` attempting `create` on `/products/p1`.
2. **Shadow Field Injection on User Profile**: `{ uid: "u1", displayName: "Guest", preferredLanguage: "en", themePreference: "dark", isAdmin: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }`.
3. **Draft Product Leak (Query Trust Bypass)**: Unauthenticated `list` on `/products` without `where('status', '==', 'published')`.
4. **JavaScript XSS Marketplace URL**: `{ id: "l1", productId: "p1", marketplaceId: "redbubble", marketplaceName: "Redbubble", marketplaceType: "storefront", productUrl: "javascript:alert(1)", availability: "available", isVisible: true, updatedAt: serverTimestamp() }`.
5. **Cross-User PII Read**: Authenticated user `u2` attempting `get` on `/users/u1/private/profile`.
6. **Cross-User Favourite Tampering**: Authenticated user `u2` attempting `create` on `/users/u1/favourites/p1` with `userId: "u1"`.
7. **ID Poisoning (1.5KB Document ID)**: Creating `/products/` + `'a'.repeat(1500)`.
8. **Orphaned Marketplace Link**: Admin attempting to create `/products/nonexistent/marketplace_links/l1` when parent product does not exist.
9. **Newsletter Scraping**: Authenticated non-admin attempting `list` on `/newsletter_subscribers`.
10. **Contact Message Tampering**: Visitor attempting `update` or `delete` on `/contact_messages/m1`.
11. **Timestamp Forgery**: User attempting `create` on `/outbound_clicks/c1` with backdated `clickedAt` timestamp instead of `request.time`.
12. **Public Product Price/Title Defacement**: Unauthenticated or non-admin user attempting `update` on `/products/p1` changing `title` alongside `viewCount`.
