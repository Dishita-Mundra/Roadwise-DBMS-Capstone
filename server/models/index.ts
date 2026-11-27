import mongoose, { Schema } from 'mongoose';

// 1. User Schema
const UserSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, enum: ['admin', 'officer', 'owner'], required: true },
    phone: { type: String },
    badgeNumber: { type: String },
    assignedZone: { type: String },
    avatarUrl: { type: String },
    createdAt: { type: String, default: () => new Date().toISOString() },
    passwordHash: { type: String, default: null },
    ownerId: { type: String },
    officerId: { type: String },
    isDemo: { type: Boolean, default: false },
    authProvider: { type: String, enum: ['local', 'firebase'], default: 'local' },
  },
  { collection: 'users', timestamps: true }
);

// 2. Owner Schema
const OwnerSchema = new Schema(
  {
    ownerId: { type: String, required: true, unique: true },
    ownerName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    aadharNumber: { type: String },
    registrationDate: { type: String, required: true },
  },
  { collection: 'owners', timestamps: true }
);

// 3. Vehicle Schema
const VehicleSchema = new Schema(
  {
    vehicleId: { type: String, required: true, unique: true },
    registrationNumber: { type: String, required: true, unique: true },
    vehicleType: {
      type: String,
      enum: ['Car / Sedan', 'SUV', 'Two-Wheeler', 'Commercial Truck', 'Electric Bus', 'Auto Rickshaw'],
      required: true,
    },
    brand: { type: String, required: true },
    model: { type: String, required: true },
    color: { type: String, required: true },
    fuelType: { type: String, enum: ['Petrol', 'Diesel', 'Electric', 'CNG'], required: true },
    chassisNumber: { type: String, required: true },
    engineNumber: { type: String, required: true },
    registrationDate: { type: String, required: true },
    ownerId: { type: String, required: true },
    ownerName: { type: String, required: true },
    insuranceValidTill: { type: String, required: true },
    pucValidTill: { type: String, required: true },
    vehicleStatus: { type: String, enum: ['Active', 'Flagged', 'Suspended'], default: 'Active' },
  },
  { collection: 'vehicles', timestamps: true }
);

// 4. Driver Schema
const DriverSchema = new Schema(
  {
    driverId: { type: String, required: true, unique: true },
    driverName: { type: String, required: true },
    dateOfBirth: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    ownerId: { type: String, required: true },
    primaryVehicleId: { type: String },
    bloodGroup: { type: String },
    status: { type: String, enum: ['Active', 'Suspended'], default: 'Active' },
  },
  { collection: 'drivers', timestamps: true }
);

// 5. License Schema
const LicenseSchema = new Schema(
  {
    licenseId: { type: String, required: true, unique: true },
    licenseNumber: { type: String, required: true, unique: true },
    driverId: { type: String, required: true },
    driverName: { type: String, required: true },
    licenseType: { type: String, enum: ['MCWG', 'LMV-NT', 'LMV-TR', 'HMV'], required: true },
    issueDate: { type: String, required: true },
    expiryDate: { type: String, required: true },
    issuingAuthority: { type: String, required: true },
    licenseStatus: { type: String, enum: ['Valid', 'Expired', 'Suspended'], default: 'Valid' },
  },
  { collection: 'licenses', timestamps: true }
);

// 6. Violation Type Schema
const ViolationTypeSchema = new Schema(
  {
    violationTypeId: { type: String, required: true, unique: true },
    categoryName: { type: String, required: true },
    sectionCode: { type: String, required: true },
    defaultPenalty: { type: Number, required: true },
    severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], required: true },
    description: { type: String, required: true },
  },
  { collection: 'violation_types', timestamps: true }
);

// 7. Location Schema
const LocationSchema = new Schema(
  {
    locationId: { type: String, required: true, unique: true },
    locationName: { type: String, required: true },
    areaZone: { type: String, required: true },
    city: { type: String, required: true },
    speedLimitKmph: { type: Number, required: true },
    isHotspot: { type: Boolean, default: false },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
  },
  { collection: 'locations', timestamps: true }
);

// 8. Officer Schema
const OfficerSchema = new Schema(
  {
    officerId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    badgeNumber: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    assignedLocationId: { type: String, required: true },
    assignedZone: { type: String, required: true },
    designation: {
      type: String,
      enum: ['Traffic Sub-Inspector', 'Head Constable', 'Traffic Inspector', 'Assistant Commissioner'],
      required: true,
    },
    status: { type: String, enum: ['On Duty', 'Off Duty', 'On Leave'], default: 'On Duty' },
    violationsRecordedCount: { type: Number, default: 0 },
  },
  { collection: 'officers', timestamps: true }
);

// 9. Evidence Schema (semi-structured metadata)
const EvidenceSchema = new Schema(
  {
    evidenceId: { type: String, required: true, unique: true },
    violationId: { type: String, required: true },
    cameraId: { type: String, required: true },
    evidenceType: {
      type: String,
      enum: ['High-Speed Camera', 'ANPR Snapshot', 'Bodycam Video', 'Handheld Officer Photo', 'CCTV Footage'],
      required: true,
    },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    captureDateTime: { type: String, required: true },
    location: { type: String, required: true },
    tags: [{ type: String }],
    anprAccuracyPercent: { type: Number },
    detectedSpeedKmph: { type: Number },
    description: { type: String, required: true },
    mongoMetadata: {
      sensorMake: { type: String },
      focalLengthMm: { type: Number },
      lightCondition: {
        type: String,
        enum: ['Daylight', 'Night / Streetlight', 'Twilight', 'Inclement Weather'],
      },
      aiConfidenceScore: { type: Number },
      boundingBox: {
        x: { type: Number },
        y: { type: Number },
        width: { type: Number },
        height: { type: Number },
      },
      hashFingerprint: { type: String },
    },
  },
  { collection: 'evidence_metadata', timestamps: true }
);

