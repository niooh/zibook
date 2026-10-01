const DB = 'zibook-db';
const STORE = 'snapshots';
const KEY = 'workspace';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txStore(db, mode) {
  return db.transaction(STORE, mode).objectStore(STORE);
}

export async function saveSnapshot(files) {
  const db = await openDb();
  const data = { version: 1, time: Date.now(), files };
  return new Promise((resolve, reject) => {
    const req = txStore(db, 'readwrite').put(data, KEY);
    req.onsuccess = () => resolve(data);
    req.onerror = () => reject(req.error);
  });
}

export async function loadSnapshot() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = txStore(db, 'readonly').get(KEY);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function clearSnapshot() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = txStore(db, 'readwrite').delete(KEY);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}
