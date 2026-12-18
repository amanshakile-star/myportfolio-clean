import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { getFirebaseServices, isFirebaseConfigured } from '../lib/firebase';
import { AdminUser } from '../types';

interface AuthContextType {
  user: AdminUser | null;
  isAdmin: boolean;
  loading: boolean;
  firebaseReady: boolean;
  authError: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AdminCheckResult {
  authorized: boolean;
  reason?: string;
}

async function verifyAdminRecord(uid: string): Promise<AdminCheckResult> {
  const services = getFirebaseServices();
  if (!services) {
    return {
      authorized: false,
      reason: 'Firebase is not configured in environment variables.',
    };
  }
  try {
    const adminSnap = await getDoc(doc(services.db, 'adminUsers', uid));
    if (!adminSnap.exists()) {
      return {
        authorized: false,
        reason: `Access denied. No adminUsers/${uid} document exists in Cloud Firestore.`,
      };
    }
    const data = adminSnap.data();
    const isActive = data?.active === true || data?.Active === true;
    const isRoleAdmin = data?.role === 'admin' || data?.Role === 'admin';
    if (!isActive || !isRoleAdmin) {
      return {
        authorized: false,
        reason:
          'Access denied. Your adminUsers record must have active: true and role: "admin".',
      };
    }
    return { authorized: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('permission-denied')) {
      return {
        authorized: false,
        reason:
          'Firestore denied permission to read adminUsers. Deploy firestore.rules to project abdushekur-portfolio.',
      };
    }
    if (msg.includes('unavailable') || msg.includes('offline')) {
      return {
        authorized: false,
        reason:
          'Unable to reach Cloud Firestore. Check your network connection and Firestore setup.',
      };
    }
    return {
      authorized: false,
      reason: `Unable to verify administrator access: ${msg}`,
    };
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const verifyingLoginRef = useRef(false);

  useEffect(() => {
    const services = getFirebaseServices();
    if (!services) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(
      services.auth,
      async (fbUser: User | null) => {
        if (verifyingLoginRef.current) {
          return;
        }
        if (!fbUser) {
          setUser(null);
          setIsAdmin(false);
          setLoading(false);
          return;
        }

        const check = await verifyAdminRecord(fbUser.uid);
        if (!check.authorized) {
          await signOut(services.auth).catch(() => {});
          setUser(null);
          setIsAdmin(false);
          setAuthError(
            check.reason ||
              'Unauthorized account. Only an active portfolio administrator may access this dashboard.'
          );
          setLoading(false);
          return;
        }

        setUser({
          uid: fbUser.uid,
          email: fbUser.email || '',
          displayName: fbUser.displayName || undefined,
        });
        setIsAdmin(true);
        setAuthError(null);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setAuthError(null);
    const services = getFirebaseServices();
    if (!services) {
      throw new Error(
        'Firebase is not configured yet. Add your VITE_FIREBASE_* environment variables and restart the server.'
      );
    }

    verifyingLoginRef.current = true;
    try {
      const credential = await signInWithEmailAndPassword(
        services.auth,
        email.trim(),
        password
      );
      const check = await verifyAdminRecord(credential.user.uid);
      if (!check.authorized) {
        await signOut(services.auth).catch(() => {});
        throw new Error(
          check.reason ||
            'Access denied. This account is not an active administrator.'
        );
      }

      setUser({
        uid: credential.user.uid,
        email: credential.user.email || email.trim(),
        displayName: credential.user.displayName || undefined,
      });
      setIsAdmin(true);
    } finally {
      verifyingLoginRef.current = false;
    }
  };

  const logout = async () => {
    const services = getFirebaseServices();
    if (services) {
      await signOut(services.auth);
    }
    setUser(null);
    setIsAdmin(false);
    setAuthError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        firebaseReady: isFirebaseConfigured,
        authError,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
