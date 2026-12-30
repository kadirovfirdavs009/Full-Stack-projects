import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { StudyPath } from './types/app';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export interface CloudUserProgress {
  ownerId: string;
  displayName: string;
  email?: string;
  photoUrl?: string;
  studyPath?: StudyPath;
  points: number;
  streakDays: number;
  unlockedLevel: number;
  backgroundId?: string;
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function loadCloudUserAccount(uid: string): Promise<CloudUserProgress | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as CloudUserProgress;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncCloudUserAccount(payload: {
  uid: string;
  displayName: string;
  email?: string;
  photoUrl?: string;
  studyPath?: StudyPath;
  points: number;
  streakDays: number;
  unlockedLevel: number;
  backgroundId?: string;
}): Promise<void> {
  const path = `users/${payload.uid}`;
  const docRef = doc(db, 'users', payload.uid);
  const safeDisplayName = (payload.displayName || 'Developer').trim().slice(0, 120);
  const safeEmail = payload.email ? payload.email.trim().slice(0, 160) : undefined;
  const safePhotoUrl = payload.photoUrl ? payload.photoUrl.trim().slice(0, 500) : undefined;
  const safeBg = payload.backgroundId ? payload.backgroundId.trim().slice(0, 80) : undefined;
  const safePoints = Math.min(10000000, Math.max(0, Math.round(payload.points)));
  const safeStreak = Math.min(36500, Math.max(0, Math.round(payload.streakDays)));
  const safeLevel = Math.min(5, Math.max(1, Math.round(payload.unlockedLevel)));

  try {
    const existing = await getDoc(docRef);
    const baseData: Record<string, unknown> = {
      ownerId: payload.uid,
      displayName: safeDisplayName,
      points: safePoints,
      streakDays: safeStreak,
      unlockedLevel: safeLevel,
      updatedAt: serverTimestamp(),
    };
    if (safeEmail) baseData['email'] = safeEmail;
    if (safePhotoUrl) baseData['photoUrl'] = safePhotoUrl;
    if (payload.studyPath) baseData['studyPath'] = payload.studyPath;
    if (safeBg) baseData['backgroundId'] = safeBg;

    if (!existing.exists()) {
      await setDoc(docRef, {
        ...baseData,
        createdAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        docRef,
        {
          ...baseData,
          createdAt: existing.data()?.createdAt ?? serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
