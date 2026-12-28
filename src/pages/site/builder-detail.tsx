import { Building2 } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { Reveal, SplitHeading } from "@/components/motion";
import { useBuilders } from "@/components/property/builder-tile";
import { PropertyCard } from "@/components/property/property-card";
import { EmptyState } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { inr, plural } from "@/lib/format";

export default function BuilderPage() {
  const { id = "" } = useParams(), item = useBuilders().find((b) => b.builder.id === id), [tab, setTab] = useState<"All" | "Buy" | "Rent">("All");
  if (!item) return <div className="wrap-page py-16"><EmptyState icon={Building2} title="We don't have this builder" body="They may have been removed from the site." action={<Button asChild><Link to="/builders">See all builders</Link></Button>} /></div>;
  const list = item.list.filter((p) => tab === "All" || p.purpose === tab), n = (t: string) => item.list.filter((p) => p.purpose === t).length;
  return (
    <div className="wrap-page pt-4"><nav aria-label="Breadcrumb" className="mb-3 text-[13px] text-muted-foreground"><Link to="/builders" className="hover:underline">Builders</Link> / {item.builder.name}</nav>
      <header className="overflow-hidden rounded-[32px] bg-night text-white md:grid md:grid-cols-[1fr_1.15fr]"><div className="flex flex-col justify-center px-6 py-9 md:px-12 md:py-16"><SplitHeading as="h1" className="text-[38px] font-extrabold tracking-[-0.04em] md:text-[60px]">{item.builder.name}</SplitHeading><p className="mt-3 max-w-[44ch] text-white/80">{plural(item.list.length, "property", "properties")}{item.projects.length > 0 && ` and ${plural(item.projects.length, "new project")}`} in {item.cities.join(", ") || "our cities"}{item.from > 0 && `, from ${inr(item.from)}`}</p><Button asChild variant="sun" size="lg" className="mt-6 w-fit"><Link to="/enquire">Enquire now</Link></Button></div><Photo src={item.builder.image} alt="" priority className="h-60 md:h-auto md:min-h-[400px]" sizes="(min-width:768px) 760px, 100vw" /></header>
      {item.projects.length > 0 && <section className="mt-10"><h2 className="mb-4 text-2xl font-extrabold">New projects</h2><Reveal className="grid gap-4 md:grid-cols-2">{item.projects.map((j) => <Link key={j.id} to={`/projects/${j.id}`} className="group flex gap-4 rounded-3xl border bg-card p-3 shadow-card hover:border-primary/40"><Photo src={j.image} alt="" className="h-28 w-36 shrink-0 rounded-2xl" sizes="144px" /><span className="min-w-0 self-center"><span className="block text-lg font-bold group-hover:underline">{j.name}</span><span className="block text-sm text-muted-foreground">{j.configs}, {j.locality}, {j.city}</span><span className="mt-1.5 block font-bold">From {inr(j.priceFrom)}</span></span></Link>)}</Reveal></section>}
      <section className="mt-10"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-extrabold">Homes and offices</h2><Segmented label="Buy or rent" value={tab} onChange={setTab} options={[{ value: "All", label: `All (${item.list.length})` }, { value: "Buy", label: `Buy (${n("Buy")})` }, { value: "Rent", label: `Rent (${n("Rent")})` }]} /></div>
        {list.length ? <Reveal key={tab} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{list.map((p) => <PropertyCard key={p.id} p={p} />)}</Reveal> : <EmptyState icon={Building2} title="Nothing here right now" body="Send your requirement and we'll look for you." action={<Button asChild variant="sun"><Link to="/enquire">Enquire now</Link></Button>} />}
        <p className="mt-6 text-[13px] text-muted-foreground">Sample listings for this prototype, not offers from {item.builder.name}. <Link to={`/search?purpose=All&builder=${id}`} className="font-semibold text-ring underline">Search with more filters</Link></p></section>
    </div>
  );
}
