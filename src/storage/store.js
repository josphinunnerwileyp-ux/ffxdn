// 双写持久化引擎：同步 localStorage + 异步 IndexedDB（含 v3 旧版数据自动迁移与动作自定义图片媒体库）

export const STORE_KEY_V4 = 'fxdn_app_state_v4';
export const LEGACY_STORE_KEY_V3 = 'fxdn_app_state_v3';
const IDB_NAME = 'fxdn_db';
const IDB_VERSION = 1;
const KV_STORE = 'kv';
const MEDIA_STORE = 'media';

export const MEAL_ORDER = ['breakfast', 'lunch', 'pre', 'post', 'dinner'];

export function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split('T')[0];
}

export function createDefaultState() {
  return {
    version: 4,
    date: getTodayISO(),
    mode: 'afternoon',
    customTargets: null,
    logs: {},
    customFoods: [],
    customExercises: [],
    workoutLogs: {},
    bodyweightLogs: {},
    bodyGoal: {
      startWeight: 75.0,
      targetWeight: 68.0
    },
    bodyProfile: {
      sex: 'male',
      heightCm: 175,
      age: 26,
      baseNeatKcal: 260
    },
    healthLogs: {},
    userRoutines: [],
    restConfig: {
      defaultSec: 90,
      bench8x8Sec: 180,
      autoStart: true,
      sound: true,
      vibrate: true
    },
    bench: {
      currentWeek: 1,
      dayType: 'B',
      completedSets: [],
      note: ''
    },
    updatedAt: Date.now()
  };
}

export function normalizeState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const merged = {
    ...base,
    ...raw,
    version: 4,
    date: typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : base.date,
    mode: ['afternoon', 'evening', 'rest'].includes(raw.mode) ? raw.mode : 'afternoon',
    customFoods: Array.isArray(raw.customFoods) ? raw.customFoods : [],
    customExercises: Array.isArray(raw.customExercises) ? raw.customExercises : [],
    userRoutines: Array.isArray(raw.userRoutines) ? raw.userRoutines : [],
    logs: raw.logs && typeof raw.logs === 'object' ? raw.logs : {},
    workoutLogs: raw.workoutLogs && typeof raw.workoutLogs === 'object' ? raw.workoutLogs : {},
    bodyweightLogs: raw.bodyweightLogs && typeof raw.bodyweightLogs === 'object' ? raw.bodyweightLogs : {},
    bodyGoal: {
      ...base.bodyGoal,
      ...(raw.bodyGoal && typeof raw.bodyGoal === 'object' ? raw.bodyGoal : {})
    },
    bodyProfile: {
      ...base.bodyProfile,
      ...(raw.bodyProfile && typeof raw.bodyProfile === 'object' ? raw.bodyProfile : {})
    },
    healthLogs: raw.healthLogs && typeof raw.healthLogs === 'object' ? raw.healthLogs : {},
    restConfig: {
      ...base.restConfig,
      ...(raw.restConfig && typeof raw.restConfig === 'object' ? raw.restConfig : {})
    },
    bench: {
      ...base.bench,
      ...(raw.bench && typeof raw.bench === 'object' ? raw.bench : {}),
      completedSets: Array.isArray(raw.bench?.completedSets) ? raw.bench.completedSets : []
    }
  };

  // Normalize workout set schema (preserve existing v3 sets cleanly)
  for (const d of Object.keys(merged.workoutLogs)) {
    const arr = Array.isArray(merged.workoutLogs[d]) ? merged.workoutLogs[d] : [];
    merged.workoutLogs[d] = arr.map((s, idx) => ({
      id: s.id || `ws_${d}_${idx}`,
      exId: s.exId,
      exName: s.exName,
      part: s.part || 'chest',
      weight: Number(s.weight) || 0,
      reps: Number(s.reps) || 0,
      setType: ['normal', 'warmup', 'failure', 'drop'].includes(s.setType) ? s.setType : 'normal',
      loggedAt: s.loggedAt || new Date(`${d}T16:00:00`).getTime()
    }));
  }

  return merged;
}

export function loadInitialStateSync(storage = globalThis.localStorage) {
  if (!storage) return createDefaultState();
  try {
    const rawV4 = storage.getItem(STORE_KEY_V4);
    if (rawV4) {
      return normalizeState(JSON.parse(rawV4));
    }
    const rawV3 = storage.getItem(LEGACY_STORE_KEY_V3);
    if (rawV3) {
      const migrated = normalizeState(JSON.parse(rawV3));
      migrated.updatedAt = Date.now();
      try {
        storage.setItem(STORE_KEY_V4, JSON.stringify(migrated));
      } catch {}
      return migrated;
    }
  } catch {}
  return createDefaultState();
}

let dbPromise = null;

function openDB() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(KV_STORE)) {
          db.createObjectStore(KV_STORE);
        }
        if (!db.objectStoreNames.contains(MEDIA_STORE)) {
          db.createObjectStore(MEDIA_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function idbGet(storeName, key) {
  const db = await openDB();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function idbSet(storeName, key, val) {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(val, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function idbDelete(storeName, key) {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function idbGetAllEntries(storeName) {
  const db = await openDB();
  if (!db) return {};
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const result = {};
      const req = store.openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) {
          result[cursor.key] = cursor.value;
          cursor.continue();
        } else {
          resolve(result);
        }
      };
      req.onerror = () => resolve({});
    } catch {
      resolve({});
    }
  });
}

export function persistState(state, storage = globalThis.localStorage) {
  state.updatedAt = Date.now();
  const payload = JSON.stringify(state);
  try {
    storage?.setItem(STORE_KEY_V4, payload);
  } catch {}
  void idbSet(KV_STORE, 'state', state);
}

export async function hydrateFromIndexedDB(currentState, onUpdate) {
  try {
    if (navigator?.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }
  } catch {}

  const idbState = await idbGet(KV_STORE, 'state');
  if (!idbState) {
    await idbSet(KV_STORE, 'state', currentState);
    return currentState;
  }

  const normalizedIdb = normalizeState(idbState);
  if ((normalizedIdb.updatedAt || 0) > (currentState.updatedAt || 0)) {
    try {
      globalThis.localStorage?.setItem(STORE_KEY_V4, JSON.stringify(normalizedIdb));
    } catch {}
    if (onUpdate) onUpdate(normalizedIdb);
    return normalizedIdb;
  }
  return currentState;
}

export async function saveExerciseMedia(exId, dataUrl) {
  return idbSet(MEDIA_STORE, exId, dataUrl);
}

export async function getExerciseMedia(exId) {
  return idbGet(MEDIA_STORE, exId);
}

export async function deleteExerciseMedia(exId) {
  return idbDelete(MEDIA_STORE, exId);
}

export async function exportAllCustomMedia() {
  return idbGetAllEntries(MEDIA_STORE);
}

export async function importAllCustomMedia(mediaMap) {
  if (!mediaMap || typeof mediaMap !== 'object') return;
  for (const [k, v] of Object.entries(mediaMap)) {
    if (typeof v === 'string' && v.startsWith('data:image/')) {
      await idbSet(MEDIA_STORE, k, v);
    }
  }
}
