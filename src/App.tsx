import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RoadWiseProvider, useRoadWise } from './context/RoadWiseContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { api } from './services/api';

// Common Navigation & Modals
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';
import { Header } from './components/common/Header';
import { ChallanReceiptModal } from './components/modals/ChallanReceiptModal';
import { PaymentModal } from './components/modals/PaymentModal';
import { AppealModal } from './components/modals/AppealModal';
import { CheckChallanModal } from './components/modals/CheckChallanModal';
import { LogoutConfirmModal } from './components/modals/LogoutConfirmModal';

// Public & Auth Pages
import { LandingPage } from './pages/public/LandingPage';
import { RulesGuidePage } from './pages/public/RulesGuidePage';
import { LoginPage } from './pages/auth/LoginPage';
import { OwnerLoginPage } from './pages/auth/OwnerLoginPage';
import { OfficerLoginPage } from './pages/auth/OfficerLoginPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LogoutPage } from './pages/auth/LogoutPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { OwnersPage } from './pages/admin/OwnersPage';
import { VehiclesPage } from './pages/admin/VehiclesPage';
import { DriversPage } from './pages/admin/DriversPage';
import { LicensesPage } from './pages/admin/LicensesPage';
import { OfficersPage } from './pages/admin/OfficersPage';
import { ViolationsPage } from './pages/admin/ViolationsPage';
import { ChallansPage } from './pages/admin/ChallansPage';
import { PaymentsPage } from './pages/admin/PaymentsPage';
import { AppealsPage } from './pages/admin/AppealsPage';
import { EvidenceVaultPage } from './pages/admin/EvidenceVaultPage';
import { MongoEvidencePage } from './pages/admin/MongoEvidencePage';
import { AnalyticsPage } from './pages/admin/AnalyticsPage';
import { DbmsSchemaPage } from './pages/admin/DbmsSchemaPage';

// Officer Pages
import { OfficerDashboard } from './pages/officer/OfficerDashboard';
import { RegisterViolationPage } from './pages/officer/RegisterViolationPage';
import { OfficerHistoryPage } from './pages/officer/OfficerHistoryPage';

// Owner Pages
import { OwnerDashboard } from './pages/owner/OwnerDashboard';
import { SmartWalletPage } from './pages/owner/SmartWalletPage';
import { OwnerChallansPage } from './pages/owner/OwnerChallansPage';
import { OwnerAppealsPage } from './pages/owner/OwnerAppealsPage';
import { SafetyInsightsPage } from './pages/owner/SafetyInsightsPage';

// Common User Pages
import { NotificationsPage } from './pages/common/NotificationsPage';
import { ProfilePage } from './pages/common/ProfilePage';
import { SettingsPage } from './pages/common/SettingsPage';

import { Challan, UserRole } from './types';
import { ShieldAlert, ArrowRight, Loader2 } from 'lucide-react';

const PUBLIC_PAGES = new Set([
  'landing',
  'rules',
  'login',
  'login-owner',
  'login-officer',
  'login-admin',
  'register',
  'forgot-password',
  'logout',
]);

const AUTH_PAGES = new Set([
  'login',
  'login-owner',
  'login-officer',
  'login-admin',
  'register',
  'forgot-password',
]);

const ROLE_ALLOWED_PAGES: Record<UserRole, Set<string>> = {
  admin: new Set([
    'admin-dashboard',
    'owners',
    'vehicles',
    'drivers',
    'licenses',
    'officers',
    'violations',
    'challans',
    'payments',
    'appeals',
    'evidence-vault',
    'mongo-evidence',
    'analytics',
    'dbms-hub',
    'register-violation',
    'notifications',
    'profile',
    'settings',
  ]),
  officer: new Set([
    'officer-dashboard',
    'register-violation',
    'officer-history',
    'vehicles',
    'evidence-vault',
    'appeals',
    'notifications',
    'profile',
    'settings',
  ]),
  owner: new Set([
    'owner-dashboard',
    'smart-wallet',
    'owner-challans',
    'owner-appeals',
    'safety-insights',
    'payments',
    'notifications',
    'profile',
    'settings',
  ]),
};

