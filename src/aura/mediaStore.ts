/**
 * Songs and cutscene sounds are far too large for localStorage (about 5 million
 * characters per site). They are kept in IndexedDB, and the saved JSON only
 * holds a short reference. An in-memory copy keeps loading synchronous.
 * If IndexedDB is unavailable, audio simply stays inline as before.
 */
const DB_NAME = 'doms_rng_iv_media';
const STORE = 'audio';
const PREFIX = 'media:';

const memory = new Map<string, string>();
let db: IDBDatabase | null = null;
let onWriteError: (() => void) | null = null;

export function setMediaErrorHandler(handler: (() => void) | null): void {
  onWriteError = handler;
}

/** Two independent FNV-1a style hashes plus the length. */
function mediaKey(data: string): string {
  let a = 0x811c9dc5;
  let b = 0x01000193;
  for (let i = 0; i < data.length; i++) {
    const c = data.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b ^ c, 0x85ebca6b);
  }
  return `${PREFIX}${data.length}-${(a >>> 0).toString(36)}-${(b >>> 0).toString(36)}`;
}

function put(key: string, data: string): void {
  if (!db) return;
  const fail = () => {
    memory.delete(key);
    onWriteError?.();
  };
  try {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(data, key);
    tx.onerror = fail;
    tx.onabort = fail;
  } catch {
    fail();
  }
}

/** JSON.stringify that moves audio data URLs out into IndexedDB. */
export function stringifyWithMedia(value: unknown): string {
  return JSON.stringify(value, (field, v) => {
    if (field !== 'dataUrl' || !db || typeof v !== 'string' || !v.startsWith('data:audio/')) {
      return v;
    }
    const key = mediaKey(v);
    if (!memory.has(key)) {
      memory.set(key, v);
      put(key, v);
    }
    return key;
  });
}

/** JSON.parse that puts the audio back. Older inline saves load unchanged. */
export function parseWithMedia(raw: string): unknown {
  return JSON.parse(raw, (field, v) =>
    field === 'dataUrl' && typeof v === 'string' && v.startsWith(PREFIX)
      ? (memory.get(v) ?? v)
      : v,
  );
}

function openDatabase(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    // Never block the game from starting if the browser stalls here.
    const timer = setTimeout(() => resolve(null), 4000);
    const done = (result: IDBDatabase | null) => {
      clearTimeout(timer);
      resolve(result);
    };
    try {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => done(request.result);
      request.onerror = () => done(null);
      request.onblocked = () => done(null);
    } catch {
      done(null);
    }
  });
}

/**
 * Load stored audio before the app reads its saves, and drop sounds that no
 * saved aura refers to any more.
 */
export async function initMediaStore(storageKeys: string[]): Promise<void> {
  const opened = await openDatabase();
  if (!opened) return;
  let referenced = '';
  try {
    referenced = storageKeys.map((k) => localStorage.getItem(k) ?? '').join('\n');
  } catch {
    return;
  }
  await new Promise<void>((resolve) => {
    try {
      const tx = opened.transaction(STORE, 'readwrite');
      const cursorRequest = tx.objectStore(STORE).openCursor();
      cursorRequest.onsuccess = () => {
        const cursor = cursorRequest.result;
        if (!cursor) return;
        const key = String(cursor.key);
        if (referenced.includes(`"${key}"`)) memory.set(key, String(cursor.value));
        else cursor.delete();
        cursor.continue();
      };
      tx.oncomplete = () => {
        db = opened;
        resolve();
      };
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}
