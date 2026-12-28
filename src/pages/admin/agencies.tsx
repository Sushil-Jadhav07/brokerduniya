import { CircleCheck, CircleSlash, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/bits";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/input";
import { useDB } from "@/lib/store";
import { adminService } from "@/services/admin";
export default function Page() {
  const db = useDB(), [open, setOpen] = useState(false), [name, setName] = useState(""), [city, setCity] = useState("Mumbai"), [err, setErr] = useState(""), team = (id: string) => db.agents.filter((a) => a.agencyId === id);
  return <><PageHeader title="Agencies" body="Suspended agencies can't take new broker registrations."><Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button><Plus />Add agency</Button></DialogTrigger><DialogContent title="Add agency"><form className="flex min-h-0 flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); if (name.trim().length < 3) return setErr("Enter the agency name."); if (db.agencies.some((g) => g.name.toLowerCase() === name.trim().toLowerCase())) return setErr("That agency already exists."); adminService.addAgency(name.trim(), city); setOpen(false); setName(""); setErr(""); toast.success("Agency added"); }}><DialogBody className="space-y-4"><Field label="Agency name" error={err}><Input value={name} onChange={(e) => setName(e.target.value)} /></Field><Field label="City"><Select value={city} onChange={(e) => setCity(e.target.value)}>{db.cities.map((c) => <option key={c.name}>{c.name}</option>)}</Select></Field></DialogBody><DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit">Add agency</Button></DialogFooter></form></DialogContent></Dialog></PageHeader>
    <DataTable rows={db.agencies} noun="agency" search={(g) => `${g.name} ${g.city}`} searchLabel="Search agencies" columns={[{ key: "n", header: "Agency", sort: (g) => g.name, cell: (g) => <span><span className="block font-semibold">{g.name}</span><span className="block text-[13px] text-muted-foreground">Since {g.founded}</span></span> }, { key: "c", header: "City", cell: (g) => g.city }, { key: "b", header: "Brokers", sort: (g) => team(g.id).length, cell: (g) => team(g.id).map((a) => a.name).join(", ") || "None yet" }, { key: "l", header: "Live listings", cell: (g) => db.properties.filter((p) => p.status === "Published" && team(g.id).some((a) => a.id === p.agentId)).length }, { key: "s", header: "Status", cell: (g) => <StatusBadge status={g.status} /> }]}
      actions={(g) => [g.status === "Active" ? { label: "Suspend", icon: CircleSlash, danger: true, onSelect: () => { adminService.setAccountStatus("agencies", g.id, "Suspended"); toast(`${g.name} suspended`); }, confirm: { title: `Suspend ${g.name}?`, body: "New brokers can't register under this agency.", action: "Suspend" } } : { label: "Activate", icon: CircleCheck, onSelect: () => { adminService.setAccountStatus("agencies", g.id, "Active"); toast.success(`${g.name} reactivated`); } }]} /></>;
}
