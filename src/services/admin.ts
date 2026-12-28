import { store } from "@/lib/store";
import { uid } from "@/lib/utils";
import { notify } from "./notifications";
import type { AccountStatus, Category, ContentPage, Plan, Region, Settings, SiteContent } from "@/types";

type Accounts = "customers" | "agents" | "agencies";
export const adminService = {
  setAccountStatus: (kind: Accounts, id: string, status: AccountStatus) => store.update((d) => {
    const x = (d[kind] as { id: string; status: AccountStatus }[]).find((a) => a.id === id); if (x) x.status = status;
    if (kind !== "agencies") notify(d, id, "account", status === "Active" ? "Account reactivated" : "Account suspended", status === "Active" ? "You have full access again." : "Contact support to review the decision.", "/info/help");
  }),
  verifyBroker: (id: string, ok: boolean, reason = "") => store.update((d) => {
    d.agents.find((a) => a.id === id)!.verification = ok ? "Verified" : "Rejected";
    notify(d, id, "account", ok ? "You are verified" : "Verification not approved", ok ? "You can now submit listings for approval." : reason, "/broker/settings");
  }),
  addAgency: (name: string, city: string) => store.update((d) => { d.agencies.push({ id: uid("g"), name, city, founded: new Date().getFullYear(), about: "", status: "Active" }); }),
  savePlan: (plan: Plan) => store.update((d) => { const i = d.plans.findIndex((p) => p.id === plan.id); if (i >= 0) d.plans[i] = plan; else d.plans.push(plan); }),
  refund: (id: string) => store.update((d) => { d.transactions.find((t) => t.id === id)!.status = "Refunded"; }),
  resolveReport: (id: string, status: "Resolved" | "Dismissed", resolution: string) => store.update((d) => { Object.assign(d.reports.find((r) => r.id === id)!, { status, resolution }); }),
  addBuilder: (name: string, image: string) => store.update((d) => { d.builders.unshift({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, image, active: true }); }),
  setBuilderImage: (id: string, image: string) => store.update((d) => { d.builders.find((x) => x.id === id)!.image = image; }),
  toggleBuilder: (id: string) => store.update((d) => { const b = d.builders.find((x) => x.id === id)!; b.active = !b.active; }),
  addType: (name: string, group: Category) => store.update((d) => { d.types.push({ id: uid("t"), name, group, active: true }); }),
  toggleType: (id: string) => store.update((d) => { const t = d.types.find((x) => x.id === id)!; t.active = !t.active; }),
  addLocality: (name: string, city: string, region: Region, lat: number, lng: number) => store.update((d) => { d.localities.push({ id: uid("l"), name, city, region, lat, lng, active: true }); }),
  toggleLocality: (id: string) => store.update((d) => { const l = d.localities.find((x) => x.id === id)!; l.active = !l.active; }),
  toggleProject: (id: string) => store.update((d) => { const p = d.projects.find((x) => x.id === id)!; p.active = !p.active; }),
  saveContent: (patch: Partial<SiteContent>) => store.update((d) => { Object.assign(d.content, patch); }),
  savePage: (page: ContentPage) => store.update((d) => { const i = d.content.pages.findIndex((p) => p.slug === page.slug); if (i >= 0) d.content.pages[i] = page; }),
  saveSettings: (patch: Partial<Settings>) => store.update((d) => { Object.assign(d.settings, patch); }),
};
