import { CircleCheck, CircleSlash } from "lucide-react";
import { toast } from "sonner";
import { PersonCell } from "@/components/dashboard/admin-bits";
import { PageHeader } from "@/components/shared/bits";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { date } from "@/lib/format";
import { useDB } from "@/lib/store";
import { adminService } from "@/services/admin";
export default function Page() {
  const db = useDB(), n = (id: string, k: "enquiries" | "meetings") => db[k].filter((x) => x.customerId === id).length;
  return <><PageHeader title="Customers" body="Suspended customers can't send enquiries." /><DataTable rows={db.customers} noun="customer" pageSize={10} search={(c) => `${c.name} ${c.city}`} searchLabel="Search customers" filters={[{ key: "s", label: "Status", options: ["Active", "Suspended"], value: (c) => c.status }, { key: "c", label: "City", options: db.cities.map((c) => c.name), value: (c) => c.city }]}
    columns={[{ key: "n", header: "Customer", sort: (c) => c.name, cell: (c) => <PersonCell name={c.name} sub={c.city} /> }, { key: "i", header: "Interest", cell: (c) => c.intent }, { key: "e", header: "Enquiries", sort: (c) => n(c.id, "enquiries"), cell: (c) => n(c.id, "enquiries") }, { key: "v", header: "Meetings", sort: (c) => n(c.id, "meetings"), cell: (c) => n(c.id, "meetings") }, { key: "j", header: "Joined", sort: (c) => c.createdAt, cell: (c) => date(c.createdAt) }, { key: "s", header: "Status", cell: (c) => <StatusBadge status={c.status} /> }]}
    actions={(c) => [c.status === "Active" ? { label: "Suspend", icon: CircleSlash, danger: true, onSelect: () => { adminService.setAccountStatus("customers", c.id, "Suspended"); toast(`${c.name} suspended`); }, confirm: { title: `Suspend ${c.name}?`, body: "They can browse but can't send enquiries until you reactivate them.", action: "Suspend" } } : { label: "Activate", icon: CircleCheck, onSelect: () => { adminService.setAccountStatus("customers", c.id, "Active"); toast.success(`${c.name} reactivated`); } }]} /></>;
}
