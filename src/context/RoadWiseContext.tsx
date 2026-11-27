import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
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
} from '../types';
import { useAuth } from './AuthContext';
import { api, PublicStats } from '../services/api';

interface RoadWiseContextType {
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
  publicStats: PublicStats;
  isLoadingData: boolean;
  refreshData: () => Promise<void>;

  // CRUD Actions
  addOwner: (owner: Omit<Owner, 'ownerId'>) => Promise<Owner>;
  updateOwner: (ownerId: string, updated: Partial<Owner>) => Promise<void>;
  deleteOwner: (ownerId: string) => Promise<boolean>;

  addVehicle: (vehicle: Omit<Vehicle, 'vehicleId'>) => Promise<Vehicle>;
  updateVehicle: (vehicleId: string, updated: Partial<Vehicle>) => Promise<void>;
  deleteVehicle: (vehicleId: string) => Promise<boolean>;
  getVehicleByNumber: (regNum: string) => Vehicle | undefined;

  addDriver: (driver: Omit<Driver, 'driverId'>) => Promise<Driver>;
  updateDriver: (driverId: string, updated: Partial<Driver>) => Promise<void>;
  deleteDriver: (driverId: string) => Promise<boolean>;

  addLicense: (license: Omit<License, 'licenseId'>) => Promise<License>;
  updateLicense: (licenseId: string, updated: Partial<License>) => Promise<void>;
  deleteLicense: (licenseId: string) => Promise<boolean>;

  addOfficer: (officer: Omit<Officer, 'officerId'> & { password?: string }) => Promise<Officer>;
  updateOfficer: (
    officerId: string,
    updated: Partial<Officer> & { password?: string }
  ) => Promise<void>;

  recordViolation: (newViolation: {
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
  }) => Promise<{ violation: Violation; challan: Challan }>;

  updateChallanStatus: (challanId: string, status: Challan['challanStatus']) => Promise<void>;

  processPayment: (
    challanId: string,
    amount: number,
    paymentMethod: Payment['paymentMethod'],
    payerName: string
  ) => Promise<{ success: boolean; payment: Payment }>;

  submitAppeal: (
    challanId: string,
    reason: string,
    supportingEvidenceUrl?: string
  ) => Promise<Appeal>;

  reviewAppeal: (
    appealId: string,
    decision: 'Approved' | 'Rejected',
    reviewedByOfficer: string,
    remarks?: string
  ) => Promise<void>;

  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const RoadWiseContext = createContext<RoadWiseContextType | undefined>(undefined);

export const RoadWiseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();

