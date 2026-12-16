import type { CustomMapSettings, ProtagonistId, VehicleKind } from './types';

const DB_NAME = 'leonida_custom_assets_v1';
const DB_VERSION = 2;
const STORE_CHARACTERS = 'characters';
const STORE_VEHICLES = 'vehicles';
const STORE_PLAYLIST = 'playlist';
const STORE_MAPS = 'maps';
const MAX_PLAYLIST_BYTES = 80 * 1024 * 1024;
const MAX_MODEL_BYTES = 120 * 1024 * 1024;
const MAX_MAP_BYTES = 260 * 1024 * 1024;

export interface StoredFileBlob {
  name: string;
  type: string;
  buffer: ArrayBuffer;
}

export interface StoredCharacterAsset {
  files: StoredFileBlob[];
  scale: number;
  armRelax: number;
  flipped: boolean;
  updatedAt: number;
}

export interface StoredVehicleAsset {
  files: StoredFileBlob[];
  flipped: boolean;
  updatedAt: number;
}

export interface StoredPlaylistAsset {
  tracks: StoredFileBlob[];
  updatedAt: number;
}

export interface StoredMapAsset {
  files: StoredFileBlob[];
  settings: CustomMapSettings;
  updatedAt: number;
}

function openAssetDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_CHARACTERS)) {
          db.createObjectStore(STORE_CHARACTERS);
        }
        if (!db.objectStoreNames.contains(STORE_VEHICLES)) {
          db.createObjectStore(STORE_VEHICLES);
        }
        if (!db.objectStoreNames.contains(STORE_PLAYLIST)) {
          db.createObjectStore(STORE_PLAYLIST);
        }
        if (!db.objectStoreNames.contains(STORE_MAPS)) {
          db.createObjectStore(STORE_MAPS);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(storeName: string, key: string): Promise<T | null> {
  const db = await openAssetDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
    } catch {
      db.close();
      resolve(null);
    }
  });
}

async function idbPut<T>(storeName: string, key: string, value: T): Promise<{ ok: boolean; quotaExceeded: boolean }> {
  const db = await openAssetDb();
  if (!db) return { ok: false, quotaExceeded: false };
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.put(value, key);
      let quota = false;
      req.onerror = () => {
        if (req.error?.name === 'QuotaExceededError') quota = true;
      };
      tx.oncomplete = () => {
        db.close();
        resolve({ ok: true, quotaExceeded: false });
      };
      tx.onabort = () => {
        if (tx.error?.name === 'QuotaExceededError') quota = true;
        db.close();
        resolve({ ok: false, quotaExceeded: quota });
      };
    } catch (err) {
      db.close();
      const quota = (err as { name?: string })?.name === 'QuotaExceededError';
      resolve({ ok: false, quotaExceeded: quota });
    }
  });
}

async function idbDelete(storeName: string, key: string): Promise<void> {
  const db = await openAssetDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

async function idbGetAllEntries<T>(storeName: string): Promise<Array<{ key: string; value: T }>> {
  const db = await openAssetDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const keysReq = store.getAllKeys();
      const valsReq = store.getAll();
      tx.oncomplete = () => {
        const keys = keysReq.result ?? [];
        const vals = valsReq.result ?? [];
        const out: Array<{ key: string; value: T }> = [];
        for (let i = 0; i < Math.min(keys.length, vals.length); i++) {
          out.push({ key: String(keys[i]), value: vals[i] as T });
        }
        db.close();
        resolve(out);
      };
      tx.onabort = () => {
        db.close();
        resolve([]);
      };
    } catch {
      db.close();
      resolve([]);
    }
  });
}

export async function filesToStoredBlobs(files: File[], maxBytes: number): Promise<StoredFileBlob[] | null> {
  let total = 0;
  for (const f of files) total += f.size;
  if (total > maxBytes) return null;
  const out: StoredFileBlob[] = [];
  for (const f of files) {
    const buffer = await f.arrayBuffer();
    out.push({ name: f.name, type: f.type || 'application/octet-stream', buffer });
  }
  return out;
}

export function storedBlobsToFiles(blobs: StoredFileBlob[]): File[] {
  return blobs.map((b) => new File([b.buffer], b.name, { type: b.type || 'application/octet-stream' }));
}

export async function saveCharacterAsset(
  pid: ProtagonistId,
  files: File[],
  settings: { scale: number; armRelax: number; flipped: boolean },
): Promise<{ ok: boolean; quotaExceeded: boolean; tooLarge?: boolean }> {
  const blobs = await filesToStoredBlobs(files, MAX_MODEL_BYTES);
  if (!blobs) return { ok: false, quotaExceeded: false, tooLarge: true };
  return idbPut<StoredCharacterAsset>(STORE_CHARACTERS, pid, {
    files: blobs,
    scale: settings.scale,
    armRelax: settings.armRelax,
    flipped: settings.flipped,
    updatedAt: Date.now(),
  });
}

