import { store } from "@/lib/store";
import { uid } from "@/lib/utils";
import { userName } from "./selectors";
import { notify } from "./notifications";
import type { Role, Session } from "@/types";

/** Simulated authentication. Roles only change what the demo shows; they are not a security boundary. */
export const DEMO: Record<Role, Session> = {
  guest: { role: "guest", userId: "guest" }, customer: { role: "customer", userId: "c1" }, broker: { role: "broker", userId: "a1" }, admin: { role: "admin", userId: "admin" },
};
export const HOME: Record<Role, string> = { guest: "/", customer: "/", broker: "/broker", admin: "/admin" };
export const newOtp = () => String(Math.floor(100000 + Math.random() * 900000));

/** Moves everything a guest did into their new account. */
function mergeGuest(to: string) {
  store.update((d) => {
    for (const m of [d.saved, d.recent, d.compare]) { m[to] = [...new Set([...(m.guest ?? []), ...(m[to] ?? [])])]; delete m.guest; }
    d.compare[to] = (d.compare[to] ?? []).slice(0, 4);
    for (const x of [...d.enquiries, ...d.meetings]) if (x.customerId === "guest") x.customerId = to;
    for (const s of d.savedSearches) if (s.userId === "guest") s.userId = to;
    for (const n of d.notifications) if (n.to === "guest") n.to = to;
  });
}
export const authService = {
  switchRole: (role: Role) => store.setSession(DEMO[role]),
  signIn(role: "customer" | "broker" | "admin") { const s = DEMO[role]; if (role === "customer" && store.session.role === "guest") mergeGuest(s.userId); store.setSession(s); },
  resume() { const l = store.last; if (l) store.setSession({ role: l.role, userId: l.userId }); return l?.path ?? "/"; },
  registerCustomer(name: string, city: string) {
    const id = uid("c");
    store.update((d) => { d.customers.unshift({ id, name, city, status: "Active", intent: "Buying", createdAt: new Date().toISOString() }); notify(d, id, "account", "Welcome to Broker Dunia", "Your saved homes and enquiries are in your account.", "/account"); });
    if (store.session.role === "guest") mergeGuest(id);
    store.setSession({ role: "customer", userId: id });
  },
  registerBroker(b: { name: string; agencyId: string; city: string; experience: number; specialisation: string; photo: string }) {
    const id = uid("a");
    store.update((d) => {
      d.agents.push({ id, name: b.name, agencyId: b.agencyId, photo: b.photo, experience: b.experience, cities: [b.city], specialisations: [b.specialisation], languages: ["English", "Hindi"], rating: 0, verification: "Pending", status: "Active", planId: "p1", bio: `${b.name.split(" ")[0]} works across ${b.city}, focusing on ${b.specialisation.toLowerCase()}.`, responseMins: 30, dealsClosed: 0, reviews: [], createdAt: new Date().toISOString() });
      d.analytics[id] = Array.from({ length: 30 }, () => ({ v: 0, e: 0 }));
      notify(d, "admin", "account", "Broker registration", `${b.name} is waiting for verification.`, "/admin/verification");
      notify(d, id, "account", "Verification in progress", "You can prepare drafts now. Submitting listings opens once the admin verifies you.", "/broker/settings");
    });
    store.setSession({ role: "broker", userId: id });
  },
  logout(path: string) {
    const s = store.session;
    if (s.role !== "guest") store.setLast({ ...s, name: userName(store.db, s.userId), path });
    store.setSession(DEMO.guest);
  },
};
