import { Link, useParams } from "react-router";
import { Building2, Check } from "lucide-react";
import { useMemo } from "react";
import { DemoMap } from "@/components/map/demo-map";
import { EnquiryPanel } from "@/components/enquiry/enquiry-panel";
import { Gallery } from "@/components/property/gallery";
import { SectionBlock } from "@/components/property/property-view";
import { EmptyState } from "@/components/shared/bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { inr } from "@/lib/format";
import { useDB } from "@/lib/store";
import { builderOf } from "@/services/selectors";
export default function ProjectPage() {
  const { id = "" } = useParams(), db = useDB(), j = db.projects.find((x) => x.id === id && x.active);
  const pins = useMemo(() => (j ? [{ id: j.id, lat: j.lat, lng: j.lng, price: j.priceFrom, title: j.name, purpose: "Buy" as const }] : []), [j]);
  if (!j) return <div className="wrap-page py-16"><EmptyState icon={Building2} title="This project isn't available" body="It may have been taken down." action={<Button asChild><Link to="/projects">See all projects</Link></Button>} /></div>;
  return (
    <div className="wrap-page pt-4"><nav aria-label="Breadcrumb" className="mb-3 text-[13px] text-muted-foreground"><Link to="/projects" className="hover:underline">New projects</Link> / {j.city}</nav><Gallery images={j.images} title={j.name} />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]"><div className="min-w-0">
        <Badge tone={j.stage === "Newly launched" ? "amber" : "green"}>{j.stage}</Badge><div className="mt-3 flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-3xl font-extrabold">{j.name}</h1><p className="mt-1.5 text-muted-foreground">By <Link to={`/builders/${j.builderId}`} className="font-semibold text-ring hover:underline">{builderOf(db, j.builderId)?.name}</Link>, {j.locality}, {j.city}</p></div><p className="text-2xl font-extrabold">{inr(j.priceFrom)} to {inr(j.priceTo)}</p></div>
        <dl className="mt-6 grid grid-cols-2 cells gap-px overflow-hidden rounded-2xl border bg-card sm:grid-cols-4">{[["Homes", j.configs], ["Total units", String(j.units)], ["Handover", j.possession], ["Progress", `${j.progress}% complete`]].map(([k, v]) => <div key={k} className="bg-card px-4 py-3"><dt className="text-[13px] text-muted-foreground">{k}</dt><dd className="mt-0.5 font-bold">{v}</dd></div>)}</dl>
        <SectionBlock title="About the project" className="mt-7"><p className="max-w-[68ch] text-[#393843]">{j.about}</p></SectionBlock>
        <SectionBlock title="Homes and prices"><ul className="divide-y rounded-2xl border bg-card">{j.units_.map((u) => <li key={u.name} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5"><span className="w-36 font-bold">{u.name}</span><span className="text-sm text-muted-foreground">{u.area}</span><span className="font-bold">From {u.price}</span></li>)}</ul></SectionBlock>
        <SectionBlock title="Amenities"><ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">{j.amenities.map((a) => <li key={a} className="flex items-center gap-2 text-sm"><Check className="size-4 text-ring" />{a}</li>)}</ul></SectionBlock>
        <SectionBlock title="Location"><DemoMap region={db.localities.find((l) => l.city === j.city)?.region ?? "mumbai"} pins={pins} selected={j.id} single className="h-80 rounded-xl border" /></SectionBlock>
      </div><aside><div className="sticky top-20 rounded-2xl border bg-card p-5 shadow-card"><EnquiryPanel subjectId={j.id} kind="Project" /></div></aside></div>
    </div>
  );
}
