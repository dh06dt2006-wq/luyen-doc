// Bọc IndexedDB dạng key–value cực nhỏ, không dependency.
// Fallback sang localStorage khi không có indexedDB (môi trường kiểm thử).
const TEN_DB = 'luyen-doc';
const TEN_STORE = 'kv';

let dbP: Promise<IDBDatabase> | null = null;

function coIDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

function moDB(): Promise<IDBDatabase> {
  if (dbP) return dbP;
  dbP = new Promise((moi, loi) => {
    const req = indexedDB.open(TEN_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(TEN_STORE)) db.createObjectStore(TEN_STORE);
    };
    req.onsuccess = () => moi(req.result);
    req.onerror = () => loi(req.error ?? new Error('Không mở được IndexedDB'));
  });
  return dbP;
}

async function voiStore<T>(
  cheDo: IDBTransactionMode,
  viec: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await moDB();
  return new Promise<T>((moi, loi) => {
    const tx = db.transaction(TEN_STORE, cheDo);
    const req = viec(tx.objectStore(TEN_STORE));
    req.onsuccess = () => moi(req.result);
    req.onerror = () => loi(req.error ?? new Error('Lỗi IndexedDB'));
  });
}

function lsGet<T>(k: string): T | undefined {
  const s = localStorage.getItem('idb:' + k);
  return s === null ? undefined : (JSON.parse(s) as T);
}
function lsSet(k: string, v: unknown): void {
  localStorage.setItem('idb:' + k, JSON.stringify(v));
}
function lsDel(k: string): void {
  localStorage.removeItem('idb:' + k);
}

export async function idbGet<T>(k: string): Promise<T | undefined> {
  if (!coIDB()) return lsGet<T>(k);
  return voiStore<T | undefined>('readonly', s => s.get(k));
}

export async function idbSet(k: string, v: unknown): Promise<void> {
  if (!coIDB()) {
    lsSet(k, v);
    return;
  }
  await voiStore('readwrite', s => s.put(v, k));
}

export async function idbDel(k: string): Promise<void> {
  if (!coIDB()) {
    lsDel(k);
    return;
  }
  await voiStore('readwrite', s => s.delete(k));
}

export async function idbKeys(tienTo: string): Promise<string[]> {
  if (!coIDB()) {
    const kq: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('idb:' + tienTo)) kq.push(k.slice(4));
    }
    return kq;
  }
  const all = await voiStore<IDBValidKey[]>('readonly', s => s.getAllKeys());
  return all.filter(k => typeof k === 'string' && k.startsWith(tienTo)).map(String);
}
