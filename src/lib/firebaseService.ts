import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { signInAnonymously, signInWithPopup, signOut } from 'firebase/auth';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { hashPin, sha256Hex, verifyPin } from './crypto';
import type {
  AppLanguage,
  LeaderboardEntry,
  MockAttempt,
  UserProfile,
} from '../types';

export const ADMIN_OWNER_EMAIL = 'jacobmsda153@gmail.com';

function toIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && 'seconds' in val) {
    return new Date((val as { seconds: number }).seconds * 1000).toISOString();
  }
  return new Date().toISOString();
}

export interface RawUserDoc {
  uid: string;
  name: string;
  mobile: string;
  mobileHash: string;
  district: string;
  language: AppLanguage;
  pinHash: string;
  email?: string;
  status: 'active' | 'pending' | 'blocked';
  totalSolved: number;
  totalCorrect: number;
  streak: number;
  bestMockScore: number;
  bestMockOutOf: number;
  testsTaken: number;
  createdAt: unknown;
  lastLoginAt: unknown;
  lastActiveAt: unknown;
}

export function mapUserDoc(data: RawUserDoc, mockAttempts: MockAttempt[] = []): UserProfile {
  return {
    id: data.uid,
    name: data.name,
    mobile: data.mobile,
    district: data.district,
    language: data.language,
    status: data.status,
    createdAt: toIso(data.createdAt),
    lastLoginAt: toIso(data.lastLoginAt),
    lastActiveAt: toIso(data.lastActiveAt),
    totalSolved: Number(data.totalSolved) || 0,
    totalCorrect: Number(data.totalCorrect) || 0,
    streak: Number(data.streak) || 1,
    bestMockScore: Number(data.bestMockScore) || 0,
    bestMockOutOf: Number(data.bestMockOutOf) || 300,
    mockAttempts,
  };
}

export function isOwnerAdminUser(): boolean {
  const u = auth.currentUser;
  return Boolean(u && u.emailVerified && u.email?.toLowerCase() === ADMIN_OWNER_EMAIL.toLowerCase());
}

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function ensureStudentAuth() {
  if (auth.currentUser) return auth.currentUser;
  try {
    const cred = await signInAnonymously(auth);
    return cred.user;
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err ? String((err as { code: unknown }).code) : '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
      const wrapped = new Error('ANON_AUTH_DISABLED');
      wrapped.name = 'ANON_AUTH_DISABLED';
      throw wrapped;
    }
    throw err;
  }
}

export async function signOutFirebase() {
  await signOut(auth);
}

function isPermissionDeniedError(error: unknown): boolean {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code: unknown }).code).toLowerCase()
      : '';
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    code.includes('permission-denied') ||
    msg.includes('permission-denied') ||
    msg.includes('permission_denied') ||
    msg.includes('missing or insufficient permissions')
  );
}

