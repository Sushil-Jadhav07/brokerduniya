import { Link, useParams } from "react-router";
import { BadgeCheck, Clock, Star, UserX } from "lucide-react";
import { useState } from "react";
import { PropertyCard } from "@/components/property/property-card";
import { EmptyState, Rating } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { publicListings } from "@/lib/filters";
import { ago, plural } from "@/lib/format";
import { useDB } from "@/lib/store";
import { cn } from "@/lib/utils";
import { agencyOf } from "@/services/selectors";
export default function AgentPage() {
  const { id = "" } = useParams(), db = useDB(), a = db.agents.find((x) => x.id === id), [sort, setSort] = useState<"active" | "recent">("active"), [all, setAll] = useState(false);
  if (!a) return <div><EmptyState icon={UserX} title="This profile isn't available" body="The broker may have been removed." action={<Button asChild><Link to="/admin/brokers">All brokers</Link></Button>} /></div>;
  const g = agencyOf(db, a.agencyId), list = publicListings(db).filter((p) => p.agentId === id).sort((x, y) => (sort === "recent" ? +new Date(y.createdAt) - +new Date(x.createdAt) : y.views - x.views)), shown = all ? list : list.slice(0, 6);
  return (
    <div><nav aria-label="Breadcrumb" className="mb-4 text-[13px] text-muted-foreground"><Link to="/admin/brokers" className="hover:underline">Brokers</Link> / {a.cities[0]}</nav>
      <div className="min-w-0">
        <header className="flex flex-col gap-5 sm:flex-row"><Photo src={a.photo} alt={a.name} priority className="size-32 shrink-0 rounded-2xl md:size-44" sizes="176px" /><div><h1 className="text-3xl font-extrabold">{a.name}</h1><p className="mt-1 text-muted-foreground">{g?.name}{g && `, established ${g.founded}`}</p><div className="mt-3 flex flex-wrap items-center gap-2">{a.verification === "Verified" ? <Badge tone="green"><BadgeCheck />Verified broker</Badge> : <Badge tone="amber"><Clock />Verification pending</Badge>}<Rating value={a.rating} count={a.reviews.length} /></div><p className="mt-3 max-w-[62ch] text-[#393843]">{a.bio}</p></div></header>
        <dl className="mt-6 grid grid-cols-2 cells gap-px overflow-hidden rounded-2xl border bg-card sm:grid-cols-3">{[["Experience", plural(a.experience, "year")], ["Works in", a.cities.join(", ")], ["Specialises in", a.specialisations.join(", ")], ["Speaks", a.languages.join(", ")], ["Deals closed", String(a.dealsClosed)], ["Typical reply", `${a.responseMins} minutes`]].map(([k, v]) => <div key={k} className="bg-card px-4 py-3"><dt className="text-[13px] text-muted-foreground">{k}</dt><dd className="mt-0.5 text-sm font-bold">{v}</dd></div>)}</dl>
        <section className="mt-9"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">{plural(list.length, "listing")}</h2>{list.length > 0 && <Segmented label="Order listings" value={sort} onChange={setSort} options={[{ value: "active", label: "Most viewed" }, { value: "recent", label: "Recently listed" }]} />}</div>{list.length ? <><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{shown.map((p) => <PropertyCard key={p.id} p={p} />)}</div>{list.length > 6 && !all && <Button variant="outline" className="mt-5" onClick={() => setAll(true)}>Show all {list.length} listings</Button>}</> : <p className="text-muted-foreground">No active listings right now.</p>}</section>
        <section className="mt-9 border-t pt-7"><h2 className="mb-4 text-xl font-bold">Reviews</h2>{a.reviews.length ? <ul className="grid gap-x-8 gap-y-6 md:grid-cols-2">{a.reviews.map((r) => <li key={r.id}><div className="flex items-center gap-2"><span className="flex" role="img" aria-label={`${r.rating} out of 5`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn("size-4", n <= r.rating ? "fill-[#d9961f] text-[#d9961f]" : "text-input")} />)}</span><span className="text-sm font-semibold">{r.name}</span><span className="text-[13px] text-muted-foreground">{ago(r.createdAt)}</span></div><p className="mt-2 text-[#393843]">{r.text}</p></li>)}</ul> : <p className="text-muted-foreground">No reviews yet. They appear after a completed meeting.</p>}<p className="mt-5 text-[13px] text-muted-foreground">Sample reviews for a fictional profile.</p></section>
      </div>
    </div>
  );
}
