import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { User, UserRole } from '../types';
import { auth, googleProvider, signInWithPopup, signOut as fbSignOut } from '../services/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { api, setApiToken } from '../services/api';
import { syncFirebaseUserProfile } from '../services/firestoreSync';

export interface LogoutSummary {
  name: string;
  email: string;
  role: UserRole;
  loggedOutAt: string;
  tokenRevoked: boolean;
}

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  isInitializing: boolean;
  lastLogout: LogoutSummary | null;
  login: (email: string, password: string) => Promise<User>;
  demoOfficerLogin: (email: string, passcode: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: Extract<UserRole, 'owner' | 'officer'>;
    phone?: string;
    city?: string;
    state?: string;
  }) => Promise<User>;
  setupAdmin: (password: string, name?: string) => Promise<User>;
  loginWithGoogle: () => Promise<User>;
  loginOfficerWithGoogle: () => Promise<User>;
  logout: () => Promise<LogoutSummary>;
  updateProfile: (updatedData: { name: string; phone?: string; assignedZone?: string }) => Promise<User>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  clearLogoutSummary: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [lastLogout, setLastLogout] = useState<LogoutSummary | null>(null);
  const suppressAuthObserverRef = useRef(false);
  const activeUserRef = useRef<User | null>(null);

  useEffect(() => {
    activeUserRef.current = user;
  }, [user]);

  // Clean up any legacy insecure localStorage keys from earlier versions
  useEffect(() => {
    try {
      localStorage.removeItem('roadwise_auth_user');
    } catch {
      // ignore
    }
  }, []);

  // Restore Firebase Google session cleanly via backend token verification
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;
      if (fbUser && !activeUserRef.current && !suppressAuthObserverRef.current) {
        try {
          const idToken = await fbUser.getIdToken();
          let portalHint: string | null = null;
          try {
            portalHint = sessionStorage.getItem('roadwise_google_portal');
          } catch {
            portalHint = null;
          }
          const res =
            portalHint === 'officer'
              ? await api.loginOfficerWithGoogle(idToken)
              : await api.loginWithFirebase(idToken);
          if (!active) return;
          setApiToken(res.token);
          setUser(res.user);
          if (!res.user.isDemo) {
            await syncFirebaseUserProfile(res.user);
          }
        } catch (err) {
          console.warn('Unable to restore Firebase session against backend:', err);
          try {
            await fbSignOut(auth);
            sessionStorage.removeItem('roadwise_google_portal');
          } catch {
            // ignore
          }
        }
      }
      if (active) setIsInitializing(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const role: UserRole = user ? user.role : 'owner';

  const login = async (email: string, password: string): Promise<User> => {
    const res = await api.login({ email, password });
    setApiToken(res.token);
    setUser(res.user);
    setLastLogout(null);
    return res.user;
  };

  const demoOfficerLogin = async (email: string, passcode: string): Promise<User> => {
    const res = await api.demoOfficerLogin({ email, passcode });
    setApiToken(res.token);
    setUser(res.user);
    setLastLogout(null);
    return res.user;
  };

  const register = async (payload: {
    name: string;
    email: string;
    password: string;
    role: Extract<UserRole, 'owner' | 'officer'>;
    phone?: string;
    city?: string;
    state?: string;
  }): Promise<User> => {
    const res = await api.register(payload);
    setApiToken(res.token);
    setUser(res.user);
    setLastLogout(null);
    return res.user;
  };

  const setupAdmin = async (password: string, name?: string): Promise<User> => {
    const res = await api.setupAdmin({ password, name });
    setApiToken(res.token);
    setUser(res.user);
    setLastLogout(null);
    return res.user;
  };

  const loginWithGoogle = async (): Promise<User> => {
    suppressAuthObserverRef.current = true;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!cred.user) {
        throw new Error('Google authentication did not return a user account.');
      }
      const idToken = await cred.user.getIdToken();
      const res = await api.loginWithFirebase(idToken);
      try {
        sessionStorage.setItem('roadwise_google_portal', 'owner');
      } catch {
        // ignore
      }
      setApiToken(res.token);
      setUser(res.user);
      setLastLogout(null);
      await syncFirebaseUserProfile(res.user);
      return res.user;
    } catch (err) {
      try {
        await fbSignOut(auth);
      } catch {
        // ignore
      }
      throw err;
    } finally {
      suppressAuthObserverRef.current = false;
    }
  };

  const loginOfficerWithGoogle = async (): Promise<User> => {
    suppressAuthObserverRef.current = true;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!cred.user) {
        throw new Error('Google authentication did not return a user account.');
      }
      const idToken = await cred.user.getIdToken();
      const res = await api.loginOfficerWithGoogle(idToken);
      try {
        sessionStorage.setItem('roadwise_google_portal', 'officer');
      } catch {
        // ignore
      }
      setApiToken(res.token);
      setUser(res.user);
      setLastLogout(null);
      if (!res.user.isDemo) {
        await syncFirebaseUserProfile(res.user);
      }
      return res.user;
    } catch (err) {
      try {
        sessionStorage.removeItem('roadwise_google_portal');
        await fbSignOut(auth);
      } catch {
        // ignore
      }
      throw err;
    } finally {
      suppressAuthObserverRef.current = false;
    }
  };

  const logout = async (): Promise<LogoutSummary> => {
    const current = user;
    let tokenRevoked = false;
    try {
      await api.logout();
      tokenRevoked = true;
    } catch {
      tokenRevoked = false;
    }

    try {
      sessionStorage.removeItem('roadwise_google_portal');
    } catch {
      // ignore
    }

    try {
      await fbSignOut(auth);
    } catch {
      // ignore
    }

    setApiToken(null);
    setUser(null);

    const summary: LogoutSummary = {
      name: current?.name || 'RoadWise User',
      email: current?.email || '',
      role: current?.role || 'owner',
      loggedOutAt: new Date().toLocaleString(),
      tokenRevoked,
    };
    setLastLogout(summary);
    return summary;
  };

  const updateProfile = async (updatedData: {
    name: string;
    phone?: string;
    assignedZone?: string;
  }): Promise<User> => {
    const res = await api.updateProfile(updatedData);
    setUser(res.user);
    await syncFirebaseUserProfile(res.user);
    return res.user;
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<void> => {
    await api.changePassword({ currentPassword, newPassword });
  };

  const clearLogoutSummary = () => setLastLogout(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: !!user,
        isInitializing,
        lastLogout,
        login,
        demoOfficerLogin,
        register,
        setupAdmin,
        loginWithGoogle,
        loginOfficerWithGoogle,
        logout,
        updateProfile,
        changePassword,
        clearLogoutSummary,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
