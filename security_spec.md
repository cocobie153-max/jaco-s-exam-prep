# Security Specification — Jaco's Exam Prep (Firestore Rules)

## 1. Data Invariants
1. **Owner-Only Admin Access**: Only the verified owner email (`jacobmsda153@gmail.com` with `email_verified == true`) can list all `/users`, read/delete `/feedback`, update account `status` (`active` / `pending` / `blocked`), or delete user records.
2. **Strict PII Isolation**: Candidate profiles in `/users/{userId}` (containing `mobile`, `email`, and salted PBKDF2 `pinHash`) are readable ONLY by the owning `request.auth.uid == userId` or the verified Admin. Public rankings live separately in `/leaderboard/{userId}` with zero PII (no mobile, email, or PIN hash).
3. **One Mobile = One Account**: Creating `/users/{userId}` requires atomically creating `/mobileIndex/{mobileHash}` where `uid == request.auth.uid`, preventing duplicate registration for the same mobile number.
4. **No Plaintext PINs**: Only `pinHash` (`salt:pbkdf2Hex`, max 200 chars) is stored in Firestore.
5. **Immutable Ownership & Timestamps**: `uid`, `mobile`, `mobileHash`, and `createdAt` cannot be altered by regular users after account creation. `createdAt`, `takenAt`, `updatedAt`, and `lastActiveAt` must match `request.time`.
6. **Blocked Account Enforcement**: Users whose `/users/{userId}.status == 'blocked'` cannot create mock attempts or update leaderboard entries.

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Assigned Admin / Active Bypass on Create**: User creates `/users/{uid}` with `status: 'blocked'` or extra ghost field `isAdmin: true` → DENIED (`hasOnly` + `status == 'active'`).
2. **Unverified Admin Email Spoof**: Caller sets email claim matching owner email with `email_verified: false` → DENIED.
3. **Cross-User PII Read**: Candidate A calls `get('/users/candidateB')` or `list('/users')` → DENIED.
4. **Duplicate Mobile Lock Hijack**: Candidate B tries to overwrite `/mobileIndex/{hashOfA}` → DENIED (no `update` rule; `exists` prevents overwrite).
5. **Shadow Update / Ghost Field**: Candidate updates `/users/{uid}` with `{ name: 'Valid', role: 'admin' }` → DENIED (`affectedKeys().hasOnly(...)`).
6. **Self-Unblock Attempt**: Blocked candidate updates `/users/{uid}` with `{ status: 'active' }` → DENIED (`status` excluded from user update allowlist).
7. **ID Poisoning**: Creating `/users/a*b*c...1500chars` → DENIED (`isValidId`).
8. **Invalid Mobile Format**: Creating `/users/{uid}` with `mobile: '12345'` → DENIED (`matches('^[6-9][0-9]{9}$')`).
9. **Spoofed Mock Score Owner**: Candidate A creates `/users/candidateB/mockAttempts/m1` → DENIED.
10. **PII Leak in Leaderboard**: Candidate writes `mobile` or `pinHash` field into `/leaderboard/{uid}` → DENIED (`hasOnly`).
11. **Feedback Scraping**: Non-admin calls `list('/feedback')` → DENIED.
12. **Timestamp Forgery**: Candidate creates `/feedback/f1` with backdated `createdAt` → DENIED (`incoming().createdAt == request.time`).

## 3. Relationships
- Master source of truth for user identity and account status: `/users/{userId}`
- Subcollection `/users/{userId}/mockAttempts/{attemptId}` verifies parent `/users/{userId}` exists and `status != 'blocked'` via `get()`.
- Public `/leaderboard/{userId}` mirrors non-PII stats of `/users/{userId}` and requires `get(/users/{userId}).data.status != 'blocked'`.
- Uniqueness lock `/mobileIndex/{mobileHash}` prevents duplicate mobile numbers and verifies atomic creation with `existsAfter(/users/{uid})`.