export async function appendCharacterTextureFiles(pid: ProtagonistId, texFiles: File[]): Promise<void> {
  const existing = await idbGet<StoredCharacterAsset>(STORE_CHARACTERS, pid);
  if (!existing) return;
  const blobs = await filesToStoredBlobs(texFiles, MAX_MODEL_BYTES);
  if (!blobs) return;
  const lowerNames = new Set(blobs.map((b) => b.name.toLowerCase()));
  const merged = existing.files.filter((f) => !lowerNames.has(f.name.toLowerCase())).concat(blobs);
  await idbPut<StoredCharacterAsset>(STORE_CHARACTERS, pid, {
    ...existing,
    files: merged,
    updatedAt: Date.now(),
  });
}

export async function updateCharacterSettings(
  pid: ProtagonistId,
  patch: Partial<{ scale: number; armRelax: number; flipped: boolean }>,
): Promise<void> {
  const existing = await idbGet<StoredCharacterAsset>(STORE_CHARACTERS, pid);
  if (!existing) return;
  await idbPut<StoredCharacterAsset>(STORE_CHARACTERS, pid, {
    ...existing,
    ...patch,
    updatedAt: Date.now(),
  });
}

export async function loadCharacterAsset(pid: ProtagonistId): Promise<StoredCharacterAsset | null> {
  return idbGet<StoredCharacterAsset>(STORE_CHARACTERS, pid);
}

export async function deleteCharacterAsset(pid: ProtagonistId): Promise<void> {
  await idbDelete(STORE_CHARACTERS, pid);
}

export async function saveVehicleAsset(
  kind: VehicleKind,
  files: File[],
  flipped: boolean,
): Promise<{ ok: boolean; quotaExceeded: boolean; tooLarge?: boolean }> {
  const blobs = await filesToStoredBlobs(files, MAX_MODEL_BYTES);
  if (!blobs) return { ok: false, quotaExceeded: false, tooLarge: true };
  return idbPut<StoredVehicleAsset>(STORE_VEHICLES, kind, {
    files: blobs,
    flipped,
    updatedAt: Date.now(),
  });
}

export async function updateVehicleFlipped(kind: VehicleKind, flipped: boolean): Promise<void> {
  const existing = await idbGet<StoredVehicleAsset>(STORE_VEHICLES, kind);
  if (!existing) return;
  await idbPut<StoredVehicleAsset>(STORE_VEHICLES, kind, {
    ...existing,
    flipped,
    updatedAt: Date.now(),
  });
}

export async function loadAllVehicleAssets(): Promise<Array<{ kind: VehicleKind; asset: StoredVehicleAsset }>> {
  const rows = await idbGetAllEntries<StoredVehicleAsset>(STORE_VEHICLES);
  return rows.map((r) => ({ kind: r.key as VehicleKind, asset: r.value }));
}

export async function deleteVehicleAsset(kind: VehicleKind): Promise<void> {
  await idbDelete(STORE_VEHICLES, kind);
}

export async function savePlaylistAssets(files: File[]): Promise<{ ok: boolean; quotaExceeded: boolean; tooLarge?: boolean }> {
  const blobs = await filesToStoredBlobs(files, MAX_PLAYLIST_BYTES);
  if (!blobs) return { ok: false, quotaExceeded: false, tooLarge: true };
  return idbPut<StoredPlaylistAsset>(STORE_PLAYLIST, 'tracks', {
    tracks: blobs,
    updatedAt: Date.now(),
  });
}

export async function loadPlaylistAssets(): Promise<StoredPlaylistAsset | null> {
  return idbGet<StoredPlaylistAsset>(STORE_PLAYLIST, 'tracks');
}

export async function deletePlaylistAssets(): Promise<void> {
  await idbDelete(STORE_PLAYLIST, 'tracks');
}

export async function saveMapAsset(
  files: File[],
  settings: CustomMapSettings,
): Promise<{ ok: boolean; quotaExceeded: boolean; tooLarge?: boolean }> {
  const blobs = await filesToStoredBlobs(files, MAX_MAP_BYTES);
  if (!blobs) return { ok: false, quotaExceeded: false, tooLarge: true };
  return idbPut<StoredMapAsset>(STORE_MAPS, 'active', {
    files: blobs,
    settings,
    updatedAt: Date.now(),
  });
}

export async function updateMapSettings(patch: Partial<CustomMapSettings>): Promise<void> {
  const existing = await idbGet<StoredMapAsset>(STORE_MAPS, 'active');
  if (!existing) return;
  await idbPut<StoredMapAsset>(STORE_MAPS, 'active', {
    ...existing,
    settings: { ...existing.settings, ...patch },
    updatedAt: Date.now(),
  });
}

export async function loadMapAsset(): Promise<StoredMapAsset | null> {
  return idbGet<StoredMapAsset>(STORE_MAPS, 'active');
}

export async function deleteMapAsset(): Promise<void> {
  await idbDelete(STORE_MAPS, 'active');
}
