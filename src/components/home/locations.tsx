import { ArrowUpRight, LocateFixed, Navigation } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { LocationPicker } from "@/components/layout/location-picker";
import { SplitHeading } from "@/components/motion";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/controls";
import { publicListings } from "@/lib/filters";
import { inr, plural } from "@/lib/format";
import { km } from "@/lib/geo";
import { useDB } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Second section: areas near the viewer as photo cards. Each card opens that area's homes. */
export function Locations() {
  const db = useDB(), [city, setCity] = useState(""), loc = db.location;
  const cards = useMemo(() => {
    const live = publicListings(db);
    return db.localities.filter((l) => l.active && (!city || l.city === city)).map((l) => {
      const homes = live.filter((p) => p.locality === l.name && p.city === l.city).sort((a, b) => b.views - a.views), sale = homes.filter((p) => p.purpose === "Buy").map((p) => p.price), rent = homes.filter((p) => p.purpose === "Rent").map((p) => p.price);
      return { ...l, homes, away: km(loc, l), from: sale.length ? inr(Math.min(...sale)) : rent.length ? `${inr(Math.min(...rent))}/month` : "" };
    }).filter((l) => l.homes.length > 0).sort((a, b) => (city ? b.homes.length - a.homes.length || a.away - b.away : a.away - b.away)).slice(0, 5);
  }, [db, city, loc]);
  return (
    <section className="wrap-page pt-16 md:pt-24" aria-labelledby="near-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div id="near-title"><SplitHeading className="text-[32px] font-extrabold tracking-[-0.03em] md:text-[46px]">{city ? `Explore ${city}` : `Homes near ${loc.locality}`}</SplitHeading><p className="mt-2 text-muted-foreground">{city ? "Pick an area to see what's available there." : loc.source === "simulated" ? "This is a sample location. Set yours to see what's close by." : "The closest areas with homes available today."}</p></div>
        <LocationPicker><Button variant="outline" size="lg"><LocateFixed />Set my location</Button></LocationPicker>
      </div>
      <div className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Choose a city"><Chip on={!city} onClick={() => setCity("")}><Navigation className="size-3.5" />Near you</Chip>{db.cities.map((c) => <Chip key={c.name} on={city === c.name} onClick={() => setCity(c.name)}>{c.name}</Chip>)}</div>
      <div className="no-scrollbar -mx-4 mt-6 flex snap-x gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:auto-rows-[250px] md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0">
        <AnimatePresence mode="popLayout" initial={false}>
          {cards.map((c, i) => (
            <motion.div layout key={c.id} initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.15 }} exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }} transition={{ duration: 0.5, delay: i * 0.06, ease: [0.2, 0.8, 0.2, 1] }} className={cn("h-72 w-[76%] shrink-0 snap-center sm:w-[44%] md:h-auto md:w-auto", i === 0 && "md:col-span-2 md:row-span-2", cards.length < 5 && i > 0 && cards.length === 2 && "md:col-span-2 md:row-span-2", cards.length === 3 && i > 0 && "md:col-span-2", cards.length === 4 && i === 3 && "md:col-span-2")}>
              <Link to={`/search?purpose=All&city=${encodeURIComponent(c.city)}&q=${encodeURIComponent(c.name)}`} data-area={c.name} className="group relative block size-full overflow-hidden rounded-[28px] text-white">
                <Photo src={c.homes[0].images[0]} alt="" className="absolute inset-0 [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-[1.07]" sizes={i === 0 ? "(min-width:768px) 640px, 80vw" : "(min-width:768px) 320px, 80vw"} />
                <span className={cn("absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(12,11,22,0.84)_0%,rgba(12,11,22,0.62)_45%,rgba(12,11,22,0.24)_72%,rgba(12,11,22,0)_100%)]", i === 0 ? "h-[52%]" : "h-[78%]")} />
                {!city && <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-night">{c.away < 0.5 ? "You're here" : c.away < 100 ? `${c.away.toFixed(1)} km away` : c.city}</span>}
                <span className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-black/30 backdrop-blur-md transition-colors group-hover:bg-sun group-hover:text-night"><ArrowUpRight className="size-5 transition-transform duration-300 group-hover:rotate-45" /></span>
                <span className="absolute inset-x-0 bottom-0 p-5 [text-shadow:0_1px_8px_rgba(0,0,0,0.45)]"><span className={cn("block font-extrabold leading-tight tracking-tight", i === 0 ? "text-2xl md:text-4xl" : "text-xl")}>{c.name}</span><span className="mt-1 block text-sm text-white/90">{c.city}, {plural(c.homes.length, "property", "properties")}</span>{c.from && <span className="mt-2.5 inline-block rounded-full bg-sun px-3 py-1 text-[13px] font-bold text-night [text-shadow:none]">From {c.from}</span>}</span>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}
