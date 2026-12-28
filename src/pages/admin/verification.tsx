import { BadgeCheck, FileCheck2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ReasonDialog } from "@/components/dashboard/admin-bits";
import { EmptyState, PageHeader, Panel } from "@/components/shared/bits";
import { DataTable } from "@/components/shared/data-table";
import { Photo } from "@/components/shared/photo";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { agoInline, plural } from "@/lib/format";
import { useDB } from "@/lib/store";
import { adminService } from "@/services/admin";
import { agencyOf } from "@/services/selectors";
export default function Page() {
  const db = useDB(), [bad, setBad] = useState<string | null>(null), wait = db.agents.filter((a) => a.verification === "Pending");
  return <><PageHeader title="Broker verification" body="Check who they are before they can submit listings. Documents are simulated." />
    {wait.length ? <div className="grid gap-4 lg:grid-cols-2">{wait.map((a) => <Panel key={a.id} className="p-5"><div className="flex gap-4"><Photo src={a.photo} alt={a.name} className="size-24 shrink-0 rounded-xl" sizes="96px" /><div className="min-w-0"><h2 className="text-lg font-bold">{a.name}</h2><p className="text-sm text-muted-foreground">{agencyOf(db, a.agencyId)?.name}, {a.cities.join(" and ")}</p><p className="mt-1.5 text-sm">{plural(a.experience, "year")} of experience in {a.specialisations.join(" and ").toLowerCase()}</p><p className="mt-1 text-[13px] text-muted-foreground">Applied {agoInline(a.createdAt)}</p></div></div><ul className="mt-4 space-y-2 border-t pt-4 text-sm">{["Agent registration certificate", "Government photo ID", "Agency authorisation letter"].map((d) => <li key={d} className="flex items-center gap-2"><FileCheck2 className="size-4 text-ring" />{d}<span className="ml-auto text-[13px] text-muted-foreground">Sample file received</span></li>)}</ul><div className="mt-5 flex gap-2"><Button onClick={() => { adminService.verifyBroker(a.id, true); toast.success(`${a.name} verified`); }}><BadgeCheck />Approve</Button><Button variant="outline" onClick={() => setBad(a.id)}>Reject</Button></div></Panel>)}</div> : <EmptyState icon={BadgeCheck} title="No brokers waiting" body="New registrations land here for review." />}
    <h2 className="mb-3 mt-8 text-lg font-bold">Decided</h2><DataTable rows={db.agents.filter((a) => a.verification !== "Pending")} noun="broker" columns={[{ key: "n", header: "Broker", cell: (a) => <strong>{a.name}</strong>, sort: (a) => a.name }, { key: "g", header: "Agency", cell: (a) => agencyOf(db, a.agencyId)?.name }, { key: "v", header: "Decision", cell: (a) => <StatusBadge status={a.verification} /> }]} actions={(a) => [a.verification === "Verified" ? { label: "Revoke verification", danger: true, onSelect: () => { adminService.verifyBroker(a.id, false, "Verification was withdrawn by the admin."); toast("Verification revoked"); }, confirm: { title: `Revoke ${a.name}'s verification?`, body: "They can't submit new listings until approved again.", action: "Revoke" } } : { label: "Approve", onSelect: () => { adminService.verifyBroker(a.id, true); toast.success(`${a.name} verified`); } }]} />
    <ReasonDialog open={!!bad} onClose={() => setBad(null)} title="Reject this broker?" action="Reject broker" presets={["The registration certificate is expired.", "The ID doesn't match the profile name.", "The agency couldn't confirm this agent."]} onSubmit={(r) => { adminService.verifyBroker(bad!, false, r); toast("Broker rejected"); }} /></>;
}