  const [owners, setOwners] = useState<Owner[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [violationTypes, setViolationTypes] = useState<ViolationType[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [challans, setChallans] = useState<Challan[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [appeals, setAppeals] = useState<Appeal[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [publicStats, setPublicStats] = useState<PublicStats>({
    vehiclesCount: 10,
    violationsCount: 8,
    challansCount: 8,
    totalFinesSettled: 3000,
  });
  const [isLoadingData, setIsLoadingData] = useState(false);

  const refreshData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      if (isAuthenticated && user) {
        const data = await api.getBootstrap();
        setOwners(data.owners);
        setVehicles(data.vehicles);
        setDrivers(data.drivers);
        setLicenses(data.licenses);
        setViolationTypes(data.violationTypes);
        setLocations(data.locations);
        setOfficers(Array.from(new Map(data.officers.map((o) => [o.officerId, o])).values()));
        setEvidence(data.evidence);
        setViolations(data.violations);
        setChallans(data.challans);
        setPayments(data.payments);
        setAppeals(data.appeals);
        setNotifications(data.notifications);
      } else {
        setOwners([]);
        setVehicles([]);
        setDrivers([]);
        setLicenses([]);
        setViolationTypes([]);
        setLocations([]);
        setOfficers([]);
        setEvidence([]);
        setViolations([]);
        setChallans([]);
        setPayments([]);
        setAppeals([]);
        setNotifications([]);
      }

      const stats = await api.getPublicStats();
      setPublicStats(stats);
    } catch (err) {
      console.error('Failed to sync RoadWise data from backend:', err);
    } finally {
      setIsLoadingData(false);
    }
  }, [isAuthenticated, user?.id, user?.role]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const addOwner = async (ownerData: Omit<Owner, 'ownerId'>): Promise<Owner> => {
    const { owner } = await api.createOwner(ownerData);
    setOwners((prev) => [owner, ...prev]);
    return owner;
  };

  const updateOwner = async (ownerId: string, updated: Partial<Owner>): Promise<void> => {
    const { owner } = await api.updateOwner(ownerId, updated);
    setOwners((prev) => prev.map((o) => (o.ownerId === ownerId ? owner : o)));
  };

  const deleteOwner = async (ownerId: string): Promise<boolean> => {
    await api.deleteOwner(ownerId);
    setOwners((prev) => prev.filter((o) => o.ownerId !== ownerId));
    return true;
  };

  const addVehicle = async (vehicleData: Omit<Vehicle, 'vehicleId'>): Promise<Vehicle> => {
    const { vehicle } = await api.createVehicle(vehicleData);
    setVehicles((prev) => [vehicle, ...prev]);
    return vehicle;
  };

  const updateVehicle = async (vehicleId: string, updated: Partial<Vehicle>): Promise<void> => {
    const { vehicle } = await api.updateVehicle(vehicleId, updated);
    setVehicles((prev) => prev.map((v) => (v.vehicleId === vehicleId ? vehicle : v)));
  };

  const deleteVehicle = async (vehicleId: string): Promise<boolean> => {
    await api.deleteVehicle(vehicleId);
    setVehicles((prev) => prev.filter((v) => v.vehicleId !== vehicleId));
    return true;
  };

  const getVehicleByNumber = (regNum: string): Vehicle | undefined => {
    const clean = regNum.trim().toUpperCase().replace(/\s+/g, '');
    return vehicles.find((v) => v.registrationNumber.replace(/\s+/g, '').toUpperCase() === clean);
  };

  const addDriver = async (driverData: Omit<Driver, 'driverId'>): Promise<Driver> => {
    const { driver } = await api.createDriver(driverData);
    setDrivers((prev) => [driver, ...prev]);
    return driver;
  };

  const updateDriver = async (driverId: string, updated: Partial<Driver>): Promise<void> => {
    const { driver } = await api.updateDriver(driverId, updated);
    setDrivers((prev) => prev.map((d) => (d.driverId === driverId ? driver : d)));
  };

  const deleteDriver = async (driverId: string): Promise<boolean> => {
    await api.deleteDriver(driverId);
    setDrivers((prev) => prev.filter((d) => d.driverId !== driverId));
    return true;
  };

  const addLicense = async (licenseData: Omit<License, 'licenseId'>): Promise<License> => {
    const { license } = await api.createLicense(licenseData);
    setLicenses((prev) => [license, ...prev]);
    return license;
  };

  const updateLicense = async (licenseId: string, updated: Partial<License>): Promise<void> => {
    const { license } = await api.updateLicense(licenseId, updated);
    setLicenses((prev) => prev.map((l) => (l.licenseId === licenseId ? license : l)));
  };

  const deleteLicense = async (licenseId: string): Promise<boolean> => {
    await api.deleteLicense(licenseId);
    setLicenses((prev) => prev.filter((l) => l.licenseId !== licenseId));
    return true;
  };

  const addOfficer = async (
    officerData: Omit<Officer, 'officerId'> & { password?: string }
  ): Promise<Officer> => {
    const { officer } = await api.createOfficer(officerData);
    setOfficers((prev) => [officer, ...prev.filter((o) => o.officerId !== officer.officerId)]);
    return officer;
  };

  const updateOfficer = async (
    officerId: string,
    updated: Partial<Officer> & { password?: string }
  ): Promise<void> => {
    const { officer } = await api.updateOfficer(officerId, updated);
    setOfficers((prev) => prev.map((o) => (o.officerId === officerId ? officer : o)));
  };

  const recordViolation = async (payload: {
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
  }) => {
    const res = await api.recordViolation(payload);
    setEvidence((prev) => [res.evidence, ...prev]);
    setViolations((prev) => [res.violation, ...prev]);
    setChallans((prev) => [res.challan, ...prev]);
    setNotifications((prev) => [res.notification, ...prev]);
    const issuedOfficerId = res.violation.officerId || payload.officerId;
    setOfficers((prev) =>
      prev.map((o) =>
        o.officerId === issuedOfficerId
          ? { ...o, violationsRecordedCount: o.violationsRecordedCount + 1 }
          : o
      )
    );
    return { violation: res.violation, challan: res.challan };
  };

  const updateChallanStatus = async (
    challanId: string,
    status: Challan['challanStatus']
  ): Promise<void> => {
    const { challan } = await api.updateChallanStatus(challanId, status);
    setChallans((prev) => prev.map((c) => (c.challanId === challanId ? challan : c)));
  };

  const processPayment = async (
    challanId: string,
    amount: number,
    paymentMethod: Payment['paymentMethod'],
    payerName: string
  ) => {
    const res = await api.processPayment({ challanId, amount, paymentMethod, payerName });
    setPayments((prev) => [res.payment, ...prev]);
    setChallans((prev) => prev.map((c) => (c.challanId === challanId ? res.challan : c)));
    setViolations((prev) =>
      prev.map((v) =>
        v.violationId === res.challan.violationId ? { ...v, violationStatus: 'Paid' } : v
      )
    );
    setNotifications((prev) => [res.notification, ...prev]);
    return { success: res.success, payment: res.payment };
  };

  const submitAppeal = async (
    challanId: string,
    reason: string,
    supportingEvidenceUrl?: string
  ): Promise<Appeal> => {
    const res = await api.submitAppeal({ challanId, reason, supportingEvidenceUrl });
    setAppeals((prev) => [res.appeal, ...prev]);
    setChallans((prev) =>
      prev.map((c) => (c.challanId === challanId ? { ...c, challanStatus: 'Under Appeal' } : c))
    );
    setViolations((prev) =>
      prev.map((v) =>
        v.violationId === res.appeal.challanId ? { ...v, violationStatus: 'Under Appeal' } : v
      )
    );
    setNotifications((prev) => [res.notification, ...prev]);
    return res.appeal;
  };

  const reviewAppeal = async (
    appealId: string,
    decision: 'Approved' | 'Rejected',
    reviewedByOfficer: string,
    remarks?: string
  ): Promise<void> => {
    const res = await api.reviewAppeal(appealId, {
      decision,
      reviewedByOfficer,
      remarks,
    });
    setAppeals((prev) => prev.map((a) => (a.appealId === appealId ? res.appeal : a)));
    await refreshData();
  };

  const markNotificationRead = async (id: string): Promise<void> => {
    await api.markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = async (): Promise<void> => {
    await api.markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const resetDemoData = async (): Promise<void> => {
    const data = await api.resetDemoData();
    setOwners(data.owners);
    setVehicles(data.vehicles);
    setDrivers(data.drivers);
    setLicenses(data.licenses);
    setViolationTypes(data.violationTypes);
    setLocations(data.locations);
    setOfficers(data.officers);
    setEvidence(data.evidence);
    setViolations(data.violations);
    setChallans(data.challans);
    setPayments(data.payments);
    setAppeals(data.appeals);
    setNotifications(data.notifications);
  };

  return (
    <RoadWiseContext.Provider
      value={{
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
        publicStats,
        isLoadingData,
        refreshData,
        addOwner,
        updateOwner,
        deleteOwner,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        getVehicleByNumber,
        addDriver,
        updateDriver,
        deleteDriver,
        addLicense,
        updateLicense,
        deleteLicense,
        addOfficer,
        updateOfficer,
        recordViolation,
        updateChallanStatus,
        processPayment,
        submitAppeal,
        reviewAppeal,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </RoadWiseContext.Provider>
  );
};

export const useRoadWise = () => {
  const context = useContext(RoadWiseContext);
  if (!context) {
    throw new Error('useRoadWise must be used within a RoadWiseProvider');
  }
  return context;
};
