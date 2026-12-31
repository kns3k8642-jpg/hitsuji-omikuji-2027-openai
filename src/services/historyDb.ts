import type { FortuneEntry, HistoryRecord } from '../types/omikuji';
import type { AllowedImageMime } from '../core/sanitize';

const DB_NAME = 'HitsujiOmikuji2027HistoryDB_v2';
const DB_VERSION = 1;
const STORE_NAME = 'images';
export const MAX_HISTORY_ITEMS = 30;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('INDEXEDDB_UNAVAILABLE'));
      return;
    }
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('DB_OPEN_FAILED'));
    } catch (err) {
      reject(err);
    }
  });
  return dbPromise;
}

async function createThumbnail(blob: Blob): Promise<Blob | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const targetW = Math.min(240, img.naturalWidth || 240);
        const ratio = (img.naturalHeight || 3) / (img.naturalWidth || 2);
        const targetH = Math.max(1, Math.round(targetW * ratio));
        const c = document.createElement('canvas');
        c.width = targetW;
        c.height = targetH;
        const ctx = c.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(null);
          return;
        }
        ctx.fillStyle = '#f6f0e3';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        c.toBlob(
          (thumb) => {
            URL.revokeObjectURL(url);
            resolve(thumb);
          },
          'image/jpeg',
          0.74
        );
      } catch {
        URL.revokeObjectURL(url);
        resolve(null);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

function trimToMax(db: IDBDatabase, maxCount: number): Promise<void> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAllKeys();
      req.onsuccess = () => {
        const keys = Array.isArray(req.result) ? req.result.map(Number).sort((a, b) => a - b) : [];
        while (keys.length > maxCount) {
          const oldest = keys.shift();
          if (typeof oldest === 'number') store.delete(oldest);
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

/**
 * 生成済み画像を最新30枚までIndexedDBに保存する。
 * お名前・ペット名・趣味・ひとこと等の入力文字列は保存しない。
 */
export async function saveHistoryImage(
  fortune: FortuneEntry,
  blob: Blob,
  mimeType: AllowedImageMime,
  isMock: boolean
): Promise<number> {
  const db = await openDb();
  const thumbBlob = await createThumbnail(blob);
  const record: Omit<HistoryRecord, 'id'> = {
    createdAt: Date.now(),
    fortuneKey: fortune.key,
    fortuneName: fortune.name,
    probLabel: fortune.probLabel,
    rarity: fortune.rarity,
    mimeType,
    isMock,
    blob,
    thumbBlob,
  };

  const addedId = await new Promise<number>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.add(record);
    req.onsuccess = () => resolve(Number(req.result));
    req.onerror = () => reject(req.error ?? new Error('ADD_FAILED'));
    tx.onerror = () => reject(tx.error ?? new Error('TX_FAILED'));
  });

  await trimToMax(db, MAX_HISTORY_ITEMS);
  return addedId;
}

export async function listHistoryImages(): Promise<HistoryRecord[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (Array.isArray(req.result) ? req.result : []) as HistoryRecord[];
      items.sort((a, b) => b.id - a.id);
      resolve(items);
    };
    req.onerror = () => reject(req.error ?? new Error('READ_FAILED'));
  });
}

export async function deleteHistoryImage(id: number): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('DELETE_FAILED'));
  });
}

export async function clearAllHistoryImages(): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('CLEAR_FAILED'));
  });
}
