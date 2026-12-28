import { ArrowLeft, CalendarCheck, CalendarPlus, Check, Inbox, Phone, Search, Send, UserRoundCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { ReasonDialog } from "@/components/dashboard/admin-bits";
import { KindBadge, OutcomeDialog, SubjectRow, UpdateLog } from "@/components/enquiry/desk-bits";
import { DateTile, StageLine } from "@/components/enquiry/tracker";
import { EmptyState, PageHeader, Panel } from "@/components/shared/bits";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Chip, Segmented } from "@/components/ui/controls";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { ago, time12 } from "@/lib/format";
import { useDB } from "@/lib/store";
import { cn } from "@/lib/utils";
import { checkText, enquiryService, isOpen, meetingFor, nextStep, SLOTS, suggestBrokers } from "@/services/enquiries";
import { agencyOf, agentOf, enquirySubject } from "@/services/selectors";
import type { DB, Enquiry, Meeting } from "@/types";

const iso = (t: Date) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
const dayPlus = (n: number) => { const t = new Date(); t.setDate(t.getDate() + n); return iso(t); };
const TABS = { todo: "To do", New: "New", assigned: "With broker", "Meeting set": "Meeting set", done: "Finished", all: "All" } as const;
type Tab = keyof typeof TABS;
const inTab = (db: DB, e: Enquiry, t: Tab) => t === "all" || (t === "todo" ? !!nextStep(db, e) : t === "assigned" ? e.status === "Broker assigned" : t === "done" ? !isOpen(e) : e.status === t);

