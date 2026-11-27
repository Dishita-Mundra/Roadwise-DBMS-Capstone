# RoadWise Firestore Security Specification

## 1. Data Invariants
1. **Identity & Role Integrity**:
   - Users in `/users/{userId}` can only create their own profile (`userId == request.auth.uid` and `incoming().id == request.auth.uid`) with default role `'owner'` and verified email (`request.auth.token.email_verified == true`), unless performed by a verified admin.
   - Non-admin users cannot escalate `role` or modify `id`, `email`, `badgeNumber`, or `createdAt`.
   - PII (`/users/{userId}`) is strictly isolated to `isOwner(userId)` or `isAdmin()`.
2. **Path Variable & Payload Size Hardening**:
   - All single-document target paths (`get`, `create`, `update`, `delete`) enforce `isValidId(docId)` (`^[a-zA-Z0-9_\\-]+$`, length `1..128`).
   - Every string field enforces `.size()` upper bounds, and every write enforces strict key allowlists (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly` + `isValid[Entity]` on update).
3. **Ownership & State Machine Integrity**:
   - Vehicles (`/vehicles/{vehicleId}`), Violations (`/violations/{violationId}`), Appeals (`/appeals/{appealId}`), and Payments (`/payments/{paymentId}`) bind `ownerId` immutably on updates (`incoming().ownerId == existing().ownerId`).
   - Violations cannot be modified by officers once `'Dismissed'`. Owners can only transition `'Pending'` violations to `'Paid'` or `'Under Appeal'`.
   - Appeals created by owners must start with `status == 'Submitted'` and `ownerId == request.auth.uid`.
   - Evidence (`/evidence/{evidenceId}`) is restricted strictly to verified officers and admins.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Privilege Escalation on Signup**: Owner creates `/users/user_123` with `{ id: "user_123", email: "evil@test.com", name: "Evil", role: "admin" }`. -> `PERMISSION_DENIED`
2. **Email Spoofing Without Verification**: Unverified user (`email_verified: false`, `email: "komaljamui26@gmail.com"`) attempts to read `/users/other_uid` or write `/admins/evil`. -> `PERMISSION_DENIED`
3. **Ghost / Shadow Field Injection**: Authenticated user creates `/vehicles/veh_1` with valid fields plus `{ isExempt: true }`. -> `PERMISSION_DENIED`
4. **Cross-Tenant PII Read**: Authenticated owner A (`uid: ownerA`) attempts `get` on `/users/ownerB`. -> `PERMISSION_DENIED`
5. **Blanket List Query Scraping**: Authenticated owner A runs an unfiltered `list` query on `/users` or `/evidence`. -> `PERMISSION_DENIED`
6. **ID Poisoning / Path Traversal**: Authenticated user writes to `/vehicles/../../../etc/passwd` or a 300-character ID string. -> `PERMISSION_DENIED`
7. **OwnerId Spoofing on Create**: Owner A creates `/appeals/app_99` setting `ownerId: "ownerB"`. -> `PERMISSION_DENIED`
8. **State Shortcutting on Appeal Create**: Owner A creates `/appeals/app_100` with `status: "Approved"`. -> `PERMISSION_DENIED`
9. **Terminal State Tampering**: Officer attempts to update `/violations/vio_1` where `existing().status == "Dismissed"`. -> `PERMISSION_DENIED`
10. **Value Poisoning / Type Mismatch**: Owner attempts to update `/violations/vio_1` setting `penaltyAmount: "free"` or a 2KB string in `location`. -> `PERMISSION_DENIED`
11. **Owner Reassignment Update-Gap**: Owner A updates `/vehicles/veh_1` attempting to overwrite `ownerId` to `"ownerB"`. -> `PERMISSION_DENIED`
12. **Unauthorized Evidence Tampering**: Vehicle owner attempts to create or update `/evidence/evd_1`. -> `PERMISSION_DENIED`
