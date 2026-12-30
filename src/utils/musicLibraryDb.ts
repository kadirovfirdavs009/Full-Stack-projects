export type StoredTrackSource = 'library' | 'url' | 'local';

export interface StoredAudioTrack {
  id: string;
  name: string;
  subtitle: string;
  source: StoredTrackSource;
  mimeType: string;
  sizeBytes: number;
  blob: Blob;
  addedAt: string;
}

export type StoredAudioMeta = Omit<StoredAudioTrack, 'blob'>;

const DB_NAME = 'seniorforge_music_v1';
const DB_VERSION = 1;
const STORE_NAME = 'tracks';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Could not open local music storage.'));
  });
}

export async function saveAudioTrack(track: StoredAudioTrack): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(track);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save track locally.'));
  });
}

export async function listAudioTrackMeta(): Promise<StoredAudioMeta[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const items = (req.result as StoredAudioTrack[]) ?? [];
      resolve(
        items
          .map(({ blob: _blob, ...meta }) => meta)
          .sort((a, b) => a.addedAt.localeCompare(b.addedAt))
      );
    };
    req.onerror = () => reject(req.error ?? new Error('Failed to read local music library.'));
  });
}

export async function getAudioTrackBlob(id: string): Promise<Blob | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => {
      const item = req.result as StoredAudioTrack | undefined;
      resolve(item?.blob ?? null);
    };
    req.onerror = () => reject(req.error ?? new Error('Failed to load audio track.'));
  });
}

export async function deleteAudioTrack(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete track.'));
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
