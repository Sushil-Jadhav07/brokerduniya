import { useNavigate, useSearchParams } from "react-router";
import { BellPlus, LayoutGrid, List, Map as MapIcon, Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { LocationPicker } from "@/components/layout/location-picker";
import { DemoMap } from "@/components/map/demo-map";
import { BudgetFilter, BudgetSlider } from "@/components/property/budget-filter";
import { PropertyCard } from "@/components/property/property-card";
import { EmptyState } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Checkbox, Chip, Segmented, Slider } from "@/components/ui/controls";
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { useDebounced } from "@/hooks/use-actions";
import { AMENITIES, FURNISHING, parseFilters, searchListings, SORTS, toQuery, type Filters } from "@/lib/filters";
import { inr, plural } from "@/lib/format";
import { km } from "@/lib/geo";
import { useDB, useSession } from "@/lib/store";
import { cn } from "@/lib/utils";
import { customerService } from "@/services/customer";
import type { Region } from "@/types";

const PAGE = 12;
const toggle = <T,>(l: T[], v: T) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);

export default function SearchPage() {
  const db = useDB(), { role } = useSession(), navigate = useNavigate(), [params] = useSearchParams(), qs = params.toString();
  const f = useMemo(() => parseFilters(new URLSearchParams(qs)), [qs]), [text, setText] = useState(f.q), dText = useDebounced(text), sent = useRef(f.q);
  const [picked, setPicked] = useState<string | null>(null), [hover, setHover] = useState<string | null>(null), [more, setMore] = useState(false), [shown, setShown] = useState(PAGE), [regionPick, setRegionPick] = useState<Region | null>(null), listRef = useRef<HTMLDivElement>(null);
  const set = (patch: Partial<Filters>) => { setShown(PAGE); setRegionPick(null); navigate(`/search?${toQuery({ ...f, ...patch })}`, { replace: true, preventScrollReset: true }); };
  useEffect(() => { if (dText !== sent.current) { sent.current = dText; set({ q: dText }); } }, [dText]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (f.q !== sent.current) { sent.current = f.q; setText(f.q); } }, [f.q]);

  const results = useMemo(() => searchListings(db, f), [db, f]);
  const regionOf = (city: string): Region => db.cities.find((c) => c.name === city)?.region ?? "mumbai";
  const counts = { mumbai: 0, pune: 0, bengaluru: 0, delhi: 0 } as Record<Region, number>; results.forEach((p) => { counts[regionOf(p.city)]++; });
  const busiest = (Object.keys(counts) as Region[]).sort((a, b) => counts[b] - counts[a])[0], region = regionPick ?? (f.city ? regionOf(f.city) : f.within ? regionOf(db.location.city) : results.length ? busiest : regionOf(db.location.city));
  const pins = useMemo(() => results.filter((p) => db.cities.find((c) => c.name === p.city)?.region === region), [results, region, db.cities]);
  const mapList = f.view === "map" ? [...pins, ...results.filter((p) => !pins.includes(p))] : results;
  const types = db.types.filter((t) => t.active && (!f.category || t.group === f.category));
  const builderName = (id: string) => db.builders.find((b) => b.id === id)?.name ?? id;
  const chips: [string, Partial<Filters>][] = [
    ...(f.city ? [[f.city, { city: "" }] as [string, Partial<Filters>]] : []), ...(f.category ? [[f.category, { category: "", types: [] }] as [string, Partial<Filters>]] : []), ...f.types.map((t) => [t, { types: toggle(f.types, t) }] as [string, Partial<Filters>]),
    ...f.builders.map((b) => [`By ${builderName(b)}`, { builders: toggle(f.builders, b) }] as [string, Partial<Filters>]), ...f.bhk.map((b) => [`${b}${b >= 5 ? "+" : ""} BHK`, { bhk: toggle(f.bhk, b) }] as [string, Partial<Filters>]), ...(f.min ? [[`From ${inr(f.min)}`, { min: 0 }] as [string, Partial<Filters>]] : []), ...(f.max ? [[`Up to ${inr(f.max)}`, { max: 0 }] as [string, Partial<Filters>]] : []),
    ...(f.areaMin || f.areaMax ? [[`${f.areaMin || 0} to ${f.areaMax || "6,000+"} sq ft`, { areaMin: 0, areaMax: 0 }] as [string, Partial<Filters>]] : []), ...f.furnishing.map((x) => [x, { furnishing: toggle(f.furnishing, x) }] as [string, Partial<Filters>]), ...f.amenities.map((x) => [x, { amenities: toggle(f.amenities, x) }] as [string, Partial<Filters>]),
    ...(f.possession ? [[f.possession, { possession: "" }] as [string, Partial<Filters>]] : []), ...(f.verified ? [["Verified only", { verified: false }] as [string, Partial<Filters>]] : []), ...(f.within ? [[`Within ${f.within} km of ${db.location.locality}`, { within: 0 }] as [string, Partial<Filters>]] : []),
  ];
  const reset = () => { setText(""); sent.current = ""; navigate(`/search?${toQuery({ purpose: f.purpose, view: f.view })}`, { replace: true, preventScrollReset: true }); };
  const title = `${f.category === "Commercial" ? "Commercial property" : "Property"} ${f.purpose === "Rent" ? "for rent" : f.purpose === "Buy" ? "for sale" : "for sale and rent"}${f.builders.length === 1 ? ` by ${builderName(f.builders[0])}` : ""}${f.q ? ` in ${f.q}` : f.city ? ` in ${f.city}` : ""}`;
  function saveSearch() { const name = [f.bhk.length ? `${f.bhk.join(", ")} BHK` : f.types[0] ?? "Property", f.purpose === "Rent" ? "to rent" : "to buy", f.q || f.city ? `in ${f.q || f.city}` : ""].filter(Boolean).join(" "); customerService.saveSearch(name, toQuery({ ...f, view: "grid" })); toast.success("Search saved with alerts on", { action: { label: "View", onClick: () => navigate(role === "customer" ? "/account/searches" : "/login?next=/account/searches") } }); }
  function selectPin(id: string) { setPicked(id); const i = mapList.findIndex((p) => p.id === id); if (i >= shown) setShown(i + PAGE); setTimeout(() => listRef.current?.querySelector(`[data-property="${id}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth", inline: "center" }), 30); }
  const extra = f.furnishing.length + f.amenities.length + +!!f.possession + +f.verified + +!!f.within + +!!(f.areaMin || f.areaMax);

  const filterBody = (
    <div className="space-y-7">
      <fieldset className="lg:hidden"><legend className="mb-2.5 text-sm font-bold">City</legend><div><Select aria-label="City" value={f.city} onChange={(e) => set({ city: e.target.value })}><option value="">All cities</option>{db.cities.map((c) => <option key={c.name}>{c.name}</option>)}</Select></div></fieldset>
      <fieldset className="lg:hidden"><legend className="mb-2.5 text-sm font-bold">Budget</legend><BudgetSlider f={f} onCommit={(min, max) => set({ min, max })} /></fieldset>
      <fieldset><legend className="mb-2.5 text-sm font-bold">Category</legend><Segmented label="Category" value={f.category || "All"} onChange={(v) => set({ category: v === "All" ? "" : (v as Filters["category"]), types: [] })} options={[{ value: "All", label: "All" }, { value: "Residential", label: "Residential" }, { value: "Commercial", label: "Commercial" }]} className="flex" /></fieldset>
      <fieldset><legend className="mb-2.5 text-sm font-bold">Property type</legend><div className="flex flex-wrap gap-2">{types.map((t) => <Chip key={t.id} on={f.types.includes(t.name)} onClick={() => set({ types: toggle(f.types, t.name) })}>{t.name}</Chip>)}</div></fieldset>
      <fieldset><legend className="mb-2.5 text-sm font-bold">Builder</legend><div className="flex flex-wrap gap-2">{db.builders.filter((b) => b.active).map((b) => <Chip key={b.id} on={f.builders.includes(b.id)} onClick={() => set({ builders: toggle(f.builders, b.id) })}>{b.name}</Chip>)}</div></fieldset>
      {f.category !== "Commercial" && <fieldset><legend className="mb-2.5 text-sm font-bold">Bedrooms</legend><div className="flex flex-wrap gap-2">{[1, 2, 3, 4, 5].map((b) => <Chip key={b} on={f.bhk.includes(b)} onClick={() => set({ bhk: toggle(f.bhk, b) })}>{b}{b === 5 && "+"} BHK</Chip>)}</div></fieldset>}
      <AreaSlider min={f.areaMin} max={f.areaMax} onCommit={(areaMin, areaMax) => set({ areaMin, areaMax })} />
      <fieldset><legend className="mb-2.5 text-sm font-bold">Distance from you</legend><div className="flex flex-wrap gap-2">{[0, 2, 5, 10, 25].map((d) => <Chip key={d} on={f.within === d} onClick={() => set({ within: d })}>{d ? `${d} km` : "Any"}</Chip>)}</div><p className="mt-2 text-[13px] text-muted-foreground">Measured from {db.location.label}. <LocationPicker><button type="button" className="font-semibold text-ring underline">Change</button></LocationPicker></p></fieldset>
      <fieldset><legend className="mb-2.5 text-sm font-bold">Construction status</legend><div className="flex flex-wrap gap-2">{["", "Ready to move", "Under construction"].map((x) => <Chip key={x} on={f.possession === x} onClick={() => set({ possession: x })}>{x || "Any"}</Chip>)}</div></fieldset>
      <fieldset><legend className="mb-2.5 text-sm font-bold">Furnishing</legend><div className="space-y-2.5">{FURNISHING.map((x) => <Checkbox key={x} label={x} checked={f.furnishing.includes(x)} onCheckedChange={() => set({ furnishing: toggle(f.furnishing, x) })} />)}</div></fieldset>
      <fieldset><legend className="mb-2.5 text-sm font-bold">Amenities</legend><div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">{AMENITIES.map((x) => <Checkbox key={x} label={x} checked={f.amenities.includes(x)} onCheckedChange={() => set({ amenities: toggle(f.amenities, x) })} />)}</div></fieldset>
      <Checkbox label="Verified listings only" checked={f.verified} onCheckedChange={(v) => set({ verified: v === true })} />
    </div>
  );
  const empty = <EmptyState icon={SearchX} title="No properties match these filters" body="Remove a filter or widen the budget to see more." action={<><Button onClick={reset}>Reset filters</Button><Button variant="outline" onClick={saveSearch}><BellPlus />Alert me about new matches</Button></>} />;

  return (
    <div className="wrap-page">
      <div className={cn("z-20 border-b bg-background py-3", f.view !== "map" && "sticky top-16")}>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented label="Purpose" value={f.purpose} onChange={(v) => set({ purpose: v, min: 0, max: 0 })} options={[{ value: "Buy", label: "Buy" }, { value: "Rent", label: "Rent" }, ...(f.purpose === "All" ? [{ value: "All" as const, label: "Both" }] : [])]} />
          <div className="relative min-w-0 flex-1 basis-40 sm:basis-56"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Area, project or builder" aria-label="Search by area, project or builder" className="pl-9 pr-9" />{text && <button type="button" aria-label="Clear search" onClick={() => setText("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1"><X className="size-4" /></button>}</div>
          <Select aria-label="City" value={f.city} onChange={(e) => set({ city: e.target.value })} wrapClassName="hidden w-36 lg:block"><option value="">All cities</option>{db.cities.map((c) => <option key={c.name}>{c.name}</option>)}</Select>
          <Select aria-label="Builder" value={f.builders.length === 1 ? f.builders[0] : ""} onChange={(e) => set({ builders: e.target.value ? [e.target.value] : [] })} wrapClassName="hidden w-44 lg:block"><option value="">{f.builders.length > 1 ? `${f.builders.length} builders` : "All builders"}</option>{db.builders.filter((b) => b.active).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select>
          <BudgetFilter f={f} onCommit={(min, max) => set({ min, max })} className="hidden w-44 lg:flex" />
          <Dialog open={more} onOpenChange={setMore}><DialogTrigger asChild><Button variant="outline"><SlidersHorizontal />Filters{extra > 0 && ` (${extra})`}</Button></DialogTrigger>
            <DialogContent title="Filters" side="right"><DialogBody>{filterBody}</DialogBody><DialogFooter className="justify-between"><Button variant="ghost" onClick={reset}>Reset filters</Button><Button onClick={() => setMore(false)}>Show {plural(results.length, "property", "properties")}</Button></DialogFooter></DialogContent></Dialog>
          <Segmented label="View" value={f.view} onChange={(v) => { setPicked(null); set({ view: v }); }} options={[{ value: "grid", label: <LayoutGrid />, title: "Grid view" }, { value: "list", label: <List />, title: "List view" }, { value: "map", label: <MapIcon />, title: "Map view" }]} />
        </div>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3 py-4">
        <div><h1 className={cn("font-extrabold", f.view === "map" ? "text-lg" : "text-xl md:text-2xl")}>{title}</h1><p className="mt-0.5 text-sm text-muted-foreground" aria-live="polite">{plural(results.length, "property", "properties")} found</p></div>
        <div className="flex items-center gap-2"><Button variant="outline" onClick={saveSearch}><BellPlus />Save search</Button><Select aria-label="Sort by" value={f.sort} onChange={(e) => set({ sort: e.target.value })} wrapClassName="w-44">{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select></div>
        {chips.length > 0 && <div className="flex w-full flex-wrap items-center gap-1.5">{chips.map(([l, patch]) => <button key={l} type="button" onClick={() => set(patch)} aria-label={`Remove ${l}`} className="flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-[13px] font-semibold text-primary hover:bg-[#d4d1ea]">{l}<X className="size-3.5" /></button>)}<button type="button" onClick={reset} className="px-2 text-[13px] font-semibold text-ring hover:underline">Reset filters</button></div>}
      </div>
      {f.view === "map" ? (
        <div className="grid overflow-hidden rounded-3xl border max-lg:-mx-4 max-lg:rounded-none max-lg:border-x-0 lg:h-[calc(100dvh-90px)] lg:grid-cols-[minmax(400px,44%)_1fr]">
          <DemoMap region={region} regionCounts={counts} onRegion={setRegionPick} pins={pins} selected={picked} hovered={hover} onSelect={selectPin} onHover={setHover} you className="sticky top-16 z-10 h-[46dvh] lg:order-2 lg:relative lg:top-0 lg:h-full" />
          <div ref={listRef} className="no-scrollbar overflow-y-auto bg-background p-4 lg:order-1 lg:h-full" data-testid="map-list" data-lenis-prevent>{mapList.length ? <div className="space-y-3">{mapList.slice(0, shown).map((p) => <PropertyCard key={p.id} p={p} layout="row" active={picked === p.id || hover === p.id} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)} onSelect={() => { setPicked(p.id); const r = regionOf(p.city); if (r !== region) setRegionPick(r); }} className="cursor-pointer" />)}{mapList.length > shown && <Button variant="outline" className="w-full" onClick={() => setShown(shown + PAGE)}>Show more</Button>}</div> : empty}</div>
        </div>
      ) : results.length === 0 ? empty : (
        <><div className={cn(f.view === "grid" ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "space-y-4")}>{results.slice(0, shown).map((p, i) => <PropertyCard key={p.id} p={p} layout={f.view as "grid" | "list"} priority={i < 4} distance={f.sort === "nearest" || f.within ? km(db.location, p) : undefined} />)}</div>
          {results.length > shown && <div className="mt-8 text-center"><p className="mb-3 text-sm text-muted-foreground">Showing {shown} of {results.length}</p><Button variant="outline" size="lg" onClick={() => setShown(shown + PAGE)}>Show more properties</Button></div>}</>
      )}
    </div>
  );
}
function AreaSlider({ min, max, onCommit }: { min: number; max: number; onCommit: (a: number, b: number) => void }) {
  const [v, setV] = useState([min, max || 6000]);
  useEffect(() => setV([min, max || 6000]), [min, max]);
  return <fieldset><legend className="mb-2.5 text-sm font-bold">Carpet area</legend><Slider min={0} max={6000} step={100} value={v} thumbLabels={["Minimum area", "Maximum area"]} thumbText={(n) => `${n} square feet`} onValueChange={setV} onValueCommit={([a, b]) => onCommit(a, b === 6000 ? 0 : b)} /><p className="tnum mt-2 text-[13px] text-muted-foreground">{v[0].toLocaleString("en-IN")} to {v[1] === 6000 ? "6,000+" : v[1].toLocaleString("en-IN")} sq ft</p></fieldset>;
}
