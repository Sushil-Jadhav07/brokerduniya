import { useNavigate, useSearchParams } from "react-router";
import { Ban, BadgeCheck, Eye, Star, Trash2, Undo2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { LISTING_REASONS, PropertyCell, ReasonDialog } from "@/components/dashboard/admin-bits";
import { PageHeader } from "@/components/shared/bits";
import { DataTable, type RowAction } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { num, priceLabel } from "@/lib/format";
import { useDB } from "@/lib/store";
import { propertyService as svc } from "@/services/properties";
import { agentOf } from "@/services/selectors";
import type { Property } from "@/types";
export default function Page() {
  const db = useDB(), navigate = useNavigate(), status = useSearchParams()[0].get("status") ?? "", [bad, setBad] = useState<string | null>(null);
  const actions = (p: Property): RowAction[] => [{ label: p.status === "Pending Approval" ? "Review" : "View listing", icon: Eye, onSelect: () => navigate(p.status === "Pending Approval" ? `/admin/approvals?id=${p.id}` : `/properties/${p.id}`) }, ...(p.status === "Published" ? [{ label: p.featured ? "Remove from featured" : "Feature listing", icon: Star, onSelect: () => { svc.setFeatured(p.id, !p.featured); toast(p.featured ? "Removed from featured" : "Listing featured"); } }, { label: p.verified ? "Remove verified badge" : "Mark as verified", icon: BadgeCheck, onSelect: () => { svc.setVerified(p.id, !p.verified); toast(p.verified ? "Badge removed" : "Marked as verified"); } }, { label: "Take down with reason", icon: Undo2, onSelect: () => setBad(p.id) }, { label: "Deactivate", icon: Ban, onSelect: () => { svc.setStatus(p.id, "Inactive"); toast("Listing deactivated"); }, confirm: { title: "Deactivate this listing?", body: "Customers can't find it until the broker resubmits it.", action: "Deactivate" } }] : []), { label: "Delete", icon: Trash2, danger: true, onSelect: () => { svc.remove(p.id); toast("Listing deleted"); }, confirm: { title: "Delete this listing?", body: `"${p.title}" will be removed from the demo.`, action: "Delete" } }];
  return <><PageHeader title="Properties" body="Every listing across all brokers and statuses." /><DataTable key={status} rows={db.properties} noun="listing" pageSize={10} search={(p) => `${p.title} ${p.building} ${p.locality} ${p.city} ${agentOf(db, p.agentId)?.name}`} searchLabel="Search listing or broker" filters={[{ key: "s", label: "Status", options: ["Draft", "Pending Approval", "Published", "Rejected", "Sold", "Rented", "Inactive"], value: (p) => p.status, initial: status }, { key: "c", label: "City", options: db.cities.map((c) => c.name), value: (p) => p.city }]} actions={actions}
    columns={[{ key: "p", header: "Property", sort: (p) => p.title, cell: (p) => <PropertyCell p={p} /> }, { key: "a", header: "Broker", sort: (p) => agentOf(db, p.agentId)?.name ?? "", cell: (p) => agentOf(db, p.agentId)?.name }, { key: "pr", header: "Price", sort: (p) => p.price, cell: (p) => <span className="whitespace-nowrap font-semibold">{priceLabel(p)}</span> }, { key: "v", header: "Views", sort: (p) => p.views, cell: (p) => num(p.views) }, { key: "s", header: "Status", sort: (p) => p.status, cell: (p) => <StatusBadge status={p.status} /> }]} /><ReasonDialog open={!!bad} onClose={() => setBad(null)} title="Take this listing down?" action="Take down" presets={LISTING_REASONS} onSubmit={(r) => { svc.reject(bad!, r); toast("Listing taken down"); }} /></>;
}
