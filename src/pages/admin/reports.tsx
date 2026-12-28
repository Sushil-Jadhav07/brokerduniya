import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/bits";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, Textarea } from "@/components/ui/input";
import { ago, agoInline } from "@/lib/format";
import { useDB } from "@/lib/store";
import { adminService } from "@/services/admin";
import { propertyService } from "@/services/properties";
import { subjectOf } from "@/services/selectors";
export default function Page() {
  const db = useDB(), [id, setId] = useState<string | null>(null), [note, setNote] = useState(""), r = db.reports.find((x) => x.id === id), p = db.properties.find((x) => x.id === r?.propertyId);
  const about = (x: (typeof db.reports)[number]) => subjectOf(db, x.propertyId).title, close = () => { setId(null); setNote(""); }, decide = (s: "Resolved" | "Dismissed", text: string) => { adminService.resolveReport(r!.id, s, note.trim() || text); toast.success(s === "Resolved" ? "Report resolved" : "Report dismissed"); close(); };
  return <><PageHeader title="Listing reports" body="Listings that customers flagged." /><DataTable rows={db.reports} noun="report" search={(x) => `${x.reason} ${about(x)}`} searchLabel="Search reports" filters={[{ key: "s", label: "Status", options: ["Open", "Resolved", "Dismissed"], value: (x) => x.status }]} columns={[{ key: "r", header: "Reason", cell: (x) => <span><span className="block font-semibold">{x.reason}</span><span className="line-clamp-1 text-[13px] text-muted-foreground">{x.details || "No extra detail"}</span></span> }, { key: "a", header: "Listing", cell: about }, { key: "d", header: "Received", sort: (x) => x.createdAt, cell: (x) => ago(x.createdAt) }, { key: "s", header: "Status", cell: (x) => <StatusBadge status={x.status} /> }, { key: "v", header: "Decision", cell: (x) => <Button size="sm" variant="outline" onClick={() => setId(x.id)}>{x.status === "Open" ? "Review" : "View"}</Button> }]} />
    <Dialog open={!!r} onOpenChange={(o) => !o && close()}><DialogContent title={r?.reason ?? "Report"} description={r && `Reported by a customer, ${agoInline(r.createdAt)}`}><DialogBody className="space-y-4">{r?.details && <p className="text-sm">“{r.details}”</p>}{p && <div className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm"><span className="font-semibold">{p.title}</span><StatusBadge status={p.status} /></div>}
      {r?.status === "Open" ? <Field label="Decision note" optional><Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} /></Field> : <p className="rounded-lg bg-accent px-4 py-3 text-sm"><strong>{r?.status}:</strong> {r?.resolution}</p>}</DialogBody>
      {r?.status === "Open" && <DialogFooter><Button variant="ghost" onClick={() => decide("Dismissed", "No rule was broken.")}>Dismiss</Button>{p?.status === "Published" && <Button variant="destructive" onClick={() => { propertyService.reject(p.id, `Reported: ${r.reason}.`); decide("Resolved", "Listing taken down."); }}>Take listing down</Button>}<Button onClick={() => decide("Resolved", "Reviewed and a warning was sent.")}>Resolve with warning</Button></DialogFooter>}</DialogContent></Dialog></>;
}
