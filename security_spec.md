# Security Specification — Bharat Grand Open-World VI

## 1. Data Invariants
1. **PII Isolation**: Player `email` and `photoURL` live strictly inside `/users/{userId}` and are readable/listable ONLY by the owner (`request.auth.uid == userId`) or a verified admin. Never stored in `/leaderboard/{userId}`.
2. **Master Gate on Cloud Saves**: A `/users/{userId}/saves/{saveId}` document cannot be created or modified unless the parent `/users/{userId}` document exists and its `uid == request.auth.uid`.
3. **Immutable Ownership & Timestamps**: `uid` and `createdAt` cannot be modified after creation (`incoming().uid == existing().uid` and `incoming().createdAt == existing().createdAt`); `createdAt` and `updatedAt` must equal `request.time` from Firestore server time.
4. **Strict Bounds & Anti-Shadow-Keys**: Every string field checks `.size()`, numeric stats enforce finite min/max ranges, bounded arrays (`completedChapters`, `ownedProperties`) enforce `size() <= 50` plus type validation on index 0 when non-empty, and `keys().hasOnly(...)` / `affectedKeys().hasOnly(...)` block shadow fields.
5. **Verified Google Login**: Standard writes require `request.auth != null && request.auth.token.email_verified == true`.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Identity Spoofing on Profile Create**: Authenticated user A writes `/users/{uidA}` with `{ uid: uidB, ... }` -> Denied (`incoming().uid == request.auth.uid`).
2. **PII Snooping on Other User**: Authenticated user A reads `get(/users/{uidB})` -> Denied (`isOwner(userId)` check).
3. **Shadow Ghost Field on Profile**: User A creates `/users/{uidA}` with `{ ..., isAdmin: true }` -> Denied (`keys().hasOnly(...)`).
4. **Unverified Admin Email Spoof**: User with unverified email token attempts admin read/write -> Denied (`email_verified == true`).
5. **Orphaned Save Write**: User A writes `/users/{uidA}/saves/career` without parent `/users/{uidA}` existing -> Denied (Master Gate `exists/get` on parent).
6. **Client Timestamp Tampering**: User A creates `/leaderboard/{uidA}` with `updatedAt: new Date(0)` -> Denied (`== request.time`).
7. **Leaderboard Score Overflow**: User A writes `stuntBestM: 999999999` -> Denied (range `<= 50000`).
8. **ID Poisoning**: User writes `/users/${'a'.repeat(500)}` or `/users/bad$id` -> Denied (`isValidId()` regex + `size() <= 128`).
9. **Unbounded Array Bomb**: User writes `completedChapters: [51 items]` -> Denied (`size() <= 50`).
10. **Array Element Type Poisoning**: User writes `completedChapters: [123]` -> Denied (`list[0] is string`).
11. **Overwrite Rival Leaderboard**: User A writes `/leaderboard/{uidB}` -> Denied (`userId == request.auth.uid` and `incoming().uid == request.auth.uid`).
12. **Mutate Immutable `createdAt`**: User A updates `/users/{uidA}/saves/career` changing `createdAt` or `uid` -> Denied (`affectedKeys().hasOnly(...)` + equality invariant).
