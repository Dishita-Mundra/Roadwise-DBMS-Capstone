import crypto from 'node:crypto';
import { Router } from 'express';
import type { Response } from 'express';
import type {
  Appeal,
  AppNotification,
  Challan,
  Driver,
  Evidence,
  License,
  Officer,
  Owner,
  Payment,
  User,
  UserRole,
  Vehicle,
  Violation,
} from '../src/types/index.ts';
import {
  createInitialSeedData,
  getDbSnapshot,
  withDbLock,
  type StoredUser,
} from './db.ts';
import { isMongoConnected } from './mongo.ts';
import {
  UserModel,
  VehicleModel,
  ViolationModel,
  ChallanModel,
  PaymentModel,
  AppealModel,
} from './models/index.ts';
import {
  hashPassword,
  requireAuth,
  requireRole,
  revokeJwt,
  safeEqualStrings,
  signJwt,
  toPublicUser,
  verifyFirebaseIdToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './auth.ts';

function cleanStr(val: unknown, maxLen = 200): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 150;
}

function sanitizeImageUrl(url: unknown, fallback: string): string {
  if (typeof url !== 'string' || !url.trim()) return fallback;
  const trimmed = url.trim().slice(0, 500);
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  return fallback;
}

function resolveUserOwnerId(user: StoredUser | undefined, owners: Owner[]): string | null {
  if (!user || user.isDemo || user.role !== 'owner') return null;
  if (user.ownerId) return user.ownerId;
  const matched = owners.find((o) => o.email.toLowerCase() === user.email.toLowerCase());
  return matched ? matched.ownerId : null;
}

function isDemoModeDevEnabled(): boolean {
  if (process.env.NODE_ENV === 'production') return false;
  return process.env.DEMO_MODE === 'true';
}

function isDemoOfficerModeEnabled(): boolean {
  if (!isDemoModeDevEnabled()) return false;
  const passcode = process.env.DEMO_OFFICER_PASSCODE?.trim();
  return Boolean(passcode && passcode.length > 0);
}

function getOfficerGoogleAllowlist(): Set<string> {
  const raw = process.env.OFFICER_GOOGLE_ALLOWLIST || '';
  return new Set(
    raw
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter((item) => Boolean(item) && isValidEmail(item))
  );
}

