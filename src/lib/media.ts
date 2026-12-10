/**
 * Photos and videos for posts live in IndexedDB (this browser only) — localStorage is far too small.
 * Posts keep only a reference (MediaRef.id).
 */
const DB = 'triage-media';
const STORE = 'files';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB is not available'));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => {
      db.close();
      resolve(req.result);
    };
    t.onerror = t.onabort = () => {
      db.close();
      reject(t.error ?? req.error);
    };
  });
}

/** Stored as raw bytes + type: some WebKit builds refuse Blob values in IndexedDB. */
interface Stored {
  type: string;
  bytes: ArrayBuffer;
}

export async function putMedia(id: string, blob: Blob): Promise<void> {
  const rec: Stored = { type: blob.type, bytes: await blob.arrayBuffer() };
  await tx('readwrite', (s) => s.put(rec, id));
}

export async function getMedia(id: string): Promise<Blob | undefined> {
  const v = await tx<Stored | Blob | undefined>('readonly', (s) => s.get(id) as IDBRequest<Stored | Blob | undefined>);
  if (!v) return undefined;
  if (v instanceof Blob) return v;
  return new Blob([v.bytes], { type: v.type });
}
export const deleteMedia = (id: string) => tx('readwrite', (s) => s.delete(id)).then(() => undefined);
export const clearMedia = () => tx('readwrite', (s) => s.clear()).then(() => undefined);

/** Ask the browser not to evict our storage under pressure (best effort, silent if refused). */
export async function askPersistence() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist();
  } catch {
    /* not supported */
  }
}

/** Downscale big photos to keep storage small. GIFs and SVGs are kept as they are. */
export async function shrinkImage(file: File, maxSide = 1800, quality = 0.86): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) {
      bmp.close();
      return file;
    }
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
    return out && out.size < file.size ? out : file;
  } catch {
    return file;
  }
}
