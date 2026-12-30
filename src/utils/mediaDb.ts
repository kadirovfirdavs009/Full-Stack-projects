export interface StoredBackground {
  id: string;
  name: string;
  mimeType: string;
  kind: 'image' | 'video';
  sizeBytes: number;
  blob: Blob;
  addedAt: string;
}

export type StoredBackgroundMeta = Omit<StoredBackground, 'blob'>;

const DB_NAME = 'seniorforge_media_v1';
const DB_VERSION = 1;
const BG_STORE = 'backgrounds';
const AVATAR_STORE = 'avatar';
const AVATAR_KEY = 'current_avatar';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(BG_STORE)) {
        db.createObjectStore(BG_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(AVATAR_STORE)) {
        db.createObjectStore(AVATAR_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Could not open local media storage.'));
  });
}

export async function saveBackgroundMedia(item: StoredBackground): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BG_STORE, 'readwrite');
    tx.objectStore(BG_STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save background locally.'));
  });
}

export async function listBackgroundMeta(): Promise<StoredBackgroundMeta[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BG_STORE, 'readonly');
    const req = tx.objectStore(BG_STORE).getAll();
    req.onsuccess = () => {
      const items = (req.result as StoredBackground[]) ?? [];
      resolve(
        items
          .map(({ blob: _blob, ...meta }) => meta)
          .sort((a, b) => a.addedAt.localeCompare(b.addedAt))
      );
    };
    req.onerror = () => reject(req.error ?? new Error('Failed to load saved backgrounds.'));
  });
}

export async function getBackgroundBlob(id: string): Promise<StoredBackground | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BG_STORE, 'readonly');
    const req = tx.objectStore(BG_STORE).get(id);
    req.onsuccess = () => resolve((req.result as StoredBackground | undefined) ?? null);
    req.onerror = () => reject(req.error ?? new Error('Failed to read background file.'));
  });
}

export async function deleteBackgroundMedia(id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(BG_STORE, 'readwrite');
    tx.objectStore(BG_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete background.'));
  });
}

export async function saveCustomAvatarBlob(blob: Blob): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AVATAR_STORE, 'readwrite');
    tx.objectStore(AVATAR_STORE).put(blob, AVATAR_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save profile picture.'));
  });
}

export async function getCustomAvatarBlob(): Promise<Blob | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AVATAR_STORE, 'readonly');
    const req = tx.objectStore(AVATAR_STORE).get(AVATAR_KEY);
    req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
    req.onerror = () => reject(req.error ?? new Error('Failed to load profile picture.'));
  });
}

export async function deleteCustomAvatarBlob(): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AVATAR_STORE, 'readwrite');
    tx.objectStore(AVATAR_STORE).delete(AVATAR_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to remove profile picture.'));
  });
}

/** Resizes uploaded avatar image safely on canvas to a crisp 256x256 JPEG/WebP blob. */
export async function resizeAvatarImage(file: File): Promise<Blob> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode selected image.'));
      el.src = bitmapUrl;
    });

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable.');

    const srcRatio = img.width / img.height;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;
    if (srcRatio > 1) {
      sw = img.height;
      sx = (img.width - sw) / 2;
    } else if (srcRatio < 1) {
      sh = img.width;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/webp', 0.88)
    );
    if (!blob) throw new Error('Could not encode profile picture.');
    return blob;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}
