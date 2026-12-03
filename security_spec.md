# Security Specification — Haq Track Firestore Rules

## 1. Data Invariants
1. Every `HaqCase` document resides under `/users/{userId}/cases/{caseId}` and MUST match an existing verified user (`request.auth.uid == userId` and `request.auth.token.email_verified == true`), with `data.userId == userId`.
2. `UserProfile` documents contain only `uid`, `preferredLang` (`en` | `hi` | `mr`), `createdAt`, and `updatedAt` — zero PII (`email`, `phone`, `aadhaar`) is persisted.
3. No document images, base64 payloads, or shadow keys may be written to Firestore.
4. `createdAt` and `updatedAt` MUST equal server `request.time`; `userId` and `createdAt` are immutable on update.
5. `serviceId` must be one of `income_certificate`, `caste_certificate`, `domicile_certificate`.

## 2. The "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated read or write to `/users/uid1/cases/c1`.
2. Unverified email user (`email_verified: false`) attempting create on `/users/uid1/cases/c1`.
3. Cross-user read/list/write: `uid2` attempting to read or list `/users/uid1/cases`.
4. Identity spoofing: `uid1` creating `/users/uid1/cases/c1` with `userId: "uid2"`.
5. Shadow field injection: `uid1` creating `/users/uid1/cases/c1` with extra key `isAdmin: true` or `imageBase64: "..."`.
6. Invalid `serviceId`: `serviceId: "driving_license"`.
7. Oversized `notes` (> 500 chars) or oversized `officeName` (> 160 chars) Denial-of-Wallet attack.
8. Invalid path ID poisoning: `caseId` exceeding 128 chars or containing invalid symbols (`../evil`).
9. Client-spoofed timestamp: `createdAt` not equal to `request.time`.
10. Immutable field tampering on update: changing `userId` or `createdAt` during update.
11. Unallowed key modification on update: modifying non-whitelisted fields or injecting new shadow keys.
12. Invalid date format in `applicationDate` (e.g. `"18 Nov 2026"` instead of `"2026-11-18"`).
