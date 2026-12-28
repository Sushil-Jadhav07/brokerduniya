import { useSyncExternalStore } from "react";
import { createSeed, DB_VERSION } from "@/data/seed";
import type { DB, LastSession, Session } from "@/types";

/**
 * Local demo database. The whole marketplace lives in one object that is saved to
 * localStorage, so a change made as one role is visible to every other role.
 * The session is kept per tab: open two tabs to act as broker and customer side by side.
 */
const DB_KEY = "brokerdunia.db", SESSION_KEY = "brokerdunia.session", LAST_KEY = "brokerdunia.last";
const GUEST: Session = { role: "guest", userId: "guest" };

interface State { db: DB; session: Session; last: LastSession | null }
let state: State | null = null;
const listeners = new Set<() => void>();
let onQuota: (() => void) | null = null;

const read = <T,>(store: "localStorage" | "sessionStorage", key: string): T | null => {
  try { const v = window[store].getItem(key); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
};
const write = (store: "localStorage" | "sessionStorage", key: string, v: unknown) => {
  try { window[store].setItem(key, JSON.stringify(v)); return true; } catch { return false; }
};

function load(): State {
  if (state) return state;
  const saved = read<DB>("localStorage", DB_KEY);
  const db = saved?.version === DB_VERSION ? saved : createSeed();
  if (db !== saved) write("localStorage", DB_KEY, db);
  const session = read<Session>("sessionStorage", SESSION_KEY) ?? read<Session>("localStorage", SESSION_KEY) ?? GUEST;
  state = { db, session, last: read("localStorage", LAST_KEY) };
  window.addEventListener("storage", (e) => {
    if (e.key === DB_KEY && e.newValue && state) { state = { ...state, db: JSON.parse(e.newValue) as DB }; listeners.forEach((l) => l()); }
  });
  return state;
}
function set(next: Partial<State>) { state = { ...load(), ...next }; listeners.forEach((l) => l()); }

export const store = {
  get db() { return load().db; },
  get session() { return load().session; },
  get last() { return load().last; },
  /** Apply a change to a copy of the database, then save and notify. */
  update(fn: (db: DB) => void) {
    const db = structuredClone(load().db); fn(db);
    if (!write("localStorage", DB_KEY, db)) onQuota?.();
    set({ db });
  },
  setSession(session: Session) {
    write("sessionStorage", SESSION_KEY, session); write("localStorage", SESSION_KEY, session); set({ session });
  },
  setLast(last: LastSession | null) { write("localStorage", LAST_KEY, last); set({ last }); },
  reset() { const db = createSeed(); write("localStorage", DB_KEY, db); write("localStorage", LAST_KEY, null); set({ db, last: null }); store.setSession(GUEST); },
  onQuota(fn: () => void) { onQuota = fn; },
};

export function useStore() {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, load);
}
export const useDB = () => useStore().db;
export const useSession = () => useStore().session;
