import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';

export interface CloudCareerSnapshot {
  protagonist: 'jason' | 'lucia';
  cash: number;
  respect: number;
  kills: number;
  fitnessLevel: number;
  activeStateId: string;
  stuntBestM: number;
  driftBest: number;
  timeTrialBestSec: number;
  stuntRingsCleared: number;
  completedChapters: string[];
  ownedProperties: string[];
  carModsJson?: string;
  vehicleUsed: string;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  stuntBestM: number;
  bestCash: number;
  driftBest: number;
  timeTrialBestSec: number;
  stuntRingsCleared: number;
  vehicleUsed: string;
}

export type LeaderboardSortKey = 'stuntBestM' | 'bestCash' | 'driftBest' | 'stuntRingsCleared';

const PROFILE_CACHE = new Set<string>();
const LEADERBOARD_CACHE = new Map<LeaderboardSortKey, { ts: number; data: LeaderboardEntry[] }>();
const LEADERBOARD_TTL_MS = 20_000;
const SAVE_COOLDOWN_MS = 8_000;
let lastCloudSaveAt = 0;
let inFlightSave: Promise<void> | null = null;
let inFlightLoad: Promise<Partial<CloudCareerSnapshot> | null> | null = null;

function isRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /resource-exhausted|rate.?limit|rate exceeded|quota|429|too.?many.?requests/i.test(msg);
}

function safeDisplayName(user: User): string {
  const raw = (user.displayName || user.email?.split('@')[0] || 'Bharat Player').trim();
  return raw.slice(0, 48) || 'Bharat Player';
}

function safeEmail(user: User): string {
  const raw = (user.email || `${user.uid}@bharat.game`).trim();
  return raw.slice(0, 160);
}

