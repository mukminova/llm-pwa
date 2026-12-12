const DB_NAME = 'llm-pwa';
const DB_VERSION = 1;

let dbPromise = null;

function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('attempts')) {
        const attempts = db.createObjectStore('attempts', { keyPath: 'id' });
        attempts.createIndex('itemId', 'itemId', { unique: false });
      }
      if (!db.objectStoreNames.contains('completions')) {
        const completions = db.createObjectStore('completions', { keyPath: 'key' });
        completions.createIndex('itemId', 'itemId', { unique: false });
      }
      if (!db.objectStoreNames.contains('drafts')) {
        db.createObjectStore('drafts', { keyPath: 'itemId' });
      }
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

function store(db, name, mode) {
  return db.transaction(name, mode).objectStore(name);
}

function req(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getAll(storeName) {
  const db = await open();
  return req(store(db, storeName, 'readonly').getAll());
}

export async function getByKey(storeName, key) {
  const db = await open();
  return req(store(db, storeName, 'readonly').get(key));
}

export async function getByIndex(storeName, indexName, value) {
  const db = await open();
  return req(store(db, storeName, 'readonly').index(indexName).getAll(value));
}

export async function put(storeName, value) {
  const db = await open();
  return req(store(db, storeName, 'readwrite').put(value));
}

export async function del(storeName, key) {
  const db = await open();
  return req(store(db, storeName, 'readwrite').delete(key));
}

export async function clearStore(storeName) {
  const db = await open();
  return req(store(db, storeName, 'readwrite').clear());
}

export async function getMeta(key) {
  const row = await getByKey('meta', key);
  return row ? row.value : undefined;
}

export async function setMeta(key, value) {
  return put('meta', { key, value });
}

export async function getAllCompletions() {
  return getAll('completions');
}

export async function getCompletionKey(courseVersion, itemId) {
  return `${courseVersion}:${itemId}`;
}

export async function getCompletion(courseVersion, itemId) {
  return getByKey('completions', await getCompletionKey(courseVersion, itemId));
}

export async function getAttempts(itemId) {
  const rows = await getByIndex('attempts', 'itemId', itemId);
  return rows.sort((a, b) => (a.submittedAt || 0) - (b.submittedAt || 0));
}

export async function getDraft(itemId) {
  return getByKey('drafts', itemId);
}

export async function saveDraft(itemId, content) {
  return put('drafts', { itemId, content, updatedAt: Date.now() });
}

// Сохраняет попытку и (при необходимости) зачёт в одной транзакции.
export async function saveAttempt(attempt, completion = null) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['attempts', 'completions'], 'readwrite');
    tx.objectStore('attempts').put(attempt);
    if (completion) tx.objectStore('completions').put(completion);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function saveCompletion(completion) {
  return put('completions', completion);
}

export async function resetAll() {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['attempts', 'completions', 'drafts'], 'readwrite');
    tx.objectStore('attempts').clear();
    tx.objectStore('completions').clear();
    tx.objectStore('drafts').clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

