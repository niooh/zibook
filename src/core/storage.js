/**
 * IndexedDB 快照存储模块。
 * 保存整个树对象，恢复时直接赋值。
 */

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

/**
 * 保存当前树到 IndexedDB。
 * @param {object} tree
 */
export async function saveSnapshot(tree) {
  const db = await openDb();
  const data = { time: Date.now(), tree };
  return new Promise((resolve, reject) => {
    const req = txStore(db, 'readwrite').put(data, KEY);
    req.onsuccess = () => resolve(data);
    req.onerror = () => reject(req.error);
  });
}

/** 加载上一次保存的树对象，如果没有则返回 null */
export async function loadSnapshot() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = txStore(db, 'readonly').get(KEY);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

/** 清空已保存的快照 */
export async function clearSnapshot() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = txStore(db, 'readwrite').delete(KEY);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}