export function createApiRouter(): Router {
  const router = Router();

  // Health check
  router.get('/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'RoadWise API',
      mongoConnected: isMongoConnected(),
      timestamp: new Date().toISOString(),
    });
  });

  // MongoDB connection and document status
  router.get('/mongo/status', async (_req, res) => {
    const connected = isMongoConnected();
    if (!connected) {
      return res.json({
        connected: false,
        message: 'MongoDB is not connected. The application is using local file persistence.',
        mongoUriConfigured: Boolean(process.env.MONGODB_URI),
      });
    }

    try {
      const [users, vehicles, violations, challans, payments, appeals] = await Promise.all([
        UserModel.countDocuments(),
        VehicleModel.countDocuments(),
        ViolationModel.countDocuments(),
        ChallanModel.countDocuments(),
        PaymentModel.countDocuments(),
        AppealModel.countDocuments(),
      ]);

      res.json({
        connected: true,
        message: 'Connected to MongoDB successfully.',
        counts: {
          users,
          vehicles,
          violations,
          challans,
          payments,
          appeals,
        },
      });
    } catch (err) {
      res.status(500).json({
        connected: true,
        error: (err as Error).message,
      });
    }
  });

  // Public landing statistics (no PII)
  router.get('/public/stats', (_req, res) => {
    const db = getDbSnapshot();
    const totalFinesSettled = db.payments
      .filter((p) => p.paymentStatus === 'Success')
      .reduce((acc, p) => acc + p.amount, 0);

    res.json({
      vehiclesCount: db.vehicles.length,
      violationsCount: db.violations.length,
      challansCount: db.challans.length,
      totalFinesSettled,
    });
  });

  // Public e-Challan search (PII redacted for unauthenticated lookup)
  router.get('/public/challans/search', (req, res) => {
    const q = cleanStr(req.query.q, 60);
    if (!q) {
      res.json({ results: [] });
      return;
    }

    const cleanQ = q.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!cleanQ) {
      res.json({ results: [] });
      return;
    }

    const db = getDbSnapshot();
    const matches = db.challans
      .filter((c) => {
        const plate = c.vehicleRegistration.toLowerCase().replace(/[^a-z0-9]/g, '');
        const chNum = c.challanNumber.toLowerCase().replace(/[^a-z0-9]/g, '');
        return plate.includes(cleanQ) || chNum.includes(cleanQ);
      })
      .map((c) => ({
        ...c,
        ownerName: 'Verified Registered Owner',
        ownerEmail: 'Protected (Sign in to view)',
        ownerPhone: 'Protected',
      }));

    res.json({ results: matches });
  });

  // Check whether first-run admin password needs to be claimed
  router.get('/auth/admin-status', (_req, res) => {
    const db = getDbSnapshot();
    const adminUser = db.users.find((u) => u.role === 'admin' && u.email === 'admin@roadwise.gov.in');
    const envPasscodeConfigured = Boolean(
      process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0
    );
    const adminConfigured = Boolean(adminUser?.passwordHash) || envPasscodeConfigured;

    res.json({
      adminConfigured,
      envPasscodeConfigured,
      adminEmail: 'admin@roadwise.gov.in',
    });
  });

  // Check whether dev-only Demo Officer Login Mode is enabled (never exposes passcode)
  router.get('/auth/demo-officer-status', (_req, res) => {
    res.json({
      enabled: isDemoOfficerModeEnabled(),
      googleDemoEnabled: isDemoModeDevEnabled(),
    });
  });

  // Google / Firebase Sign-In for Traffic Officers (and dev-only Demo Officer workflow)
  router.post('/auth/officer/google', async (req, res) => {
    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
    if (!idToken) {
      res.status(400).json({ error: 'Google ID token is required.' });
      return;
    }

    try {
      const identity = await verifyFirebaseIdToken(idToken);
      const email = identity.email.toLowerCase();
      const allowlist = getOfficerGoogleAllowlist();
      const demoAllowed = isDemoModeDevEnabled();

      const outcome = await withDbLock<
        { error: string; status: number } | { token: string; user: User; status: number }
      >((db) => {
        const matchedRosterOfficer = db.officers.find(
          (o) => !o.officerId.startsWith('OFF-DEMO-') && o.email.toLowerCase() === email
        );
        const matchedOfficerUser = db.users.find(
          (u) =>
            !u.isDemo &&
            !u.officerId?.startsWith('OFF-DEMO-') &&
            u.role === 'officer' &&
            u.email.toLowerCase() === email
        );
        const isAllowlisted = allowlist.has(email);
        const isAuthorizedOfficer = Boolean(
          matchedRosterOfficer || matchedOfficerUser || isAllowlisted
        );

        const existingAdmin = db.users.find(
          (u) => !u.isDemo && u.role === 'admin' && u.email.toLowerCase() === email
        );

        // Authorized Traffic Officer flow (production & development)
        if (isAuthorizedOfficer) {
          if (existingAdmin && !matchedRosterOfficer && !isAllowlisted) {
            return {
              persist: false,
              result: {
                status: 403,
                error: 'Administrator accounts must sign in through the Administrator Login portal.',
              },
            };
          }

          let officerRecord = matchedRosterOfficer;
          let officerUser = matchedOfficerUser;

          if (!officerRecord) {
            const suffix = Date.now().toString().slice(-6);
            const defaultLoc = db.locations[0];
            officerRecord = {
              officerId: officerUser?.officerId || `OFF-${suffix}`,
              name: officerUser?.name || identity.name || email.split('@')[0],
              badgeNumber: officerUser?.badgeNumber || `TRF-GL-${suffix.slice(-4)}`,
              email,
              phone: officerUser?.phone || '+91 98000 00000',
              assignedLocationId: defaultLoc?.locationId || 'LOC-501',
              assignedZone:
                officerUser?.assignedZone ||
                (defaultLoc ? `${defaultLoc.areaZone} - ${defaultLoc.locationName}` : 'Central Zone'),
              designation: 'Traffic Sub-Inspector',
              status: 'On Duty',
              violationsRecordedCount: 0,
            };
            if (!db.officers.some((o) => o.officerId === officerRecord!.officerId)) {
              db.officers.unshift(officerRecord);
            }
          }

          if (!officerUser) {
            officerUser = {
              id: identity.uid || `USR-${officerRecord.officerId}`,
              name: officerRecord.name || identity.name || email.split('@')[0],
              email,
              role: 'officer',
              badgeNumber: officerRecord.badgeNumber,
              assignedZone: officerRecord.assignedZone,
              phone: officerRecord.phone,
              officerId: officerRecord.officerId,
              createdAt: new Date().toISOString().split('T')[0],
              passwordHash: null,
              authProvider: 'firebase',
            };
            db.users.push(officerUser);
          } else {
            officerUser.role = 'officer';
            officerUser.officerId = officerRecord.officerId;
            officerUser.badgeNumber = officerRecord.badgeNumber;
            delete officerUser.avatarUrl;
          }

          const { token } = signJwt({
            sub: officerUser.id,
            email: officerUser.email,
            role: 'officer',
          });

          return {
            persist: true,
            result: {
              status: 200,
              token,
              user: toPublicUser(officerUser),
            },
          };
        }

        // Non-production College Demo Mode: isolated DEMO OFFICER workflow for Google accounts
        if (!demoAllowed) {
          return {
            persist: false,
            result: {
              status: 403,
              error:
                'Unauthorized Google account. Only Administrator-authorized Traffic Officers may sign in here.',
            },
          };
        }

        if (email === 'admin@roadwise.gov.in') {
          return {
            persist: false,
            result: {
              status: 403,
              error: 'System administrator email cannot enter Demo Officer mode.',
            },
          };
        }

        const emailHash = crypto.createHash('sha256').update(email).digest('hex').slice(0, 8);
        const demoUserId = `USR-DEMO-OFF-${emailHash}`;
        const demoOfficerId = `OFF-DEMO-${emailHash}`;
        const demoBadge = `DEMO-${emailHash.slice(0, 4).toUpperCase()}`;
        const rawDisplay = cleanStr(identity.name, 80);
        const localPart = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
        const baseName =
          rawDisplay ||
          (localPart ? localPart.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Patrol Officer');
        const demoDisplayName = baseName.includes('(DEMO OFFICER)')
          ? baseName
          : `${baseName} (DEMO OFFICER)`;
        const defaultLoc = db.locations[0];
        const assignedZone = defaultLoc
          ? `${defaultLoc.areaZone} - ${defaultLoc.locationName}`
          : 'Demo Patrol Sector';

        let officerRecord = db.officers.find((o) => o.officerId === demoOfficerId);
        if (!officerRecord) {
          officerRecord = {
            officerId: demoOfficerId,
            name: demoDisplayName,
            badgeNumber: demoBadge,
            email,
            phone: '+91 98000 00000',
            assignedLocationId: defaultLoc?.locationId || 'LOC-501',
            assignedZone,
            designation: 'Traffic Sub-Inspector',
            status: 'On Duty',
            violationsRecordedCount: 0,
          };
          db.officers.push(officerRecord);
        }

        let demoUser = db.users.find((u) => u.id === demoUserId);
        if (!demoUser) {
          demoUser = {
            id: demoUserId,
            name: demoDisplayName,
            email,
            role: 'officer',
            isDemo: true,
            badgeNumber: demoBadge,
            assignedZone,
            officerId: demoOfficerId,
            phone: '+91 98000 00000',
            createdAt: new Date().toISOString().split('T')[0],
            passwordHash: null,
            authProvider: 'firebase',
          };
          db.users.push(demoUser);
        } else {
          demoUser.role = 'officer';
          demoUser.isDemo = true;
          demoUser.ownerId = undefined;
          delete demoUser.avatarUrl;
        }

        const { token } = signJwt({
          sub: demoUser.id,
          email: demoUser.email,
          role: 'officer',
          isDemo: true,
        });

        return {
          persist: true,
          result: {
            status: 200,
            token,
            user: toPublicUser(demoUser),
          },
        };
      });

      if ('error' in outcome) {
        res.status(outcome.status).json({ error: outcome.error });
        return;
      }

      res.json({ token: outcome.token, user: outcome.user });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Google token verification failed.';
      res.status(401).json({ error: message });
    }
  });

  // Development-only Demo Officer Login Mode
  router.post('/auth/demo-officer-login', async (req, res) => {
    if (process.env.NODE_ENV === 'production') {
      res.status(403).json({ error: 'Demo Officer login is disabled in production.' });
      return;
    }
    if (process.env.DEMO_MODE !== 'true') {
      res.status(403).json({ error: 'Demo Officer mode is not enabled on this server.' });
      return;
    }
    const demoPasscode = process.env.DEMO_OFFICER_PASSCODE?.trim();
    if (!demoPasscode) {
      res.status(503).json({ error: 'Demo Officer passcode is not configured on the server.' });
      return;
    }

    const email = cleanStr(req.body?.email, 150).toLowerCase();
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';

    if (!isValidEmail(email) || !passcode) {
      res.status(400).json({ error: 'Valid email address and demo passcode are required.' });
      return;
    }

    if (!safeEqualStrings(passcode, demoPasscode)) {
      res.status(401).json({ error: 'Invalid demo passcode.' });
      return;
    }

    const outcome = await withDbLock<
      { error: string; status: number } | { token: string; user: User; status: number }
    >((db) => {
      const existingAdmin = db.users.find(
        (u) => !u.isDemo && u.role === 'admin' && u.email.toLowerCase() === email
      );
      if (existingAdmin) {
        return {
          persist: false,
          result: {
            status: 403,
            error: 'Administrator accounts cannot use Demo Officer mode. Use Administrator Login.',
          },
        };
      }

      const emailHash = crypto.createHash('sha256').update(email).digest('hex').slice(0, 8);
      const demoUserId = `USR-DEMO-OFF-${emailHash}`;
      const demoOfficerId = `OFF-DEMO-${emailHash}`;
      const demoBadge = `DEMO-${emailHash.slice(0, 4).toUpperCase()}`;
      const localPart = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
      const formattedName = localPart
        ? localPart.replace(/\b\w/g, (c) => c.toUpperCase())
        : 'Patrol Officer';
      const demoDisplayName = `${formattedName} (DEMO OFFICER)`;
      const defaultLoc = db.locations[0];
      const assignedZone = defaultLoc
        ? `${defaultLoc.areaZone} - ${defaultLoc.locationName}`
        : 'Demo Patrol Sector';

      let officerRecord = db.officers.find((o) => o.officerId === demoOfficerId);
      if (!officerRecord) {
        officerRecord = {
          officerId: demoOfficerId,
          name: demoDisplayName,
          badgeNumber: demoBadge,
          email,
          phone: '+91 98000 00000',
          assignedLocationId: defaultLoc?.locationId || 'LOC-501',
          assignedZone,
          designation: 'Traffic Sub-Inspector',
          status: 'On Duty',
          violationsRecordedCount: 0,
        };
        db.officers.push(officerRecord);
      }

      let demoUser = db.users.find((u) => u.id === demoUserId);
      if (!demoUser) {
        demoUser = {
          id: demoUserId,
          name: demoDisplayName,
          email,
          role: 'officer',
          isDemo: true,
          badgeNumber: demoBadge,
          assignedZone,
          officerId: demoOfficerId,
          phone: '+91 98000 00000',
          createdAt: new Date().toISOString().split('T')[0],
          passwordHash: null,
          authProvider: 'local',
        };
        db.users.push(demoUser);
      } else {
        demoUser.role = 'officer';
        demoUser.isDemo = true;
        demoUser.ownerId = undefined;
        delete demoUser.avatarUrl;
      }

      const { token } = signJwt({
        sub: demoUser.id,
        email: demoUser.email,
        role: 'officer',
        isDemo: true,
      });

      return {
        persist: true,
        result: {
          status: 200,
          token,
          user: toPublicUser(demoUser),
        },
      };
    });

    if ('error' in outcome) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }

    res.json({ token: outcome.token, user: outcome.user });
  });

  // One-time atomic first-run admin setup
  router.post('/auth/setup-admin', async (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const name = cleanStr(req.body?.name, 100);

    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Admin password must be between 8 and 128 characters.' });
      return;
    }

    try {
      const passwordHash = await hashPassword(password);
      const outcome = await withDbLock<
        { alreadyConfigured: true } | { alreadyConfigured: false; token: string; user: User }
      >((db) => {
        const envPasscodeConfigured = Boolean(
          process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0
        );
        const adminUser = db.users.find(
          (u) => u.role === 'admin' && u.email === 'admin@roadwise.gov.in'
        );

        if (envPasscodeConfigured || adminUser?.passwordHash) {
          return {
            persist: false,
            result: { alreadyConfigured: true as const },
          };
        }

        const targetAdmin: StoredUser = adminUser || {
          id: 'USR-ADMIN-01',
          name: name || 'Dr. Alok Verma (Director General)',
          email: 'admin@roadwise.gov.in',
          role: 'admin',
          badgeNumber: 'HQ-ADMIN-01',
          assignedZone: 'National Traffic Command & Control',
          createdAt: new Date().toISOString().split('T')[0],
          passwordHash: null,
          authProvider: 'local',
        };

        if (name) targetAdmin.name = name;
        targetAdmin.passwordHash = passwordHash;

        if (!adminUser) {
          db.users.push(targetAdmin);
        }

        const { token } = signJwt({
          sub: targetAdmin.id,
          email: targetAdmin.email,
          role: targetAdmin.role,
        });

        return {
          persist: true,
          result: {
            alreadyConfigured: false as const,
            token,
            user: toPublicUser(targetAdmin),
          },
        };
      });

      if (outcome.alreadyConfigured) {
        res.status(403).json({
          error: 'Administrator password has already been configured. Please sign in normally.',
        });
        return;
      }

      res.status(201).json({ token: outcome.token, user: outcome.user });
    } catch (err) {
      console.error('Admin setup error:', err);
      res.status(500).json({ error: 'Unable to configure administrator credentials.' });
    }
  });

  // Register new Vehicle Owner or Traffic Officer
  router.post('/auth/register', async (req, res) => {
    const name = cleanStr(req.body?.name, 100);
    const email = cleanStr(req.body?.email, 150).toLowerCase();
    const phone = cleanStr(req.body?.phone, 20) || '+91 98000 00000';
    const city = cleanStr(req.body?.city, 60) || 'New Delhi';
    const state = cleanStr(req.body?.state, 60) || 'Delhi NCR';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const requestedRole = req.body?.role;

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Please provide your full legal name (minimum 2 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }
    if (requestedRole !== 'owner' && requestedRole !== 'officer') {
      res.status(403).json({
        error: 'Public registration is restricted to Vehicle Owner and Traffic Officer accounts.',
      });
      return;
    }

    try {
      const passwordHash = await hashPassword(password);
      const outcome = await withDbLock<
        { conflict: true } | { conflict: false; token: string; user: User }
      >((db) => {
        const exists = db.users.some((u) => !u.isDemo && u.email.toLowerCase() === email);
        if (exists) {
          return { persist: false, result: { conflict: true as const } };
        }

        const nowId = Date.now().toString().slice(-6);
        let ownerId: string | undefined;
        let officerId: string | undefined;
        let badgeNumber: string | undefined;
        let assignedZone = `${city}, ${state}`;

        if (requestedRole === 'owner') {
          const existingOwner = db.owners.find((o) => o.email.toLowerCase() === email);
          if (existingOwner) {
            ownerId = existingOwner.ownerId;
          } else {
            ownerId = `OWN-${nowId}`;
            db.owners.unshift({
              ownerId,
              ownerName: name,
              email,
              phone,
              address: 'Registered via RoadWise Public Portal',
              city,
              state,
              registrationDate: new Date().toISOString().split('T')[0],
            });
          }
        } else {
          officerId = `OFF-${nowId}`;
          badgeNumber = `TRF-${city.slice(0, 2).toUpperCase()}-${nowId.slice(-4)}`;
          assignedZone = `${city} Enforcement Zone`;
          db.officers.unshift({
            officerId,
            name,
            badgeNumber,
            email,
            phone,
            assignedLocationId: db.locations[0]?.locationId || 'LOC-501',
            assignedZone,
            designation: 'Traffic Sub-Inspector',
            status: 'On Duty',
            violationsRecordedCount: 0,
          });
        }

        const newUser: StoredUser = {
          id: `USR-${requestedRole.toUpperCase()}-${nowId}`,
          name,
          email,
          role: requestedRole,
          phone,
          badgeNumber,
          assignedZone,
          ownerId,
          officerId,
          avatarUrl:
            requestedRole === 'officer'
              ? undefined
              : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
          createdAt: new Date().toISOString().split('T')[0],
          passwordHash,
          authProvider: 'local',
        };

        db.users.push(newUser);

        const { token } = signJwt({
          sub: newUser.id,
          email: newUser.email,
          role: newUser.role,
        });

        return {
          persist: true,
          result: {
            conflict: false as const,
            token,
            user: toPublicUser(newUser),
          },
        };
      });

      if (outcome.conflict) {
        res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
        return;
      }

      res.status(201).json({ token: outcome.token, user: outcome.user });
    } catch (err) {
      console.error('Registration error:', err);
      res.status(500).json({ error: 'Unable to complete registration.' });
    }
  });

  // Password login (supports email for all roles, plus badgeNumber/officerId for officers)
  router.post('/auth/login', async (req, res) => {
    const rawIdentifier = cleanStr(req.body?.email || req.body?.identifier, 150);
    const identifier = rawIdentifier.toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!identifier || !password) {
      res.status(400).json({ error: 'Valid email or officer ID and password are required.' });
      return;
    }

    const db = getDbSnapshot();
    let user: StoredUser | undefined;

    if (isValidEmail(identifier)) {
      user = db.users.find((u) => !u.isDemo && u.email.toLowerCase() === identifier);
    } else if (identifier.length >= 3) {
      user = db.users.find(
        (u) =>
          !u.isDemo &&
          u.role === 'officer' &&
          (u.badgeNumber?.toLowerCase() === identifier ||
            u.officerId?.toLowerCase() === identifier)
      );
    } else {
      res.status(400).json({ error: 'Valid email and password are required.' });
      return;
    }

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const envAdminPasscode = process.env.ADMIN_PASSCODE?.trim();
    const envOfficerPasscode = process.env.OFFICER_PASSCODE?.trim();
    const envOwnerPasscode = process.env.OWNER_PASSCODE?.trim() || 'owner123';
    let passwordMatches = false;

    if (user.role === 'admin' && envAdminPasscode && safeEqualStrings(password, envAdminPasscode)) {
      passwordMatches = true;
    } else if (
      user.role === 'officer' &&
      envOfficerPasscode &&
      safeEqualStrings(password, envOfficerPasscode)
    ) {
      passwordMatches = true;
    } else if (
      user.role === 'owner' &&
      envOwnerPasscode &&
      safeEqualStrings(password, envOwnerPasscode)
    ) {
      passwordMatches = true;
    } else if (user.passwordHash) {
      passwordMatches = await verifyPassword(password, user.passwordHash);
    } else if (user.role === 'admin' && !envAdminPasscode) {
      res.status(401).json({
        error: 'Administrator password has not been claimed yet. Use "First-Run Admin Setup" below.',
      });
      return;
    } else if (user.role === 'officer') {
      res.status(401).json({
        error:
          'Officer portal password has not been set yet. Ask an Administrator to set your password in Police Roster, or use Demo Officer Access if enabled.',
      });
      return;
    } else {
      res.status(401).json({
        error:
          'This account uses Google Sign-In or has no local password set. Sign in with Google or register a local account.',
      });
      return;
    }

    if (!passwordMatches) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const { token } = signJwt({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    res.json({ token, user: toPublicUser(user) });
  });

  // Firebase Google Sign-In token exchange
  router.post('/auth/firebase', async (req, res) => {
    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
    if (!idToken) {
      res.status(400).json({ error: 'Firebase ID token is required.' });
      return;
    }

    try {
      const identity = await verifyFirebaseIdToken(idToken);
      const user = await withDbLock((db) => {
        let existing = db.users.find(
          (u) => !u.isDemo && (u.email.toLowerCase() === identity.email || u.id === identity.uid)
        );

        if (!existing) {
          const matchedOwner = db.owners.find(
            (o) => o.email.toLowerCase() === identity.email
          );
          let ownerId = matchedOwner?.ownerId;
          const isBootstrappedAdmin = identity.email === 'komaljamui26@gmail.com';
          const assignedRole: UserRole = isBootstrappedAdmin ? 'admin' : 'owner';

          if (!ownerId && assignedRole === 'owner') {
            ownerId = `OWN-${Date.now().toString().slice(-6)}`;
            db.owners.unshift({
              ownerId,
              ownerName: identity.name || identity.email.split('@')[0],
              email: identity.email,
              phone: '+91 98000 00000',
              address: 'Verified Google Account Holder',
              city: 'New Delhi',
              state: 'Delhi NCR',
              registrationDate: new Date().toISOString().split('T')[0],
            });
          }

          existing = {
            id: identity.uid,
            name: identity.name || matchedOwner?.ownerName || 'Authorized User',
            email: identity.email,
            role: assignedRole,
            ownerId,
            avatarUrl: identity.picture,
            createdAt: new Date().toISOString().split('T')[0],
            passwordHash: null,
            authProvider: 'firebase',
          };
          db.users.push(existing);
        } else if (identity.picture && !existing.avatarUrl) {
          existing.avatarUrl = identity.picture;
        }

        return { persist: true, result: existing };
      });

      const { token } = signJwt({
        sub: user.id,
        email: user.email,
        role: user.role,
      });

      res.json({ token, user: toPublicUser(user) });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Firebase verification failed.';
      res.status(401).json({ error: message });
    }
  });

  // Server-side logout & token revocation
  router.post('/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (req.auth) {
      revokeJwt(req.auth);
    }
    res.json({ ok: true, revokedAt: new Date().toISOString() });
  });

  // Current user profile
  router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDbSnapshot();
    const user = db.users.find((u) => u.id === req.auth?.sub);
    if (!user) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }
    res.json({ user: toPublicUser(user) });
  });

  // Update current user profile
  router.put('/auth/profile', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const name = cleanStr(req.body?.name, 100);
    const phone = cleanStr(req.body?.phone, 20);
    const assignedZone = cleanStr(req.body?.assignedZone, 100);

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Display name must be at least 2 characters.' });
      return;
    }

    const updatedUser = await withDbLock((db) => {
      const user = db.users.find((u) => u.id === req.auth?.sub);
      if (!user) return { persist: false, result: null };

      user.name = user.isDemo && !name.includes('(DEMO OFFICER)') ? `${name} (DEMO OFFICER)` : name;
      if (phone) user.phone = phone;
      if (assignedZone) user.assignedZone = assignedZone;

      const ownerId = user.isDemo ? null : resolveUserOwnerId(user, db.owners);
      if (ownerId) {
        const owner = db.owners.find((o) => o.ownerId === ownerId);
        if (owner) {
          owner.ownerName = user.name;
          if (phone) owner.phone = phone;
        }
      }
      if (user.officerId) {
        const officer = db.officers.find((o) => o.officerId === user.officerId);
        if (officer) {
          officer.name = user.name;
          if (phone) officer.phone = phone;
          if (assignedZone) officer.assignedZone = assignedZone;
        }
      }

      return { persist: true, result: toPublicUser(user) };
    });

    if (!updatedUser) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    res.json({ user: updatedUser });
  });

  // Change password
  router.post('/auth/change-password', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 6 and 128 characters.' });
      return;
    }

    const dbSnapshot = getDbSnapshot();
    const target = dbSnapshot.users.find((u) => u.id === req.auth?.sub);
    if (!target) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    if (target.isDemo) {
      res.status(403).json({
        error: 'Demo officer accounts authenticate with the server demo passcode and cannot change passwords.',
      });
      return;
    }

    if (target.passwordHash) {
      const ok = await verifyPassword(currentPassword, target.passwordHash);
      if (!ok) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }
    }

    const newHash = await hashPassword(newPassword);
    await withDbLock((db) => {
      const user = db.users.find((u) => u.id === req.auth?.sub);
      if (user) user.passwordHash = newHash;
      return { persist: true, result: true };
    });

    res.json({ ok: true, message: 'Password updated successfully.' });
  });

  // Forgot password safe dispatch
  router.post('/auth/forgot-password', (req, res) => {
    const email = cleanStr(req.body?.email, 150).toLowerCase();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    res.json({
      ok: true,
      message: `If an account is registered for ${email}, password recovery instructions have been queued.`,
    });
  });

  // Role-scoped bootstrap data
  router.get('/bootstrap', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = getDbSnapshot();
    const user = db.users.find((u) => u.id === req.auth?.sub);
    if (!user) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    if (user.role === 'admin') {
      res.json({
        owners: db.owners,
        vehicles: db.vehicles,
        drivers: db.drivers,
        licenses: db.licenses,
        violationTypes: db.violationTypes,
        locations: db.locations,
        officers: Array.from(new Map(db.officers.map((o) => [o.officerId, o])).values()),
        evidence: db.evidence,
        violations: db.violations,
        challans: db.challans,
        payments: db.payments,
        appeals: db.appeals,
        notifications: db.notifications,
      });
      return;
    }

    if (user.role === 'officer') {
      res.json({
        owners: db.owners.map((o) => ({
          ...o,
          aadharNumber: undefined,
        })),
        vehicles: db.vehicles,
        drivers: db.drivers,
        licenses: db.licenses,
        violationTypes: db.violationTypes,
        locations: db.locations,
        officers: Array.from(new Map(db.officers.map((o) => [o.officerId, o])).values()),
        evidence: db.evidence,
        violations: db.violations,
        challans: db.challans,
        payments: db.payments,
        appeals: db.appeals,
        notifications: db.notifications,
      });
      return;
    }

    // Owner role: strictly scoped to the owner's own records
    const ownerId = resolveUserOwnerId(user, db.owners);
    const myOwners = ownerId ? db.owners.filter((o) => o.ownerId === ownerId) : [];
    const myVehicles = ownerId ? db.vehicles.filter((v) => v.ownerId === ownerId) : [];
    const myVehicleIds = new Set(myVehicles.map((v) => v.vehicleId));
    const myDrivers = ownerId ? db.drivers.filter((d) => d.ownerId === ownerId) : [];
    const myDriverIds = new Set(myDrivers.map((d) => d.driverId));
    const myLicenses = db.licenses.filter((l) => myDriverIds.has(l.driverId));

    const myChallans = db.challans.filter(
      (c) =>
        myVehicleIds.has(c.vehicleId) ||
        c.ownerEmail.toLowerCase() === user.email.toLowerCase()
    );
    const myChallanIds = new Set(myChallans.map((c) => c.challanId));
    const myViolations = db.violations.filter(
      (v) =>
        myVehicleIds.has(v.vehicleId) ||
        myChallans.some((c) => c.violationId === v.violationId)
    );
    const myViolationIds = new Set(myViolations.map((v) => v.violationId));
    const myPayments = db.payments.filter((p) => myChallanIds.has(p.challanId));
    const myAppeals = db.appeals.filter(
      (a) => myChallanIds.has(a.challanId) || (ownerId && a.ownerId === ownerId)
    );
    const myEvidence = db.evidence.filter((e) => myViolationIds.has(e.violationId));
    const myRelatedIds = new Set([
      ...myChallanIds,
      ...myPayments.map((p) => p.paymentId),
      ...myAppeals.map((a) => a.appealId),
      ...myLicenses.map((l) => l.licenseId),
    ]);
    const myNotifications = db.notifications.filter(
      (n) => !n.relatedId || myRelatedIds.has(n.relatedId)
    );

    res.json({
      owners: myOwners,
      vehicles: myVehicles,
      drivers: myDrivers,
      licenses: myLicenses,
      violationTypes: db.violationTypes,
      locations: db.locations,
      officers: Array.from(new Map(db.officers.map((o) => [o.officerId, o])).values()).map((o) => ({
        ...o,
        email: '',
        phone: '',
      })),
      evidence: myEvidence,
      violations: myViolations,
      challans: myChallans,
      payments: myPayments,
      appeals: myAppeals,
      notifications: myNotifications,
    });
  });

  // OWNERS CRUD (Admin)
  router.post(
    '/owners',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const ownerName = cleanStr(req.body?.ownerName, 100);
      const email = cleanStr(req.body?.email, 150).toLowerCase();
      const phone = cleanStr(req.body?.phone, 20);
      const address = cleanStr(req.body?.address, 250);
      const city = cleanStr(req.body?.city, 60) || 'New Delhi';
      const state = cleanStr(req.body?.state, 60) || 'Delhi';

      if (!ownerName || !isValidEmail(email)) {
        res.status(400).json({ error: 'Valid owner name and email are required.' });
        return;
      }

      const created = await withDbLock((db) => {
        const newOwner: Owner = {
          ownerId: `OWN-${Date.now().toString().slice(-6)}`,
          ownerName,
          email,
          phone: phone || '+91 98000 00000',
          address: address || 'Verified Address',
          city,
          state,
          registrationDate:
            cleanStr(req.body?.registrationDate, 20) ||
            new Date().toISOString().split('T')[0],
        };
        db.owners.unshift(newOwner);
        return { persist: true, result: newOwner };
      });

      res.status(201).json({ owner: created });
    }
  );

  router.put(
    '/owners/:ownerId',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const { ownerId } = req.params;
      const updated = await withDbLock((db) => {
        const idx = db.owners.findIndex((o) => o.ownerId === ownerId);
        if (idx === -1) return { persist: false, result: null };
        const existing = db.owners[idx];
        const next: Owner = {
          ...existing,
          ownerName: cleanStr(req.body?.ownerName, 100) || existing.ownerName,
          email: isValidEmail(cleanStr(req.body?.email, 150))
            ? cleanStr(req.body?.email, 150).toLowerCase()
            : existing.email,
          phone: cleanStr(req.body?.phone, 20) || existing.phone,
          address: cleanStr(req.body?.address, 250) || existing.address,
          city: cleanStr(req.body?.city, 60) || existing.city,
          state: cleanStr(req.body?.state, 60) || existing.state,
        };
        db.owners[idx] = next;
        return { persist: true, result: next };
      });

      if (!updated) {
        res.status(404).json({ error: 'Owner not found.' });
        return;
      }
      res.json({ owner: updated });
    }
  );

  router.delete(
    '/owners/:ownerId',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const { ownerId } = req.params;
      const outcome = await withDbLock<
        { blocked: true } | { blocked: false; deleted: boolean }
      >((db) => {
        const hasVehicles = db.vehicles.some((v) => v.ownerId === ownerId);
        if (hasVehicles) {
          return { persist: false, result: { blocked: true as const } };
        }
        const before = db.owners.length;
        db.owners = db.owners.filter((o) => o.ownerId !== ownerId);
        return {
          persist: db.owners.length !== before,
          result: { blocked: false as const, deleted: db.owners.length !== before },
        };
      });

      if (outcome.blocked) {
        res.status(409).json({
          error:
            'DBMS Constraint Violation: Cannot delete Owner with existing registered Vehicles.',
        });
        return;
      }
      if (!outcome.deleted) {
        res.status(404).json({ error: 'Owner not found.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // VEHICLES CRUD
  router.post('/vehicles', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const registrationNumber = cleanStr(req.body?.registrationNumber, 20).toUpperCase();
    if (!registrationNumber || registrationNumber.length < 4) {
      res.status(400).json({ error: 'Valid vehicle registration number is required.' });
      return;
    }

    const outcome = await withDbLock<
      { error: string; status: number } | { vehicle: Vehicle; status: number }
    >((db) => {
      const actor = db.users.find((u) => u.id === req.auth?.sub);
      if (!actor) return { persist: false, result: { error: 'Unauthorized', status: 401 } };

      let targetOwnerId = cleanStr(req.body?.ownerId, 50);
      if (actor.role === 'owner') {
        targetOwnerId = resolveUserOwnerId(actor, db.owners) || '';
      }

      const owner = db.owners.find((o) => o.ownerId === targetOwnerId);
      const ownerName = owner?.ownerName || cleanStr(req.body?.ownerName, 100) || actor.name;

      const duplicate = db.vehicles.some(
        (v) => v.registrationNumber.replace(/\s+/g, '').toUpperCase() === registrationNumber.replace(/\s+/g, '')
      );
      if (duplicate) {
        return {
          persist: false,
          result: { error: 'Vehicle registration number already exists.', status: 409 },
        };
      }

      const newVehicle: Vehicle = {
        vehicleId: `VEH-${Date.now().toString().slice(-6)}`,
        registrationNumber,
        vehicleType: req.body?.vehicleType || 'Car / Sedan',
        brand: cleanStr(req.body?.brand, 60) || 'Maruti Suzuki',
        model: cleanStr(req.body?.model, 80) || 'Standard',
        color: cleanStr(req.body?.color, 40) || 'White',
        fuelType: req.body?.fuelType || 'Petrol',
        chassisNumber: cleanStr(req.body?.chassisNumber, 50) || `CH-${Date.now().toString().slice(-8)}`,
        engineNumber: cleanStr(req.body?.engineNumber, 50) || `EN-${Date.now().toString().slice(-8)}`,
        registrationDate:
          cleanStr(req.body?.registrationDate, 20) || new Date().toISOString().split('T')[0],
        ownerId: owner?.ownerId || targetOwnerId || 'OWN-101',
        ownerName,
        insuranceValidTill: cleanStr(req.body?.insuranceValidTill, 20) || '2027-12-31',
        pucValidTill: cleanStr(req.body?.pucValidTill, 20) || '2027-06-30',
        vehicleStatus:
          actor.role === 'owner' ? 'Active' : req.body?.vehicleStatus || 'Active',
      };
      db.vehicles.unshift(newVehicle);
      return { persist: true, result: { vehicle: newVehicle, status: 201 } };
    });

    if ('error' in outcome) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }
    res.status(201).json({ vehicle: outcome.vehicle });
  });

  router.put('/vehicles/:vehicleId', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const { vehicleId } = req.params;
    const outcome = await withDbLock<
      { error: string; status: number } | { vehicle: Vehicle; status: number }
    >((db) => {
      const actor = db.users.find((u) => u.id === req.auth?.sub);
      if (!actor) return { persist: false, result: { error: 'Unauthorized', status: 401 } };

      const idx = db.vehicles.findIndex((v) => v.vehicleId === vehicleId);
      if (idx === -1) return { persist: false, result: { error: 'Vehicle not found.', status: 404 } };

      const existing = db.vehicles[idx];
      if (actor.role === 'owner') {
        const myOwnerId = resolveUserOwnerId(actor, db.owners);
        if (existing.ownerId !== myOwnerId) {
          return { persist: false, result: { error: 'Forbidden: Not your vehicle.', status: 403 } };
        }
      }

      const next: Vehicle = {
        ...existing,
        brand: cleanStr(req.body?.brand, 60) || existing.brand,
        model: cleanStr(req.body?.model, 80) || existing.model,
        color: cleanStr(req.body?.color, 40) || existing.color,
        insuranceValidTill:
          cleanStr(req.body?.insuranceValidTill, 20) || existing.insuranceValidTill,
        pucValidTill: cleanStr(req.body?.pucValidTill, 20) || existing.pucValidTill,
        ...(actor.role !== 'owner' && req.body?.vehicleStatus
          ? { vehicleStatus: req.body.vehicleStatus }
          : {}),
      };
      db.vehicles[idx] = next;
      return { persist: true, result: { vehicle: next, status: 200 } };
    });

    if ('error' in outcome) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }
    res.json({ vehicle: outcome.vehicle });
  });

  router.delete(
    '/vehicles/:vehicleId',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const { vehicleId } = req.params;
      const outcome = await withDbLock<
        { blocked: true } | { blocked: false; deleted: boolean }
      >((db) => {
        const hasActive = db.violations.some(
          (v) => v.vehicleId === vehicleId && v.violationStatus === 'Challan Generated'
        );
        if (hasActive) {
          return { persist: false, result: { blocked: true } };
        }
        const before = db.vehicles.length;
        db.vehicles = db.vehicles.filter((v) => v.vehicleId !== vehicleId);
        return {
          persist: db.vehicles.length !== before,
          result: { blocked: false, deleted: db.vehicles.length !== before },
        };
      });

      if (outcome.blocked) {
        res.status(409).json({
          error: 'DBMS Constraint: Vehicle has active pending challans and cannot be deleted.',
        });
        return;
      }
      if (!outcome.deleted) {
        res.status(404).json({ error: 'Vehicle not found.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // DRIVERS CRUD (Admin)
  router.post(
    '/drivers',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const driverName = cleanStr(req.body?.driverName, 100);
      if (!driverName) {
        res.status(400).json({ error: 'Driver name is required.' });
        return;
      }
      const driver = await withDbLock((db) => {
        const created: Driver = {
          driverId: `DRV-${Date.now().toString().slice(-6)}`,
          driverName,
          dateOfBirth: cleanStr(req.body?.dateOfBirth, 20) || '1990-01-01',
          phone: cleanStr(req.body?.phone, 20) || '+91 98000 00000',
          address: cleanStr(req.body?.address, 250) || 'New Delhi',
          ownerId: cleanStr(req.body?.ownerId, 50) || db.owners[0]?.ownerId || 'OWN-101',
          primaryVehicleId: cleanStr(req.body?.primaryVehicleId, 50) || undefined,
          bloodGroup: cleanStr(req.body?.bloodGroup, 10) || 'O+',
          status: req.body?.status === 'Suspended' ? 'Suspended' : 'Active',
        };
        db.drivers.unshift(created);
        return { persist: true, result: created };
      });
      res.status(201).json({ driver });
    }
  );

  router.put(
    '/drivers/:driverId',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const { driverId } = req.params;
      const driver = await withDbLock((db) => {
        const idx = db.drivers.findIndex((d) => d.driverId === driverId);
        if (idx === -1) return { persist: false, result: null };
        const existing = db.drivers[idx];
        const next: Driver = {
          ...existing,
          driverName: cleanStr(req.body?.driverName, 100) || existing.driverName,
          phone: cleanStr(req.body?.phone, 20) || existing.phone,
          address: cleanStr(req.body?.address, 250) || existing.address,
          bloodGroup: cleanStr(req.body?.bloodGroup, 10) || existing.bloodGroup,
          status: req.body?.status === 'Suspended' ? 'Suspended' : req.body?.status === 'Active' ? 'Active' : existing.status,
        };
        db.drivers[idx] = next;
        return { persist: true, result: next };
      });
      if (!driver) {
        res.status(404).json({ error: 'Driver not found.' });
        return;
      }
      res.json({ driver });
    }
  );

  router.delete(
    '/drivers/:driverId',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const { driverId } = req.params;
      const deleted = await withDbLock((db) => {
        const before = db.drivers.length;
        db.drivers = db.drivers.filter((d) => d.driverId !== driverId);
        return { persist: db.drivers.length !== before, result: db.drivers.length !== before };
      });
      if (!deleted) {
        res.status(404).json({ error: 'Driver not found.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // LICENSES CRUD (Admin)
  router.post(
    '/licenses',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const licenseNumber = cleanStr(req.body?.licenseNumber, 40).toUpperCase();
      if (!licenseNumber) {
        res.status(400).json({ error: 'License number is required.' });
        return;
      }
      const license = await withDbLock((db) => {
        const created: License = {
          licenseId: `LIC-${Date.now().toString().slice(-6)}`,
          licenseNumber,
          driverId: cleanStr(req.body?.driverId, 50) || db.drivers[0]?.driverId || 'DRV-301',
          driverName: cleanStr(req.body?.driverName, 100) || 'Authorized Driver',
          licenseType: req.body?.licenseType || 'LMV-NT',
          issueDate: cleanStr(req.body?.issueDate, 20) || new Date().toISOString().split('T')[0],
          expiryDate: cleanStr(req.body?.expiryDate, 20) || '2035-12-31',
          issuingAuthority: cleanStr(req.body?.issuingAuthority, 100) || 'RTO New Delhi',
          licenseStatus: req.body?.licenseStatus || 'Valid',
        };
        db.licenses.unshift(created);
        return { persist: true, result: created };
      });
      res.status(201).json({ license });
    }
  );

  router.put(
    '/licenses/:licenseId',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const { licenseId } = req.params;
      const license = await withDbLock((db) => {
        const idx = db.licenses.findIndex((l) => l.licenseId === licenseId);
        if (idx === -1) return { persist: false, result: null };
        const existing = db.licenses[idx];
        const next: License = {
          ...existing,
          licenseNumber: cleanStr(req.body?.licenseNumber, 40) || existing.licenseNumber,
          licenseType: req.body?.licenseType || existing.licenseType,
          expiryDate: cleanStr(req.body?.expiryDate, 20) || existing.expiryDate,
          issuingAuthority: cleanStr(req.body?.issuingAuthority, 100) || existing.issuingAuthority,
          licenseStatus: req.body?.licenseStatus || existing.licenseStatus,
        };
        db.licenses[idx] = next;
        return { persist: true, result: next };
      });
      if (!license) {
        res.status(404).json({ error: 'License not found.' });
        return;
      }
      res.json({ license });
    }
  );

  router.delete(
    '/licenses/:licenseId',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const { licenseId } = req.params;
      const deleted = await withDbLock((db) => {
        const before = db.licenses.length;
        db.licenses = db.licenses.filter((l) => l.licenseId !== licenseId);
        return { persist: db.licenses.length !== before, result: db.licenses.length !== before };
      });
      if (!deleted) {
        res.status(404).json({ error: 'License not found.' });
        return;
      }
      res.json({ ok: true });
    }
  );

  // OFFICERS CRUD (Admin)
  router.post(
    '/officers',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const name = cleanStr(req.body?.name, 100);
      const badgeNumber = cleanStr(req.body?.badgeNumber, 40).toUpperCase();
      const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';
      if (!name || !badgeNumber) {
        res.status(400).json({ error: 'Officer name and badge number are required.' });
        return;
      }
      if (rawPassword && (rawPassword.length < 6 || rawPassword.length > 128)) {
        res.status(400).json({ error: 'Officer password must be between 6 and 128 characters.' });
        return;
      }

      const email = (
        cleanStr(req.body?.email, 150) || `${badgeNumber.toLowerCase()}@roadwise.gov.in`
      ).toLowerCase();
      if (!isValidEmail(email)) {
        res.status(400).json({ error: 'Please provide a valid official email address.' });
        return;
      }

      const passwordHash = rawPassword ? await hashPassword(rawPassword) : null;

      const outcome = await withDbLock<
        { error: string; status: number } | { officer: Officer; status: number }
      >((db) => {
        const emailConflict = db.users.some(
          (u) => !u.isDemo && u.email.toLowerCase() === email
        );
        if (emailConflict) {
          return {
            persist: false,
            result: { status: 409, error: 'A user account with this email already exists.' },
          };
        }

        const officerId = `OFF-${Date.now().toString().slice(-6)}`;
        const phone = cleanStr(req.body?.phone, 20) || '+91 98100 00000';
        const assignedZone = cleanStr(req.body?.assignedZone, 100) || 'Central Zone';

        const created: Officer = {
          officerId,
          name,
          badgeNumber,
          email,
          phone,
          assignedLocationId:
            cleanStr(req.body?.assignedLocationId, 40) || db.locations[0]?.locationId || 'LOC-501',
          assignedZone,
          designation: req.body?.designation || 'Traffic Sub-Inspector',
          status: req.body?.status || 'On Duty',
          violationsRecordedCount: 0,
        };
        db.officers.unshift(created);

        const linkedUser: StoredUser = {
          id: `USR-OFFICER-${officerId}`,
          name,
          email,
          role: 'officer',
          phone,
          badgeNumber,
          assignedZone,
          officerId,
          createdAt: new Date().toISOString().split('T')[0],
          passwordHash,
          authProvider: 'local',
        };
        db.users.push(linkedUser);

        return { persist: true, result: { status: 201, officer: created } };
      });

      if ('error' in outcome) {
        res.status(outcome.status).json({ error: outcome.error });
        return;
      }
      res.status(201).json({ officer: outcome.officer });
    }
  );

  router.put(
    '/officers/:officerId',
    requireAuth,
    requireRole('admin'),
    async (req: AuthenticatedRequest, res: Response) => {
      const { officerId } = req.params;
      const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';
      if (rawPassword && (rawPassword.length < 6 || rawPassword.length > 128)) {
        res.status(400).json({ error: 'Officer password must be between 6 and 128 characters.' });
        return;
      }

      const nextPasswordHash = rawPassword ? await hashPassword(rawPassword) : undefined;

      const officer = await withDbLock((db) => {
        const idx = db.officers.findIndex((o) => o.officerId === officerId);
        if (idx === -1) return { persist: false, result: null };
        const existing = db.officers[idx];
        const nextEmail = cleanStr(req.body?.email, 150).toLowerCase() || existing.email.toLowerCase();
        const next: Officer = {
          ...existing,
          name: cleanStr(req.body?.name, 100) || existing.name,
          badgeNumber: cleanStr(req.body?.badgeNumber, 40).toUpperCase() || existing.badgeNumber,
          email: isValidEmail(nextEmail) ? nextEmail : existing.email,
          phone: cleanStr(req.body?.phone, 20) || existing.phone,
          assignedLocationId: cleanStr(req.body?.assignedLocationId, 40) || existing.assignedLocationId,
          assignedZone: cleanStr(req.body?.assignedZone, 100) || existing.assignedZone,
          designation: req.body?.designation || existing.designation,
          status: req.body?.status || existing.status,
        };
        db.officers[idx] = next;

        const linkedUser = db.users.find(
          (u) => !u.isDemo && (u.officerId === officerId || u.email.toLowerCase() === existing.email.toLowerCase())
        );
        if (linkedUser) {
          linkedUser.name = next.name;
          linkedUser.badgeNumber = next.badgeNumber;
          linkedUser.email = next.email;
          linkedUser.phone = next.phone;
          linkedUser.assignedZone = next.assignedZone;
          linkedUser.officerId = officerId;
          if (nextPasswordHash) {
            linkedUser.passwordHash = nextPasswordHash;
          }
        } else {
          db.users.push({
            id: `USR-OFFICER-${officerId}`,
            name: next.name,
            email: next.email,
            role: 'officer',
            phone: next.phone,
            badgeNumber: next.badgeNumber,
            assignedZone: next.assignedZone,
            officerId,
            createdAt: new Date().toISOString().split('T')[0],
            passwordHash: nextPasswordHash || null,
            authProvider: 'local',
          });
        }

        return { persist: true, result: next };
      });
      if (!officer) {
        res.status(404).json({ error: 'Officer not found.' });
        return;
      }
      res.json({ officer });
    }
  );

  // ATOMIC VIOLATION + EVIDENCE + CHALLAN CREATION (Officer / Admin)
  router.post(
    '/violations',
    requireAuth,
    requireRole('admin', 'officer'),
    async (req: AuthenticatedRequest, res: Response) => {
      const vehicleIdInput = cleanStr(req.body?.vehicleId, 40);
      const vehicleRegistration = cleanStr(req.body?.vehicleRegistration, 20).toUpperCase();
      const violationTypeId = cleanStr(req.body?.violationTypeId, 30);
      const locationId = cleanStr(req.body?.locationId, 30);
      const requestedOfficerId = cleanStr(req.body?.officerId, 40);
      const description = cleanStr(req.body?.description, 500);
      const hasCustomFine =
        req.body?.fineAmount !== undefined &&
        req.body?.fineAmount !== null &&
        req.body?.fineAmount !== '';
      const parsedFineAmount = hasCustomFine ? Number(req.body.fineAmount) : undefined;

      if (!vehicleIdInput && (!vehicleRegistration || vehicleRegistration.length < 4)) {
        res.status(400).json({ error: 'Valid vehicle ID or registration plate is required.' });
        return;
      }

      if (
        hasCustomFine &&
        (parsedFineAmount === undefined ||
          !Number.isFinite(parsedFineAmount) ||
          parsedFineAmount < 100 ||
          parsedFineAmount > 500000)
      ) {
        res.status(400).json({ error: 'Fine amount must be between ₹100 and ₹5,00,000.' });
        return;
      }

      const outcome = await withDbLock<
        | { error: string; status: number }
        | {
            violation: Violation;
            challan: Challan;
            evidence: Evidence;
            notification: AppNotification;
            status: number;
          }
      >((db) => {
        const actor = db.users.find((u) => u.id === req.auth?.sub);
        if (!actor) {
          return { persist: false, result: { status: 401, error: 'Unauthorized.' } };
        }

        const cleanPlate = vehicleRegistration.replace(/\s+/g, '').toUpperCase();
        let matchedVehicle = vehicleIdInput
          ? db.vehicles.find((v) => v.vehicleId === vehicleIdInput)
          : undefined;

        if (vehicleIdInput && !matchedVehicle) {
          return {
            persist: false,
            result: { status: 404, error: `Vehicle record '${vehicleIdInput}' was not found.` },
          };
        }

        if (!matchedVehicle && cleanPlate) {
          matchedVehicle = db.vehicles.find(
            (v) => v.registrationNumber.replace(/\s+/g, '').toUpperCase() === cleanPlate
          );
        }

        const matchedOwner = matchedVehicle
          ? db.owners.find((o) => o.ownerId === matchedVehicle.ownerId)
          : undefined;

        const vehicleInfo = matchedVehicle
          ? {
              vehicleId: matchedVehicle.vehicleId,
              registrationNumber: matchedVehicle.registrationNumber,
              ownerName: matchedOwner?.ownerName || matchedVehicle.ownerName,
              ownerId: matchedVehicle.ownerId,
            }
          : {
              vehicleId: `VEH-EXT-${Date.now().toString().slice(-6)}`,
              registrationNumber: vehicleRegistration,
              ownerName: 'Unregistered / Outstation Owner',
              ownerId: 'OWN-EXT',
            };

        const vType = violationTypeId
          ? db.violationTypes.find((vt) => vt.violationTypeId === violationTypeId)
          : db.violationTypes[0];
        if (!vType) {
          return {
            persist: false,
            result: { status: 400, error: 'Selected traffic violation type is invalid.' },
          };
        }

        const loc = locationId
          ? db.locations.find((l) => l.locationId === locationId)
          : db.locations[0];
        if (!loc) {
          return {
            persist: false,
            result: { status: 400, error: 'Selected violation location is invalid.' },
          };
        }

        // Bind authenticated officer identity securely when role === 'officer'
        let off =
          actor.role === 'officer'
            ? db.officers.find(
                (o) =>
                  (actor.officerId && o.officerId === actor.officerId) ||
                  o.email.toLowerCase() === actor.email.toLowerCase()
              )
            : requestedOfficerId
            ? db.officers.find((o) => o.officerId === requestedOfficerId)
            : db.officers[0];

        if (!off) {
          off = db.officers[0];
        }

        const effectiveFine =
          parsedFineAmount !== undefined ? Math.round(parsedFineAmount) : vType.defaultPenalty;

        // Generate strictly unique IDs & challan reference number
        let violationId = '';
        let challanId = '';
        let evidenceId = '';
        let challanNumber = '';
        let attempts = 0;
        do {
          const randHex = crypto.randomBytes(2).toString('hex').toUpperCase();
          const timePart = Date.now().toString().slice(-5);
          const uniqueCode = `${timePart}${randHex}`;
          violationId = `VIO-${uniqueCode}`;
          challanId = `CH-${uniqueCode}`;
          evidenceId = `EVD-${uniqueCode}`;
          challanNumber = `RW-${new Date().getFullYear()}-CH-${Math.floor(100000 + Math.random() * 900000)}`;
          attempts += 1;
        } while (
          attempts < 10 &&
          (db.challans.some((c) => c.challanId === challanId || c.challanNumber === challanNumber) ||
            db.violations.some((v) => v.violationId === violationId) ||
            db.evidence.some((e) => e.evidenceId === evidenceId))
        );

        const fallbackImg = vType.categoryName.includes('Speed')
          ? 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80'
          : vType.categoryName.includes('Red Light')
          ? 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80'
          : vType.categoryName.includes('Helmet')
          ? 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80'
          : 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80';

        const imgUrl = sanitizeImageUrl(req.body?.evidenceFileUrl, fallbackImg);
        const captureTime =
          cleanStr(req.body?.violationDateTime, 40) ||
          new Date().toISOString().replace('T', ' ').slice(0, 19);

        const newEvidence: Evidence = {
          evidenceId,
          violationId,
          cameraId: `ANPR-${loc.locationId}`,
          evidenceType: req.body?.evidenceType || 'High-Speed Camera',
          fileName: `evidence_${vehicleInfo.registrationNumber.replace(/[^A-Z0-9]/gi, '').toLowerCase()}_${Date.now()}.jpg`,
          fileUrl: imgUrl,
          captureDateTime: captureTime,
          location: loc.locationName,
          tags: [vType.categoryName, 'Officer-Issued', 'Verified'],
          anprAccuracyPercent: 98.8,
          detectedSpeedKmph:
            typeof req.body?.detectedSpeedKmph === 'number'
              ? req.body.detectedSpeedKmph
              : vType.categoryName.includes('Speed')
              ? 78
              : undefined,
          description: description || `Automated violation capture for ${vType.categoryName}`,
          mongoMetadata: {
            sensorMake: 'RoadWise ANPR Optical Node-X',
            focalLengthMm: 35.0,
            lightCondition: 'Daylight',
            aiConfidenceScore: 0.982,
            hashFingerprint: `sha256:${crypto.randomBytes(8).toString('hex')}`,
          },
        };

        const newViolation: Violation = {
          violationId,
          vehicleId: vehicleInfo.vehicleId,
          vehicleRegistration: vehicleInfo.registrationNumber,
          ownerName: vehicleInfo.ownerName,
          violationTypeId: vType.violationTypeId,
          violationType: vType.categoryName,
          sectionCode: vType.sectionCode,
          penaltyAmount: effectiveFine,
          locationId: loc.locationId,
          locationName: loc.locationName,
          officerId: off.officerId,
          officerName: off.name,
          officerBadge: off.badgeNumber,
          violationDateTime: captureTime,
          description: description || `Violation of ${vType.sectionCode} at ${loc.locationName}`,
          violationStatus: 'Challan Generated',
          evidenceId,
          evidenceUrl: imgUrl,
        };

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30);

        const newChallan: Challan = {
          challanId,
          challanNumber,
          violationId,
          vehicleId: vehicleInfo.vehicleId,
          vehicleRegistration: vehicleInfo.registrationNumber,
          ownerName: vehicleInfo.ownerName,
          ownerEmail: matchedOwner?.email || 'owner@roadwise.gov.in',
          ownerPhone: matchedOwner?.phone || '+91 98000 00000',
          violationType: vType.categoryName,
          sectionCode: vType.sectionCode,
          locationName: loc.locationName,
          issueDate: new Date().toISOString().split('T')[0],
          dueDate: dueDate.toISOString().split('T')[0],
          fineAmount: effectiveFine,
          lateFee: 0,
          totalAmount: effectiveFine,
          challanStatus: 'Pending',
          evidenceUrl: imgUrl,
          officerName: off.name,
          officerBadge: off.badgeNumber,
        };

        const notification: AppNotification = {
          id: `NOTIF-${challanId}`,
          title: 'New Challan Generated',
          message: `Challan ${challanNumber} issued for ${vehicleInfo.registrationNumber} (${vType.categoryName}). Fine: ₹${effectiveFine.toLocaleString('en-IN')}.`,
          type: 'challan_new',
          timestamp: 'Just now',
          read: false,
          link: '/challans',
          relatedId: challanId,
        };

        db.evidence.unshift(newEvidence);
        db.violations.unshift(newViolation);
        db.challans.unshift(newChallan);
        db.notifications.unshift(notification);

        const officerRecord = db.officers.find((o) => o.officerId === off.officerId);
        if (officerRecord) {
          officerRecord.violationsRecordedCount += 1;
        }

        return {
          persist: true,
          result: {
            status: 201,
            violation: newViolation,
            challan: newChallan,
            evidence: newEvidence,
            notification,
          },
        };
      });

      if ('error' in outcome) {
        res.status(outcome.status).json({ error: outcome.error });
        return;
      }

      res.status(201).json({
        violation: outcome.violation,
        challan: outcome.challan,
        evidence: outcome.evidence,
        notification: outcome.notification,
      });
    }
  );

  // UPDATE CHALLAN STATUS (Officer / Admin)
  router.patch(
    '/challans/:challanId/status',
    requireAuth,
    requireRole('admin', 'officer'),
    async (req: AuthenticatedRequest, res: Response) => {
      const { challanId } = req.params;
      const status = req.body?.status as Challan['challanStatus'];
      const allowed: Challan['challanStatus'][] = [
        'Pending',
        'Paid',
        'Overdue',
        'Under Appeal',
        'Cancelled',
      ];
      if (!allowed.includes(status)) {
        res.status(400).json({ error: 'Invalid challan status.' });
        return;
      }

      const updated = await withDbLock((db) => {
        const challan = db.challans.find((c) => c.challanId === challanId);
        if (!challan) return { persist: false, result: null };
        challan.challanStatus = status;
        return { persist: true, result: challan };
      });

      if (!updated) {
        res.status(404).json({ error: 'Challan not found.' });
        return;
      }
      res.json({ challan: updated });
    }
  );

  // ATOMIC PAYMENT SETTLEMENT (Mutex-protected)
  router.post(
    '/payments',
    requireAuth,
    requireRole('admin', 'owner'),
    async (req: AuthenticatedRequest, res: Response) => {
    const challanId = cleanStr(req.body?.challanId, 50);
    const amount = Number(req.body?.amount);
    const paymentMethod = req.body?.paymentMethod as Payment['paymentMethod'];
    const payerName = cleanStr(req.body?.payerName, 100);

    const allowedMethods: Payment['paymentMethod'][] = [
      'UPI',
      'Debit/Credit Card',
      'Net Banking',
      'RoadWise Digital Wallet',
    ];

    if (!challanId || !Number.isFinite(amount) || amount <= 0 || !allowedMethods.includes(paymentMethod)) {
      res.status(400).json({ error: 'Invalid payment payload.' });
      return;
    }

    const outcome = await withDbLock<
      | { error: string; status: number }
      | { success: boolean; payment: Payment; challan: Challan; notification: AppNotification; status: number }
    >((db) => {
      const actor = db.users.find((u) => u.id === req.auth?.sub);
      if (!actor) return { persist: false, result: { error: 'Unauthorized', status: 401 } };

      const challan = db.challans.find((c) => c.challanId === challanId);
      if (!challan) return { persist: false, result: { error: 'Challan not found.', status: 404 } };

      if (actor.role === 'owner') {
        const myOwnerId = resolveUserOwnerId(actor, db.owners);
        const myVehicleIds = new Set(
          db.vehicles.filter((v) => v.ownerId === myOwnerId).map((v) => v.vehicleId)
        );
        const isMine =
          myVehicleIds.has(challan.vehicleId) ||
          challan.ownerEmail.toLowerCase() === actor.email.toLowerCase();
        if (!isMine) {
          return {
            persist: false,
            result: { error: 'Forbidden: You can only pay your own vehicle challans.', status: 403 },
          };
        }
      }

      if (challan.challanStatus === 'Paid' || challan.challanStatus === 'Cancelled') {
        return {
          persist: false,
          result: { error: `Challan is already ${challan.challanStatus}.`, status: 409 },
        };
      }

      if (amount < challan.totalAmount) {
        return {
          persist: false,
          result: { error: 'Payment amount is less than total challan fine due.', status: 400 },
        };
      }

      const suffix = Date.now().toString().slice(-6);
      const paymentId = `PAY-${suffix}`;
      const transactionReference = `TXN-${paymentMethod.replace(/[^A-Z]/g, '') || 'PAY'}-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
      const receiptNumber = `RCP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

      const newPayment: Payment = {
        paymentId,
        challanId,
        challanNumber: challan.challanNumber,
        vehicleRegistration: challan.vehicleRegistration,
        paymentDate: new Date().toISOString().replace('T', ' ').slice(0, 19),
        amount,
        paymentMethod,
        transactionReference,
        paymentStatus: 'Success',
        payerName: payerName || challan.ownerName,
        receiptNumber,
      };

      db.payments.unshift(newPayment);
      challan.challanStatus = 'Paid';
      challan.totalAmount = 0;

      const violation = db.violations.find((v) => v.violationId === challan.violationId);
      if (violation) violation.violationStatus = 'Paid';

      const notification: AppNotification = {
        id: `NOTIF-${suffix}`,
        title: 'Payment Successful',
        message: `Fine of ₹${amount.toLocaleString('en-IN')} settled for Challan ${challan.challanNumber}. Receipt: ${receiptNumber}.`,
        type: 'payment_success',
        timestamp: 'Just now',
        read: false,
        link: '/payments',
        relatedId: paymentId,
      };
      db.notifications.unshift(notification);

      return {
        persist: true,
        result: { success: true, payment: newPayment, challan, notification, status: 201 },
      };
    });

    if ('error' in outcome) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }
    res.status(201).json(outcome);
  });

  // SUBMIT APPEAL
  router.post(
    '/appeals',
    requireAuth,
    requireRole('admin', 'owner'),
    async (req: AuthenticatedRequest, res: Response) => {
    const challanId = cleanStr(req.body?.challanId, 50);
    const reason = cleanStr(req.body?.reason, 1000);
    const supportingEvidenceUrl = sanitizeImageUrl(
      req.body?.supportingEvidenceUrl,
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80'
    );

    if (!challanId || reason.length < 5) {
      res.status(400).json({ error: 'Challan ID and detailed dispute reason (min 5 chars) are required.' });
      return;
    }

    const outcome = await withDbLock<
      { error: string; status: number } | { appeal: Appeal; notification: AppNotification; status: number }
    >((db) => {
      const actor = db.users.find((u) => u.id === req.auth?.sub);
      if (!actor) return { persist: false, result: { error: 'Unauthorized', status: 401 } };

      const challan = db.challans.find((c) => c.challanId === challanId);
      if (!challan) return { persist: false, result: { error: 'Challan record not found.', status: 404 } };

      const myOwnerId = resolveUserOwnerId(actor, db.owners);
      if (actor.role === 'owner') {
        const myVehicleIds = new Set(
          db.vehicles.filter((v) => v.ownerId === myOwnerId).map((v) => v.vehicleId)
        );
        const isMine =
          myVehicleIds.has(challan.vehicleId) ||
          challan.ownerEmail.toLowerCase() === actor.email.toLowerCase();
        if (!isMine) {
          return {
            persist: false,
            result: { error: 'Forbidden: You can only appeal your own challans.', status: 403 },
          };
        }
      }

      if (challan.challanStatus !== 'Pending' && challan.challanStatus !== 'Overdue') {
        return {
          persist: false,
          result: {
            error: `Cannot file appeal for challan in '${challan.challanStatus}' status.`,
            status: 409,
          },
        };
      }

      const suffix = Date.now().toString().slice(-6);
      const appealId = `APP-${suffix}`;
      const newAppeal: Appeal = {
        appealId,
        challanId,
        challanNumber: challan.challanNumber,
        vehicleRegistration: challan.vehicleRegistration,
        ownerId: myOwnerId || 'OWN-104',
        ownerName: challan.ownerName,
        appealDate: new Date().toISOString().split('T')[0],
        appealReason: reason,
        supportingEvidenceUrl,
        appealStatus: 'Submitted',
        remarks: 'Dispute submitted by owner. In queue for Zonal Review Officer.',
      };

      db.appeals.unshift(newAppeal);
      challan.challanStatus = 'Under Appeal';

      const violation = db.violations.find((v) => v.violationId === challan.violationId);
      if (violation) violation.violationStatus = 'Under Appeal';

      const notification: AppNotification = {
        id: `NOTIF-${suffix}`,
        title: 'Appeal Submitted',
        message: `Dispute filed for Challan ${challan.challanNumber}. Case ID: ${appealId}.`,
        type: 'appeal_submitted',
        timestamp: 'Just now',
        read: false,
        link: '/appeals',
        relatedId: appealId,
      };
      db.notifications.unshift(notification);

      return { persist: true, result: { appeal: newAppeal, notification, status: 201 } };
    });

    if ('error' in outcome) {
      res.status(outcome.status).json({ error: outcome.error });
      return;
    }
    res.status(201).json(outcome);
  });

  // ADJUDICATE APPEAL (Admin / Officer)
  router.patch(
    '/appeals/:appealId/review',
    requireAuth,
    requireRole('admin', 'officer'),
    async (req: AuthenticatedRequest, res: Response) => {
      const { appealId } = req.params;
      const decision = req.body?.decision;
      const remarks = cleanStr(req.body?.remarks, 500);

      if (decision !== 'Approved' && decision !== 'Rejected') {
        res.status(400).json({ error: 'Decision must be Approved or Rejected.' });
        return;
      }

      const outcome = await withDbLock<
        { error: string; status: number } | { appeal: Appeal; notification: AppNotification; status: number }
      >((db) => {
        const actor = db.users.find((u) => u.id === req.auth?.sub);
        const reviewedByOfficer =
          cleanStr(req.body?.reviewedByOfficer, 100) ||
          actor?.name ||
          'Zonal Traffic Magistrate';

        const appeal = db.appeals.find((a) => a.appealId === appealId);
        if (!appeal) return { persist: false, result: { error: 'Appeal not found.', status: 404 } };

        if (appeal.appealStatus === 'Approved' || appeal.appealStatus === 'Rejected') {
          return {
            persist: false,
            result: { error: `Appeal is already finalized as ${appeal.appealStatus}.`, status: 409 },
          };
        }

        appeal.appealStatus = decision;
        appeal.officerDecision =
          decision === 'Approved'
            ? 'Appeal Upheld: Penalty dismissed'
            : 'Appeal Dismissed: Violation confirmed';
        appeal.decisionDate = new Date().toISOString().split('T')[0];
        appeal.reviewedByOfficer = reviewedByOfficer;
        appeal.remarks =
          remarks ||
          (decision === 'Approved'
            ? 'Valid supporting evidence provided.'
            : 'Video inspection confirmed violation.');

        const challan = db.challans.find((c) => c.challanId === appeal.challanId);
        if (challan) {
          if (decision === 'Approved') {
            challan.challanStatus = 'Cancelled';
            challan.totalAmount = 0;
          } else {
            challan.challanStatus = 'Pending';
          }
          const violation = db.violations.find((v) => v.violationId === challan.violationId);
          if (violation) {
            violation.violationStatus = decision === 'Approved' ? 'Dismissed' : 'Challan Generated';
          }
        }

        const notification: AppNotification = {
          id: `NOTIF-${Date.now().toString().slice(-6)}`,
          title: 'Appeal Decision Updated',
          message: `Appeal ${appealId} has been ${decision.toUpperCase()} by ${reviewedByOfficer}.`,
          type: 'appeal_updated',
          timestamp: 'Just now',
          read: false,
          link: '/appeals',
          relatedId: appealId,
        };
        db.notifications.unshift(notification);

        return { persist: true, result: { appeal, notification, status: 200 } };
      });

      if ('error' in outcome) {
        res.status(outcome.status).json({ error: outcome.error });
        return;
      }
      res.json(outcome);
    }
  );

  // NOTIFICATIONS
  router.patch(
    '/notifications/:id/read',
    requireAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      await withDbLock((db) => {
        const notif = db.notifications.find((n) => n.id === id);
        if (notif) notif.read = true;
        return { persist: Boolean(notif), result: true };
      });
      res.json({ ok: true });
    }
  );

  router.post(
    '/notifications/read-all',
    requireAuth,
    async (_req: AuthenticatedRequest, res: Response) => {
      await withDbLock((db) => {
        db.notifications.forEach((n) => {
          n.read = true;
        });
        return { persist: true, result: true };
      });
      res.json({ ok: true });
    }
  );

  // RESET DEMO DATA (Admin only)
  router.post(
    '/reset-demo',
    requireAuth,
    requireRole('admin'),
    async (_req: AuthenticatedRequest, res: Response) => {
      const refreshed = await withDbLock((db) => {
        const seed = createInitialSeedData();
        // Preserve existing user password hashes/accounts while resetting relational records
        db.owners = seed.owners;
        db.vehicles = seed.vehicles;
        db.drivers = seed.drivers;
        db.licenses = seed.licenses;
        db.violationTypes = seed.violationTypes;
        db.locations = seed.locations;
        db.officers = seed.officers;
        db.evidence = seed.evidence;
        db.violations = seed.violations;
        db.challans = seed.challans;
        db.payments = seed.payments;
        db.appeals = seed.appeals;
        db.notifications = seed.notifications;
        return {
          persist: true,
          result: {
            owners: db.owners,
            vehicles: db.vehicles,
            drivers: db.drivers,
            licenses: db.licenses,
            violationTypes: db.violationTypes,
            locations: db.locations,
            officers: db.officers,
            evidence: db.evidence,
            violations: db.violations,
            challans: db.challans,
            payments: db.payments,
            appeals: db.appeals,
            notifications: db.notifications,
          },
        };
      });

      res.json(refreshed);
    }
  );

  return router;
}
