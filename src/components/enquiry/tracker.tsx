import { CalendarCheck, Check, ChevronDown, CircleX, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Photo } from "@/components/shared/photo";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Textarea } from "@/components/ui/input";
import { ago, dayLabel, time12 } from "@/lib/format";
import { useDB } from "@/lib/store";
import { cn } from "@/lib/utils";
import { enquiryService, isOpen, meetingFor, STAGES } from "@/services/enquiries";
import { enquirySubject } from "@/services/selectors";
import type { Enquiry, Meeting } from "@/types";

const LABEL: Record<(typeof STAGES)[number], string> = { New: "Received", "In review": "Under review", "Broker assigned": "Broker matched", "Meeting set": "Meeting set", Completed: "Meeting done" };

/** Five-step progress. Horizontal when there is room, vertical in narrow panels. */
export function StageLine({ status, vertical }: { status: Enquiry["status"]; vertical?: boolean }) {
  const at = STAGES.indexOf(status as (typeof STAGES)[number]), pct = `${(Math.max(at, 0) / (STAGES.length - 1)) * 100}%`;
  return (
    <ol className={cn("relative flex", vertical ? "flex-col gap-4" : "justify-between")} aria-label="Progress">
      <li aria-hidden className={cn("absolute rounded bg-border", vertical ? "bottom-3 left-[13px] top-3 w-0.5" : "left-[10%] right-[10%] top-[13px] h-0.5")}><motion.span initial={vertical ? { height: 0 } : { width: 0 }} animate={vertical ? { height: pct } : { width: pct }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }} className={cn("block rounded bg-primary", vertical ? "w-full" : "h-full")} /></li>
      {STAGES.map((s, i) => { const done = i < at || status === "Completed", on = i === at && !done; return (
        <li key={s} aria-current={on ? "step" : undefined} className={cn("relative flex items-center", vertical ? "gap-3" : "w-1/5 flex-col gap-2 text-center")}>
          <span className={cn("z-[1] flex size-7 items-center justify-center rounded-full border-2 border-border bg-card text-xs font-bold text-muted-foreground", done && "border-primary bg-primary text-white", on && "border-sun bg-sun text-night ring-4 ring-sun/25")}>{done ? <Check className="size-3.5" strokeWidth={3.5} /> : i + 1}</span>
          <span className={cn("text-[13px] font-semibold leading-tight", !done && !on && "text-muted-foreground")}>{LABEL[s]}</span>
        </li>); })}
    </ol>
  );
}
export function DateTile({ date, className }: { date: string; className?: string }) {
  const d = new Date(`${date}T00:00`);
  return <div className={cn("flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-accent py-2 text-primary", className)}><span className="text-xs font-semibold">{d.toLocaleDateString("en-IN", { month: "short" })}</span><span className="text-2xl font-extrabold leading-none">{d.getDate()}</span><span className="mt-0.5 text-xs">{d.toLocaleDateString("en-IN", { weekday: "short" })}</span></div>;
}
/** Confirm the time, or ask our team for another one. Shared by customer and broker. */
export function MeetingAnswer({ m, by }: { m: Meeting; by: "customer" | "broker" }) {
  const [ask, setAsk] = useState(false), [text, setText] = useState(""), [err, setErr] = useState("");
  if (!["Scheduled", "Confirmed"].includes(m.status)) return m.status === "Change requested" ? <p className="text-[13px] font-medium text-brass">We asked for another time. The admin team will share it here.</p> : null;
  if (ask) return <form className="w-full space-y-3" onSubmit={(e) => { e.preventDefault(); if (text.trim().length < 4) return setErr("Tell us which days or times suit you."); const bad = enquiryService.answer(m.id, by, false, text.trim()); if (bad) return setErr(bad); setAsk(false); toast.success("Sent to our team"); }}><Field label="Which days or times suit you?" error={err}><Textarea value={text} onChange={(e) => { setText(e.target.value); setErr(""); }} className="min-h-16" maxLength={200} autoFocus /></Field><div className="flex gap-2"><Button size="sm" type="submit">Send request</Button><Button size="sm" variant="ghost" onClick={() => setAsk(false)}>Cancel</Button></div></form>;
  return <div className="flex flex-wrap gap-2">{by === "customer" && m.status === "Scheduled" && <Button size="sm" variant="sun" onClick={() => { enquiryService.answer(m.id, by, true); toast.success("Meeting confirmed"); }}><Check />Confirm meeting</Button>}<Button size="sm" variant="outline" onClick={() => setAsk(true)}>Ask for another time</Button></div>;
}
/** What the customer sees for one enquiry. Broker names and staff notes stay hidden. */
export function EnquiryTracker({ e, open: start = false, compact }: { e: Enquiry; open?: boolean; compact?: boolean }) {
  const db = useDB(), s = enquirySubject(db, e), m = meetingFor(db, e.id), [open, setOpen] = useState(start), [text, setText] = useState(""), [err, setErr] = useState(""), updates = e.updates.filter((u) => u.audience === "all").toReversed();
  const body = <>
    {e.status === "Closed" ? <p className="flex items-center gap-2 rounded-xl bg-muted px-4 py-3 text-sm"><CircleX className="size-4 shrink-0" />{updates[0]?.text}</p> : <StageLine status={e.status} vertical={compact} />}
    {m && m.status !== "Completed" && <div className="mt-5 rounded-2xl border border-sun/60 bg-brass-soft/60 p-4"><div className="flex gap-4"><DateTile date={m.date} className="bg-card" /><div className="min-w-0"><p className="flex flex-wrap items-center gap-2 font-bold">{time12(m.time)}<StatusBadge status={m.status} /></p><p className="mt-0.5 text-sm">{m.mode}</p><p className="flex items-start gap-1 text-[13px] text-muted-foreground"><MapPin className="mt-0.5 size-3.5 shrink-0" />{m.place}</p>{m.note && <p className="mt-1 text-[13px]">{m.note}</p>}</div></div><div className="mt-3.5"><MeetingAnswer key={m.status + m.date + m.time} m={m} by="customer" /></div></div>}
  </>;
  const feed = <div className={cn(!compact && "mt-5 grid gap-6 border-t pt-5 md:grid-cols-2")}>
    <div><h4 className="text-sm font-bold">Updates</h4><ol className="mt-3 space-y-3">{updates.map((u) => <li key={u.id} className="flex gap-3 text-sm"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-sun" /><span>{u.by === "customer" && <strong>You: </strong>}{u.text}<span className="block text-xs text-muted-foreground">{ago(u.createdAt)}</span></span></li>)}</ol></div>
    {isOpen(e) && !compact && <form onSubmit={(x) => { x.preventDefault(); if (!text.trim()) return setErr("Write a note first."); const bad = enquiryService.addUpdate(e.id, "customer", text.trim(), "all"); if (bad) return setErr(bad); setText(""); toast.success("Note sent to our team"); }}><Field label="Add something for our team" error={err}><Textarea value={text} onChange={(x) => { setText(x.target.value); setErr(""); }} className="min-h-20" maxLength={400} /></Field><Button type="submit" size="sm" variant="outline" className="mt-2.5">Send note</Button></form>}
  </div>;
  if (compact) return <div className="space-y-5">{body}{updates.length > 0 && feed}</div>;
  return (
    <article data-enquiry={e.ref} className="rounded-3xl border bg-card p-4 shadow-card md:p-6">
      <div className="mb-6 flex items-center gap-4"><Photo src={s.image} alt="" className="h-16 w-20 shrink-0 rounded-xl" sizes="80px" /><div className="min-w-0 flex-1"><p className="tnum text-[13px] font-semibold text-ring">{e.ref}</p><h3 className="line-clamp-1 font-bold">{e.propertyId ? <Link to={s.href} className="hover:underline">{s.title}</Link> : s.title}</h3><p className="truncate text-[13px] text-muted-foreground">{[s.place, s.price].filter(Boolean).join(", ")}{(s.place || s.price) && ". "}Sent {dayLabel(e.createdAt)}</p></div></div>
      {body}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-ring hover:underline">{open ? "Hide updates" : `See all updates (${updates.length})`}<ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} /></button>
      {open && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>{feed}</motion.div>}
    </article>
  );
}
export const NoEnquiries = CalendarCheck;
