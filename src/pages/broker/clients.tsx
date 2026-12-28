import { Check, CirclePlus, UsersRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { ReasonDialog } from "@/components/dashboard/admin-bits";
import { KindBadge, MeetingCard, OutcomeDialog, SubjectRow, UpdateLog } from "@/components/enquiry/desk-bits";
import { EmptyState, PageHeader } from "@/components/shared/bits";
import { Avatar } from "@/components/ui/avatar";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/controls";
import { Field, Textarea } from "@/components/ui/input";
import { ago } from "@/lib/format";
import { useDB, useSession } from "@/lib/store";
import { cn } from "@/lib/utils";
import { enquiryService, isOpen, meetingFor } from "@/services/enquiries";
import type { Enquiry, Meeting } from "@/types";

function Client({ e, start }: { e: Enquiry; start: boolean }) {
  const db = useDB(), m = meetingFor(db, e.id), [open, setOpen] = useState(start), [text, setText] = useState(""), [err, setErr] = useState(""), [no, setNo] = useState(false), [done, setDone] = useState<Meeting | null>(null);
  return <article id={`client-${e.id}`} data-client={e.ref} className={cn("rounded-3xl border bg-card p-4 shadow-card md:p-6", start && "ring-2 ring-sun")}>
    <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><Avatar name={e.name} className="size-11" /><div><h2 className="text-lg font-bold">{e.name}</h2><p className="tnum text-[13px] text-muted-foreground">{e.ref}, {ago(e.createdAt)}</p></div></div><div className="flex flex-wrap gap-2"><KindBadge e={e} /><StatusBadge status={e.brokerState === "Waiting" ? "Waiting" : e.status} /></div></div>
    <div className="mt-4 grid gap-4 md:grid-cols-2"><SubjectRow e={e} /><div className="text-sm">{e.message ? <p>“{e.message}”</p> : <p className="text-muted-foreground">No message added.</p>}<p className="mt-2 text-[13px] text-muted-foreground">Prefers to meet: <strong className="text-foreground">{e.preferred?.toLowerCase() ?? "any time"}</strong></p></div></div>
    {e.brokerState === "Waiting" && isOpen(e) && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brass-soft p-4"><p className="text-sm font-semibold">Can you take this client?</p><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setNo(true)}><X />Can't take it</Button><Button onClick={() => { enquiryService.respond(e.id, true); toast.success("Client accepted", { description: "The admin team will set the meeting." }); }}><Check />Accept client</Button></div></div>}
    {e.brokerState === "Accepted" && (m ? <div className="mt-4 rounded-2xl border"><MeetingCard m={m} by="broker" bare onDone={() => setDone(m)} /></div> : isOpen(e) && <p className="mt-4 rounded-2xl bg-accent px-4 py-3 text-sm text-primary">You accepted this client. The admin team will set the meeting and tell you here.</p>)}
    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t pt-4"><button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="text-sm font-semibold text-ring hover:underline">{open ? "Hide history" : "History and notes"}</button>{e.sell && e.brokerState === "Accepted" && <Link to={`/broker/properties/new?from=${e.id}`} className="flex items-center gap-1.5 text-sm font-semibold text-ring hover:underline"><CirclePlus className="size-4" />Create listing from this</Link>}</div>
    {open && <div className="mt-4 grid gap-6 md:grid-cols-2"><UpdateLog e={e} />{isOpen(e) && <form onSubmit={(x) => { x.preventDefault(); if (!text.trim()) return setErr("Write a note first."); const bad = enquiryService.addUpdate(e.id, "broker", text.trim(), "staff"); if (bad) return setErr(bad); setText(""); toast.success("Note sent to admin"); }}><Field label="Note to admin" error={err}><Textarea value={text} onChange={(x) => { setText(x.target.value); setErr(""); }} className="min-h-20" maxLength={400} /></Field><Button type="submit" size="sm" variant="outline" className="mt-2.5">Send note</Button></form>}</div>}
    <ReasonDialog open={no} onClose={() => setNo(false)} title="Why can't you take this client?" presets={["I'm fully booked this week.", "This area is outside my reach.", "The budget doesn't match what I have."]} action="Decline client" onSubmit={(r) => { enquiryService.respond(e.id, false, r); toast("Client sent back to admin"); setNo(false); }} /><OutcomeDialog m={done} by="broker" onClose={() => setDone(null)} />
  </article>;
}
const TABS = { All: () => true, "To answer": (e: Enquiry) => isOpen(e) && e.brokerState === "Waiting", Active: (e: Enquiry) => isOpen(e) && e.brokerState === "Accepted", Finished: (e: Enquiry) => !isOpen(e) } as const;
export default function BrokerClients() {
  const db = useDB(), { userId } = useSession(), [params] = useSearchParams(), id = params.get("id"), [tab, setTab] = useState<keyof typeof TABS>("All"), mine = db.enquiries.filter((e) => e.brokerId === userId).sort((a, b) => +(b.brokerState === "Waiting" && isOpen(b)) - +(a.brokerState === "Waiting" && isOpen(a)) || +isOpen(b) - +isOpen(a) || +new Date(b.createdAt) - +new Date(a.createdAt)), list = mine.filter(TABS[tab]);
  useEffect(() => { if (id) document.getElementById(`client-${id}`)?.scrollIntoView({ block: "center" }); }, [id]);
  return <><PageHeader title="Clients from admin" body="Accept a client and the admin team sets the meeting. They keep the client's number." /><div className="mb-5 flex flex-wrap gap-2">{(Object.keys(TABS) as (keyof typeof TABS)[]).map((t) => <Chip key={t} on={tab === t} onClick={() => setTab(t)}>{t} ({mine.filter(TABS[t]).length})</Chip>)}</div>
    {list.length ? <div className="space-y-4">{list.map((e) => <Client key={e.id} e={e} start={e.id === id} />)}</div> : <EmptyState icon={UsersRound} title="No clients here" body="When the admin team has a client for you, they show up here." />}</>;
}
