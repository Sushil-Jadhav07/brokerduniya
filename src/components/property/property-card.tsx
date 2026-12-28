import { Link } from "react-router";
import { BadgeCheck, Bath, BedDouble, ChevronLeft, ChevronRight, GitCompareArrows, Heart, MapPin, Ruler } from "lucide-react";
import { useRef, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { Badge } from "@/components/ui/badge";
import { useListingActions } from "@/hooks/use-actions";
import { agoInline, inr, sqft } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useDB } from "@/lib/store";
import { builderOf } from "@/services/selectors";
import type { Property } from "@/types";

export function SaveButton({ id, className }: { id: string; className?: string }) {
  const { saved, toggleSaved } = useListingActions(id), [burst, setBurst] = useState(0);
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); if (!saved) setBurst(burst + 1); toggleSaved(); }} aria-pressed={saved} aria-label={saved ? "Remove from saved" : "Save property"} className={cn("flex size-10 items-center justify-center rounded-full bg-white/95 text-foreground shadow-card transition-transform hover:scale-105 hover:bg-white active:scale-90", className)}>
      <Heart key={burst} className={cn("size-[18px]", saved && "fill-[#c2453b] text-[#c2453b]", saved && burst > 0 && "heart-pop")} />{saved && burst > 0 && <span key={`b${burst}`} className="heart-burst" aria-hidden />}
    </button>
  );
}
/** Swipe or use the arrows to look through a listing's photos without leaving the page. */
function CardPhotos({ p, sizes, priority, className }: { p: Property; sizes: string; priority?: boolean; className?: string }) {
  const photos = p.images.slice(0, 5), box = useRef<HTMLDivElement>(null), [at, setAt] = useState(0), [seen, setSeen] = useState(0);
  const go = (d: number) => { const el = box.current!, n = (at + d + photos.length) % photos.length; setSeen(photos.length); el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" }); };
  const arrow = "absolute top-1/2 z-[2] flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-night opacity-0 shadow-card transition-opacity hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:hidden";
  return (
    <div className={cn("relative overflow-hidden rounded-[18px]", className)}>
      <div ref={box} onPointerEnter={() => setSeen(photos.length)} onTouchStart={() => setSeen(photos.length)} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto">
        {photos.map((src, i) => <Link key={src.slice(0, 60) + i} to={`/properties/${p.id}`} tabIndex={-1} aria-hidden className="block size-full shrink-0 snap-center">{i <= seen ? <Photo src={src} alt="" priority={priority && i === 0} className="size-full" sizes={sizes} /> : <span className="block size-full bg-[#dcdbe6]" />}</Link>)}
      </div>
      {photos.length > 1 && <>
        <button type="button" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); go(-1); }} className={cn(arrow, "left-2.5")}><ChevronLeft className="size-4" /></button>
        <button type="button" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); go(1); }} className={cn(arrow, "right-2.5")}><ChevronRight className="size-4" /></button>
        <span className="pointer-events-none absolute bottom-3 right-3 flex gap-1 rounded-full bg-night/55 px-2 py-1.5" aria-hidden>{photos.map((_, i) => <i key={i} className={cn("h-1.5 rounded-full bg-white/60 transition-all", i === at ? "w-4 bg-white" : "w-1.5")} />)}</span>
      </>}
    </div>
  );
}
export function Specs({ p, className }: { p: Pick<Property, "bhk" | "bathrooms" | "area" | "type">; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground [&_svg]:size-4", className)}>
      {p.bhk > 0 && <li className="flex items-center gap-1.5"><BedDouble />{p.type === "Studio" ? "Studio" : `${p.bhk} BHK`}</li>}
      {p.bathrooms > 0 && <li className="flex items-center gap-1.5"><Bath />{p.bathrooms} bath</li>}
      <li className="flex items-center gap-1.5"><Ruler />{sqft(p.area)}</li>
    </ul>
  );
}
export function Price({ p, className }: { p: Pick<Property, "price" | "purpose">; className?: string }) {
  return <span className={cn("font-extrabold tracking-tight", className)}>{inr(p.price)}{p.purpose === "Rent" && <span className="text-[0.7em] font-semibold text-muted-foreground"> /month</span>}</span>;
}
export function PropertyCard({ p, layout = "grid", active, distance, className, priority, onSelect, ...rest }: { p: Property; layout?: "grid" | "list" | "row"; active?: boolean; distance?: number; className?: string; priority?: boolean; onSelect?: () => void } & Omit<React.ComponentProps<"article">, "onSelect">) {
  const { compared, toggleCompare } = useListingActions(p.id), builder = builderOf(useDB(), p.builderId)?.name, list = layout === "list", row = layout === "row", grid = layout === "grid";
  const tags = <span className="pointer-events-none absolute left-2.5 top-2.5 z-[2] flex flex-wrap gap-1.5">{p.verified && <Badge tone="white"><BadgeCheck className="text-ring" />Verified</Badge>}{p.featured && !row && <Badge className="bg-sun text-night">Featured</Badge>}</span>;
  return (
    <article {...rest} data-property={p.id} onClick={onSelect} className={cn("group relative flex rounded-3xl border bg-card p-2 shadow-card transition-[border-color,box-shadow] hover:border-[#a7a3c3] hover:shadow-pop", grid ? "flex-col" : "flex-row", active && "border-primary ring-1 ring-primary", className)}>
      <div className={cn("relative shrink-0", list ? "w-[42%] max-w-[340px]" : row && "w-[38%] max-w-44")}>
        {row ? <Link to={`/properties/${p.id}`} tabIndex={-1} aria-hidden className="block h-full"><Photo src={p.images[0]} alt="" className="h-full min-h-32 rounded-[18px]" sizes="180px" /></Link>
          : <CardPhotos p={p} priority={priority} className={grid ? "aspect-[5/4.4]" : "h-full min-h-52"} sizes={grid ? "(min-width:1024px) 320px, (min-width:640px) 50vw, 100vw" : "340px"} />}
        {tags}
        {!row && <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-[2] rounded-full bg-night px-3.5 py-1.5 text-white [&_span_span]:text-white/75"><Price p={p} className="text-[17px]" /></span>}
        {grid && <SaveButton id={p.id} className="absolute right-2.5 top-2.5 z-[2]" />}
      </div>
      {!grid && <SaveButton id={p.id} className="absolute right-3 top-3 z-[2] border shadow-none" />}
      <div className={cn("flex min-w-0 flex-1 flex-col", row ? "px-3 py-1.5" : list ? "p-4 md:px-6" : "px-2.5 pb-2 pt-3.5")}>
        {row && <Price p={p} className="pr-10 text-lg" />}
        <h3 className={cn("font-bold leading-snug tracking-[-0.015em]", row ? "mt-0.5 line-clamp-1 text-sm" : list ? "line-clamp-2 pr-12 text-lg md:text-xl" : "line-clamp-1 text-base")}><Link to={`/properties/${p.id}`} title={p.title} className="hover:underline focus-visible:outline-offset-4">{p.title}</Link></h3>
        <p className="mt-1 flex items-center gap-1 text-[13px] text-muted-foreground"><MapPin className="size-3.5 shrink-0" /><span className="truncate">{p.locality}, {p.city}{distance !== undefined && `, ${distance.toFixed(1)} km away`}</span></p>
        {row ? <Specs p={p} className="mt-2" /> : <div className="mt-3 flex flex-wrap gap-1.5 text-[13px] font-semibold [&>span]:flex [&>span]:items-center [&>span]:gap-1.5 [&>span]:rounded-full [&>span]:bg-muted [&>span]:px-2.5 [&>span]:py-1 [&_svg]:size-3.5 [&_svg]:text-ring">
          {p.bhk > 0 && <span><BedDouble />{p.type === "Studio" ? "Studio" : `${p.bhk} BHK`}</span>}{p.bathrooms > 0 && <span><Bath />{p.bathrooms}<b className="sr-only">bathrooms</b></span>}<span><Ruler />{sqft(p.area)}</span></div>}
        {list && <p className="mt-3 line-clamp-2 hidden text-sm text-muted-foreground md:block">{p.description}</p>}
        {!row && <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[13px]"><span className="truncate text-muted-foreground">{builder ? <>By <strong className="font-semibold text-foreground">{builder}</strong></> : p.possession === "Ready to move" ? `Listed ${agoInline(p.createdAt)}` : p.possession}</span>
          <button type="button" aria-pressed={compared} onClick={(e) => { e.stopPropagation(); toggleCompare(); }} className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold text-muted-foreground hover:bg-muted hover:text-foreground", compared && "bg-sun text-night hover:bg-sun")}><GitCompareArrows className="size-4" />{compared ? "Comparing" : "Compare"}</button></div>}
      </div>
    </article>
  );
}
