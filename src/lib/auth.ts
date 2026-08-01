import { FirebaseError } from 'firebase/app';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, firebaseConfigError } from './firebase';
import type { UserRole } from './types';

const googleProvider = new GoogleAuthProvider();

type AuthPersistence = boolean;

async function ensureFirebaseReady() {
  if (firebaseConfigError) {
    throw new Error(firebaseConfigError);
  }

  try {
    const response = await fetch(
      `https://www.googleapis.com/identitytoolkit/v3/relyingparty/getProjectConfig?key=${encodeURIComponent(auth.config.apiKey)}`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      },
    );

    const payload = await response.json().catch(() => null);
    const serverErrorMessage = payload?.error?.message ?? payload?.message;

    if (!response.ok || serverErrorMessage === 'CONFIGURATION_NOT_FOUND') {
      throw new Error(
        'Firebase authentication is not configured correctly in this environment. Check the Firebase API key, auth domain, project ID, and enabled sign-in methods.',
      );
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Firebase authentication is not configured correctly')) {
      throw error;
    }

    throw new Error(
      'Firebase authentication is not configured correctly in this environment. Check the Firebase API key, auth domain, project ID, and enabled sign-in methods.',
    );
  }
}

function getFirebaseErrorDetails(error: unknown) {
  if (error instanceof FirebaseError) {
    return {
      code: error.code,
      message: error.message,
      customData: error.customData,
    };
  }

  if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string') {
    return {
      code: error.code,
      message: error instanceof Error ? error.message : 'Unknown Firebase Auth error',
      customData: 'customData' in error && error.customData ? error.customData : undefined,
    };
  }

  return {
    code: undefined,
    message: error instanceof Error ? error.message : 'Unknown Firebase Auth error',
    customData: undefined,
  };
}

function logFirebaseAuthFailure(error: unknown, context: string) {
  const details = getFirebaseErrorDetails(error);

  if (import.meta.env.DEV) {
    console.error(`[Firebase Auth] ${context}`, details);
  }
}

function getFriendlyAuthError(error: unknown) {
  const firebaseCode =
    error instanceof FirebaseError
      ? error.code
      : typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
        ? error.code
        : error instanceof Error
          ? error.message.match(/auth\/[a-z-]+/)?.[0]
          : undefined;

  switch (firebaseCode) {
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/user-not-found':
      return 'No account was found for this email. Please check your email address or create a new account.';
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/invalid-password':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support to regain access.';
    case 'auth/email-not-verified':
    case 'auth/unverified-email':
      return 'Please verify your email address before signing in.';
    case 'auth/popup-blocked':
      return 'Google sign-in was blocked. Please allow pop-ups and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in was cancelled. Please try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in provider is currently disabled in Firebase Authentication. Enable Email/Password or Google for this project.';
    case 'auth/configuration-not-found':
    case 'auth/invalid-api-key':
    case 'auth/invalid-app-credential':
      return 'Firebase authentication is not configured correctly in this environment. Check the Firebase environment variables and enabled sign-in methods.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Please choose a stronger password with at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many sign-in attempts were made. Please wait a moment and try again.';
    default:
      if (error instanceof Error && error.message.includes('Firebase authentication is not configured correctly')) {
        return 'Firebase authentication is not configured correctly in this environment. Check the Firebase environment variables and enabled sign-in methods.';
      }

      if (error instanceof Error && error.message.includes('auth/')) {
        return 'Invalid email or password. Please check your credentials and try again.';
      }

      return 'Invalid email or password. Please check your credentials and try again.';
  }
}

export function getRoleHomePath(role?: UserRole | null) {
  if (role === 'event-coordinator') {
    return '/coordinator';
  }

  if (role === 'admin' || role === 'super-admin') {
    return '/admin';
  }

  return '/dashboard';
}

export function describeAuthError(error: unknown) {
  return getFriendlyAuthError(error);
}

async function setAuthPersistence(rememberMe: AuthPersistence) {
  return setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
}

async function validatePasswordLoginMethod(email: string) {
  const methods = await fetchSignInMethodsForEmail(auth, email);

  if (methods.length === 0) {
    return;
  }

  if (!methods.includes('password')) {
    throw new Error('This account uses Google Sign-In. Please continue with Google instead.');
  }
}

export async function signInWithEmail(email: string, password: string, rememberMe = true) {
  await ensureFirebaseReady();

  try {
    await setAuthPersistence(rememberMe);
    await validatePasswordLoginMethod(email);
    return await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    logFirebaseAuthFailure(error, 'signInWithEmail');
    throw new Error(getFriendlyAuthError(error));
  }
}

export async function signInWithGoogle(rememberMe = true) {
  await ensureFirebaseReady();

  try {
    await setAuthPersistence(rememberMe);
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    const userRef = doc(db, 'users', user.uid);
    const snapshot = await getDoc(userRef);

    if (!snapshot.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        role: 'participant' as UserRole,
        allowedEventIds: [],
        createdAt: serverTimestamp(),
      });
    }

    if (!user.emailVerified) {
      await sendEmailVerification(user);
    }

    return result;
  } catch (error) {
    logFirebaseAuthFailure(error, 'signInWithGoogle');
    throw new Error(getFriendlyAuthError(error));
  }
}

export async function registerWithEmail(displayName: string, email: string, password: string) {
  await ensureFirebaseReady();

  try {
    await setAuthPersistence(true);
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const user = credential.user;

    await updateProfile(user, { displayName });
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: user.email,
      displayName,
      role: 'participant' as UserRole,
      allowedEventIds: [],
      createdAt: serverTimestamp(),
    });

    await sendEmailVerification(user);
    return credential;
  } catch (error) {
    logFirebaseAuthFailure(error, 'registerWithEmail');
    throw new Error(getFriendlyAuthError(error));
  }
}

export async function sendResetPasswordEmail(email: string) {
  await ensureFirebaseReady();

  try {
    return await sendPasswordResetEmail(auth, email);
  } catch (error) {
    logFirebaseAuthFailure(error, 'sendResetPasswordEmail');
    throw new Error(getFriendlyAuthError(error));
  }
}

export async function resendVerificationEmail(user: FirebaseUser) {
  if (!user.emailVerified) {
    return sendEmailVerification(user);
  }

  return Promise.resolve();
}

export async function logout() {
  await signOut(auth);
}
