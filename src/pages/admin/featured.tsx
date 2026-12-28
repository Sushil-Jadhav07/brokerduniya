import { toast } from "sonner";
import { PropertyCell } from "@/components/dashboard/admin-bits";
import { PageHeader, StatStrip } from "@/components/shared/bits";
import { DataTable } from "@/components/shared/data-table";
import { Switch } from "@/components/ui/controls";
import { num } from "@/lib/format";
import { useDB } from "@/lib/store";
import { propertyService } from "@/services/properties";
import { agentOf, planOf } from "@/services/selectors";
import type { Property } from "@/types";
export default function Page() {
  const db = useDB(), live = db.properties.filter((p) => p.status === "Published"), on = live.filter((p) => p.featured), used = (id: string) => on.filter((p) => p.agentId === id).length, limit = (id: string) => planOf(db, agentOf(db, id)?.planId ?? null)?.featured ?? 0;
  const flip = (p: Property, v: boolean) => { if (v && used(p.agentId) >= limit(p.agentId)) toast.warning(`${agentOf(db, p.agentId)?.name} is over their plan's ${limit(p.agentId)} featured slots. Featured anyway.`); else toast.success(v ? "Listing featured" : "Removed from featured"); propertyService.setFeatured(p.id, v); };
  return <><PageHeader title="Featured listings" body="Featured homes appear first in search and on the homepage." /><StatStrip items={[{ label: "Featured now", value: on.length }, { label: "Views on featured", value: on.reduce((n, p) => n + p.views, 0) }, { label: "Live listings", value: live.length }]} /><div className="mt-5"><DataTable rows={[...live].sort((a, b) => +b.featured - +a.featured)} noun="listing" pageSize={10} search={(p) => `${p.title} ${p.city} ${agentOf(db, p.agentId)?.name}`} searchLabel="Search live listings" filters={[{ key: "f", label: "Placement", options: ["Featured", "Standard"], value: (p) => (p.featured ? "Featured" : "Standard") }]} columns={[{ key: "p", header: "Property", cell: (p) => <PropertyCell p={p} />, sort: (p) => p.title }, { key: "a", header: "Broker", cell: (p) => <span>{agentOf(db, p.agentId)?.name}<span className="block text-[13px] text-muted-foreground">{used(p.agentId)} of {limit(p.agentId)} slots</span></span> }, { key: "v", header: "Views", sort: (p) => p.views, cell: (p) => num(p.views) }, { key: "f", header: "Featured", cell: (p) => <Switch aria-label={`Feature ${p.title}`} checked={p.featured} onCheckedChange={(v) => flip(p, v)} /> }]} /></div></>;
}
