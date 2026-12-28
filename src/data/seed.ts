import type { DB } from "@/types";
import agencies from "./agencies.json";
import agents from "./agents.json";
import analytics from "./analytics.json";
import builders from "./builders.json";
import categories from "./categories.json";
import cities from "./cities.json";
import content from "./content.json";
import customers from "./customers.json";
import enquiries from "./enquiries.json";
import locations from "./locations.json";
import meetings from "./meetings.json";
import notifications from "./notifications.json";
import plans from "./plans.json";
import projects from "./projects.json";
import properties from "./properties.json";
import reports from "./reports.json";
import transactions from "./transactions.json";

export const DB_VERSION = 10;

/** Dates in the JSON are relative ("3 days ago") so the demo always looks current. */
export function createSeed(now = Date.now()): DB {
  const mins = (m: number) => new Date(now - m * 60_000).toISOString();
  const days = (d: number) => mins(d * 1440);
  const day = (offset: number) => localDate(new Date(now + offset * 86_400_000));
  const seed = {
    version: DB_VERSION,
    properties: properties.map(({ daysAgo, ...p }) => ({ ...p, createdAt: days(daysAgo) })),
    agents: agents.map(({ joinedDaysAgo, reviews, ...a }) => ({
      ...a, createdAt: days(joinedDaysAgo), reviews: reviews.map(({ daysAgo, ...r }) => ({ ...r, createdAt: days(daysAgo) })),
    })),
    agencies,
    customers: customers.map(({ joinedDaysAgo, ...c }) => ({ ...c, createdAt: days(joinedDaysAgo) })),
    projects,
    builders,
    enquiries: enquiries.map(({ minsAgo, updates, ...e }) => ({ ...e, createdAt: mins(minsAgo), updates: updates.map(({ minsAgo: m, ...u }) => ({ ...u, createdAt: mins(m) })) })),
    meetings: meetings.map(({ inDays, ...m }) => ({ ...m, date: day(inDays), createdAt: days(Math.abs(inDays) + 2) })),
    plans,
    transactions: transactions.map(({ daysAgo, ...t }) => ({ ...t, createdAt: days(daysAgo) })),
    reports: reports.map(({ minsAgo, ...r }) => ({ ...r, createdAt: mins(minsAgo) })),
    notifications: notifications.map(({ minsAgo, ...n }) => ({ ...n, createdAt: mins(minsAgo) })),
    localities: locations, cities, types: categories, content,
    settings: { contactShield: true, showBuilders: true, ownerPublishing: false, autoVerifyListings: true },
    analytics,
    saved: { c1: ["p12", "p3", "p26"] }, recent: { c1: ["p1", "p3", "p17", "p21"] }, compare: {},
    savedSearches: [
      { id: "ss1", userId: "c1", name: "3 BHK to buy in Bandra West", query: "purpose=Buy&city=Mumbai&q=Bandra+West&bhk=3", alerts: true, createdAt: days(6) },
      { id: "ss2", userId: "c1", name: "Rentals in Mumbai under ₹1 L", query: "purpose=Rent&city=Mumbai&max=100000", alerts: false, createdAt: days(11) },
    ],
    location: { label: "Bandra West, Mumbai", city: "Mumbai", locality: "Bandra West", lat: 19.06, lng: 72.83, source: "simulated" },
    prefs: {},
  };
  return seed as unknown as DB;
}

export function localDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
