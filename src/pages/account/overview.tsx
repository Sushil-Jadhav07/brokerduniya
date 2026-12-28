import { Link } from "react-router";
import { EnquiryTracker } from "@/components/enquiry/tracker";
import { PropertyCard } from "@/components/property/property-card";
import { PageHeader, Panel, StatStrip } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { isPublic, publicListings } from "@/lib/filters";
import { useDB, useSession } from "@/lib/store";
import { isOpen } from "@/services/enquiries";
import { customerName } from "@/services/selectors";
export default function AccountPage() {
  const db = useDB(), { userId } = useSession(), enq = db.enquiries.filter((e) => e.customerId === userId).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), live = enq.filter(isOpen), meets = db.meetings.filter((m) => m.customerId === userId && ["Scheduled", "Confirmed", "Change requested"].includes(m.status)), confirm = meets.filter((m) => m.status === "Scheduled").length;
  const saved = (db.saved[userId] ?? []).map((id) => db.properties.find((p) => p.id === id)).filter((p) => !!p).filter((p) => isPublic(db, p)), suggestions = saved.length ? saved : publicListings(db).filter((p) => p.city === db.location.city);
  const top = [...live].sort((a, b) => +meets.some((m) => m.enquiryId === b.id) - +meets.some((m) => m.enquiryId === a.id)).slice(0, 2);
  return <><PageHeader title={`Hello, ${customerName(db, userId).split(" ")[0]}`} body="Your enquiries, meetings and saved homes."><Button asChild><Link to="/search">Search homes</Link></Button></PageHeader>
    <StatStrip items={[{ label: "Enquiries in progress", value: live.length, href: "/account/enquiries" }, { label: "Meetings set", value: meets.length, href: "/account/enquiries" }, { label: "Waiting for you to confirm", value: confirm, href: "/account/enquiries", alert: confirm > 0 }, { label: "Saved homes", value: saved.length, href: "/account/saved" }]} />
    <div className="mb-4 mt-8 flex items-center justify-between"><h2 className="text-lg font-bold">Latest on your enquiries</h2>{enq.length > 0 && <Link to="/account/enquiries" className="text-sm font-semibold text-ring hover:underline">All enquiries</Link>}</div>
    {top.length ? <div className="space-y-4">{top.map((e) => <EnquiryTracker key={e.id} e={e} />)}</div> : <Panel className="p-8 text-center text-sm text-muted-foreground">Nothing in progress. Send an enquiry on any home you like.</Panel>}
    <h2 className="mb-4 mt-8 text-lg font-bold">{saved.length ? "Saved homes" : `Homes in ${db.location.city}`}</h2><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{suggestions.slice(0, 3).map((p) => <PropertyCard key={p.id} p={p} />)}</div></>;
}
