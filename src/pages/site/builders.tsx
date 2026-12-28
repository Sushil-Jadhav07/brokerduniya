import { Building2, Search } from "lucide-react";
import { useState } from "react";
import { Reveal, SplitHeading } from "@/components/motion";
import { BuilderTile, useBuilders } from "@/components/property/builder-tile";
import { EmptyState } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/controls";
import { Input } from "@/components/ui/input";
import { useDB } from "@/lib/store";

export default function BuildersPage() {
  const db = useDB(), all = useBuilders(), [q, setQ] = useState(""), [city, setCity] = useState(""), list = all.filter((b) => b.builder.name.toLowerCase().includes(q.toLowerCase()) && (!city || b.cities.includes(city)));
  return (
    <div className="wrap-page pt-10"><SplitHeading as="h1" className="text-[36px] font-extrabold tracking-[-0.035em] md:text-[56px]">Search by builder</SplitHeading><p className="mt-2 text-muted-foreground">Pick a builder to see every home and project we have from them.</p>
      <div className="mb-7 mt-7 flex flex-wrap items-center gap-2"><div className="relative w-full sm:w-80"><Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Builder name" aria-label="Search builders" className="pl-10" /></div><Chip on={!city} onClick={() => setCity("")}>All cities</Chip>{db.cities.map((c) => <Chip key={c.name} on={city === c.name} onClick={() => setCity(c.name)}>{c.name}</Chip>)}</div>
      {list.length ? <Reveal key={city} className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">{list.map((b) => <BuilderTile key={b.builder.id} item={b} />)}</Reveal> : <EmptyState icon={Building2} title="No builders match" body="Try another name or city." action={<Button onClick={() => { setQ(""); setCity(""); }}>Show all builders</Button>} />}
      <p className="mt-8 text-[13px] text-muted-foreground">Builder names are examples for this prototype. The homes shown are samples, not offers from these builders.</p>
    </div>
  );
}
