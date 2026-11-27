import fs from 'node:fs';
import path from 'node:path';
import type {
  Owner,
  Vehicle,
  Driver,
  License,
  ViolationType,
  Location,
  Officer,
  Evidence,
  Violation,
  Challan,
  Payment,
  Appeal,
  AppNotification,
  UserRole,
} from '../src/types/index.ts';
import {
  INITIAL_OWNERS,
  INITIAL_VEHICLES,
  INITIAL_DRIVERS,
  INITIAL_LICENSES,
  INITIAL_VIOLATION_TYPES,
  INITIAL_LOCATIONS,
  INITIAL_OFFICERS,
  INITIAL_EVIDENCE,
  INITIAL_VIOLATIONS,
  INITIAL_CHALLANS,
  INITIAL_PAYMENTS,
  INITIAL_APPEALS,
  INITIAL_NOTIFICATIONS,
} from '../src/data/mockData.ts';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  badgeNumber?: string;
  assignedZone?: string;
  avatarUrl?: string;
  createdAt: string;
  passwordHash: string | null;
  ownerId?: string;
  officerId?: string;
  isDemo?: boolean;
  authProvider?: 'local' | 'firebase';
}

export interface RoadWiseDatabase {
  users: StoredUser[];
  owners: Owner[];
  vehicles: Vehicle[];
  drivers: Driver[];
  licenses: License[];
  violationTypes: ViolationType[];
  locations: Location[];
  officers: Officer[];
  evidence: Evidence[];
  violations: Violation[];
  challans: Challan[];
  payments: Payment[];
  appeals: Appeal[];
  notifications: AppNotification[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'roadwise-db.json');

function clone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val));
}

function buildSeedUsers(): StoredUser[] {
  return [
    {
      id: 'USR-ADMIN-01',
      name: 'Dr. Alok Verma (Director General)',
      email: 'admin@roadwise.gov.in',
      role: 'admin',
      badgeNumber: 'HQ-ADMIN-01',
      assignedZone: 'National Traffic Command & Control',
      phone: '+91 98100 00001',
      avatarUrl:
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
      createdAt: '2023-01-01',
      passwordHash: null, // Claimed via first-run setup or ADMIN_PASSCODE env
      authProvider: 'local',
    },
    {
      id: 'USR-OFFICER-01',
      name: 'Inspector Vikramaditya Rathore',
      email: 'officer@roadwise.gov.in',
      role: 'officer',
      badgeNumber: 'TRF-DL-8821',
      assignedZone: 'Central Zone - Connaught Place',
      phone: '+91 98188 11223',
      officerId: 'OFF-601',
      createdAt: '2023-01-01',
      passwordHash: null,
      authProvider: 'local',
    },
    {
      id: 'USR-OFFICER-02',
      name: 'Sub-Inspector Kavita Salunkhe',
      email: 'kavita.salunkhe@traffic.mh.gov.in',
      role: 'officer',
      badgeNumber: 'TRF-MH-4419',
      assignedZone: 'South-West Corridor - Sea Link',
      phone: '+91 98219 22334',
      officerId: 'OFF-602',
      createdAt: '2023-01-01',
      passwordHash: null,
      authProvider: 'local',
    },
    {
      id: 'USR-OFFICER-03',
      name: 'Head Constable Manoj Tyagi',
      email: 'manoj.tyagi@traffic.up.gov.in',
      role: 'officer',
      badgeNumber: 'TRF-UP-9012',
      assignedZone: 'Expressway Sector - Km 14',
      phone: '+91 97112 33445',
      officerId: 'OFF-603',
      createdAt: '2023-01-01',
      passwordHash: null,
      authProvider: 'local',
    },
    {
      id: 'USR-OFFICER-04',
      name: 'Assistant Commissioner S. Nanjappa',
      email: 's.nanjappa@bengalurutraffic.org',
      role: 'officer',
      badgeNumber: 'TRF-KA-1102',
      assignedZone: 'Tech Corridor - Silk Board',
      phone: '+91 98450 44556',
      officerId: 'OFF-604',
      createdAt: '2023-01-01',
      passwordHash: null,
      authProvider: 'local',
    },
    {
      id: 'USR-OWNER-01',
      name: 'Komal Verma',
      email: 'komaljamui26@gmail.com',
      role: 'admin',
      assignedZone: 'Sector 62, Noida',
      phone: '+91 97115 67890',
      ownerId: 'OWN-104',
      avatarUrl:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      createdAt: '2023-02-18',
      passwordHash: null,
      authProvider: 'firebase',
    },
  ];
}

