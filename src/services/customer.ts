import { store } from "@/lib/store";
import { uid } from "@/lib/utils";
import type { Prefs, UserLocation } from "@/types";

const me = () => store.session.userId;
export const COMPARE_LIMIT = 4;

export const customerService = {
  toggleSaved(id: string) {
    let on = false;
    store.update((d) => { const s = d.saved[me()] ?? []; on = !s.includes(id); d.saved[me()] = on ? [id, ...s] : s.filter((x) => x !== id); });
    return on;
  },
  toggleCompare(id: string): "added" | "removed" | "full" {
    const cur = store.db.compare[me()] ?? [];
    if (!cur.includes(id) && cur.length >= COMPARE_LIMIT) return "full";
    store.update((d) => { d.compare[me()] = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]; });
    return cur.includes(id) ? "removed" : "added";
  },
  clearCompare: () => store.update((d) => { d.compare[me()] = []; }),
  recordView(id: string) {
    const { role } = store.session;
    if (role === "broker" || role === "admin") return;
    store.update((d) => {
      d.recent[me()] = [id, ...(d.recent[me()] ?? []).filter((x) => x !== id)].slice(0, 12);
      const p = d.properties.find((x) => x.id === id);
      if (p) { p.views++; const a = d.analytics[p.agentId]; if (a?.length) a[a.length - 1].v++; }
    });
  },
  clearRecent: () => store.update((d) => { d.recent[me()] = []; }),
  saveSearch: (name: string, query: string) => store.update((d) => { d.savedSearches.unshift({ id: uid("ss"), userId: me(), name, query, alerts: true, createdAt: new Date().toISOString() }); }),
  toggleAlerts: (id: string) => store.update((d) => { const s = d.savedSearches.find((x) => x.id === id); if (s) s.alerts = !s.alerts; }),
  deleteSearch: (id: string) => store.update((d) => { d.savedSearches = d.savedSearches.filter((x) => x.id !== id); }),
  setLocation: (location: UserLocation) => store.update((d) => { d.location = location; }),
  setPrefs: (p: Prefs) => store.update((d) => { d.prefs[me()] = p; }),
  updateProfile: (name: string, city: string) => store.update((d) => { const c = d.customers.find((x) => x.id === me()); if (c) { c.name = name; c.city = city; } }),
};
