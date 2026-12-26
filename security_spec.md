# BUMSA Nagongera Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default Deny**: Any unmatched path is denied (`read, write: if false`).
2. **Grand Admin Exclusivity (PII Isolation)**: Student emails, phones, next-of-kin, registration records, and access logs in `member_registrations`, `student_accounts`, `admin_notifications`, and `daily_access_logs` are strictly **unreadable** (`get` and `list`), **unmodifiable** (`update`), and **undeletable** (`delete`) by anyone except the verified Grand Admin (`request.auth.token.email_verified == true` AND (`request.auth.token.email == 'bategasadati10@gmail.com'` OR `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`)).
3. **Zero Credentials in Cloud**: No `password`, `passwordHash`, `passcode`, or `isPrimaryAdmin` field is permitted in any Firestore document.
4. **Path ID Integrity & Poisoning Guard**: Single-document operations (`get`, `create`, `update`, `delete`) require `isValidId(docId)` matching `^[a-zA-Z0-9_\-]+$` with length 3..128, and on `create`, `incoming().id == docId`.
5. **Immutable Identity & Temporal Integrity**: `id` and `createdAt` cannot change on update; `createdAt == request.time` on create and `updatedAt == request.time` when set on update. `daily_access_logs` is strictly immutable (`allow update: if false`).
6. **Self-Assigned Role Prevention**: Public creates on `student_accounts` must set `role == 'student'`, on `member_registrations` must set `status == 'Pending'`, on `admin_notifications` must set `read == false`, and on `daily_access_logs` cannot set `visitorType == 'admin'` unless verified `isAdmin()`.
7. **Strict Keys & Volumetric Bounds**: Every `create` enforces `hasAll` + `hasOnly` and bounded `.size()` checks on every string. No base64 blobs permitted in `photoUrl` (max 500 chars, HTTPS or app-relative `/...` only).
8. **Console-Managed Admin Allowlist**: `/admins/{uid}` blocks all `list`, `create`, `update`, and `delete` from client SDKs.

## 2. The "Dirty Dozen" + Daily Access Attack Payloads (Expected: PERMISSION_DENIED)
1. **Anonymous PII Scrape (`list` on `member_registrations`)**: Unauthenticated client calls `getDocs(collection(db, 'member_registrations'))`.
2. **Authenticated Non-Admin PII Read (`get` on `student_accounts/acc-1`)**: Verified student `other@gmail.com` attempts to read another student's account metadata.
3. **Unverified Admin Email Spoof (`list` on `member_registrations`)**: Token has `email: "bategasadati10@gmail.com"` with `email_verified: false`.
4. **Self-Assigned Admin Role (`create` on `student_accounts/acc-evil`)**: `{ "id": "acc-evil", "role": "admin", "email": "evil@x.com", ... }`.
5. **Shadow Ghost Field (`create` on `member_registrations/mem-shadow`)**: Valid fields plus `"isPrimaryAdmin": true` or `"isVerified": true`.
6. **Plain-Text Password Leak (`create` on `student_accounts/acc-pwd`)**: Valid fields plus `"password": "secret"`.
7. **Pre-Approved Member Status Bypass (`create` on `member_registrations/mem-bypass`)**: Non-admin submits `"status": "Active"`.
8. **Notification Pre-Read Bypass (`create` on `admin_notifications/n-1`)**: Non-admin submits `"read": true`.
9. **1MB Resource Poisoning / Base64 Blob (`create` on `member_registrations/mem-big`)**: `"photoUrl": "data:image/jpeg;base64,AAA..."` (or `fullName` length > 120).
10. **Path ID Poisoning (`create` on `member_registrations/<1500-char-id>`)**: Invalid or mismatched `docId` vs `incoming().id`.
11. **Client-Forged Timestamp (`create` on `member_registrations/mem-time`)**: `"createdAt": "2020-01-01T00:00:00Z"` instead of `request.time`.
12. **Privilege Escalation on `/admins` (`create` on `admins/my-uid`)**: Signed-in user attempts to insert `{ "uid": "my-uid", "email": "me@x.com" }` into `/admins`.
13. **Anonymous Access Log Scrape (`list` on `daily_access_logs`)**: Unauthenticated client attempts to list who opened the app.
14. **Spoofed Admin Access Log (`create` on `daily_access_logs/adm_2026-12-26_spoof`)**: Non-admin submits `"visitorType": "admin"`.
15. **Access Log Tampering (`update` on `daily_access_logs/stu_2026-12-26_x`)**: Any client attempts to modify an existing access log.
