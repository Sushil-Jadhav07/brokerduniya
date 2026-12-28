import { Link, useNavigate, useSearchParams } from "react-router";
import { Ban, CheckCheck, CirclePlus, Eye, Pencil, RotateCcw, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/bits";
import { DataTable, type RowAction } from "@/components/shared/data-table";
import { Photo } from "@/components/shared/photo";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ago, num, priceLabel } from "@/lib/format";
import { useDB, useSession } from "@/lib/store";
import { listingAllowance, propertyService } from "@/services/properties";
import { agentOf } from "@/services/selectors";
import type { Property } from "@/types";
const STATUSES = ["Draft", "Pending Approval", "Published", "Rejected", "Sold", "Rented", "Inactive"];
export default function MyProperties() {
  const db = useDB(), { userId } = useSession(), navigate = useNavigate(), status = useSearchParams()[0].get("status") ?? "", me = agentOf(db, userId)!, room = listingAllowance(db, userId), rows = db.properties.filter((p) => p.agentId === userId);
  function submit(p: Property) { if (me.verification !== "Verified") return toast.error("Submitting opens once the admin verifies your account."); if (room.used >= room.limit) return toast.error(`Your plan allows ${room.limit} listings.`, { action: { label: "See plans", onClick: () => navigate("/broker/plans") } }); if (!p.images.length) return toast.error("Add at least one photo before submitting."); propertyService.submit(p.id); toast.success("Submitted for approval"); }
  const actions = (p: Property): RowAction[] => [
    { label: "Preview", icon: Eye, onSelect: () => navigate(`/broker/properties/${p.id}/preview`) }, { label: "Edit", icon: Pencil, onSelect: () => navigate(`/broker/properties/${p.id}/edit`) },
    ...(["Draft", "Rejected", "Inactive"].includes(p.status) ? [{ label: "Submit for approval", icon: Send, onSelect: () => submit(p) }] : []),
    ...(p.status === "Published" ? [{ label: p.purpose === "Buy" ? "Mark as sold" : "Mark as rented", icon: CheckCheck, onSelect: () => { propertyService.setStatus(p.id, p.purpose === "Buy" ? "Sold" : "Rented"); toast.success("Listing closed and removed from search"); }, confirm: { title: p.purpose === "Buy" ? "Mark as sold?" : "Mark as rented?", body: "Customers will no longer find it in search.", action: p.purpose === "Buy" ? "Mark as sold" : "Mark as rented" } }, { label: "Deactivate", icon: Ban, onSelect: () => { propertyService.setStatus(p.id, "Inactive"); toast("Listing deactivated"); }, confirm: { title: "Deactivate this listing?", body: "It leaves search now. You can submit it again later.", action: "Deactivate" } }] : []),
    ...(p.status === "Pending Approval" ? [{ label: "Withdraw to draft", icon: RotateCcw, onSelect: () => { propertyService.setStatus(p.id, "Draft"); toast("Moved back to drafts"); } }] : []),
    { label: "Delete", icon: Trash2, danger: true, onSelect: () => { propertyService.remove(p.id); toast("Listing deleted"); }, confirm: { title: "Delete this listing?", body: `"${p.title}" will be removed from the demo. This can't be undone.`, action: "Delete" } },
  ];
  return <><PageHeader title="My properties" body={`${room.used} of ${room.limit} listing slots used.`}><Button asChild><Link to="/broker/properties/new"><CirclePlus />Add property</Link></Button></PageHeader>
    <DataTable key={status} rows={rows} noun="listing" search={(p) => `${p.title} ${p.building} ${p.locality} ${p.city}`} searchLabel="Search listings" filters={[{ key: "status", label: "Status", options: STATUSES, value: (p) => p.status, initial: status }, { key: "purpose", label: "Purpose", options: ["Buy", "Rent"], value: (p) => p.purpose }]} actions={actions} empty={{ title: "No listings yet", body: "Add your first property and submit it for approval.", action: <Button asChild><Link to="/broker/properties/new">Add property</Link></Button> }}
      columns={[{ key: "title", header: "Property", sort: (p) => p.title, cell: (p) => <Link to={`/broker/properties/${p.id}/preview`} className="flex items-center gap-3"><Photo src={p.images[0]} alt="" className="h-12 w-16 shrink-0 rounded-md" sizes="64px" /><span className="min-w-0"><span className="line-clamp-1 font-semibold hover:underline">{p.title}</span><span className="block text-[13px] text-muted-foreground">{p.locality}, {p.city}</span></span></Link> }, { key: "price", header: "Price", sort: (p) => p.price, cell: (p) => <span className="tnum whitespace-nowrap font-semibold">{priceLabel(p)}</span> }, { key: "status", header: "Status", sort: (p) => p.status, cell: (p) => <span title={p.rejectionReason ?? undefined}><StatusBadge status={p.status} /></span> }, { key: "views", header: "Views", sort: (p) => p.views, cell: (p) => <span className="tnum">{num(p.views)}</span>, className: "hidden xl:table-cell" }, { key: "enq", header: "Enquiries", sort: (p) => p.enquiries, cell: (p) => <span className="tnum">{p.enquiries}</span> }, { key: "date", header: "Updated", sort: (p) => p.createdAt, cell: (p) => <span className="whitespace-nowrap">{ago(p.createdAt)}</span>, className: "hidden xl:table-cell" }]} /></>;
}
