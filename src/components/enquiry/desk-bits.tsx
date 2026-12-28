import { CalendarCheck, Lock, MapPin } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { DateTile, MeetingAnswer } from "@/components/enquiry/tracker";
import { Avatar } from "@/components/ui/avatar";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, Textarea } from "@/components/ui/input";
import { Photo } from "@/components/shared/photo";
import { ago, time12 } from "@/lib/format";
import { useDB } from "@/lib/store";
import { cn } from "@/lib/utils";
import { enquiryService } from "@/services/enquiries";
import { agentOf, enquirySubject } from "@/services/selectors";
import type { Enquiry, Meeting } from "@/types";

/** Everything that happened on one enquiry. Staff see private notes too. */
export function UpdateLog({ e }: { e: Enquiry }) {
  return <ol className="space-y-3">{e.updates.toReversed().map((u) => <li key={u.id} className="flex gap-3 text-sm"><span className={cn("mt-1.5 size-2 shrink-0 rounded-full", u.audience === "staff" ? "bg-primary" : "bg-sun")} /><span className="min-w-0">{u.by === "customer" && <strong>{e.name}: </strong>}{u.text}<span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">{ago(u.createdAt)}{u.audience === "staff" && <span className="inline-flex items-center gap-1 font-medium text-primary"><Lock className="size-3" />Staff only</span>}</span></span></li>)}</ol>;
}
export function SubjectRow({ e }: { e: Enquiry }) {
  const s = enquirySubject(useDB(), e), inner = <><Photo src={s.image} alt="" className="h-16 w-20 shrink-0 rounded-xl" sizes="80px" /><span className="min-w-0"><span className="line-clamp-1 font-bold">{s.title}</span><span className="block truncate text-[13px] text-muted-foreground">{s.place}</span><span className="block text-sm font-semibold">{s.price}</span></span></>;
  const box = "flex items-center gap-3 rounded-2xl border p-2.5";
  return e.propertyId ? <Link to={s.href} className={cn(box, "hover:border-primary/40")}>{inner}</Link> : <div className={box}>{inner}</div>;
}
export const KIND: Record<Enquiry["kind"], string> = { Buy: "Wants to buy", Rent: "Wants to rent", Sell: "Wants to sell", Project: "New project", Requirement: "Requirement" };
export const KindBadge = ({ e }: { e: Enquiry }) => <Badge tone={e.kind === "Sell" ? "amber" : "violet"}>{e.kind === "Sell" && e.sell?.purpose === "Rent out" ? "Wants to rent out" : KIND[e.kind]}</Badge>;

export function OutcomeDialog({ m, by, onClose }: { m: Meeting | null; by: "admin" | "broker"; onClose: () => void }) {
  const [text, setText] = useState(""), close = () => { setText(""); onClose(); };
  return <Dialog open={!!m} onOpenChange={(o) => !o && close()}><DialogContent title="How did the meeting go?" description="Only staff see this note."><form onSubmit={(x) => { x.preventDefault(); enquiryService.complete(m!.id, by, text.trim()); toast.success("Meeting marked as done"); close(); }}><DialogBody><Field label="Outcome" optional><Textarea autoFocus value={text} onChange={(x) => setText(x.target.value)} maxLength={400} placeholder="Client liked the home and wants a second visit." /></Field></DialogBody><DialogFooter><Button variant="ghost" onClick={close}>Cancel</Button><Button type="submit">Mark as done</Button></DialogFooter></form></DialogContent></Dialog>;
}
/** One meeting, for the broker or the admin. */
export function MeetingCard({ m, by, onDone, bare }: { m: Meeting; by: "admin" | "broker"; onDone?: () => void; bare?: boolean }) {
  const db = useDB(), e = db.enquiries.find((x) => x.id === m.enquiryId); if (!e) return null;
  const s = enquirySubject(db, e), b = agentOf(db, m.agentId), live = ["Scheduled", "Confirmed", "Change requested"].includes(m.status), href = by === "admin" ? `/admin/enquiries?id=${e.id}` : `/broker/clients?id=${e.id}`;
  return (
    <article className={cn("flex flex-col gap-4 p-4 md:p-5", !bare && "rounded-2xl border bg-card shadow-card")}>
      <div className="flex gap-4"><DateTile date={m.date} /><div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-2 text-lg font-bold">{time12(m.time)}<StatusBadge status={m.status} /></p><p className="truncate text-sm font-semibold">{m.mode}: {s.title}</p><p className="flex items-start gap-1 text-[13px] text-muted-foreground"><MapPin className="mt-0.5 size-3.5 shrink-0" />{m.place}</p></div></div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm"><span className="flex items-center gap-2"><Avatar name={e.name} className="size-7 text-[11px]" />{e.name}</span>{by === "admin" && b && <span className="flex items-center gap-2"><Avatar name={b.name} photo={b.photo} className="size-7 text-[11px]" />{b.name}, broker</span>}</div>
      {m.note && <p className="text-[13px] text-muted-foreground">{m.note}</p>}
      <div className="mt-auto flex flex-wrap gap-2"><Button asChild size="sm" variant="outline"><Link to={href}>Open {e.ref}</Link></Button>{live && m.status !== "Change requested" && onDone && <Button size="sm" onClick={onDone}><CalendarCheck />Mark as done</Button>}{by === "broker" && live && <MeetingAnswer key={m.status + m.date + m.time} m={m} by="broker" />}</div>
    </article>
  );
}