// 10. Violation Schema
const ViolationSchema = new Schema(
  {
    violationId: { type: String, required: true, unique: true },
    vehicleId: { type: String, required: true },
    vehicleRegistration: { type: String, required: true },
    driverId: { type: String },
    driverName: { type: String },
    ownerName: { type: String, required: true },
    violationTypeId: { type: String, required: true },
    violationType: { type: String, required: true },
    sectionCode: { type: String, required: true },
    penaltyAmount: { type: Number, required: true },
    locationId: { type: String, required: true },
    locationName: { type: String, required: true },
    officerId: { type: String, required: true },
    officerName: { type: String, required: true },
    officerBadge: { type: String, required: true },
    violationDateTime: { type: String, required: true },
    description: { type: String, required: true },
    violationStatus: {
      type: String,
      enum: ['Pending', 'Challan Generated', 'Paid', 'Under Appeal', 'Dismissed'],
      default: 'Challan Generated',
    },
    evidenceId: { type: String },
    evidenceUrl: { type: String },
  },
  { collection: 'violations', timestamps: true }
);

// 11. Challan Schema
const ChallanSchema = new Schema(
  {
    challanId: { type: String, required: true, unique: true },
    challanNumber: { type: String, required: true, unique: true },
    violationId: { type: String, required: true },
    vehicleId: { type: String, required: true },
    vehicleRegistration: { type: String, required: true },
    ownerName: { type: String, required: true },
    ownerEmail: { type: String, required: true },
    ownerPhone: { type: String, required: true },
    violationType: { type: String, required: true },
    sectionCode: { type: String, required: true },
    locationName: { type: String, required: true },
    issueDate: { type: String, required: true },
    dueDate: { type: String, required: true },
    fineAmount: { type: Number, required: true },
    lateFee: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    challanStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Overdue', 'Under Appeal', 'Cancelled'],
      default: 'Pending',
    },
    evidenceUrl: { type: String },
    officerName: { type: String, required: true },
    officerBadge: { type: String, required: true },
  },
  { collection: 'challans', timestamps: true }
);

// 12. Payment Schema
const PaymentSchema = new Schema(
  {
    paymentId: { type: String, required: true, unique: true },
    challanId: { type: String, required: true },
    challanNumber: { type: String, required: true },
    vehicleRegistration: { type: String, required: true },
    paymentDate: { type: String, required: true },
    amount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Debit/Credit Card', 'Net Banking', 'RoadWise Digital Wallet'],
      required: true,
    },
    transactionReference: { type: String, required: true, unique: true },
    paymentStatus: { type: String, enum: ['Success', 'Failed', 'Pending'], default: 'Success' },
    payerName: { type: String, required: true },
    receiptNumber: { type: String, required: true, unique: true },
  },
  { collection: 'payments', timestamps: true }
);

// 13. Appeal Schema
const AppealSchema = new Schema(
  {
    appealId: { type: String, required: true, unique: true },
    challanId: { type: String, required: true },
    challanNumber: { type: String, required: true },
    vehicleRegistration: { type: String, required: true },
    ownerId: { type: String, required: true },
    ownerName: { type: String, required: true },
    appealDate: { type: String, required: true },
    appealReason: { type: String, required: true },
    supportingEvidenceUrl: { type: String },
    appealStatus: {
      type: String,
      enum: ['Submitted', 'Under Review', 'Approved', 'Rejected'],
      default: 'Submitted',
    },
    officerDecision: { type: String },
    decisionDate: { type: String },
    reviewedByOfficer: { type: String },
    remarks: { type: String },
  },
  { collection: 'appeals', timestamps: true }
);

// 14. Notification Schema
const NotificationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: [
        'challan_new',
        'challan_due',
        'payment_success',
        'payment_failed',
        'appeal_submitted',
        'appeal_updated',
        'license_expiry',
      ],
      required: true,
    },
    timestamp: { type: String, required: true },
    read: { type: Boolean, default: false },
    link: { type: String },
    relatedId: { type: String },
  },
  { collection: 'notifications', timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
export const OwnerModel = mongoose.models.Owner || mongoose.model('Owner', OwnerSchema);
export const VehicleModel = mongoose.models.Vehicle || mongoose.model('Vehicle', VehicleSchema);
export const DriverModel = mongoose.models.Driver || mongoose.model('Driver', DriverSchema);
export const LicenseModel = mongoose.models.License || mongoose.model('License', LicenseSchema);
export const ViolationTypeModel = mongoose.models.ViolationType || mongoose.model('ViolationType', ViolationTypeSchema);
export const LocationModel = mongoose.models.Location || mongoose.model('Location', LocationSchema);
export const OfficerModel = mongoose.models.Officer || mongoose.model('Officer', OfficerSchema);
export const EvidenceModel = mongoose.models.Evidence || mongoose.model('Evidence', EvidenceSchema);
export const ViolationModel = mongoose.models.Violation || mongoose.model('Violation', ViolationSchema);
export const ChallanModel = mongoose.models.Challan || mongoose.model('Challan', ChallanSchema);
export const PaymentModel = mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
export const AppealModel = mongoose.models.Appeal || mongoose.model('Appeal', AppealSchema);
export const NotificationModel = mongoose.models.Notification || mongoose.model('Notification', NotificationSchema);
