import { Link } from "react-router";
import { Building2 } from "lucide-react";
import { useState } from "react";
import { EmptyState, PageHeader } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/controls";
import { inr, plural } from "@/lib/format";
import { useDB } from "@/lib/store";
import { builderOf } from "@/services/selectors";
export default function ProjectsPage() {
  const db = useDB(), [city, setCity] = useState(""), all = db.projects.filter((p) => p.active), list = all.filter((p) => !city || p.city === city);
  return (
    <div className="wrap-page pt-8">
      <PageHeader title="New residential projects" body="Compare unit sizes, starting prices and handover dates, then send one enquiry." />
      <div className="mb-6 flex flex-wrap gap-2"><Chip on={!city} onClick={() => setCity("")}>All cities</Chip>{db.cities.map((c) => <Chip key={c.name} on={city === c.name} onClick={() => setCity(c.name)}>{c.name}</Chip>)}</div>
      {list.length ? <div className="grid gap-5">{list.map((j) => (
        <article key={j.id} className="grid overflow-hidden rounded-2xl border bg-card shadow-card md:grid-cols-[42%_1fr]">
          <Link to={`/projects/${j.id}`} tabIndex={-1} aria-hidden><Photo src={j.image} alt="" className="h-60 md:h-full" /></Link>
          <div className="p-5 md:p-7"><div className="flex flex-wrap gap-2"><Badge tone={j.stage === "Newly launched" ? "amber" : "green"}>{j.stage}</Badge></div><h2 className="mt-3 text-2xl font-extrabold"><Link to={`/projects/${j.id}`} className="hover:underline">{j.name}</Link></h2><p className="mt-1 text-sm text-muted-foreground">By {builderOf(db, j.builderId)?.name}, {j.locality}, {j.city}</p>
            <p className="mt-4 text-xl font-extrabold">{inr(j.priceFrom)} to {inr(j.priceTo)}</p>
            <dl className="mt-4 grid grid-cols-3 gap-4 text-sm"><div><dt className="text-[13px] text-muted-foreground">Homes</dt><dd className="font-semibold">{j.configs}</dd></div><div><dt className="text-[13px] text-muted-foreground">Handover</dt><dd className="font-semibold">{j.possession}</dd></div><div><dt className="text-[13px] text-muted-foreground">Size</dt><dd className="font-semibold">{plural(j.units, "home")}</dd></div></dl>
            <div className="mt-5"><div className="flex justify-between text-[13px]"><span className="text-muted-foreground">Construction progress</span><span className="font-semibold">{j.progress}%</span></div><div className="mt-1.5 h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-ring" style={{ width: `${j.progress}%` }} /></div></div>
            <Button asChild className="mt-6"><Link to={`/projects/${j.id}`}>View project</Link></Button></div>
        </article>))}</div> : <EmptyState icon={Building2} title={`No new projects in ${city} yet`} body="Look at ready homes there, or pick another city." action={<><Button onClick={() => setCity("")}>Show all cities</Button><Button asChild variant="outline"><Link to={`/search?purpose=Buy&city=${encodeURIComponent(city)}`}>Homes in {city}</Link></Button></>} />}
    </div>
  );
}
