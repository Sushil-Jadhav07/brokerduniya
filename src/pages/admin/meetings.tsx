import { CalendarCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { MeetingCard, OutcomeDialog } from "@/components/enquiry/desk-bits";
import { Reveal } from "@/components/motion";
import { EmptyState, PageHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/controls";
import { useDB } from "@/lib/store";
import type { Meeting } from "@/types";

const GROUPS = { Upcoming: ["Scheduled", "Confirmed"], "New time needed": ["Change requested"], Done: ["Completed"], Cancelled: ["Cancelled"] } as const;
type Group = keyof typeof GROUPS;
export function MeetingBoard({ list, by }: { list: Meeting[]; by: "admin" | "broker" }) {
  const [g, setG] = useState<Group>("Upcoming"), [done, setDone] = useState<Meeting | null>(null), of = (x: Group) => list.filter((m) => (GROUPS[x] as readonly string[]).includes(m.status)), rows = of(g).sort((a, b) => (g === "Done" ? -1 : 1) * (a.date + a.time).localeCompare(b.date + b.time));
  return <><div className="mb-5 flex flex-wrap gap-2">{(Object.keys(GROUPS) as Group[]).map((x) => <Chip key={x} on={g === x} onClick={() => setG(x)}>{x} ({of(x).length})</Chip>)}</div>
    {rows.length ? <Reveal key={g} className="grid gap-4 lg:grid-cols-2">{rows.map((m) => <MeetingCard key={m.id} m={m} by={by} onDone={() => setDone(m)} />)}</Reveal> : <EmptyState icon={CalendarCheck} title="No meetings here" body={by === "admin" ? "Set one from the enquiry desk once a broker accepts." : "The admin team sets meetings after you accept a client."} action={<Button asChild><Link to={by === "admin" ? "/admin/enquiries" : "/broker/clients"}>{by === "admin" ? "Open enquiry desk" : "See my clients"}</Link></Button>} />}<OutcomeDialog m={done} by={by} onClose={() => setDone(null)} /></>;
}
export default function AdminMeetings() { const db = useDB(); return <><PageHeader title="Meetings" body="Every meeting your team has set between clients and brokers." /><MeetingBoard list={db.meetings} by="admin" /></>; }
