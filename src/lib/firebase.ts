import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const placeholderValues = [
  'your_api_key',
  'your_project',
  'your_project_id',
  'your_app_id',
  'your_auth_domain',
  'your_storage_bucket',
  'your_messaging_sender_id',
  'your_project_name',
];

const hasPlaceholderValue = (value: string | undefined) => {
  if (!value || !value.trim()) {
    return true;
  }

  return placeholderValues.includes(value.trim().toLowerCase());
};

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const requiredConfigFields = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'] as const;
const missingConfigFields = requiredConfigFields.filter((field) => hasPlaceholderValue(firebaseConfig[field]));

export const firebaseConfigError = missingConfigFields.length
  ? `Firebase configuration is incomplete. Missing or placeholder values for: ${missingConfigFields.join(', ')}. Update the VITE_FIREBASE_* environment variables.`
  : null;

if (import.meta.env.DEV) {
  console.info('[Firebase] Loaded client config', {
    apiKey: firebaseConfig.apiKey ? `${firebaseConfig.apiKey.slice(0, 8)}…${firebaseConfig.apiKey.slice(-4)}` : '(missing)',
    authDomain: firebaseConfig.authDomain ?? '(missing)',
    projectId: firebaseConfig.projectId ?? '(missing)',
    storageBucket: firebaseConfig.storageBucket ?? '(missing)',
    messagingSenderId: firebaseConfig.messagingSenderId ?? '(missing)',
    appId: firebaseConfig.appId ?? '(missing)',
  });

  if (firebaseConfigError) {
    console.warn('[Firebase] Configuration warning', firebaseConfigError);
  }
}

const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const storage = getStorage(firebaseApp);
