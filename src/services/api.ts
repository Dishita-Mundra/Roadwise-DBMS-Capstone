import type {
  Appeal,
  AppNotification,
  Challan,
  Driver,
  Evidence,
  License,
  Location,
  Officer,
  Owner,
  Payment,
  User,
  UserRole,
  Vehicle,
  Violation,
  ViolationType,
} from '../types';

// Strictly in-memory session token storage (never persisted in localStorage or sessionStorage)
let authTokenMemory: string | null = null;

export function setApiToken(token: string | null): void {
  authTokenMemory = token;
}

export function getApiToken(): string | null {
  return authTokenMemory;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (authTokenMemory) {
    headers.set('Authorization', `Bearer ${authTokenMemory}`);
  }

  const response = await fetch(`/api${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }
  return data as T;
}

export interface PublicStats {
  vehiclesCount: number;
  violationsCount: number;
  challansCount: number;
  totalFinesSettled: number;
}

export interface AdminStatus {
  adminConfigured: boolean;
  envPasscodeConfigured: boolean;
  adminEmail: string;
}

export interface DemoOfficerStatus {
  enabled: boolean;
  googleDemoEnabled?: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface BootstrapPayload {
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

export const api = {
  // Public
  getPublicStats: () => request<PublicStats>('/public/stats'),
  searchPublicChallans: (q: string) =>
    request<{ results: Challan[] }>(`/public/challans/search?q=${encodeURIComponent(q)}`),

  // Auth
  getAdminStatus: () => request<AdminStatus>('/auth/admin-status'),
  getDemoOfficerStatus: () => request<DemoOfficerStatus>('/auth/demo-officer-status'),
  demoOfficerLogin: (payload: { email: string; passcode: string }) =>
    request<AuthResponse>('/auth/demo-officer-login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  setupAdmin: (payload: { password: string; name?: string }) =>
    request<AuthResponse>('/auth/setup-admin', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: Extract<UserRole, 'owner' | 'officer'>;
    phone?: string;
    city?: string;
    state?: string;
  }) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  loginWithFirebase: (idToken: string) =>
    request<AuthResponse>('/auth/firebase', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    }),
  loginOfficerWithGoogle: (idToken: string) =>
    request<AuthResponse>('/auth/officer/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    }),
  logout: () =>
    request<{ ok: boolean; revokedAt: string }>('/auth/logout', {
      method: 'POST',
    }),
  getMe: () => request<{ user: User }>('/auth/me'),
  updateProfile: (payload: { name: string; phone?: string; assignedZone?: string }) =>
    request<{ user: User }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  changePassword: (payload: { currentPassword?: string; newPassword: string }) =>
    request<{ ok: boolean; message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  forgotPassword: (email: string) =>
    request<{ ok: boolean; message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  // Bootstrap
  getBootstrap: () => request<BootstrapPayload>('/bootstrap'),

  // Owners
  createOwner: (payload: Omit<Owner, 'ownerId'>) =>
    request<{ owner: Owner }>('/owners', { method: 'POST', body: JSON.stringify(payload) }),
  updateOwner: (ownerId: string, payload: Partial<Owner>) =>
    request<{ owner: Owner }>(`/owners/${encodeURIComponent(ownerId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteOwner: (ownerId: string) =>
    request<{ ok: boolean }>(`/owners/${encodeURIComponent(ownerId)}`, {
      method: 'DELETE',
    }),

  // Vehicles
  createVehicle: (payload: Omit<Vehicle, 'vehicleId'>) =>
    request<{ vehicle: Vehicle }>('/vehicles', { method: 'POST', body: JSON.stringify(payload) }),
  updateVehicle: (vehicleId: string, payload: Partial<Vehicle>) =>
    request<{ vehicle: Vehicle }>(`/vehicles/${encodeURIComponent(vehicleId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteVehicle: (vehicleId: string) =>
    request<{ ok: boolean }>(`/vehicles/${encodeURIComponent(vehicleId)}`, {
      method: 'DELETE',
    }),

  // Drivers
  createDriver: (payload: Omit<Driver, 'driverId'>) =>
    request<{ driver: Driver }>('/drivers', { method: 'POST', body: JSON.stringify(payload) }),
  updateDriver: (driverId: string, payload: Partial<Driver>) =>
    request<{ driver: Driver }>(`/drivers/${encodeURIComponent(driverId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteDriver: (driverId: string) =>
    request<{ ok: boolean }>(`/drivers/${encodeURIComponent(driverId)}`, {
      method: 'DELETE',
    }),

  // Licenses
  createLicense: (payload: Omit<License, 'licenseId'>) =>
    request<{ license: License }>('/licenses', { method: 'POST', body: JSON.stringify(payload) }),
  updateLicense: (licenseId: string, payload: Partial<License>) =>
    request<{ license: License }>(`/licenses/${encodeURIComponent(licenseId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteLicense: (licenseId: string) =>
    request<{ ok: boolean }>(`/licenses/${encodeURIComponent(licenseId)}`, {
      method: 'DELETE',
    }),

  // Officers
  createOfficer: (payload: Omit<Officer, 'officerId'> & { password?: string }) =>
    request<{ officer: Officer }>('/officers', { method: 'POST', body: JSON.stringify(payload) }),
  updateOfficer: (officerId: string, payload: Partial<Officer> & { password?: string }) =>
    request<{ officer: Officer }>(`/officers/${encodeURIComponent(officerId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Violations & Challans
  recordViolation: (payload: {
    vehicleId?: string;
    vehicleRegistration: string;
    violationTypeId: string;
    locationId: string;
    officerId: string;
    violationDateTime: string;
    description: string;
    fineAmount?: number;
    evidenceFileUrl?: string;
    evidenceType?: Evidence['evidenceType'];
    detectedSpeedKmph?: number;
  }) =>
    request<{
      violation: Violation;
      challan: Challan;
      evidence: Evidence;
      notification: AppNotification;
    }>('/violations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateChallanStatus: (challanId: string, status: Challan['challanStatus']) =>
    request<{ challan: Challan }>(`/challans/${encodeURIComponent(challanId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Payments
  processPayment: (payload: {
    challanId: string;
    amount: number;
    paymentMethod: Payment['paymentMethod'];
    payerName: string;
  }) =>
    request<{
      success: boolean;
      payment: Payment;
      challan: Challan;
      notification: AppNotification;
    }>('/payments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Appeals
  submitAppeal: (payload: {
    challanId: string;
    reason: string;
    supportingEvidenceUrl?: string;
  }) =>
    request<{ appeal: Appeal; notification: AppNotification }>('/appeals', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  reviewAppeal: (
    appealId: string,
    payload: {
      decision: 'Approved' | 'Rejected';
      reviewedByOfficer: string;
      remarks?: string;
    }
  ) =>
    request<{ appeal: Appeal; notification: AppNotification }>(
      `/appeals/${encodeURIComponent(appealId)}/review`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    ),

  // Notifications
  markNotificationRead: (id: string) =>
    request<{ ok: boolean }>(`/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
    }),
  markAllNotificationsRead: () =>
    request<{ ok: boolean }>('/notifications/read-all', { method: 'POST' }),

  // Reset
  resetDemoData: () => request<BootstrapPayload>('/reset-demo', { method: 'POST' }),
};
