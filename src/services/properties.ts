import { matches, parseFilters } from "@/lib/filters";
import { store } from "@/lib/store";
import { uid } from "@/lib/utils";
import { notify } from "./notifications";
import { planOf } from "./selectors";
import type { DB, ListingStatus, Property } from "@/types";

export function listingAllowance(db: DB, agentId: string) {
  const plan = planOf(db, db.agents.find((a) => a.id === agentId)?.planId ?? null);
  const used = db.properties.filter((p) => p.agentId === agentId && (p.status === "Published" || p.status === "Pending Approval")).length;
  return { plan, used, limit: plan?.listings ?? 1 };
}

export const propertyService = {
  save(p: Omit<Property, "id" | "createdAt" | "views" | "enquiries" | "featured" | "verified" | "status"> & { id?: string }, status: "Draft" | "Pending Approval") {
    const id = p.id ?? uid("p");
    store.update((d) => {
      const cur = d.properties.find((x) => x.id === id);
      const base = { views: 0, enquiries: 0, featured: false, verified: false, createdAt: new Date().toISOString(), ...cur };
      const next = { ...base, ...p, id, status, rejectionReason: null } as Property;
      if (cur) Object.assign(cur, next); else d.properties.unshift(next);
      if (status === "Pending Approval") notify(d, "admin", "listing", "Listing submitted", `${d.agents.find((a) => a.id === p.agentId)?.name} submitted "${p.title}".`, "/admin/approvals");
    });
    return id;
  },
  submit(id: string) { store.update((d) => { const p = d.properties.find((x) => x.id === id)!; p.status = "Pending Approval"; p.rejectionReason = null; notify(d, "admin", "listing", "Listing submitted", `"${p.title}" is ready for review.`, "/admin/approvals"); }); },
  setStatus: (id: string, status: ListingStatus) => store.update((d) => { d.properties.find((x) => x.id === id)!.status = status; }),
  remove: (id: string) => store.update((d) => {
    d.properties = d.properties.filter((x) => x.id !== id);
    for (const m of [d.saved, d.recent, d.compare]) for (const k of Object.keys(m)) m[k] = m[k].filter((x) => x !== id);
  }),
  approve(id: string) {
    store.update((d) => {
      const p = d.properties.find((x) => x.id === id)!;
      Object.assign(p, { status: "Published", rejectionReason: null, verified: d.settings.autoVerifyListings || p.verified, createdAt: new Date().toISOString() });
      notify(d, p.agentId, "listing", "Listing approved", `"${p.title}" is now live.`, "/broker/properties?status=Published");
      const told = new Set<string>();
      for (const s of d.savedSearches) if (s.alerts && !told.has(s.userId) && matches(d, p, parseFilters(new URLSearchParams(s.query)))) {
        told.add(s.userId); notify(d, s.userId, "listing", "New match for your saved search", `${p.title}, ${p.locality}`, `/properties/${p.id}`);
      }
    });
  },
  reject(id: string, reason: string) {
    store.update((d) => { const p = d.properties.find((x) => x.id === id)!; p.status = "Rejected"; p.rejectionReason = reason; notify(d, p.agentId, "listing", "Listing needs changes", `"${p.title}": ${reason}`, "/broker/properties?status=Rejected"); });
  },
  setFeatured: (id: string, on: boolean) => store.update((d) => { const p = d.properties.find((x) => x.id === id)!; p.featured = on; if (on) notify(d, p.agentId, "listing", "Listing featured", `"${p.title}" now appears in featured placements.`, "/broker/properties"); }),
  setVerified: (id: string, on: boolean) => store.update((d) => { d.properties.find((x) => x.id === id)!.verified = on; }),
};
