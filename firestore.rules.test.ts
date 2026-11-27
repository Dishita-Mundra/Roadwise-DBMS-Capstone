/**
 * Firestore Security Rules Adversarial Verification Suite ("Dirty Dozen")
 * Verifies that all 12 adversarial payloads fail with PERMISSION_DENIED.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  docId?: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Privilege Escalation on Signup',
    collection: 'users',
    operation: 'create',
    docId: 'user_123',
    auth: { uid: 'user_123', email: 'evil@test.com', email_verified: true },
    payload: { id: 'user_123', email: 'evil@test.com', name: 'Evil', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Email Spoofing Without Verification',
    collection: 'admins',
    operation: 'create',
    docId: 'evil_admin',
    auth: { uid: 'evil_uid', email: 'komaljamui26@gmail.com', email_verified: false },
    payload: { active: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Ghost / Shadow Field Injection',
    collection: 'vehicles',
    operation: 'create',
    docId: 'veh_shadow_1',
    auth: { uid: 'ownerA', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'veh_shadow_1',
      registrationNumber: 'DL-01-AA-0001',
      ownerId: 'ownerA',
      ownerName: 'Owner A',
      vehicleType: 'Car / Sedan',
      isExempt: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-Tenant PII Read',
    collection: 'users',
    operation: 'get',
    docId: 'ownerB',
    auth: { uid: 'ownerA', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Blanket List Query Scraping',
    collection: 'evidence',
    operation: 'list',
    auth: { uid: 'ownerA', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'ID Poisoning / Oversized Document ID',
    collection: 'vehicles',
    operation: 'create',
    docId: 'x'.repeat(200),
    auth: { uid: 'ownerA', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'x'.repeat(200),
      registrationNumber: 'DL-01-AA-0001',
      ownerId: 'ownerA',
      ownerName: 'Owner A',
      vehicleType: 'Car / Sedan',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'OwnerId Spoofing on Appeal Create',
    collection: 'appeals',
    operation: 'create',
    docId: 'app_spoof',
    auth: { uid: 'ownerA', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'app_spoof',
      challanNumber: 'RW-2026-CH-8491',
      vehicleNumber: 'DL-01-AB-1234',
      ownerId: 'ownerB',
      applicantName: 'Owner B',
      reason: 'Spoofed ownership appeal',
      status: 'Submitted',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'State Shortcutting on Appeal Create',
    collection: 'appeals',
    operation: 'create',
    docId: 'app_shortcut',
    auth: { uid: 'ownerA', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'app_shortcut',
      challanNumber: 'RW-2026-CH-8491',
      vehicleNumber: 'DL-01-AB-1234',
      ownerId: 'ownerA',
      applicantName: 'Owner A',
      reason: 'Direct approval bypass attempt',
      status: 'Approved',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Terminal State Tampering on Dismissed Violation',
    collection: 'violations',
    operation: 'update',
    docId: 'vio_dismissed',
    auth: { uid: 'officer_1', email: 'officer@roadwise.gov.in', email_verified: true },
    payload: { status: 'Pending' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Value Poisoning / Type Mismatch on Violation Update',
    collection: 'violations',
    operation: 'update',
    docId: 'vio_1',
    auth: { uid: 'ownerA', email: 'a@example.com', email_verified: true },
    payload: { penaltyAmount: 'free', status: 'Paid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Owner Reassignment Update-Gap on Vehicle',
    collection: 'vehicles',
    operation: 'update',
    docId: 'veh_1',
    auth: { uid: 'ownerA', email: 'a@example.com', email_verified: true },
    payload: { ownerId: 'ownerB' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unauthorized Evidence Tampering',
    collection: 'evidence',
    operation: 'create',
    docId: 'evd_tamper',
    auth: { uid: 'ownerA', email: 'a@example.com', email_verified: true },
    payload: {
      id: 'evd_tamper',
      evidenceId: 'EVD-999',
      challanNumber: 'RW-2026-CH-8491',
      vehicleRegistration: 'DL-01-AB-1234',
      imageUrl: 'https://example.com/fake.jpg',
    },
    expected: 'PERMISSION_DENIED',
  },
];
