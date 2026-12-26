/* Sauvegarde locale : IndexedDB, avec repli en mémoire quand le navigateur la refuse (aperçu, navigation privée). */
export interface Item {
  id: string;
  kind: 'take' | 'midi' | 'audio' | 'bank' | 'project';
  name: string;
  date: number;
  size?: number;
  data?: unknown;
  blob?: Blob;
}
let base: Promise<IDBDatabase | null> | null = null;
const kv = new Map<string, unknown>(),
  shelf = new Map<string, Item>();
export let durable = true;
function open(): Promise<IDBDatabase | null> {
  return (base ??= new Promise((ok) => {
    try {
      const r = indexedDB.open('myorgue', 1);
      r.onupgradeneeded = () => {
        r.result.createObjectStore('kv');
        r.result.createObjectStore('items', { keyPath: 'id' });
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = r.onblocked = () => {
        durable = false;
        ok(null);
      };
    } catch {
      durable = false;
      ok(null);
    }
  }));
}
function run<T>(store: string, mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  return open().then((d) =>
    d
      ? new Promise<T | undefined>((ok, no) => {
          const t = d.transaction(store, mode),
            r = f(t.objectStore(store));
          t.oncomplete = () => ok(r.result);
          t.onerror = t.onabort = () => no(t.error ?? new Error('sauvegarde impossible'));
        })
      : undefined,
  );
}
export async function get<T>(k: string): Promise<T | undefined> {
  try {
    const v = await run<T>('kv', 'readonly', (s) => s.get(k));
    return v === undefined ? (kv.get(k) as T) : v;
  } catch {
    return kv.get(k) as T;
  }
}
export async function set(k: string, v: unknown): Promise<void> {
  kv.set(k, v);
  try {
    await run('kv', 'readwrite', (s) => s.put(v, k));
  } catch {
    durable = false;
  }
}
export async function items(): Promise<Item[]> {
  try {
    const a = await run<Item[]>('items', 'readonly', (s) => s.getAll());
    if (a) return a.sort((x, y) => y.date - x.date);
  } catch {
    /* repli */
  }
  return [...shelf.values()].sort((x, y) => y.date - x.date);
}
export async function item(id: string): Promise<Item | undefined> {
  try {
    const v = await run<Item>('items', 'readonly', (s) => s.get(id));
    if (v) return v;
  } catch {
    /* repli */
  }
  return shelf.get(id);
}
export async function keep(i: Item): Promise<void> {
  try {
    if (await open()) {
      await run('items', 'readwrite', (s) => s.put(i));
      return;
    }
  } catch (e) {
    if ((e as DOMException)?.name === 'QuotaExceededError') throw new Error('Plus assez de place sur l’appareil pour garder ce fichier.');
    durable = false;
  }
  shelf.set(i.id, i);
}
export async function drop(id: string): Promise<void> {
  shelf.delete(id);
  try {
    await run('items', 'readwrite', (s) => s.delete(id));
  } catch {
    /* rien à retirer */
  }
}
export const uid = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