export function subscribeCloudAuth(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function signInWithGoogleCloud(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  await ensureUserProfile(cred.user);
  return cred.user;
}

export async function signOutCloud(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfile(user: User, force = false): Promise<void> {
  if (!force && PROFILE_CACHE.has(user.uid)) return;
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const displayName = safeDisplayName(user);
  const photoURL = user.photoURL ? user.photoURL.slice(0, 500) : undefined;

  if (!snap.exists()) {
    try {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        email: safeEmail(user),
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await setDoc(ref, payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
    return;
  }

  const prev = snap.data();
  if (prev.displayName !== displayName || (photoURL && prev.photoURL !== photoURL)) {
    try {
      const patch: Record<string, unknown> = {
        displayName,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) patch.photoURL = photoURL;
      await updateDoc(ref, patch);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }
  PROFILE_CACHE.add(user.uid);
}

export async function saveCareerAndLeaderboard(
  user: User,
  snapshot: CloudCareerSnapshot,
): Promise<void> {
  if (inFlightSave) return inFlightSave;
  const now = Date.now();
  const remainingMs = SAVE_COOLDOWN_MS - (now - lastCloudSaveAt);
  if (remainingMs > 0) {
    throw new Error(`RATE_COOLDOWN:${Math.ceil(remainingMs / 1000)}`);
  }

  inFlightSave = (async () => {
    await ensureUserProfile(user);

  const savePath = `users/${user.uid}/saves/career`;
  const saveRef = doc(db, 'users', user.uid, 'saves', 'career');
  let existingSave;
  try {
    existingSave = await getDoc(saveRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, savePath);
  }

  const clampedChapters = snapshot.completedChapters.slice(0, 50).map((s) => String(s).slice(0, 64));
  const clampedProps = snapshot.ownedProperties.slice(0, 50).map((s) => String(s).slice(0, 64));

  const saveFields = {
    protagonist: snapshot.protagonist === 'lucia' ? 'lucia' : 'jason',
    cash: Math.min(999999999, Math.max(0, Math.round(snapshot.cash))),
    respect: Math.min(99999999, Math.max(0, Math.round(snapshot.respect))),
    kills: Math.min(9999999, Math.max(0, Math.round(snapshot.kills))),
    fitnessLevel: Math.min(100, Math.max(1, Math.round(snapshot.fitnessLevel))),
    activeStateId: (snapshot.activeStateId || 'delhi').slice(0, 40),
    stuntBestM: Math.min(50000, Math.max(0, Math.round(snapshot.stuntBestM))),
    driftBest: Math.min(1000000, Math.max(0, Math.round(snapshot.driftBest))),
    timeTrialBestSec: Math.min(36000, Math.max(0, Number(snapshot.timeTrialBestSec.toFixed(1)))),
    stuntRingsCleared: Math.min(10000, Math.max(0, Math.round(snapshot.stuntRingsCleared))),
    completedChapters: clampedChapters,
    ownedProperties: clampedProps,
    ...(typeof snapshot.carModsJson === 'string' && snapshot.carModsJson.length <= 4000
      ? { carModsJson: snapshot.carModsJson }
      : {}),
  };

  if (!existingSave.exists()) {
    try {
      await setDoc(saveRef, {
        uid: user.uid,
        ...saveFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, savePath);
    }
  } else {
    try {
      await updateDoc(saveRef, {
        ...saveFields,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, savePath);
    }
  }

  // Update public global leaderboard (non-PII fields only)
  const lbPath = `leaderboard/${user.uid}`;
  const lbRef = doc(db, 'leaderboard', user.uid);
  let existingLb;
  try {
    existingLb = await getDoc(lbRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, lbPath);
  }

  const prevData = existingLb.exists() ? existingLb.data() : null;
  const prevBestTrial = typeof prevData?.timeTrialBestSec === 'number' ? prevData.timeTrialBestSec : 0;
  const nextTrial =
    saveFields.timeTrialBestSec > 0
      ? prevBestTrial > 0
        ? Math.min(prevBestTrial, saveFields.timeTrialBestSec)
        : saveFields.timeTrialBestSec
      : prevBestTrial;

  const lbFields = {
    displayName: safeDisplayName(user),
    stuntBestM: Math.max(saveFields.stuntBestM, Number(prevData?.stuntBestM ?? 0)),
    bestCash: Math.max(saveFields.cash, Number(prevData?.bestCash ?? 0)),
    driftBest: Math.max(saveFields.driftBest, Number(prevData?.driftBest ?? 0)),
    timeTrialBestSec: nextTrial,
    stuntRingsCleared: Math.max(saveFields.stuntRingsCleared, Number(prevData?.stuntRingsCleared ?? 0)),
    vehicleUsed: (snapshot.vehicleUsed || 'Bajaj Auto / Thar 4x4').slice(0, 40),
  };

  if (!existingLb.exists()) {
    try {
      await setDoc(lbRef, {
        uid: user.uid,
        ...lbFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, lbPath);
    }
  } else {
    try {
      await updateDoc(lbRef, {
        ...lbFields,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, lbPath);
    }
  }
    lastCloudSaveAt = Date.now();
    LEADERBOARD_CACHE.clear();
  })();

  try {
    await inFlightSave;
  } catch (error) {
    if (isRateLimitError(error)) {
      lastCloudSaveAt = Date.now() + 15_000;
      throw new Error('RATE_EXCEEDED');
    }
    throw error;
  } finally {
    inFlightSave = null;
  }
}

export async function loadCareerFromCloud(
  user: User,
): Promise<Partial<CloudCareerSnapshot> | null> {
  if (inFlightLoad) return inFlightLoad;
  const savePath = `users/${user.uid}/saves/career`;
  const saveRef = doc(db, 'users', user.uid, 'saves', 'career');
  inFlightLoad = (async () => {
    try {
      const snap = await getDoc(saveRef);
      if (!snap.exists()) return null;
      const d = snap.data();
      return {
        protagonist: d.protagonist === 'lucia' ? 'lucia' : 'jason',
        cash: typeof d.cash === 'number' ? d.cash : 0,
        respect: typeof d.respect === 'number' ? d.respect : 0,
        kills: typeof d.kills === 'number' ? d.kills : 0,
        fitnessLevel: typeof d.fitnessLevel === 'number' ? d.fitnessLevel : 1,
        activeStateId: typeof d.activeStateId === 'string' ? d.activeStateId : 'delhi',
        stuntBestM: typeof d.stuntBestM === 'number' ? d.stuntBestM : 0,
        driftBest: typeof d.driftBest === 'number' ? d.driftBest : 0,
        timeTrialBestSec: typeof d.timeTrialBestSec === 'number' ? d.timeTrialBestSec : 0,
        stuntRingsCleared: typeof d.stuntRingsCleared === 'number' ? d.stuntRingsCleared : 0,
        completedChapters: Array.isArray(d.completedChapters) ? d.completedChapters : [],
        ownedProperties: Array.isArray(d.ownedProperties) ? d.ownedProperties : [],
        carModsJson: typeof d.carModsJson === 'string' ? d.carModsJson : undefined,
      };
    } catch (error) {
      if (isRateLimitError(error)) {
        throw new Error('RATE_EXCEEDED');
      }
      handleFirestoreError(error, OperationType.GET, savePath);
    }
  })();

  try {
    return await inFlightLoad;
  } finally {
    inFlightLoad = null;
  }
}

export async function fetchGlobalLeaderboard(
  sortBy: LeaderboardSortKey,
  forceRefresh = false,
): Promise<LeaderboardEntry[]> {
  const cached = LEADERBOARD_CACHE.get(sortBy);
  if (!forceRefresh && cached && Date.now() - cached.ts < LEADERBOARD_TTL_MS) {
    return cached.data;
  }
  const lbCol = 'leaderboard';
  try {
    const q = query(collection(db, lbCol), orderBy(sortBy, 'desc'), limit(20));
    const snap = await getDocs(q);
    const data = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        uid: String(d.uid ?? docSnap.id),
        displayName: String(d.displayName ?? 'Bharat Player'),
        stuntBestM: Number(d.stuntBestM ?? 0),
        bestCash: Number(d.bestCash ?? 0),
        driftBest: Number(d.driftBest ?? 0),
        timeTrialBestSec: Number(d.timeTrialBestSec ?? 0),
        stuntRingsCleared: Number(d.stuntRingsCleared ?? 0),
        vehicleUsed: String(d.vehicleUsed ?? 'Thar 4x4'),
      };
    });
    LEADERBOARD_CACHE.set(sortBy, { ts: Date.now(), data });
    return data;
  } catch (error) {
    if (isRateLimitError(error)) {
      if (cached) return cached.data;
      throw new Error('RATE_EXCEEDED');
    }
    handleFirestoreError(error, OperationType.LIST, lbCol);
  }
}