const KNOWN_PROTECTED_PAGES = new Set([
  ...ROLE_ALLOWED_PAGES.admin,
  ...ROLE_ALLOWED_PAGES.officer,
  ...ROLE_ALLOWED_PAGES.owner,
]);

const PAGE_TO_PATH: Record<string, string> = {
  landing: '/',
  rules: '/rules',
  login: '/login',
  'login-owner': '/login/owner',
  'login-officer': '/login/officer',
  'login-admin': '/login/admin',
  register: '/register',
  'forgot-password': '/forgot-password',
  logout: '/logout',
};

function pathForPage(page: string): string {
  if (PAGE_TO_PATH[page]) return PAGE_TO_PATH[page];
  return `/${page}`;
}

function pageFromPathname(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return 'landing';
  if (clean === '/rules') return 'rules';
  if (clean === '/login') return 'login';
  if (clean === '/login/owner') return 'login-owner';
  if (clean === '/login/officer') return 'login-officer';
  if (clean === '/login/admin') return 'login-admin';
  if (clean === '/register') return 'register';
  if (clean === '/forgot-password') return 'forgot-password';
  if (clean === '/logout') return 'logout';

  const slug = clean.slice(1);
  if (KNOWN_PROTECTED_PAGES.has(slug)) {
    return slug;
  }
  return 'landing';
}

function defaultDashboardForRole(role: UserRole): string {
  return role === 'admin'
    ? 'admin-dashboard'
    : role === 'officer'
    ? 'officer-dashboard'
    : 'owner-dashboard';
}