export async function fetchRawUserDoc(uid: string): Promise<RawUserDoc | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as RawUserDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchUserMockAttempts(uid: string): Promise<MockAttempt[]> {
  const path = `users/${uid}/mockAttempts`;
  try {
    const q = query(
      collection(db, 'users', uid, 'mockAttempts'),
      orderBy('takenAt', 'desc'),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        testType: String(x.testType || 'Mock Test'),
        score: Number(x.score) || 0,
        maxScore: Number(x.maxScore) || 300,
        correct: Number(x.correct) || 0,
        wrong: Number(x.wrong) || 0,
        skipped: Number(x.skipped) || 0,
        accuracy: Number(x.accuracy) || 0,
        durationSec: Number(x.durationSec) || 0,
        negativeMarking: Boolean(x.negativeMarking),
        takenAt: toIso(x.takenAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function registerFirebaseCandidate(payload: {
  name: string;
  mobile: string;
  district: string;
  language: AppLanguage;
  pin: string;
}): Promise<UserProfile> {
  const current = await ensureStudentAuth();

  const uid = current.uid;
  const name = payload.name.trim().slice(0, 80);
  const mobile = payload.mobile.replace(/\D/g, '').slice(-10);
  if (name.length < 2) throw new Error('Please enter your full name (at least 2 characters).');
  if (!/^[6-9]\d{9}$/.test(mobile)) throw new Error('Please enter a valid 10-digit Indian mobile number.');
  if (!/^\d{4}$/.test(payload.pin)) throw new Error('PIN must be exactly 4 digits.');

  const mobileHash = await sha256Hex(`jaco-mobile:${mobile}`);
  const pinHash = await hashPin(payload.pin);

  const batch = writeBatch(db);
  const userRef = doc(db, 'users', uid);
  const indexRef = doc(db, 'mobileIndex', mobileHash);
  const lbRef = doc(db, 'leaderboard', uid);

  const userDoc: Record<string, unknown> = {
    uid,
    name,
    mobile,
    mobileHash,
    district: payload.district,
    language: payload.language,
    pinHash,
    status: 'active',
    totalSolved: 0,
    totalCorrect: 0,
    streak: 1,
    bestMockScore: 0,
    bestMockOutOf: 300,
    testsTaken: 0,
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
    lastActiveAt: serverTimestamp(),
  };
  if (current.email && current.email.trim().length > 0) {
    userDoc.email = current.email.trim().slice(0, 160);
  }
  batch.set(userRef, userDoc);

  batch.set(indexRef, {
    uid,
    createdAt: serverTimestamp(),
  });

  batch.set(lbRef, {
    uid,
    name,
    district: payload.district,
    bestMockScore: 0,
    bestMockOutOf: 300,
    normalizedOutOf300: 0,
    totalSolved: 0,
    accuracy: 0,
    testsTaken: 0,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      try {
        const existing = await fetchRawUserDoc(uid);
        if (existing) {
          throw new Error(
            'An account already exists on this device. Please switch to PIN Login.',
          );
        }
      } catch (inner) {
        if (inner instanceof Error && inner.message.includes('PIN Login')) {
          throw inner;
        }
      }
      throw new Error(
        'This mobile number is already registered to another account, or permission was denied. Try switching to PIN Login or check Firestore rules.',
      );
    }
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }

  const now = new Date().toISOString();
  return {
    id: uid,
    name,
    mobile,
    district: payload.district,
    language: payload.language,
    status: 'active',
    createdAt: now,
    lastLoginAt: now,
    lastActiveAt: now,
    totalSolved: 0,
    totalCorrect: 0,
    streak: 1,
    bestMockScore: 0,
    bestMockOutOf: 300,
    mockAttempts: [],
  };
}

export async function loginWithMobileAndPin(mobileInput: string, pin: string): Promise<UserProfile> {
  const current = await ensureStudentAuth();
  const mobile = mobileInput.replace(/\D/g, '').slice(-10);
  if (!/^[6-9]\d{9}$/.test(mobile) || !/^\d{4}$/.test(pin)) {
    throw new Error('Enter your registered 10-digit mobile number and 4-digit PIN.');
  }

  const raw = await fetchRawUserDoc(current.uid);
  if (!raw) {
    throw new Error('No account found on this device yet. Please switch to Create Account.');
  }
  if (raw.mobile !== mobile) {
    throw new Error('Mobile number does not match this account.');
  }
  const ok = await verifyPin(pin, raw.pinHash);
  if (!ok) {
    throw new Error('Incorrect 4-digit PIN.');
  }
  if (raw.status === 'blocked') {
    throw new Error('Your account has been blocked by the administrator.');
  }
  if (raw.status === 'pending') {
    throw new Error('Your account is pending approval by the administrator.');
  }

  try {
    await updateDoc(doc(db, 'users', current.uid), {
      lastLoginAt: serverTimestamp(),
      lastActiveAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${current.uid}`);
  }

  const attempts = await fetchUserMockAttempts(current.uid);
  return mapUserDoc(
    { ...raw, lastLoginAt: new Date().toISOString(), lastActiveAt: new Date().toISOString() },
    attempts,
  );
}

export async function updateFirebaseProfile(
  uid: string,
  updates: { name?: string; district?: string; language?: AppLanguage },
): Promise<void> {
  const payload: Record<string, unknown> = {
    lastActiveAt: serverTimestamp(),
  };
  if (updates.name && updates.name.trim().length >= 2) {
    payload.name = updates.name.trim().slice(0, 80);
  }
  if (updates.district) payload.district = updates.district;
  if (updates.language) payload.language = updates.language;

  try {
    await updateDoc(doc(db, 'users', uid), payload);
    if (payload.name || payload.district) {
      const lbPayload: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (payload.name) lbPayload.name = payload.name;
      if (payload.district) lbPayload.district = payload.district;
      await updateDoc(doc(db, 'leaderboard', uid), lbPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function syncFirebaseProgress(
  uid: string,
  stats: { totalSolved: number; totalCorrect: number; streak: number },
): Promise<void> {
  const current = auth.currentUser;
  if (!current || current.uid !== uid) return;
  try {
    const raw = await fetchRawUserDoc(uid);
    if (!raw || raw.status === 'blocked') return;
    const totalSolved = Math.max(raw.totalSolved, Math.min(100000, Math.floor(stats.totalSolved)));
    const totalCorrect = Math.max(
      raw.totalCorrect,
      Math.min(totalSolved, Math.floor(stats.totalCorrect)),
    );
    const streak = Math.max(0, Math.min(3650, Math.floor(stats.streak)));
    const accuracy = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;

    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      totalSolved,
      totalCorrect,
      streak,
      lastActiveAt: serverTimestamp(),
    });
    batch.update(doc(db, 'leaderboard', uid), {
      totalSolved,
      accuracy,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch {
    // Non-fatal background sync error
  }
}

export async function submitFirebaseMockAttempt(
  uid: string,
  payload: {
    testType: string;
    score: number;
    maxScore: number;
    correct: number;
    wrong: number;
    skipped: number;
    durationSec: number;
    negativeMarking: boolean;
  },
): Promise<{ attempt: MockAttempt; updatedProfile: UserProfile }> {
  const raw = await fetchRawUserDoc(uid);
  if (!raw) throw new Error('Account profile not found.');
  if (raw.status === 'blocked') throw new Error('Account is blocked.');

  const attempted = payload.correct + payload.wrong;
  const accuracy = attempted > 0 ? Math.round((payload.correct / attempted) * 100) : 0;
  const attemptRef = doc(collection(db, 'users', uid, 'mockAttempts'));
  const score = Math.max(0, Math.min(Math.round(payload.score), Math.round(payload.maxScore)));
  const maxScore = Math.max(1, Math.round(payload.maxScore));

  const nextTotalSolved = Math.min(100000, raw.totalSolved + attempted);
  const nextTotalCorrect = Math.min(nextTotalSolved, raw.totalCorrect + payload.correct);
  const nextTestsTaken = raw.testsTaken + 1;
  const currentBestPct = raw.bestMockOutOf > 0 ? raw.bestMockScore / raw.bestMockOutOf : 0;
  const newPct = score / maxScore;

  let bestMockScore = raw.bestMockScore;
  let bestMockOutOf = raw.bestMockOutOf;
  if (maxScore === 300 && (raw.bestMockOutOf !== 300 || score > raw.bestMockScore)) {
    bestMockScore = score;
    bestMockOutOf = 300;
  } else if (raw.bestMockOutOf !== 300 && newPct >= currentBestPct) {
    bestMockScore = score;
    bestMockOutOf = maxScore;
  }
  const normalizedOutOf300 =
    bestMockOutOf > 0 ? Math.min(300, Math.round((bestMockScore / bestMockOutOf) * 300)) : 0;
  const overallAccuracy =
    nextTotalSolved > 0 ? Math.round((nextTotalCorrect / nextTotalSolved) * 100) : 0;

  const batch = writeBatch(db);
  batch.set(attemptRef, {
    uid,
    testType: payload.testType.slice(0, 80),
    score,
    maxScore,
    correct: Math.max(0, Math.round(payload.correct)),
    wrong: Math.max(0, Math.round(payload.wrong)),
    skipped: Math.max(0, Math.round(payload.skipped)),
    accuracy,
    durationSec: Math.max(0, Math.round(payload.durationSec)),
    negativeMarking: Boolean(payload.negativeMarking),
    takenAt: serverTimestamp(),
  });

  batch.update(doc(db, 'users', uid), {
    totalSolved: nextTotalSolved,
    totalCorrect: nextTotalCorrect,
    testsTaken: nextTestsTaken,
    bestMockScore,
    bestMockOutOf,
    lastActiveAt: serverTimestamp(),
  });

  batch.set(doc(db, 'leaderboard', uid), {
    uid,
    name: raw.name,
    district: raw.district,
    bestMockScore,
    bestMockOutOf,
    normalizedOutOf300,
    totalSolved: nextTotalSolved,
    accuracy: overallAccuracy,
    testsTaken: nextTestsTaken,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}/mockAttempts`);
  }

  const attempts = await fetchUserMockAttempts(uid);
  const newAttempt: MockAttempt = attempts[0] || {
    id: attemptRef.id,
    testType: payload.testType,
    score,
    maxScore,
    correct: payload.correct,
    wrong: payload.wrong,
    skipped: payload.skipped,
    accuracy,
    durationSec: payload.durationSec,
    negativeMarking: payload.negativeMarking,
    takenAt: new Date().toISOString(),
  };

  return {
    attempt: newAttempt,
    updatedProfile: mapUserDoc(
      {
        ...raw,
        totalSolved: nextTotalSolved,
        totalCorrect: nextTotalCorrect,
        testsTaken: nextTestsTaken,
        bestMockScore,
        bestMockOutOf,
        lastActiveAt: new Date().toISOString(),
      },
      attempts,
    ),
  };
}

export async function fetchFirebaseLeaderboard(district = 'All'): Promise<LeaderboardEntry[]> {
  const path = 'leaderboard';
  try {
    const q =
      district && district !== 'All'
        ? query(collection(db, path), where('district', '==', district), limit(50))
        : query(collection(db, path), orderBy('normalizedOutOf300', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const x = d.data();
        return {
          id: d.id,
          name: String(x.name || 'Candidate'),
          district: String(x.district || 'Aizawl'),
          bestMockScore: Number(x.bestMockScore) || 0,
          bestMockOutOf: Number(x.bestMockOutOf) || 300,
          normalizedOutOf300: Number(x.normalizedOutOf300) || 0,
          totalSolved: Number(x.totalSolved) || 0,
          accuracy: Number(x.accuracy) || 0,
          testsTaken: Number(x.testsTaken) || 0,
          lastActiveAt: toIso(x.updatedAt),
        };
      })
      .sort((a, b) => {
        if (b.normalizedOutOf300 !== a.normalizedOutOf300) {
          return b.normalizedOutOf300 - a.normalizedOutOf300;
        }
        return b.totalSolved - a.totalSolved;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitFirebaseFeedback(payload: {
  name: string;
  mobile: string;
  district: string;
  category: string;
  message: string;
}): Promise<void> {
  const current = await ensureStudentAuth();
  const ref = doc(collection(db, 'feedback'));
  try {
    await setDoc(ref, {
      uid: current.uid,
      name: payload.name.trim().slice(0, 80) || 'Candidate',
      mobile: payload.mobile.replace(/\D/g, '').slice(0, 10),
      district: payload.district.slice(0, 40) || 'Aizawl',
      category: payload.category.slice(0, 40) || 'Suggestion',
      message: payload.message.trim().slice(0, 1500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `feedback/${ref.id}`);
  }
}

// ==================== OWNER ADMIN OPERATIONS ====================
export interface AdminUserRow extends UserProfile {
  mobileHash: string;
  email?: string;
  testsTaken: number;
}

export interface AdminFeedbackRow {
  id: string;
  name: string;
  mobile: string;
  district: string;
  category: string;
  message: string;
  createdAt: string;
}

export async function fetchAdminAllUsers(): Promise<AdminUserRow[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as RawUserDoc;
      return {
        ...mapUserDoc(data, []),
        mobileHash: data.mobileHash,
        email: data.email,
        testsTaken: Number(data.testsTaken) || 0,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAdminAllFeedback(): Promise<AdminFeedbackRow[]> {
  const path = 'feedback';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        name: String(x.name || 'Candidate'),
        mobile: String(x.mobile || ''),
        district: String(x.district || ''),
        category: String(x.category || 'Suggestion'),
        message: String(x.message || ''),
        createdAt: toIso(x.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminSetUserStatus(
  userId: string,
  status: 'active' | 'pending' | 'blocked',
): Promise<void> {
  const path = `users/${userId}`;
  try {
    await updateDoc(doc(db, 'users', userId), {
      status,
      lastActiveAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteUser(userId: string, mobileHash: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'users', userId));
    await deleteDoc(doc(db, 'leaderboard', userId)).catch(() => {});
    if (mobileHash) {
      await deleteDoc(doc(db, 'mobileIndex', mobileHash)).catch(() => {});
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${userId}`);
  }
}

function csvCell(val: unknown): string {
  const s = String(val ?? '');
  const escaped = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${escaped.replace(/"/g, '""')}"`;
}

export function exportAdminUsersCsv(users: AdminUserRow[]) {
  const header = [
    'Name',
    'Mobile',
    'District',
    'Language',
    'Status',
    'Joined Date',
    'Last Login',
    'Last Active',
    'Questions Solved',
    'Correct Answers',
    'Accuracy %',
    'Best Mock Score',
    'Mock Tests Taken',
  ].join(',');

  const rows = users.map((u) => {
    const acc = u.totalSolved > 0 ? Math.round((u.totalCorrect / u.totalSolved) * 100) : 0;
    return [
      csvCell(u.name),
      csvCell(u.mobile),
      csvCell(u.district),
      csvCell(u.language),
      csvCell(u.status),
      csvCell(u.createdAt),
      csvCell(u.lastLoginAt),
      csvCell(u.lastActiveAt),
      csvCell(u.totalSolved),
      csvCell(u.totalCorrect),
      csvCell(acc),
      csvCell(`${u.bestMockScore}/${u.bestMockOutOf}`),
      csvCell(u.testsTaken),
    ].join(',');
  });

  const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'jacos-exam-prep-users.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
