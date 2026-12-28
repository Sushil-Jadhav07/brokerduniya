import { Link } from "react-router";
import { Check, GitCompareArrows, Minus, X } from "lucide-react";
import { EmptyState } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { inr, inrFull, sqft } from "@/lib/format";
import { km } from "@/lib/geo";
import { useDB, useSession } from "@/lib/store";
import { cn } from "@/lib/utils";
import { customerService } from "@/services/customer";
import { builderOf } from "@/services/selectors";
import type { Property } from "@/types";
import { Price } from "./property-card";

export function ComparisonView() {
  const db = useDB(), { userId } = useSession(), list = (db.compare[userId] ?? []).map((id) => db.properties.find((p) => p.id === id)).filter((p) => !!p);
  if (!list.length) return <EmptyState icon={GitCompareArrows} title="Nothing to compare yet" body="Choose Compare on any property card. You can line up as many as four." action={<Button asChild><Link to="/search">Browse properties</Link></Button>} />;
  const best = (fn: (p: Property) => number, low = true) => { const v = list.map(fn); return list.length > 1 && new Set(v).size > 1 && new Set(list.map((p) => p.purpose)).size === 1 ? (low ? Math.min(...v) : Math.max(...v)) : NaN; };
  const rate = (p: Property) => p.price / p.area, bRate = best(rate), bArea = best((p) => p.area, false), bPrice = best((p) => p.price), dist = (p: Property) => km(db.location, p), near = best(dist);
  const mark = (v: React.ReactNode, on: boolean, label: string) => <span className="flex flex-wrap items-center gap-1.5">{v}{on && <Badge tone="green">{label}</Badge>}</span>;
  const rows: [string, (p: Property) => React.ReactNode][] = [
    ["Price", (p) => mark(<strong>{inr(p.price)}{p.purpose === "Rent" && "/month"}</strong>, p.price === bPrice, "Lowest")], ["Rate", (p) => mark(`${inrFull(rate(p))} per sq ft`, rate(p) === bRate, "Lowest")], ["Area", (p) => mark(sqft(p.area), p.area === bArea, "Largest")],
    ["Type", (p) => p.type], ["Bedrooms", (p) => (p.bhk ? `${p.bhk} BHK` : "Not applicable")], ["Bathrooms", (p) => p.bathrooms || "None"], ["Furnishing", (p) => p.furnishing], ["Status", (p) => p.possession], ["Floor", (p) => (p.floor ? `${p.floor} of ${p.totalFloors}` : "Ground level")], ["Parking", (p) => (p.parking ? `${p.parking} covered` : "None")], ["Maintenance", (p) => (p.maintenance ? `${inrFull(p.maintenance)} a month` : "None")],
    ["Distance", (p) => mark(dist(p) > 200 ? "Another city" : `${dist(p).toFixed(1)} km`, dist(p) === near && near < 200, "Closest")], ["Verified", (p) => (p.verified ? "Yes" : "Not yet")], ["Builder", (p) => builderOf(db, p.builderId)?.name ?? "Independent"],
  ];
  const am = [...new Set(list.flatMap((p) => p.amenities))].sort((a, b) => list.filter((p) => p.amenities.includes(b)).length - list.filter((p) => p.amenities.includes(a)).length).slice(0, 12), cols = { gridTemplateColumns: `repeat(${list.length}, minmax(0, 1fr))` };
  const Row = ({ label, cells }: { label: string; cells: React.ReactNode[] }) => <div className="border-b last:border-0 md:grid md:grid-cols-[150px_1fr]"><div className="bg-[#f9f8fb] px-4 pt-2.5 text-[13px] font-semibold text-muted-foreground md:py-3">{label}</div><div className="grid" style={cols}>{cells.map((c, i) => <div key={i} className="min-w-0 border-l px-3 py-2.5 text-[13px] first:border-l-0 md:px-4 md:py-3 md:text-sm md:first:border-l">{c}</div>)}</div></div>;
  return (
    <><div className="mb-3 flex justify-end"><Button variant="ghost" size="sm" onClick={() => customerService.clearCompare()}>Clear all</Button></div>
      <div className="overflow-hidden rounded-2xl border bg-card shadow-card"><div className="border-b md:grid md:grid-cols-[150px_1fr]"><div className="hidden bg-[#f9f8fb] md:block" /><div className="grid" style={cols}>{list.map((p, i) => <div key={p.id} className={cn("relative min-w-0 p-2.5 md:border-l md:p-4", i > 0 && "border-l")}><Photo src={p.images[0]} alt="" className="aspect-[4/3] rounded-lg" sizes="280px" /><button type="button" onClick={() => customerService.toggleCompare(p.id)} aria-label={`Remove ${p.title}`} className="absolute right-4 top-4 flex size-7 items-center justify-center rounded-full bg-white shadow-card md:right-6 md:top-6"><X className="size-4" /></button><Price p={p} className="mt-3 block text-base md:text-lg" /><Link to={`/properties/${p.id}`} className="mt-0.5 line-clamp-2 text-[13px] font-semibold hover:underline md:text-sm">{p.title}</Link><p className="mt-0.5 truncate text-[13px] text-muted-foreground">{p.locality}, {p.city}</p></div>)}</div></div>
        {rows.map(([l, fn]) => <Row key={l} label={l} cells={list.map(fn)} />)}{am.map((a) => <Row key={a} label={a} cells={list.map((p) => (p.amenities.includes(a) ? <Check className="size-4 text-ring" aria-label="Yes" /> : <Minus className="size-4 text-[#a3a0b5]" aria-label="No" />))} />)}</div></>
  );
}
