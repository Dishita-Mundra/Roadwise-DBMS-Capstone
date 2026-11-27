export type UserRole = 'admin' | 'officer' | 'owner';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  badgeNumber?: string;
  assignedZone?: string;
  ownerId?: string;
  officerId?: string;
  isDemo?: boolean;
  avatarUrl?: string;
  createdAt: string;
}

// 1. OWNER
export interface Owner {
  ownerId: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  aadharNumber?: string;
  registrationDate: string;
}

// 2. VEHICLE
export interface Vehicle {
  vehicleId: string;
  registrationNumber: string; // e.g. DL-01-AB-1234
  vehicleType: 'Car / Sedan' | 'SUV' | 'Two-Wheeler' | 'Commercial Truck' | 'Electric Bus' | 'Auto Rickshaw';
  brand: string;
  model: string;
  color: string;
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'CNG';
  chassisNumber: string;
  engineNumber: string;
  registrationDate: string;
  ownerId: string;
  ownerName: string;
  insuranceValidTill: string;
  pucValidTill: string;
  vehicleStatus: 'Active' | 'Flagged' | 'Suspended';
}

// 3. DRIVER
export interface Driver {
  driverId: string;
  driverName: string;
  dateOfBirth: string;
  phone: string;
  address: string;
  ownerId: string;
  primaryVehicleId?: string;
  bloodGroup?: string;
  status: 'Active' | 'Suspended';
}

// 4. LICENSE
export interface License {
  licenseId: string;
  licenseNumber: string; // e.g. DL-1420110012345
  driverId: string;
  driverName: string;
  licenseType: 'MCWG' | 'LMV-NT' | 'LMV-TR' | 'HMV';
  issueDate: string;
  expiryDate: string;
  issuingAuthority: string;
  licenseStatus: 'Valid' | 'Expired' | 'Suspended';
}

// 5. VIOLATION_TYPE
export interface ViolationType {
  violationTypeId: string;
  categoryName: string;
  sectionCode: string; // Motor Vehicles Act section, e.g. Sec 183(1)
  defaultPenalty: number;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  description: string;
}

// 6. LOCATION
export interface Location {
  locationId: string;
  locationName: string;
  areaZone: string;
  city: string;
  speedLimitKmph: number;
  isHotspot: boolean;
  latitude: number;
  longitude: number;
}

// 7. OFFICER
export interface Officer {
  officerId: string;
  name: string;
  badgeNumber: string;
  email: string;
  phone: string;
  assignedLocationId: string;
  assignedZone: string;
  designation: 'Traffic Sub-Inspector' | 'Head Constable' | 'Traffic Inspector' | 'Assistant Commissioner';
  status: 'On Duty' | 'Off Duty' | 'On Leave';
  violationsRecordedCount: number;
}

// 8. EVIDENCE
export interface Evidence {
  evidenceId: string;
  violationId: string;
  cameraId: string;
  evidenceType: 'High-Speed Camera' | 'ANPR Snapshot' | 'Bodycam Video' | 'Handheld Officer Photo' | 'CCTV Footage';
  fileName: string;
  fileUrl: string;
  captureDateTime: string;
  location: string;
  tags: string[];
  anprAccuracyPercent?: number;
  detectedSpeedKmph?: number;
  description: string;
  // MongoDB extension semi-structured fields:
  mongoMetadata?: {
    sensorMake: string;
    focalLengthMm: number;
    lightCondition: 'Daylight' | 'Night / Streetlight' | 'Twilight' | 'Inclement Weather';
    aiConfidenceScore: number;
    boundingBox?: { x: number; y: number; width: number; height: number };
    hashFingerprint: string;
  };
}

// 9. VIOLATION
export interface Violation {
  violationId: string;
  vehicleId: string;
  vehicleRegistration: string;
  driverId?: string;
  driverName?: string;
  ownerName: string;
  violationTypeId: string;
  violationType: string;
  sectionCode: string;
  penaltyAmount: number;
  locationId: string;
  locationName: string;
  officerId: string;
  officerName: string;
  officerBadge: string;
  violationDateTime: string;
  description: string;
  violationStatus: 'Pending' | 'Challan Generated' | 'Paid' | 'Under Appeal' | 'Dismissed';
  evidenceId?: string;
  evidenceUrl?: string;
}

// 10. CHALLAN
export interface Challan {
  challanId: string;
  challanNumber: string; // e.g. RW-2026-CH-8492
  violationId: string;
  vehicleId: string;
  vehicleRegistration: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  violationType: string;
  sectionCode: string;
  locationName: string;
  issueDate: string;
  dueDate: string;
  fineAmount: number;
  lateFee: number;
  totalAmount: number;
  challanStatus: 'Pending' | 'Paid' | 'Overdue' | 'Under Appeal' | 'Cancelled';
  evidenceUrl?: string;
  officerName: string;
  officerBadge: string;
}

// 11. PAYMENT
export interface Payment {
  paymentId: string;
  challanId: string;
  challanNumber: string;
  vehicleRegistration: string;
  paymentDate: string;
  amount: number;
  paymentMethod: 'UPI' | 'Debit/Credit Card' | 'Net Banking' | 'RoadWise Digital Wallet';
  transactionReference: string; // e.g. TXN-8930219482
  paymentStatus: 'Success' | 'Failed' | 'Pending';
  payerName: string;
  receiptNumber: string; // e.g. RCP-2026-9481
}

// 12. APPEAL
export interface Appeal {
  appealId: string;
  challanId: string;
  challanNumber: string;
  vehicleRegistration: string;
  ownerId: string;
  ownerName: string;
  appealDate: string;
  appealReason: string;
  supportingEvidenceUrl?: string;
  appealStatus: 'Submitted' | 'Under Review' | 'Approved' | 'Rejected';
  officerDecision?: string;
  decisionDate?: string;
  reviewedByOfficer?: string;
  remarks?: string;
}

// Notification
export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'challan_new' | 'challan_due' | 'payment_success' | 'payment_failed' | 'appeal_submitted' | 'appeal_updated' | 'license_expiry';
  timestamp: string;
  read: boolean;
  link?: string;
  relatedId?: string;
}
