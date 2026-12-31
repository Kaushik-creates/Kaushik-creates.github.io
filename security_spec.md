# Security Specification — Kaushik Jain Portfolio

## Data Invariants
1. Only the verified owner account (`kaushikjain2004@gmail.com` with `email_verified == true`) may create, update, or delete any document under `/portfolios/{portfolioId}` and its subcollections.
2. Public visitors (unauthenticated or signed in with another email) may read `/portfolios/{portfolioId}` and its subcollections **only** when the parent document has `isPublic == true`.
3. When `isPublic == false`, all non-owner `get` and `list` requests return `PERMISSION_DENIED`.
4. Every document ID must satisfy `^[a-zA-Z0-9_-]+$` and length `<= 128`.
5. Every string field has strict `.size()` bounds; every array has strict `.size()` bounds and validates index-0 element type when non-empty.
6. Every URL field allows only `""`, `https://...`, `http://...`, or `/src/assets/...` (blocking `javascript:` or `data:` XSS payloads).
7. `ownerUid` and `createdAt` are immutable after creation; `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
8. Shadow fields outside the declared schema are rejected via `hasOnly()`.

## Dirty Dozen Adversarial Payloads (Must All Return `PERMISSION_DENIED`)
1. **Unauthenticated profile write**: `SET /portfolios/main` with `auth: null` -> DENIED.
2. **Non-owner signed-in write**: `SET /portfolios/main` with `email: "attacker@example.com", email_verified: true` -> DENIED.
3. **Spoofed unverified owner email**: `UPDATE /portfolios/main` with `email: "kaushikjain2004@gmail.com", email_verified: false` -> DENIED.
4. **Shadow field injection**: `UPDATE /portfolios/main` adding `isAdmin: true` -> DENIED by `hasOnly`.
5. **Owner UID hijacking**: `UPDATE /portfolios/main` changing `ownerUid` to `"other-uid"` -> DENIED by immutability guard.
6. **Fake timestamp**: `CREATE /portfolios/main` with client `createdAt: "2020-01-01T00:00:00Z"` -> DENIED by `request.time`.
7. **XSS URL injection**: `CREATE /portfolios/main/projects/p1` with `liveUrl: "javascript:alert(1)"` -> DENIED by URL regex.
8. **Private portfolio leak**: `GET /portfolios/main` by visitor while `isPublic == false` -> DENIED.
9. **Private subcollection leak**: `LIST /portfolios/main/projects` by visitor while parent `isPublic == false` -> DENIED.
10. **ID poisoning attack**: `CREATE /portfolios/main/projects/bad$id!space` -> DENIED by `isValidId`.
11. **Array flooding**: `CREATE /portfolios/main/skills/s1` with 25 items (`> 16`) -> DENIED by array size cap.
12. **Value poisoning on update**: `UPDATE /portfolios/main/projects/p1` setting `title: 12345` or 5000-char string -> DENIED by `isValidProject`.
