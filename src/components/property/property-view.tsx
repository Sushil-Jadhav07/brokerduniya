import { Link } from "react-router";
import { BadgeCheck, Bus, Check, GitCompareArrows, Heart, Hospital, MapPin, RotateCcw, School, ShoppingBag, TreePine, View } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { DemoMap } from "@/components/map/demo-map";
import { Photo } from "@/components/shared/photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useListingActions } from "@/hooks/use-actions";
import { publicListings } from "@/lib/filters";
import { inr, inrFull, sqft } from "@/lib/format";
import { km } from "@/lib/geo";
import { useDB } from "@/lib/store";
import { cn } from "@/lib/utils";
import { builderOf } from "@/services/selectors";
import type { Property } from "@/types";
import { EnquiryBar, EnquiryPanel } from "@/components/enquiry/enquiry-panel";
import { ShareReport } from "./share-report";
import { FloorPlan } from "./floor-plan";
import { Gallery } from "./gallery";
import { Price, PropertyCard } from "./property-card";

const KIND: Record<string, typeof Bus> = { transit: Bus, school: School, hospital: Hospital, shopping: ShoppingBag, park: TreePine };
export function SectionBlock({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) { return <section className={cn("border-t py-7", className)}><h2 className="mb-4 text-xl font-bold">{title}</h2>{children}</section>; }

/** Placeholder for a 360 tour: drag or use the slider keys to look around one photo. */
export function VirtualTour({ image }: { image: string }) {
  const [on, setOn] = useState(false), [x, setX] = useState(50), drag = useRef<{ x: number; s: number } | null>(null);
  return (
    <div className="relative overflow-hidden rounded-xl">
      <div className={cn("relative aspect-[16/8] overflow-hidden", on && "cursor-grab touch-pan-y active:cursor-grabbing")} onPointerDown={(e) => { if (on) { drag.current = { x: e.clientX, s: x }; e.currentTarget.setPointerCapture(e.pointerId); } }} onPointerMove={(e) => { if (drag.current) setX(Math.min(100, Math.max(0, drag.current.s - (e.clientX - drag.current.x) / 5))); }} onPointerUp={() => { drag.current = null; }}>
        <div className="absolute inset-y-0 w-[170%]" style={{ left: `${-0.7 * x}%` }}><Photo src={image} alt="Virtual tour preview" className="size-full" sizes="1200px" /></div>
        {!on && <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#100d21]/55 p-4 text-center text-white"><p className="text-sm">A 360° tour will sit here. Try a one-room preview.</p><Button variant="light" className="mt-3" onClick={() => setOn(true)}><View />Start preview</Button></div>}
      </div>
      {on && <div className="flex items-center gap-3 border border-t-0 bg-card px-4 py-2.5 text-[13px] text-muted-foreground"><label className="flex flex-1 items-center gap-3">Look around<input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} className="flex-1 accent-[#392e7c]" /></label><Button size="sm" variant="ghost" onClick={() => { setOn(false); setX(50); }}><RotateCcw />End</Button></div>}
    </div>
  );
}

export function PropertyView({ p, preview }: { p: Property; preview?: boolean }) {
  const db = useDB(), act = useListingActions(p.id);
  const pins = useMemo(() => [p], [p]), region = db.localities.find((l) => l.city === p.city)?.region ?? "mumbai";
  const similar = publicListings(db).filter((x) => x.id !== p.id && x.purpose === p.purpose && x.category === p.category).sort((a, b) => (+(b.city === p.city) - +(a.city === p.city)) * 1000 + Math.abs(a.bhk - p.bhk) - Math.abs(b.bhk - p.bhk) + (km(p, a) - km(p, b)) / 100).slice(0, 3);
  const facts: [string, string][] = ([
    ["Builder", builderOf(db, p.builderId)?.name ?? ""], ["Property type", p.type], ["Configuration", p.bhk ? (p.type === "Studio" ? "Studio" : `${p.bhk} BHK`) : ""], ["Bathrooms", p.bathrooms ? String(p.bathrooms) : ""], [p.type === "Plot" ? "Plot area" : "Carpet area", sqft(p.area)],
    ["Rate", p.purpose === "Buy" ? `${inrFull(p.price / p.area)} per sq ft` : ""], ["Furnishing", p.type === "Plot" ? "" : p.furnishing], ["Status", p.possession], ["Floor", p.floor ? `${p.floor} of ${p.totalFloors}` : ""], ["Facing", p.facing],
    ["Parking", p.parking ? `${p.parking} covered` : ""], ["Building age", p.ageYears ? `${p.ageYears} ${p.ageYears === 1 ? "year" : "years"}` : p.possession === "Under construction" ? "New building" : ""], ["Deposit", p.deposit ? inr(p.deposit) : ""], ["Maintenance", p.maintenance ? `${inrFull(p.maintenance)} a month` : ""],
  ] as [string, string][]).filter(([, v]) => v);
  return (
    <div className="wrap-page pb-24 pt-4 lg:pb-0">
      <nav aria-label="Breadcrumb" className="mb-3 truncate text-[13px] text-muted-foreground"><Link to={`/search?purpose=${p.purpose}`} className="hover:underline">{p.purpose}</Link> / <Link to={`/search?purpose=${p.purpose}&city=${encodeURIComponent(p.city)}`} className="hover:underline">{p.city}</Link> / <Link to={`/search?purpose=${p.purpose}&city=${encodeURIComponent(p.city)}&q=${encodeURIComponent(p.locality)}`} className="hover:underline">{p.locality}</Link></nav>
      <Gallery images={p.images} title={p.title} />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">{p.verified && <Badge tone="green"><BadgeCheck />Verified listing</Badge>}{p.featured && <Badge tone="amber">Featured</Badge>}<Badge>{p.possession}</Badge>{p.status !== "Published" && !preview && <Badge tone="blue">{p.status}</Badge>}</div>
          <div className="mt-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-2"><div><h1 className="text-2xl font-extrabold md:text-[32px]">{p.title}</h1><p className="mt-2 flex items-center gap-1.5 text-muted-foreground"><MapPin className="size-4" />{p.building}, {p.locality}, {p.city}</p></div><Price p={p} className="text-[28px] md:text-[32px]" /></div>
          <div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" size="sm" disabled={preview} onClick={act.toggleSaved} aria-pressed={act.saved}><Heart className={cn(act.saved && "fill-[#c2453b] text-[#c2453b]")} />{act.saved ? "Saved" : "Save"}</Button><Button variant="outline" size="sm" disabled={preview} onClick={act.toggleCompare} aria-pressed={act.compared}><GitCompareArrows />{act.compared ? "Comparing" : "Compare"}</Button><ShareReport id={p.id} title={p.title} disabled={preview} /></div>
          <dl className="mt-6 grid grid-cols-2 cells gap-px overflow-hidden rounded-2xl border bg-card sm:grid-cols-3 xl:grid-cols-4">{facts.map(([k, v]) => <div key={k} className="bg-card px-4 py-3"><dt className="text-[13px] text-muted-foreground">{k}</dt><dd className="mt-0.5 font-bold">{v}</dd></div>)}</dl>
          <SectionBlock title="About this property" className="mt-7"><p className="max-w-[68ch] whitespace-pre-line text-[#393843]">{p.description}</p></SectionBlock>
          <SectionBlock title="Amenities"><ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-3">{p.amenities.map((a) => <li key={a} className="flex items-center gap-2 text-sm"><Check className="size-4 shrink-0 text-ring" />{a}</li>)}</ul></SectionBlock>
          <SectionBlock title={p.type === "Plot" ? "Plot plan" : "Floor plan"}><FloorPlan p={p} /></SectionBlock>
          {p.type !== "Plot" && <SectionBlock title="Virtual tour"><VirtualTour image={p.images[1] ?? p.images[0]} />{p.videoName && <p className="mt-2 text-[13px] text-muted-foreground">Video attached: {p.videoName}</p>}</SectionBlock>}
          <SectionBlock title="Location and nearby"><DemoMap region={region} pins={pins} selected={p.id} single className="h-80 rounded-xl border" /><p className="mt-2 text-[13px] text-muted-foreground">The pin shows the approximate area. Our team shares the exact address before your meeting.</p>
            <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">{p.nearby.map((n) => { const I = KIND[n.kind] ?? MapPin; return <li key={n.name} className="flex items-center gap-3 border-b py-2.5 text-sm"><I className="size-4 text-ring" />{n.name}<span className="tnum ml-auto text-muted-foreground">{n.km} km</span></li>; })}</ul></SectionBlock>
        </div>
        <aside id="enquire"><div className="rounded-3xl border bg-card p-5 shadow-card md:p-6 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-96px)] lg:overflow-y-auto" data-lenis-prevent><EnquiryPanel subjectId={p.id} kind={p.purpose} preview={preview} /></div></aside>
      </div>
      {!preview && similar.length > 0 && <section className="mt-4 border-t py-8"><h2 className="mb-5 text-xl font-bold">Similar properties</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((s, i) => <PropertyCard key={s.id} p={s} className={cn(i === 2 && "sm:hidden lg:flex")} />)}</div></section>}
      <div className={cn("fixed inset-x-0 bottom-0 z-20 border-t bg-card p-3 lg:hidden", preview && "hidden")}><EnquiryBar subjectId={p.id} kind={p.purpose} price={<Price p={p} className="text-lg" />} /></div>
    </div>
  );
}