function MeetingDialog({ e, m, open, onClose }: { e: Enquiry; m?: Meeting; open: boolean; onClose: () => void }) {
  const db = useDB(), s = enquirySubject(db, e), home = db.properties.find((p) => p.id === e.propertyId), site = s.place ? `${home?.building ?? s.title}, ${s.place}` : "", office = `Broker Dunia office, ${s.place.split(", ").at(-1) || e.city || "Mumbai"}`;
  const start = () => ({ date: m?.date ?? dayPlus(2), time: m?.time ?? "11:00", mode: m?.mode ?? (e.propertyId ? "Property visit" : "Office meeting") as Meeting["mode"], place: m?.place ?? (e.propertyId ? site : office), note: m?.note ?? "" });
  const [f, setF] = useState(start), [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => { if (open) { setF(start()); setErr({}); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const up = (v: typeof f) => { setF(v); setErr({}); };
  function save(x: React.FormEvent) {
    x.preventDefault(); const bad: Record<string, string> = {}, note = checkText(f.note);
    if (!f.date || f.date < dayPlus(0)) bad.date = "Choose today or a later date."; if (f.place.trim().length < 4) bad.place = "Add where they will meet."; if (note) bad.note = note;
    const clash = db.meetings.some((y) => y.agentId === e.brokerId && y.enquiryId !== e.id && y.date === f.date && y.time === f.time && ["Scheduled", "Confirmed"].includes(y.status)); if (clash) bad.time = "This broker already has a meeting then.";
    setErr(bad); if (Object.keys(bad).length) return;
    enquiryService.schedule(e.id, { ...f, place: f.place.trim(), note: f.note.trim() }); toast.success(m ? "Meeting moved" : "Meeting set", { description: "The customer and broker have been told." }); onClose();
  }
  return <Dialog open={open} onOpenChange={(o) => !o && onClose()}><DialogContent title={m ? "Change the meeting" : "Set the meeting"} description={`${e.name} with ${agentOf(db, e.brokerId)?.name}`}><form noValidate onSubmit={save} className="flex min-h-0 flex-1 flex-col"><DialogBody className="space-y-4">
    <Segmented label="Kind of meeting" value={f.mode} onChange={(mode) => up({ ...f, mode, place: mode === "Property visit" ? site || f.place : mode === "Office meeting" ? office : "Link is shared 30 minutes before" })} options={[{ value: "Property visit", label: "Property visit" }, { value: "Office meeting", label: "Office" }, { value: "Video call", label: "Video call" }]} />
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Date" error={err.date}><Input type="date" min={dayPlus(0)} value={f.date} onChange={(x) => up({ ...f, date: x.target.value })} /></Field><Field label="Time" error={err.time}><Select value={f.time} onChange={(x) => up({ ...f, time: x.target.value })}>{[...new Set([...SLOTS, f.time])].sort().map((t) => <option key={t} value={t}>{time12(t)}</option>)}</Select></Field></div>
    {e.preferred && <p className="rounded-xl bg-brass-soft px-3.5 py-2.5 text-sm">{e.name.split(" ")[0]} prefers: <strong>{e.preferred.toLowerCase()}</strong></p>}
    <Field label="Place" error={err.place}><Input value={f.place} onChange={(x) => up({ ...f, place: x.target.value })} maxLength={120} /></Field><Field label="Note for both sides" optional error={err.note}><Textarea value={f.note} onChange={(x) => up({ ...f, note: x.target.value })} className="min-h-16" maxLength={240} /></Field></DialogBody>
    <DialogFooter><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit" variant="sun">{m ? "Save new time" : "Set meeting"}</Button></DialogFooter></form></DialogContent></Dialog>;
}
function AssignDialog({ e, open, onClose }: { e: Enquiry; open: boolean; onClose: () => void }) {
  const db = useDB(), list = suggestBrokers(db, e).filter((x) => x.agent.id !== e.brokerId), [pick, setPick] = useState(""), [note, setNote] = useState(""), [err, setErr] = useState(""), [all, setAll] = useState(false), chosen = pick || list.find((x) => !x.declined)?.agent.id || "";
  const send = () => { const bad = enquiryService.assign(e.id, chosen, note.trim()); if (bad) return setErr(bad); toast.success(`Shared with ${agentOf(db, chosen)?.name}`); setNote(""); setPick(""); onClose(); };
  return <Dialog open={open} onOpenChange={(o) => !o && onClose()}><DialogContent title="Choose a broker" description="Best matches first. The broker sees the client's name and need, not the number."><DialogBody className="space-y-4"><div role="radiogroup" aria-label="Brokers" className="space-y-2">{list.slice(0, all ? 40 : 4).map(({ agent: a, why, declined }) => <button key={a.id} type="button" role="radio" aria-checked={chosen === a.id} disabled={declined} onClick={() => setPick(a.id)} className={cn("flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors hover:border-primary/40 disabled:opacity-55", chosen === a.id && "border-primary bg-accent")}><Avatar name={a.name} photo={a.photo} /><span className="min-w-0 flex-1"><span className="block font-bold">{a.name}</span><span className="block truncate text-[13px] text-muted-foreground">{declined ? "Declined this client" : why.join(", ")}</span></span><span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full border-2", chosen === a.id && "border-primary bg-primary text-white")}>{chosen === a.id && <Check className="size-3.5" strokeWidth={3} />}</span></button>)}</div>
    {!all && list.length > 4 && <button type="button" onClick={() => setAll(true)} className="text-sm font-semibold text-ring hover:underline">Show all {list.length} brokers</button>}
    <Field label="Note for the broker" optional error={err}><Textarea value={note} onChange={(x) => { setNote(x.target.value); setErr(""); }} className="min-h-16" maxLength={300} placeholder="Serious buyer, loan approved." /></Field></DialogBody><DialogFooter><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={send} disabled={!chosen}><Send />Send to broker</Button></DialogFooter></DialogContent></Dialog>;
}
function Detail({ e, onBack }: { e: Enquiry; onBack: () => void }) {
  const db = useDB(), b = agentOf(db, e.brokerId), m = meetingFor(db, e.id), [assign, setAssign] = useState(false), [meet, setMeet] = useState(false), [done, setDone] = useState<Meeting | null>(null), [closing, setClosing] = useState(false), [text, setText] = useState(""), [who, setWho] = useState<"all" | "staff">("all"), [err, setErr] = useState(""), open = isOpen(e), liveMeet = m && m.status !== "Completed" ? m : undefined;
  useEffect(() => enquiryService.markReview(e.id), [e.id]);
  return <Panel className="min-w-0 p-4 md:p-6" data-detail={e.ref}>
    <button type="button" onClick={onBack} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-ring xl:hidden"><ArrowLeft className="size-4" />All enquiries</button>
    <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><Avatar name={e.name} className="size-12" /><div><h2 className="text-xl font-extrabold tracking-tight">{e.name}</h2><p className="tnum text-[13px] text-muted-foreground">{e.ref}, {ago(e.createdAt)}</p></div></div><div className="flex flex-wrap gap-2"><KindBadge e={e} /><StatusBadge status={e.status} /></div></div>
    {e.status !== "Closed" && <div className="my-6"><StageLine status={e.status} /></div>}
    <div className="grid gap-4 md:grid-cols-2"><SubjectRow e={e} /><dl className="grid content-start gap-2 text-sm"><div className="flex gap-2"><dt className="flex w-24 shrink-0 items-center gap-1.5 text-muted-foreground"><Phone className="size-3.5" />Mobile</dt><dd className="tnum font-semibold">+91 {e.mobile.slice(0, 5)} {e.mobile.slice(5)}</dd></div><div className="flex gap-2"><dt className="w-24 shrink-0 text-muted-foreground">Prefers</dt><dd className="font-semibold">{e.preferred ?? "Any time"}</dd></div>{e.message && <div className="flex gap-2"><dt className="w-24 shrink-0 text-muted-foreground">Message</dt><dd>{e.message}</dd></div>}</dl></div>
    {open && <div className="mt-5 rounded-2xl bg-accent/70 p-4">
      {!b ? <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-bold">{e.declinedBy.length ? "The broker declined" : "Next: choose a broker"}</p><p className="text-sm text-muted-foreground">We suggest brokers who know this area and are free.</p></div><Button onClick={() => setAssign(true)}><UserRoundCheck />Choose a broker</Button></div>
        : <div className="space-y-4"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><Avatar name={b.name} photo={b.photo} /><div><p className="flex flex-wrap items-center gap-2 font-bold">{b.name}<StatusBadge status={e.brokerState ?? "Waiting"} /></p><p className="text-[13px] text-muted-foreground">{agencyOf(db, b.agencyId)?.name}{e.brokerState === "Waiting" && ". Waiting for the broker to accept."}</p></div></div><Button size="sm" variant="outline" onClick={() => setAssign(true)}>Change broker</Button></div>
          {e.brokerState === "Accepted" && (liveMeet ? <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-3.5"><DateTile date={liveMeet.date} /><div className="min-w-0 flex-1 basis-44"><p className="flex flex-wrap items-center gap-2 font-bold">{time12(liveMeet.time)}<StatusBadge status={liveMeet.status} /></p><p className="text-[13px] text-muted-foreground">{liveMeet.mode}: {liveMeet.place}</p></div><div className="flex flex-wrap gap-2"><Button size="sm" variant={liveMeet.status === "Change requested" ? "sun" : "outline"} onClick={() => setMeet(true)}>Change time</Button>{liveMeet.status !== "Change requested" && <Button size="sm" onClick={() => setDone(liveMeet)}><CalendarCheck />Mark as done</Button>}<Button size="sm" variant="ghost" onClick={() => { enquiryService.cancelMeeting(liveMeet.id); toast("Meeting cancelled"); }}>Cancel meeting</Button></div></div>
            : <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3.5"><p className="text-sm font-semibold">The broker is ready. Set the meeting now.</p><Button variant="sun" onClick={() => setMeet(true)}><CalendarPlus />Set meeting</Button></div>)}</div>}
    </div>}
    <div className="mt-6 grid gap-6 border-t pt-5 md:grid-cols-2"><div><h3 className="mb-3 font-bold">History</h3><UpdateLog e={e} /></div>
      {open && <form className="space-y-3" onSubmit={(x) => { x.preventDefault(); if (!text.trim()) return setErr("Write an update first."); const bad = enquiryService.addUpdate(e.id, "admin", text.trim(), who); if (bad) return setErr(bad); setText(""); toast.success(who === "all" ? "Update sent to the customer" : "Note saved for staff"); }}><h3 className="font-bold">Add an update</h3><Segmented label="Who can see it" value={who} onChange={setWho} options={[{ value: "all", label: "Customer sees it" }, { value: "staff", label: "Staff only" }]} /><Field label="Update" error={err}><Textarea value={text} onChange={(x) => { setText(x.target.value); setErr(""); }} className="min-h-24" maxLength={400} /></Field><div className="flex flex-wrap justify-between gap-2"><Button type="submit" variant="outline">Post update</Button><Button variant="ghost" className="text-destructive" onClick={() => setClosing(true)}>Close enquiry</Button></div></form>}</div>
    <AssignDialog key={`${e.id}${e.brokerId}`} e={e} open={assign} onClose={() => setAssign(false)} />{b && <MeetingDialog e={e} m={liveMeet} open={meet} onClose={() => setMeet(false)} />}<OutcomeDialog m={done} by="admin" onClose={() => setDone(null)} />
    <ReasonDialog open={closing} onClose={() => setClosing(false)} title="Close this enquiry" presets={["The customer is no longer looking.", "The property is not available now.", "We could not reach the customer."]} action="Close enquiry" onSubmit={(r) => { enquiryService.close(e.id, r); toast("Enquiry closed"); setClosing(false); }} />
  </Panel>;
}
export default function AdminEnquiries() {
  const db = useDB(), [params, setParams] = useSearchParams(), id = params.get("id"), [tab, setTab] = useState<Tab>("todo"), [q, setQ] = useState("");
  const sorted = [...db.enquiries].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), rows = sorted.filter((e) => inTab(db, e, tab) && `${e.name} ${e.ref} ${enquirySubject(db, e).title} ${enquirySubject(db, e).place}`.toLowerCase().includes(q.toLowerCase()));
  const picked = db.enquiries.find((e) => e.id === id), current = picked ?? rows[0], select = (v: string | null) => setParams(v ? { id: v } : {}, { replace: true, preventScrollReset: true });
  return <><PageHeader title="Enquiry desk" body="Read the enquiry, choose a broker, then set the meeting." />
    <div className="mb-4 flex flex-wrap items-center gap-2">{(Object.keys(TABS) as Tab[]).map((t) => <Chip key={t} on={tab === t} onClick={() => setTab(t)}>{TABS[t]} ({db.enquiries.filter((e) => inTab(db, e, t)).length})</Chip>)}</div>
    <div className="grid items-start gap-4 xl:grid-cols-[330px_minmax(0,1fr)]"><Panel className={cn("overflow-hidden", picked && "max-xl:hidden")}><div className="relative border-b p-3"><Search className="pointer-events-none absolute left-6 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, reference or area" aria-label="Search enquiries" className="pl-10" /></div>
      {rows.length ? <ul data-lenis-prevent className="divide-y overflow-y-auto xl:max-h-[calc(100dvh-250px)]">{rows.map((e) => { const s = enquirySubject(db, e), n = nextStep(db, e); return <li key={e.id}><button type="button" onClick={() => select(e.id)} aria-current={current?.id === e.id} className={cn("w-full px-4 py-3.5 text-left transition-colors hover:bg-[#f9f8fb]", current?.id === e.id && "xl:bg-accent")}><span className="flex items-center justify-between gap-2"><span className="truncate font-bold">{e.name}</span><span className="shrink-0 text-xs text-muted-foreground">{ago(e.createdAt)}</span></span><span className="block truncate text-[13px] text-muted-foreground">{s.title}{s.place && `, ${s.place}`}</span><span className="mt-2 flex flex-wrap items-center justify-between gap-2"><StatusBadge status={e.status} />{n && <span className="text-xs font-semibold text-brass">{n}</span>}</span></button></li>; })}</ul> : <p className="p-8 text-center text-sm text-muted-foreground">Nothing here right now.</p>}</Panel>
      {current ? <div className={cn("min-w-0", !picked && "max-xl:hidden")}>{picked ? <Detail key={picked.id} e={picked} onBack={() => select(null)} /> : <EmptyState icon={Inbox} title="Choose an enquiry" body="Pick one from the list to see the client and the next step." action={<Button onClick={() => select(current.id)}>Open the latest one</Button>} />}</div> : <EmptyState icon={Inbox} title="All clear" body="New enquiries show up here." className="max-xl:hidden" />}</div></>;
}
