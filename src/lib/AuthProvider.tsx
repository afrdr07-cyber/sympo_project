import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type Unsubscribe, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import type { AppUser, UserRole } from './types';

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isAdmin: boolean;
  isCoordinator: boolean;
  isSuperAdmin: boolean;
  hasRole: (roles: UserRole[]) => boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const INACTIVITY_TIMEOUT = 30 * 60 * 1000;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const unsubscribeRef = useRef<Unsubscribe | null>(null);

  useEffect(() => {
    let isActive = true;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const resetTimeout = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        if (auth.currentUser) {
          void auth.signOut();
        }
      }, INACTIVITY_TIMEOUT);
    };

    const activityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'] as const;
    activityEvents.forEach((event) => window.addEventListener(event, resetTimeout, true));

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!isActive) {
        return;
      }

      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const profile = await loadUserFromFirestore(firebaseUser);

        if (!isActive) {
          return;
        }

        setUser(profile);
        setLoading(false);
        resetTimeout();
      } catch (error) {
        console.error('Unable to load the current user profile.', error);

        if (isActive) {
          setUser(null);
          setLoading(false);
        }
      }
    });

    unsubscribeRef.current = unsubscribe;

    return () => {
      isActive = false;
      unsubscribeRef.current?.();
      unsubscribeRef.current = null;

      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      activityEvents.forEach((event) => window.removeEventListener(event, resetTimeout, true));
    };
  }, []);

  const logout = async () => {
    await auth.signOut();
    setUser(null);
    setLoading(false);
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      isAdmin: user?.role === 'admin' || user?.role === 'super-admin',
      isCoordinator: user?.role === 'event-coordinator',
      isSuperAdmin: user?.role === 'super-admin',
      hasRole: (roles: UserRole[]) => !!user && roles.includes(user.role),
      logout,
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

async function loadUserFromFirestore(firebaseUser: FirebaseUser): Promise<AppUser> {
  const docRef = doc(db, 'users', firebaseUser.uid);
  const snapshot = await getDoc(docRef);

  if (snapshot.exists()) {
    const data = snapshot.data() as Partial<AppUser>;
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email ?? '',
      displayName: data.displayName ?? firebaseUser.displayName ?? data.name ?? '',
      name: data.name ?? data.displayName ?? firebaseUser.displayName ?? '',
      photoURL: data.photoURL ?? data.photo ?? firebaseUser.photoURL ?? undefined,
      photo: data.photo ?? data.photoURL ?? firebaseUser.photoURL ?? undefined,
      phone: data.phone ?? '',
      college: data.college ?? '',
      department: data.department ?? '',
      year: data.year ?? '',
      role: (data.role as AppUser['role']) ?? 'participant',
      emailVerified: firebaseUser.emailVerified || !!data.verified,
      verified: firebaseUser.emailVerified || !!data.verified,
      allowedEventIds: data.allowedEventIds ?? [],
      registeredEvents: data.registeredEvents ?? [],
      certificateIds: data.certificateIds ?? [],
      paymentStatus: data.paymentStatus ?? 'none',
      attendance: data.attendance ?? {},
      createdAt: data.createdAt,
      lastLogin: serverTimestamp(),
    };
  }

  const defaultUser: AppUser = {
    uid: firebaseUser.uid,
    email: firebaseUser.email ?? '',
    displayName: firebaseUser.displayName ?? '',
    name: firebaseUser.displayName ?? '',
    photoURL: firebaseUser.photoURL ?? undefined,
    photo: firebaseUser.photoURL ?? undefined,
    phone: '',
    college: '',
    department: '',
    year: '',
    role: 'participant',
    emailVerified: firebaseUser.emailVerified,
    verified: firebaseUser.emailVerified,
    allowedEventIds: [],
    registeredEvents: [],
    certificateIds: [],
    paymentStatus: 'none',
    attendance: {},
  };

  await setDoc(docRef, {
    uid: defaultUser.uid,
    email: defaultUser.email,
    displayName: defaultUser.displayName,
    name: defaultUser.name,
    role: defaultUser.role,
    emailVerified: defaultUser.emailVerified,
    verified: defaultUser.verified,
    allowedEventIds: defaultUser.allowedEventIds,
    registeredEvents: defaultUser.registeredEvents,
    certificateIds: defaultUser.certificateIds,
    paymentStatus: defaultUser.paymentStatus,
    attendance: defaultUser.attendance,
    createdAt: serverTimestamp(),
    lastLogin: serverTimestamp(),
  });

  return defaultUser;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used inside AuthProvider');
  }
  return context;
}
