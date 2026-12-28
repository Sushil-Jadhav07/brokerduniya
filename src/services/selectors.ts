import type { DB, Enquiry } from "@/types";
import { inr, priceLabel } from "@/lib/format";

export interface Subject { id: string; title: string; image: string; place: string; price: string; href: string; agentId: string }

/** What an enquiry or meeting is about: a listing, a new project, or nothing specific yet. */
export function subjectOf(db: DB, id: string | null): Subject {
  const p = db.properties.find((x) => x.id === id);
  if (p) return { id: p.id, title: p.title, image: p.images[0] ?? "hero.webp", place: `${p.locality}, ${p.city}`, price: priceLabel(p), href: `/properties/${p.id}`, agentId: p.agentId };
  const j = db.projects.find((x) => x.id === id);
  if (j) return { id: j.id, title: j.name, image: j.image, place: `${j.locality}, ${j.city}`, price: `From ${inr(j.priceFrom)}`, href: `/projects/${j.id}`, agentId: j.agentId };
  return { id: id ?? "", title: id ? "Listing removed" : "Property requirement", image: "hero.webp", place: "", price: "", href: "/search", agentId: "" };
}
export function enquirySubject(db: DB, e: Enquiry): Subject {
  if (e.sell) return { id: e.id, title: `${e.sell.bhk ? `${e.sell.bhk} BHK ` : ""}${e.sell.type} to ${e.sell.purpose.toLowerCase()}`, image: e.sell.images[0] ?? "hero-dusk.webp", place: `${e.sell.locality}, ${e.sell.city}`, price: inr(e.sell.price), href: "/sell", agentId: "" };
  const s = subjectOf(db, e.propertyId);
  return e.propertyId ? s : { ...s, place: e.city ?? "", price: e.budget ?? "" };
}
export const agentOf = (db: DB, id: string | null) => db.agents.find((a) => a.id === id);
export const agencyOf = (db: DB, id: string) => db.agencies.find((a) => a.id === id);
export const builderOf = (db: DB, id: string | null) => db.builders.find((b) => b.id === id);
export const customerName = (db: DB, id: string) => (id === "guest" ? "Guest visitor" : db.customers.find((c) => c.id === id)?.name ?? "Former customer");
export const userName = (db: DB, id: string) => (id === "admin" ? "Marketplace admin" : id.startsWith("a") ? agentOf(db, id)?.name ?? "Broker" : customerName(db, id));
export const planOf = (db: DB, id: string | null) => db.plans.find((p) => p.id === id);