const MainApp: React.FC = () => {
  const { user, role, isAuthenticated, isInitializing, logout } = useAuth();
  const { challans } = useRoadWise();

  const [currentPage, setCurrentPage] = useState<string>(() =>
    pageFromPathname(window.location.pathname)
  );
  const [authGuardNotice, setAuthGuardNotice] = useState<string | undefined>(undefined);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // Global Modals State
  const [inspectedChallan, setInspectedChallan] = useState<Challan | null>(null);
  const [paymentChallan, setPaymentChallan] = useState<Challan | null>(null);
  const [appealChallan, setAppealChallan] = useState<Challan | null>(null);

  // Public Search Modal State
  const [checkChallanOpen, setCheckChallanOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [publicSearchResults, setPublicSearchResults] = useState<Challan[]>([]);

  const navigateTo = useCallback(
    (targetPage: string, options?: { replace?: boolean; clearNotice?: boolean }) => {
      if (options?.clearNotice !== false) {
        setAuthGuardNotice(undefined);
      }
      setCurrentPage(targetPage);
      const targetPath = pathForPage(targetPage);
      if (window.location.pathname !== targetPath) {
        if (options?.replace) {
          window.history.replaceState(null, '', targetPath);
        } else {
          window.history.pushState(null, '', targetPath);
        }
      }
    },
    []
  );

  // Sync browser Back/Forward navigation and prevent accessing protected pages after logout
  useEffect(() => {
    const handlePopState = () => {
      const nextPage = pageFromPathname(window.location.pathname);
      if (!isInitializing && !isAuthenticated && !PUBLIC_PAGES.has(nextPage)) {
        window.history.replaceState(null, '', '/login');
        setCurrentPage('login');
        setAuthGuardNotice('Your session has ended. Please sign in again to access protected pages.');
        return;
      }
      setAuthGuardNotice(undefined);
      setCurrentPage(nextPage);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isAuthenticated, isInitializing]);

  // Redirect unauthenticated users off protected URLs & auto-route authenticated users from auth pages
  useEffect(() => {
    if (isInitializing) return;

    if (!isAuthenticated && !PUBLIC_PAGES.has(currentPage)) {
      window.history.replaceState(null, '', '/login');
      setCurrentPage('login');
      setAuthGuardNotice('Please sign in through your role portal to access that page.');
      return;
    }

    if (isAuthenticated && AUTH_PAGES.has(currentPage)) {
      const targetDashboard = defaultDashboardForRole(role);
      navigateTo(targetDashboard, { replace: true });
    }
  }, [isAuthenticated, isInitializing, currentPage, role, navigateTo]);

  // Clear open modals if user becomes unauthenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setPaymentChallan(null);
      setAppealChallan(null);
      setMobileSidebarOpen(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!checkChallanOpen || isAuthenticated) return;
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setPublicSearchResults([]);
      return;
    }

    let active = true;
    api
      .searchPublicChallans(trimmed)
      .then((res) => {
        if (active) setPublicSearchResults(res.results);
      })
      .catch(() => {
        if (active) setPublicSearchResults([]);
      });

    return () => {
      active = false;
    };
  }, [checkChallanOpen, isAuthenticated, searchQuery]);

  const handleConfirmLogout = async () => {
    const summary = await logout();
    setLogoutModalOpen(false);
    setMobileSidebarOpen(false);
    setInspectedChallan(null);
    setPaymentChallan(null);
    setAppealChallan(null);
    setAuthGuardNotice(undefined);
    const targetPage = summary.role === 'officer' ? 'login-officer' : 'login';
    const targetPath = pathForPage(targetPage);
    window.history.replaceState(null, '', targetPath);
    setCurrentPage(targetPage);
  };

  const handleOpenCheckChallan = () => {
    setSearchQuery('DL-01-AB-1234');
    setCheckChallanOpen(true);
  };

  const handleOpenCheckChallanWithQuery = (query: string) => {
    setSearchQuery(query);
    setCheckChallanOpen(true);
  };

  const authenticatedSearchResults = challans.filter((c) => {
    if (!searchQuery.trim()) return false;
    const cleanQ = searchQuery.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanPlate = c.vehicleRegistration.toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanChallan = c.challanNumber.toLowerCase().replace(/[^a-z0-9]/g, '');
    return cleanPlate.includes(cleanQ) || cleanChallan.includes(cleanQ);
  });

  const searchResults = isAuthenticated ? authenticatedSearchResults : publicSearchResults;
  const isPublicPage = PUBLIC_PAGES.has(currentPage);

  // Dynamic Page Titles for Header
  const getPageTitle = () => {
    switch (currentPage) {
      case 'admin-dashboard':
        return 'Command Overview';
      case 'owners':
        return 'Vehicle Owners';
      case 'vehicles':
        return 'Vehicle Registry';
      case 'drivers':
        return 'Driver Profiles';
      case 'licenses':
        return 'Driving Licenses';
      case 'officers':
        return 'Police Roster';
      case 'violations':
        return 'Traffic Violations';
      case 'challans':
        return 'Digital Challans';
      case 'payments':
        return 'Payments & Audit';
      case 'appeals':
        return 'Dispute Adjudication';
      case 'evidence-vault':
        return 'Digital Evidence Vault';
      case 'mongo-evidence':
        return 'MongoDB Telemetry';
      case 'analytics':
        return 'Statistical Analytics';
      case 'dbms-hub':
        return 'DBMS Architecture Hub';
      case 'officer-dashboard':
        return 'Patrol Console';
      case 'register-violation':
        return 'Record Infringement';
      case 'officer-history':
        return 'Officer Notice Log';
      case 'owner-dashboard':
        return 'Citizen Portal';
      case 'smart-wallet':
        return 'Smart Vehicle Wallet';
      case 'owner-challans':
        return 'My Challans & Fines';
      case 'owner-appeals':
        return 'Fair Appeal Center';
      case 'safety-insights':
        return 'RoadWise Safety Insights';
      case 'notifications':
        return 'Notification Center';
      case 'profile':
        return 'User Security Profile';
      case 'settings':
        return 'Platform Settings';
      default:
        return 'RoadWise Portal';
    }
  };

  const isRolePermitted = ROLE_ALLOWED_PAGES[role]?.has(currentPage) ?? false;

  return (
    <div className="min-h-screen bg-[#F4F8FD] text-[#0F294A] flex flex-col font-sans">
      {isPublicPage ? (
        <div className="flex-1 flex flex-col">
          <Navbar
            onOpenCheckChallan={handleOpenCheckChallan}
            onNavigate={(page) => navigateTo(page)}
            onRequestLogout={() => setLogoutModalOpen(true)}
          />

          <main className="flex-1">
            {currentPage === 'landing' && (
              <LandingPage
                onNavigate={(page) => navigateTo(page)}
                onOpenCheckChallanWithQuery={handleOpenCheckChallanWithQuery}
              />
            )}
            {currentPage === 'rules' && (
              <div className="p-4 sm:p-8">
                <RulesGuidePage onNavigate={(page) => navigateTo(page)} />
              </div>
            )}
            {currentPage === 'login' && (
              <LoginPage onNavigate={(page) => navigateTo(page)} notice={authGuardNotice} />
            )}
            {currentPage === 'login-owner' && (
              <OwnerLoginPage onNavigate={(page) => navigateTo(page)} />
            )}
            {currentPage === 'login-officer' && (
              <OfficerLoginPage onNavigate={(page) => navigateTo(page)} />
            )}
            {currentPage === 'login-admin' && (
              <AdminLoginPage onNavigate={(page) => navigateTo(page)} />
            )}
            {currentPage === 'register' && (
              <RegisterPage onNavigate={(page) => navigateTo(page)} />
            )}
            {currentPage === 'forgot-password' && (
              <ForgotPasswordPage onNavigate={(page) => navigateTo(page)} />
            )}
            {currentPage === 'logout' && <LogoutPage onNavigate={(page) => navigateTo(page)} />}
          </main>
        </div>
      ) : isInitializing ? (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-lg flex items-center gap-3 text-sm font-semibold text-[#0F294A]">
            <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
            <span>Verifying portal session...</span>
          </div>
        </div>
      ) : !isAuthenticated ? (
        <div className="flex-1 flex flex-col">
          <Navbar
            onOpenCheckChallan={handleOpenCheckChallan}
            onNavigate={(page) => navigateTo(page)}
            onRequestLogout={() => setLogoutModalOpen(true)}
          />
          <main className="flex-1">
            <LoginPage
              onNavigate={(page) => navigateTo(page)}
              notice={authGuardNotice || 'Please sign in to access that RoadWise portal page.'}
            />
          </main>
        </div>
      ) : (
        <div className="flex min-h-screen">
          <Sidebar
            currentPage={currentPage}
            onNavigate={(page) => navigateTo(page)}
            onRequestLogout={() => setLogoutModalOpen(true)}
            isOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />

          <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
            <Header
              onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              onNavigate={(page) => navigateTo(page)}
              onRequestLogout={() => setLogoutModalOpen(true)}
              title={getPageTitle()}
              onOpenCheckChallan={handleOpenCheckChallan}
            />

            <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
              {!isRolePermitted ? (
                <div className="max-w-lg mx-auto mt-10 bg-white rounded-2xl p-8 border border-slate-200 shadow-lg text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
                    <ShieldAlert className="w-7 h-7" />
                  </div>
                  <h2 className="text-xl font-bold text-[#0F294A]">Access Restricted</h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Your current role (<span className="font-mono font-bold uppercase">{role}</span>) does not have permission to view this portal section.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo(defaultDashboardForRole(role), { replace: true })}
                    className="px-5 py-2.5 text-xs font-bold text-white bg-[#0F294A] hover:bg-[#0A1D36] rounded-xl inline-flex items-center gap-2"
                  >
                    <span>Return to My Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  {/* Admin Routes */}
                  {currentPage === 'admin-dashboard' && (
                    <AdminDashboard
                      onNavigate={(page) => navigateTo(page)}
                      onInspectChallan={setInspectedChallan}
                    />
                  )}
                  {currentPage === 'owners' && <OwnersPage />}
                  {currentPage === 'vehicles' && (
                    <VehiclesPage
                      onNavigate={(page) => navigateTo(page)}
                      onInspectChallan={setInspectedChallan}
                    />
                  )}
                  {currentPage === 'drivers' && <DriversPage />}
                  {currentPage === 'licenses' && <LicensesPage />}
                  {currentPage === 'officers' && <OfficersPage />}
                  {currentPage === 'violations' && (
                    <ViolationsPage
                      onNavigate={(page) => navigateTo(page)}
                      onInspectChallan={setInspectedChallan}
                    />
                  )}
                  {currentPage === 'challans' && (
                    <ChallansPage
                      onInspectChallan={setInspectedChallan}
                      onPayChallan={setPaymentChallan}
                      onAppealChallan={setAppealChallan}
                    />
                  )}
                  {currentPage === 'payments' && <PaymentsPage />}
                  {currentPage === 'appeals' && <AppealsPage />}
                  {currentPage === 'evidence-vault' && <EvidenceVaultPage />}
                  {currentPage === 'mongo-evidence' && <MongoEvidencePage />}
                  {currentPage === 'analytics' && <AnalyticsPage />}
                  {currentPage === 'dbms-hub' && <DbmsSchemaPage />}

                  {/* Officer Routes */}
                  {currentPage === 'officer-dashboard' && (
                    <OfficerDashboard
                      onNavigate={(page) => navigateTo(page)}
                      onInspectChallan={setInspectedChallan}
                    />
                  )}
                  {currentPage === 'register-violation' && (
                    <RegisterViolationPage onNavigate={(page) => navigateTo(page)} />
                  )}
                  {currentPage === 'officer-history' && (
                    <OfficerHistoryPage onInspectChallan={setInspectedChallan} />
                  )}

                  {/* Vehicle Owner Routes */}
                  {currentPage === 'owner-dashboard' && (
                    <OwnerDashboard
                      onNavigate={(page) => navigateTo(page)}
                      onInspectChallan={setInspectedChallan}
                      onPayChallan={setPaymentChallan}
                      onAppealChallan={setAppealChallan}
                    />
                  )}
                  {currentPage === 'smart-wallet' && (
                    <SmartWalletPage
                      onInspectChallan={setInspectedChallan}
                      onPayChallan={setPaymentChallan}
                    />
                  )}
                  {currentPage === 'owner-challans' && (
                    <OwnerChallansPage
                      onInspectChallan={setInspectedChallan}
                      onPayChallan={setPaymentChallan}
                      onAppealChallan={setAppealChallan}
                    />
                  )}
                  {currentPage === 'owner-appeals' && <OwnerAppealsPage />}
                  {currentPage === 'safety-insights' && <SafetyInsightsPage />}

                  {/* Common User Routes */}
                  {currentPage === 'notifications' && (
                    <NotificationsPage onNavigate={(page) => navigateTo(page)} />
                  )}
                  {currentPage === 'profile' && (
                    <ProfilePage
                      onNavigate={(page) => navigateTo(page)}
                      onRequestLogout={() => setLogoutModalOpen(true)}
                    />
                  )}
                  {currentPage === 'settings' && <SettingsPage />}
                </>
              )}
            </main>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        userName={user?.name}
        userRole={user?.role}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirmLogout={handleConfirmLogout}
      />

      {/* Global Modals */}
      <ChallanReceiptModal
        challan={inspectedChallan}
        isOpen={!!inspectedChallan}
        onClose={() => setInspectedChallan(null)}
        onPayNow={(ch) => {
          setInspectedChallan(null);
          if (!isAuthenticated) {
            navigateTo('login-owner');
          } else {
            setPaymentChallan(ch);
          }
        }}
        onAppeal={(ch) => {
          setInspectedChallan(null);
          if (!isAuthenticated) {
            navigateTo('login-owner');
          } else {
            setAppealChallan(ch);
          }
        }}
      />

      <PaymentModal
        challan={paymentChallan}
        isOpen={!!paymentChallan}
        onClose={() => setPaymentChallan(null)}
      />

      <AppealModal
        challan={appealChallan}
        isOpen={!!appealChallan}
        onClose={() => setAppealChallan(null)}
      />

      <CheckChallanModal
        isOpen={checkChallanOpen}
        onClose={() => setCheckChallanOpen(false)}
        searchQuery={searchQuery}
        results={searchResults}
        onSelectChallan={(ch) => {
          setCheckChallanOpen(false);
          setInspectedChallan(ch);
        }}
      />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <RoadWiseProvider>
          <MainApp />
        </RoadWiseProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
