# Security Specification — Wedding Preparations (Pujapa Checklist)

## 1. Data Invariants
1. **Default Deny**: All paths outside `/weddings/{weddingId}`, `/weddings/{weddingId}/allowed_emails/{emailKey}`, and `/weddings/{weddingId}/pujapa_items/{itemId}` deny read and write.
2. **Verified Identity**: Every read and write on wedding preparation data requires `request.auth != null && request.auth.token.email_verified == true`.
3. **Owner Isolation (PII Protection)**: Only the bootstrapped owner (`shyam1.ss15@gmail.com` with `email_verified == true`) can create/update/delete the workspace document or manage/list `/allowed_emails`. Regular family members can only verify their own membership or access `/pujapa_items`.
4. **Master Gate**: A `pujapa_items/{itemId}` document can only be created if its parent `/weddings/{weddingId}` document exists and the caller is either the owner or listed in `/weddings/{weddingId}/allowed_emails/{emailKey}`.
5. **Audit Integrity**: Every write to `pujapa_items/{itemId}` MUST set `updated_by_uid == request.auth.uid` and `updated_at == request.time`. Clients cannot forge another user's UID or backdate timestamps.
6. **Immutability**: `weddingId`, `itemId`, and `category` on `pujapa_items` cannot be mutated after creation. `ownerUid`, `ownerEmail`, `weddingId`, and `createdAt` on `weddings` cannot be mutated after creation.
7. **Strict Schema & Bounds**: Every document enforces exact `hasAll` + `hasOnly` keys on create, `affectedKeys().hasOnly(...)` on update, strict ID regex `^[a-zA-Z0-9_\-]+$`, and `.size()` caps on every string.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated read/write** to `/weddings/shyam_nilakshi_2027/pujapa_items/dikri_01` → `PERMISSION_DENIED`.
2. **Email spoof attack** (`email: "shyam1.ss15@gmail.com"`, `email_verified: false`) → `PERMISSION_DENIED`.
3. **Unauthorized family outsider** (verified Gmail not in `allowed_emails`) reading `pujapa_items` → `PERMISSION_DENIED`.
4. **Shadow/Ghost field injection** (`is_received: true, isAdmin: true`) on `pujapa_items` create/update → `PERMISSION_DENIED`.
5. **UID spoofing** (`updated_by_uid: "someone_else"`) on `pujapa_items` create/update → `PERMISSION_DENIED`.
6. **Client timestamp forgery** (`updated_at: new Date("2020-01-01")`) → `PERMISSION_DENIED`.
7. **Value poisoning** (`is_received: "yes"` string instead of boolean) → `PERMISSION_DENIED`.
8. **Resource exhaustion / oversized device label** (`updated_by_device: "x".repeat(500)`) → `PERMISSION_DENIED`.
9. **ID poisoning** (`itemId: "bad/id$with%junk"` or `> 128` chars) → `PERMISSION_DENIED`.
10. **Category/immutable mutation** (updating `category` from `dikri_mandva` to `dikra_lagn` on existing doc) → `PERMISSION_DENIED`.
11. **Privilege escalation** (non-owner member attempting to write to `/allowed_emails/{emailKey}`) → `PERMISSION_DENIED`.
12. **PII scraping** (non-owner member attempting `list` on `/allowed_emails` to read all family emails) → `PERMISSION_DENIED`.
