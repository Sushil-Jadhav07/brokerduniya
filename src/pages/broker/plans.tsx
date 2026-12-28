import { Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/bits";
import { DataTable } from "@/components/shared/data-table";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, Select } from "@/components/ui/input";
import { date, inrFull } from "@/lib/format";
import { useDB, useSession } from "@/lib/store";
import { cn } from "@/lib/utils";
import { brokerService } from "@/services/broker";
import { listingAllowance } from "@/services/properties";
import { agentOf } from "@/services/selectors";
import type { Plan } from "@/types";
export default function BrokerPlans() {
  const db = useDB(), { userId } = useSession(), me = agentOf(db, userId)!, room = listingAllowance(db, userId), [pick, setPick] = useState<Plan | null>(null), [method, setMethod] = useState("UPI"), [busy, setBusy] = useState(false);
  function pay() { setBusy(true); setTimeout(() => { brokerService.subscribe(userId, pick!.id, method); setBusy(false); setPick(null); toast.success(`You're on the ${pick!.name} plan`, { description: "Simulated payment. No money moved." }); }, 900); }
  return <><PageHeader title="Subscription plans" body={`You're using ${room.used} of ${room.limit} listing slots.`} />
    <div className="grid gap-4 lg:grid-cols-3">{db.plans.filter((p) => p.active || p.id === me.planId).map((p) => { const on = p.id === me.planId, small = room.used > p.listings; return <section key={p.id} className={cn("flex flex-col rounded-2xl border bg-card p-5 shadow-card", on && "border-primary ring-1 ring-primary")}><div className="flex items-center justify-between"><h2 className="text-lg font-bold">{p.name}</h2>{on ? <Badge tone="dark">Current plan</Badge> : p.popular && <Badge tone="amber">Most chosen</Badge>}</div><p className="mt-3"><span className="text-3xl font-extrabold tracking-tight">{inrFull(p.price)}</span><span className="text-sm text-muted-foreground"> a month</span></p><ul className="mt-5 flex-1 space-y-2.5">{p.features.map((x) => <li key={x} className="flex gap-2 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-ring" />{x}</li>)}</ul><Button className="mt-6" variant={on ? "outline" : "default"} disabled={on || small} onClick={() => setPick(p)}>{on ? "Current plan" : small ? `Too small for ${room.used} listings` : `Choose ${p.name}`}</Button></section>; })}</div>
    <h2 className="mb-3 mt-8 text-lg font-bold">Billing history</h2><DataTable rows={db.transactions.filter((t) => t.agentId === userId)} noun="payment" columns={[{ key: "id", header: "Reference", cell: (t) => <span className="tnum font-semibold">{t.id}</span> }, { key: "d", header: "Date", cell: (t) => date(t.createdAt), sort: (t) => t.createdAt }, { key: "p", header: "Plan", cell: (t) => t.plan }, { key: "m", header: "Method", cell: (t) => t.method }, { key: "a", header: "Amount", cell: (t) => <span className="tnum">{inrFull(t.amount)}</span>, sort: (t) => t.amount }, { key: "s", header: "Status", cell: (t) => <StatusBadge status={t.status} /> }]} />
    <Dialog open={!!pick} onOpenChange={(o) => !o && !busy && setPick(null)}><DialogContent title={`Switch to ${pick?.name}`} description="Simulated checkout. You won't be asked for any payment details."><DialogBody className="space-y-4"><dl className="space-y-2 text-sm"><div className="flex justify-between"><dt>{pick?.name} plan, one month</dt><dd className="tnum font-semibold">{inrFull(pick?.price ?? 0)}</dd></div><div className="flex justify-between text-muted-foreground"><dt>GST (18%)</dt><dd className="tnum">Included</dd></div><div className="flex justify-between border-t pt-2 text-base font-bold"><dt>Total</dt><dd className="tnum">{inrFull(pick?.price ?? 0)}</dd></div></dl><Field label="Demo method"><Select value={method} onChange={(e) => setMethod(e.target.value)}><option>UPI</option><option>Card</option><option>Net banking</option></Select></Field></DialogBody><DialogFooter><Button variant="outline" disabled={busy} onClick={() => setPick(null)}>Cancel</Button><Button disabled={busy} onClick={pay}>{busy ? "Processing…" : "Simulate payment"}</Button></DialogFooter></DialogContent></Dialog></>;
}
