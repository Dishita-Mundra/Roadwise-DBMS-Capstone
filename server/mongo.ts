import mongoose from 'mongoose';
import type { RoadWiseDatabase } from './db.ts';
import {
  UserModel,
  OwnerModel,
  VehicleModel,
  DriverModel,
  LicenseModel,
  ViolationTypeModel,
  LocationModel,
  OfficerModel,
  EvidenceModel,
  ViolationModel,
  ChallanModel,
  PaymentModel,
  AppealModel,
  NotificationModel,
} from './models/index.ts';

let mongoConnected = false;

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

export async function connectMongo(): Promise<boolean> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.log('[MongoDB] MONGODB_URI not set. Falling back to local JSON file persistence.');
    return false;
  }

  try {
    console.log(`[MongoDB] Connecting to MongoDB at ${uri.replace(/\/\/.*@/, '//<credentials>@')}...`);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    mongoConnected = true;
    console.log('[MongoDB] Connected successfully to MongoDB!');
    return true;
  } catch (err) {
    mongoConnected = false;
    console.warn('[MongoDB] Connection failed:', (err as Error).message);
    console.warn('[MongoDB] Operating in local file fallback mode.');
    return false;
  }
}

export async function seedMongoIfEmpty(seedData: RoadWiseDatabase): Promise<void> {
  if (!isMongoConnected()) return;

  try {
    const userCount = await UserModel.countDocuments();
    if (userCount === 0) {
      console.log('[MongoDB] Initializing empty MongoDB database with seed records...');
      if (seedData.users?.length) await UserModel.insertMany(seedData.users);
      if (seedData.owners?.length) await OwnerModel.insertMany(seedData.owners);
      if (seedData.vehicles?.length) await VehicleModel.insertMany(seedData.vehicles);
      if (seedData.drivers?.length) await DriverModel.insertMany(seedData.drivers);
      if (seedData.licenses?.length) await LicenseModel.insertMany(seedData.licenses);
      if (seedData.violationTypes?.length) await ViolationTypeModel.insertMany(seedData.violationTypes);
      if (seedData.locations?.length) await LocationModel.insertMany(seedData.locations);
      if (seedData.officers?.length) await OfficerModel.insertMany(seedData.officers);
      if (seedData.evidence?.length) await EvidenceModel.insertMany(seedData.evidence);
      if (seedData.violations?.length) await ViolationModel.insertMany(seedData.violations);
      if (seedData.challans?.length) await ChallanModel.insertMany(seedData.challans);
      if (seedData.payments?.length) await PaymentModel.insertMany(seedData.payments);
      if (seedData.appeals?.length) await AppealModel.insertMany(seedData.appeals);
      if (seedData.notifications?.length) await NotificationModel.insertMany(seedData.notifications);
      console.log('[MongoDB] Database seeding completed successfully.');
    } else {
      console.log(`[MongoDB] Existing database found (${userCount} users). Skipping initial seed.`);
    }
  } catch (error) {
    console.error('[MongoDB] Error checking or seeding MongoDB:', error);
  }
}

export async function loadDatabaseFromMongo(): Promise<RoadWiseDatabase | null> {
  if (!isMongoConnected()) return null;

  try {
    const [
      users,
      owners,
      vehicles,
      drivers,
      licenses,
      violationTypes,
      locations,
      officers,
      evidence,
      violations,
      challans,
      payments,
      appeals,
      notifications,
    ] = await Promise.all([
      UserModel.find().lean(),
      OwnerModel.find().lean(),
      VehicleModel.find().lean(),
      DriverModel.find().lean(),
      LicenseModel.find().lean(),
      ViolationTypeModel.find().lean(),
      LocationModel.find().lean(),
      OfficerModel.find().lean(),
      EvidenceModel.find().lean(),
      ViolationModel.find().lean(),
      ChallanModel.find().lean(),
      PaymentModel.find().lean(),
      AppealModel.find().lean(),
      NotificationModel.find().lean(),
    ]);

    // Strip mongo _id and __v
    const cleanDoc = <T>(doc: any): T => {
      const { _id, __v, ...rest } = doc;
      return rest as T;
    };

    return {
      users: users.map(cleanDoc),
      owners: owners.map(cleanDoc),
      vehicles: vehicles.map(cleanDoc),
      drivers: drivers.map(cleanDoc),
      licenses: licenses.map(cleanDoc),
      violationTypes: violationTypes.map(cleanDoc),
      locations: locations.map(cleanDoc),
      officers: officers.map(cleanDoc),
      evidence: evidence.map(cleanDoc),
      violations: violations.map(cleanDoc),
      challans: challans.map(cleanDoc),
      payments: payments.map(cleanDoc),
      appeals: appeals.map(cleanDoc),
      notifications: notifications.map(cleanDoc),
    };
  } catch (error) {
    console.error('[MongoDB] Failed to read database snapshot from MongoDB:', error);
    return null;
  }
}

export async function persistDatabaseToMongo(data: RoadWiseDatabase): Promise<void> {
  if (!isMongoConnected()) return;

  try {
    const replaceAll = async (Model: any, items: any[]) => {
      await Model.deleteMany({});
      if (items?.length) {
        await Model.insertMany(items);
      }
    };

    await Promise.all([
      replaceAll(UserModel, data.users || []),
      replaceAll(OwnerModel, data.owners || []),
      replaceAll(VehicleModel, data.vehicles || []),
      replaceAll(DriverModel, data.drivers || []),
      replaceAll(LicenseModel, data.licenses || []),
      replaceAll(ViolationTypeModel, data.violationTypes || []),
      replaceAll(LocationModel, data.locations || []),
      replaceAll(OfficerModel, data.officers || []),
      replaceAll(EvidenceModel, data.evidence || []),
      replaceAll(ViolationModel, data.violations || []),
      replaceAll(ChallanModel, data.challans || []),
      replaceAll(PaymentModel, data.payments || []),
      replaceAll(AppealModel, data.appeals || []),
      replaceAll(NotificationModel, data.notifications || []),
    ]);
  } catch (error) {
    console.error('[MongoDB] Failed to persist data snapshot to MongoDB:', error);
  }
}
