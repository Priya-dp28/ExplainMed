import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
<<<<<<< HEAD
  signInWithRedirect,
=======
>>>>>>> c102804503d55645fded5cbb8525901c716bfad5
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { ModalityId } from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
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
  path: string | null,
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

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

<<<<<<< HEAD
export async function signInWithGoogle(): Promise<User | null> {
  try {
    const credential = await signInWithPopup(auth, googleProvider);
    await syncUserProfile(credential.user);
    return credential.user;
  } catch (error) {
    const code = (error as { code?: string })?.code;
    if (code !== 'auth/popup-blocked') throw error;

    // Some browsers and embedded previews block auth popups; continue with a full-page redirect.
    await signInWithRedirect(auth, googleProvider);
    return null;
  }
=======
export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  await syncUserProfile(credential.user);
  return credential.user;
>>>>>>> c102804503d55645fded5cbb8525901c716bfad5
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function syncUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = (user.displayName || user.email?.split('@')[0] || 'Researcher').slice(0, 120);
  const email = (user.email || 'unknown@explainmed.local').slice(0, 200);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email,
        displayName,
        role: 'researcher',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        {
          email,
          displayName,
          lastLoginAt: serverTimestamp(),
        },
        { merge: true },
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface SessionLogItem {
  id: string;
  modality: ModalityId;
  predictedClass: string;
  confidence: number;
  simulated: boolean;
  createdAtText: string;
}

export async function recordAnalysisLog(
  uid: string,
  modality: ModalityId,
  predictedClass: string,
  confidence: number,
  simulated: boolean,
): Promise<void> {
  const logId = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `analysisLogs/${logId}`;
  try {
    await setDoc(doc(db, 'analysisLogs', logId), {
      userId: uid,
      modality,
      predictedClass: predictedClass.slice(0, 80),
      confidence: Math.max(0, Math.min(1, confidence)),
      simulated,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserAnalysisLogs(uid: string): Promise<SessionLogItem[]> {
  const path = 'analysisLogs';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(20),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
        return {
          id: d.id,
          modality: data.modality as ModalityId,
          predictedClass: String(data.predictedClass || ''),
          confidence: Number(data.confidence || 0),
          simulated: Boolean(data.simulated),
          createdAtMs: ts ? ts.getTime() : 0,
          createdAtText: ts ? ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs)
      .slice(0, 6)
      .map(({ createdAtMs: _ms, ...rest }) => rest);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