export function createInitialSeedData(): RoadWiseDatabase {
  return {
    users: buildSeedUsers(),
    owners: clone(INITIAL_OWNERS),
    vehicles: clone(INITIAL_VEHICLES),
    drivers: clone(INITIAL_DRIVERS),
    licenses: clone(INITIAL_LICENSES),
    violationTypes: clone(INITIAL_VIOLATION_TYPES),
    locations: clone(INITIAL_LOCATIONS),
    officers: clone(INITIAL_OFFICERS),
    evidence: clone(INITIAL_EVIDENCE),
    violations: clone(INITIAL_VIOLATIONS),
    challans: clone(INITIAL_CHALLANS),
    payments: clone(INITIAL_PAYMENTS),
    appeals: clone(INITIAL_APPEALS),
    notifications: clone(INITIAL_NOTIFICATIONS),
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readDbFromDisk(): RoadWiseDatabase {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    const seeded = createInitialSeedData();
    writeDbToDisk(seeded);
    return seeded;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  const parsed = JSON.parse(raw) as RoadWiseDatabase;
  let dirty = false;

  // Deduplicate officers by officerId (preserve highest violation count if duplicates exist)
  const dedupedOfficersMap = new Map<string, Officer>();
  for (const off of parsed.officers || []) {
    const existing = dedupedOfficersMap.get(off.officerId);
    if (!existing) {
      dedupedOfficersMap.set(off.officerId, off);
    } else {
      dirty = true;
      if ((off.violationsRecordedCount || 0) > (existing.violationsRecordedCount || 0)) {
        dedupedOfficersMap.set(off.officerId, off);
      }
    }
  }
  if (dedupedOfficersMap.size !== (parsed.officers || []).length) {
    parsed.officers = Array.from(dedupedOfficersMap.values());
    dirty = true;
  }

  // Remove stray non-demo users synthesized for OFF-DEMO-* records and strip officer photos
  const cleanedUsers: StoredUser[] = [];
  for (const u of parsed.users || []) {
    if (
      !u.isDemo &&
      (u.id.startsWith('USR-OFF-DEMO-') || u.officerId?.startsWith('OFF-DEMO-'))
    ) {
      dirty = true;
      continue;
    }
    if (u.role === 'officer' && u.avatarUrl) {
      delete u.avatarUrl;
      dirty = true;
    }
    cleanedUsers.push(u);
  }
  parsed.users = cleanedUsers;

  for (const off of parsed.officers || []) {
    if (off.officerId.startsWith('OFF-DEMO-')) {
      continue;
    }
    const hasUser = parsed.users.some(
      (u) =>
        !u.isDemo &&
        (u.officerId === off.officerId ||
          u.email.toLowerCase() === off.email.toLowerCase())
    );
    if (!hasUser) {
      parsed.users.push({
        id: `USR-${off.officerId}`,
        name: off.name,
        email: off.email.toLowerCase(),
        role: 'officer',
        badgeNumber: off.badgeNumber,
        assignedZone: off.assignedZone,
        phone: off.phone,
        officerId: off.officerId,
        createdAt: '2023-01-01',
        passwordHash: null,
        authProvider: 'local',
      });
      dirty = true;
    }
  }

  if (dirty) {
    writeDbToDisk(parsed);
  }
  return parsed;
}

import {
  connectMongo,
  isMongoConnected,
  loadDatabaseFromMongo,
  persistDatabaseToMongo,
  seedMongoIfEmpty,
} from './mongo.ts';

function writeDbToDisk(data: RoadWiseDatabase): void {
  ensureDataDir();
  const tmpPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

let dbCache: RoadWiseDatabase = readDbFromDisk();
let mutexChain: Promise<void> = Promise.resolve();

export async function initializeDatabase(): Promise<void> {
  const connected = await connectMongo();
  if (connected) {
    const mongoData = await loadDatabaseFromMongo();
    if (mongoData && mongoData.users && mongoData.users.length > 0) {
      console.log('[Database] Loaded authoritative snapshot from MongoDB.');
      dbCache = mongoData;
      writeDbToDisk(dbCache);
    } else {
      console.log('[Database] Seeding MongoDB with initial data...');
      await seedMongoIfEmpty(dbCache);
    }
  }
}

export function getDbSnapshot(): RoadWiseDatabase {
  return dbCache;
}

export async function withDbLock<T>(
  mutator: (db: RoadWiseDatabase) => Promise<{ result: T; persist?: boolean }> | { result: T; persist?: boolean }
): Promise<T> {
  let release!: () => void;
  const previous = mutexChain;
  mutexChain = new Promise<void>((resolve) => {
    release = resolve;
  });

  await previous;
  try {
    const workingCopy = clone(dbCache);
    const { result, persist = true } = await mutator(workingCopy);
    if (persist) {
      writeDbToDisk(workingCopy);
      dbCache = workingCopy;
      if (isMongoConnected()) {
        persistDatabaseToMongo(workingCopy).catch((err) => {
          console.error('[MongoDB] Background sync failed:', err);
        });
      }
    }
    return result;
  } finally {
    release();
  }
}
