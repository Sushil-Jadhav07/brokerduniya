import { useNavigate } from "react-router";
import { BadgeCheck, CircleCheck, CircleSlash, Eye } from "lucide-react";
import { toast } from "sonner";
import { PersonCell } from "@/components/dashboard/admin-bits";
import { PageHeader, Rating } from "@/components/shared/bits";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { useDB } from "@/lib/store";
import { adminService } from "@/services/admin";
import { agencyOf, planOf } from "@/services/selectors";
export default function Page() {
  const db = useDB(), navigate = useNavigate(), n = (id: string) => db.properties.filter((p) => p.agentId === id && p.status === "Published").length;
  return <><PageHeader title="Brokers" body="Suspending a broker hides their listings from customers." /><DataTable rows={db.agents} noun="broker" pageSize={10} search={(a) => `${a.name} ${agencyOf(db, a.agencyId)?.name}`} searchLabel="Search brokers" filters={[{ key: "v", label: "Verification", options: ["Verified", "Pending", "Rejected"], value: (a) => a.verification }, { key: "s", label: "Status", options: ["Active", "Suspended"], value: (a) => a.status }]}
    columns={[{ key: "n", header: "Broker", sort: (a) => a.name, cell: (a) => <PersonCell name={a.name} photo={a.photo} sub={agencyOf(db, a.agencyId)?.name} /> }, { key: "l", header: "Live listings", sort: (a) => n(a.id), cell: (a) => n(a.id) }, { key: "p", header: "Plan", cell: (a) => planOf(db, a.planId)?.name ?? "None" }, { key: "r", header: "Rating", sort: (a) => a.rating, cell: (a) => <Rating value={a.rating} /> }, { key: "v", header: "Verification", cell: (a) => <StatusBadge status={a.verification} /> }, { key: "s", header: "Status", cell: (a) => <StatusBadge status={a.status} /> }]}
    actions={(a) => [{ label: "View profile", icon: Eye, onSelect: () => navigate(`/admin/brokers/${a.id}`) }, ...(a.verification !== "Verified" ? [{ label: "Review verification", icon: BadgeCheck, onSelect: () => navigate("/admin/verification") }] : []), a.status === "Active" ? { label: "Suspend", icon: CircleSlash, danger: true, onSelect: () => { adminService.setAccountStatus("agents", a.id, "Suspended"); toast(`${a.name} suspended`); }, confirm: { title: `Suspend ${a.name}?`, body: `${n(a.id)} live listings will be hidden from customers.`, action: "Suspend" } } : { label: "Activate", icon: CircleCheck, onSelect: () => { adminService.setAccountStatus("agents", a.id, "Active"); toast.success(`${a.name} reactivated`); } }]} /></>;
}
