import { km } from "@/lib/geo";
import type { DB, Property } from "@/types";

export interface Filters {
  purpose: "Buy" | "Rent" | "All"; category: "" | "Residential" | "Commercial"; city: string; q: string; min: number; max: number;
  types: string[]; builders: string[]; bhk: number[]; areaMin: number; areaMax: number; furnishing: string[]; amenities: string[]; possession: string;
  verified: boolean; within: number; sort: string; view: "grid" | "list" | "map";
}
type Params = { get(k: string): string | null };
const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

export function parseFilters(p: Params): Filters {
  const view = p.get("view"), purpose = p.get("purpose");
  return {
    purpose: purpose === "Rent" || purpose === "All" ? purpose : "Buy",
    category: (p.get("category") as Filters["category"]) || "", city: p.get("city") ?? "", q: p.get("q") ?? "",
    min: Number(p.get("min")) || 0, max: Number(p.get("max")) || 0, types: list(p.get("types")), builders: list(p.get("builder")), bhk: list(p.get("bhk")).map(Number),
    areaMin: Number(p.get("amin")) || 0, areaMax: Number(p.get("amax")) || 0, furnishing: list(p.get("furnishing")), amenities: list(p.get("amenities")),
    possession: p.get("possession") ?? "", verified: p.get("verified") === "1", within: Number(p.get("within")) || 0,
    sort: p.get("sort") || "relevance", view: view === "list" || view === "map" ? view : "grid",
  };
}
export function toQuery(f: Partial<Filters>) {
  const p = new URLSearchParams();
  const put = (k: string, v: unknown) => { const s = Array.isArray(v) ? v.join(",") : v === true ? "1" : v ? String(v) : ""; if (s) p.set(k, s); };
  put("purpose", f.purpose); put("category", f.category); put("city", f.city); put("q", f.q); put("min", f.min); put("max", f.max); put("types", f.types); put("builder", f.builders);
  put("bhk", f.bhk); put("amin", f.areaMin); put("amax", f.areaMax); put("furnishing", f.furnishing); put("amenities", f.amenities);
  put("possession", f.possession); put("verified", f.verified); put("within", f.within);
  if (f.sort && f.sort !== "relevance") put("sort", f.sort);
  if (f.view && f.view !== "grid") put("view", f.view);
  return p.toString();
}

const agentActive = (db: DB, id: string) => db.agents.find((a) => a.id === id)?.status === "Active";
/** The single rule for what customers can see. */
export const isPublic = (db: DB, p: Property) => p.status === "Published" && agentActive(db, p.agentId);
export const publicListings = (db: DB) => db.properties.filter((p) => isPublic(db, p));

export function matches(db: DB, p: Property, f: Filters) {
  if (f.purpose !== "All" && p.purpose !== f.purpose) return false;
  if (f.category && p.category !== f.category) return false;
  if (f.city && p.city !== f.city) return false;
  if (f.q) {
    const hay = `${p.title} ${p.building} ${p.locality} ${p.city} ${p.type} ${db.builders.find((b) => b.id === p.builderId)?.name ?? ""} ${p.bhk ? `${p.bhk} bhk` : ""}`.toLowerCase();
    if (!f.q.toLowerCase().split(/[\s,]+/).filter(Boolean).every((w) => hay.includes(w))) return false;
  }
  if (f.min && p.price < f.min) return false;
  if (f.max && p.price > f.max) return false;
  if (f.types.length && !f.types.includes(p.type)) return false;
  if (f.builders.length && !(p.builderId && f.builders.includes(p.builderId))) return false;
  if (f.bhk.length && !f.bhk.some((b) => (b >= 5 ? p.bhk >= 5 : p.bhk === b))) return false;
  if (f.areaMin && p.area < f.areaMin) return false;
  if (f.areaMax && p.area > f.areaMax) return false;
  if (f.furnishing.length && !f.furnishing.includes(p.furnishing)) return false;
  if (!f.amenities.every((a) => p.amenities.includes(a))) return false;
  if (f.possession && p.possession !== f.possession) return false;
  if (f.verified && !p.verified) return false;
  if (f.within && km(db.location, p) > f.within) return false;
  return true;
}

export function searchListings(db: DB, f: Filters) {
  const r = publicListings(db).filter((p) => matches(db, p, f));
  const by: Record<string, (a: Property, b: Property) => number> = {
    relevance: (a, b) => +b.featured - +a.featured || +b.verified - +a.verified || b.views - a.views,
    newest: (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
    "price-asc": (a, b) => a.price - b.price, "price-desc": (a, b) => b.price - a.price,
    "area-desc": (a, b) => b.area - a.area, nearest: (a, b) => km(db.location, a) - km(db.location, b),
  };
  return r.sort(by[f.sort] ?? by.relevance);
}
export const SORTS: [string, string][] = [["relevance", "Recommended"], ["newest", "Newest first"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["area-desc", "Largest first"], ["nearest", "Nearest to you"]];
export const BUY_BUDGETS = [5e6, 1e7, 2e7, 3e7, 5e7, 7.5e7, 1e8, 1.5e8, 2e8];
export const RENT_BUDGETS = [20000, 30000, 50000, 75000, 100000, 200000, 400000, 600000];
export const AMENITIES = ["Lift", "Power backup", "24x7 security", "Covered parking", "Swimming pool", "Gymnasium", "Clubhouse", "Landscaped garden", "Children's play area", "Jogging track", "EV charging", "Concierge", "Indoor games", "Terrace deck", "Water storage", "Visitor parking", "Central air conditioning", "Cafeteria", "Conference room", "Fibre internet", "Fire safety system"];
export const FURNISHING = ["Unfurnished", "Semi-furnished", "Fully furnished"] as const;
