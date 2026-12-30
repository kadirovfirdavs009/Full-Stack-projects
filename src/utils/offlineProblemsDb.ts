export interface OfflineProblemItem {
  id: string;
  contestId: number;
  index: string;
  name: string;
  rating: number;
  tags: string[];
  solvedCount: number;
  url: string;
}

export interface OfflineProblemSample {
  input: string;
  output: string;
  explanation: string;
}

export interface OfflineProblemDetails {
  id: string;
  name: string;
  rating: number;
  description: string;
  inputSpec: string;
  outputSpec: string;
  constraints: string;
  timeLimit: string;
  memoryLimit: string;
  samples: OfflineProblemSample[];
  requiredTopics: string[];
  cachedAt?: string;
}

interface StoredListRecord {
  key: string;
  version?: number;
  savedAt: string;
  problems: OfflineProblemItem[];
}

export interface OfflinePackExport {
  app: 'ITGuide' | 'SeniorForge';
  type: 'offline-problemset';
  version: 1;
  exportedAt: string;
  totalProblems: number;
  totalDetails: number;
  problems: OfflineProblemItem[];
  details: OfflineProblemDetails[];
}

const DB_NAME = 'seniorforge_offline_problems_v1';
const DB_VERSION = 1;
const STORE_LIST = 'problem_list';
const STORE_DETAILS = 'problem_details';
const LIST_KEY = 'codeforces-1000';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_LIST)) {
        db.createObjectStore(STORE_LIST, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_DETAILS)) {
        db.createObjectStore(STORE_DETAILS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error || new Error('Could not open offline problem database.'));
    };
  });
  return dbPromise;
}

export async function saveOfflineProblemList(
  problems: OfflineProblemItem[],
  version = 2
): Promise<void> {
  if (!Array.isArray(problems) || problems.length === 0) return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_LIST, 'readwrite');
    tx.objectStore(STORE_LIST).put({
      key: LIST_KEY,
      version,
      savedAt: new Date().toISOString(),
      problems,
    } satisfies StoredListRecord);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to save offline problem list.'));
  });
}

export async function loadOfflineProblemList(): Promise<StoredListRecord | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_LIST, 'readonly');
    const req = tx.objectStore(STORE_LIST).get(LIST_KEY);
    req.onsuccess = () => resolve((req.result as StoredListRecord | undefined) ?? null);
    req.onerror = () => reject(req.error || new Error('Failed to read offline problem list.'));
  });
}

export async function saveOfflineProblemDetails(details: OfflineProblemDetails): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DETAILS, 'readwrite');
    tx.objectStore(STORE_DETAILS).put({
      ...details,
      cachedAt: details.cachedAt || new Date().toISOString(),
    });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to cache problem offline.'));
  });
}

export async function saveOfflineProblemDetailsBatch(items: OfflineProblemDetails[]): Promise<void> {
  if (items.length === 0) return;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DETAILS, 'readwrite');
    const store = tx.objectStore(STORE_DETAILS);
    const now = new Date().toISOString();
    for (const item of items) {
      store.put({ ...item, cachedAt: item.cachedAt || now });
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to save batch offline.'));
  });
}

export async function loadOfflineProblemDetails(id: string): Promise<OfflineProblemDetails | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DETAILS, 'readonly');
    const req = tx.objectStore(STORE_DETAILS).get(id);
    req.onsuccess = () => resolve((req.result as OfflineProblemDetails | undefined) ?? null);
    req.onerror = () => reject(req.error || new Error('Failed to read cached problem.'));
  });
}

export async function getAllOfflineDetailIds(): Promise<string[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DETAILS, 'readonly');
    const req = tx.objectStore(STORE_DETAILS).getAllKeys();
    req.onsuccess = () => resolve((req.result as IDBValidKey[]).map((k) => String(k)));
    req.onerror = () => reject(req.error || new Error('Failed to list offline problems.'));
  });
}

export async function getAllOfflineDetails(): Promise<OfflineProblemDetails[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DETAILS, 'readonly');
    const req = tx.objectStore(STORE_DETAILS).getAll();
    req.onsuccess = () => resolve((req.result as OfflineProblemDetails[]) ?? []);
    req.onerror = () => reject(req.error || new Error('Failed to read all offline problems.'));
  });
}

export async function clearOfflineProblemDetails(): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_DETAILS, 'readwrite');
    tx.objectStore(STORE_DETAILS).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to clear offline cache.'));
  });
}

export async function buildOfflinePackJson(
  fallbackProblems: OfflineProblemItem[]
): Promise<{ json: string; totalProblems: number; totalDetails: number }> {
  const [listRec, details] = await Promise.all([
    loadOfflineProblemList().catch(() => null),
    getAllOfflineDetails().catch(() => [] as OfflineProblemDetails[]),
  ]);
  const problems = listRec?.problems?.length ? listRec.problems : fallbackProblems;
  const payload: OfflinePackExport = {
    app: 'ITGuide',
    type: 'offline-problemset',
    version: 1,
    exportedAt: new Date().toISOString(),
    totalProblems: problems.length,
    totalDetails: details.length,
    problems,
    details,
  };
  return {
    json: JSON.stringify(payload),
    totalProblems: problems.length,
    totalDetails: details.length,
  };
}

export async function importOfflinePackJson(
  rawText: string
): Promise<{ problemsCount: number; detailsCount: number }> {
  const parsed = JSON.parse(rawText) as Partial<OfflinePackExport>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid offline problem pack file.');
  }
  const problems = Array.isArray(parsed.problems) ? parsed.problems : [];
  const details = Array.isArray(parsed.details) ? parsed.details : [];
  if (problems.length === 0 && details.length === 0) {
    throw new Error('No problems found in this offline pack file.');
  }
  if (problems.length > 0) {
    await saveOfflineProblemList(problems);
  }
  if (details.length > 0) {
    const valid = details.filter(
      (d): d is OfflineProblemDetails =>
        Boolean(d && typeof d.id === 'string' && typeof d.description === 'string')
    );
    await saveOfflineProblemDetailsBatch(valid);
    return { problemsCount: problems.length, detailsCount: valid.length };
  }
  return { problemsCount: problems.length, detailsCount: 0 };
}

let bundledDetailsPromise: Promise<Record<string, OfflineProblemDetails> | null> | null = null;

/** Fetches the bundled 1,000-problem full statement pack once per session. */
export function loadBundledOfflineDetailsMap(): Promise<Record<string, OfflineProblemDetails> | null> {
  if (!bundledDetailsPromise) {
    bundledDetailsPromise = fetch('/offline-problem-details.json')
      .then(async (resp) => {
        if (!resp.ok) return null;
        const payload = (await resp.json()) as {
          details?: Record<string, OfflineProblemDetails>;
        };
        if (payload && payload.details && typeof payload.details === 'object') {
          return payload.details;
        }
        return null;
      })
      .catch(() => null);
  }
  return bundledDetailsPromise;
}

/** Installs all 1,000 bundled full problem statements into IndexedDB in one transaction. */
export async function installBundledOfflineDetails(): Promise<string[]> {
  const map = await loadBundledOfflineDetailsMap();
  if (!map) return [];
  const items = Object.values(map).filter(
    (d): d is OfflineProblemDetails =>
      Boolean(d && typeof d.id === 'string' && typeof d.description === 'string')
  );
  if (items.length === 0) return [];
  await saveOfflineProblemDetailsBatch(items);
  return items.map((d) => d.id);
}

