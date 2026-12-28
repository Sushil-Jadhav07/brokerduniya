import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Photo } from "@/components/shared/photo";
import { Badge } from "@/components/ui/badge";
import { inr } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";
/** Photos in a row (a stack on phones). Point at, focus or tap one to open it; tap again to visit. */
export function ProjectRow({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState(0);
  return (
    <ul className="flex flex-col gap-2.5 md:h-[460px] md:flex-row">
      {projects.map((j, i) => { const on = i === open; return (
        <li key={j.id} className={cn("relative min-w-0 overflow-hidden rounded-3xl transition-[flex-grow,height] duration-500 ease-[cubic-bezier(0.3,0.9,0.3,1)] md:h-auto md:basis-0", on ? "h-80 md:grow-[6]" : "h-[72px] md:grow")} onMouseEnter={() => setOpen(i)}>
          <Link to={`/projects/${j.id}`} onFocus={() => setOpen(i)} onPointerDown={(e) => { e.currentTarget.dataset.was = on ? "open" : "shut"; }} onClick={(e) => { if (e.currentTarget.dataset.was === "shut" && !matchMedia("(hover: hover)").matches) { e.preventDefault(); setOpen(i); } }} className="absolute inset-0 text-white focus-visible:-outline-offset-4 focus-visible:outline-sun">
            <Photo src={j.image} alt="" className="absolute inset-0" sizes="(min-width:768px) 760px, 100vw" />
            <span className={cn("absolute inset-0 transition-colors", on ? "bg-gradient-to-t from-[#0c0b16]/80 via-[#0c0b16]/10 to-transparent" : "bg-gradient-to-t from-[#0c0b16]/70 to-[#0c0b16]/10 max-md:bg-[#0c0b16]/30")} />
            <span className={cn("absolute whitespace-nowrap font-bold transition-opacity", on ? "opacity-0" : "opacity-100 delay-200", "bottom-1/2 left-5 translate-y-1/2 md:bottom-6 md:left-1/2 md:-translate-x-1/2 md:translate-y-0 md:rotate-180 md:[writing-mode:vertical-rl]")} aria-hidden={on}>{j.name}</span>
            <span className={cn("absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 transition-opacity pr-20 md:w-[560px] md:p-7", on ? "opacity-100 delay-200" : "opacity-0")} aria-hidden={!on}>
              <span className="min-w-0"><Badge className="bg-sun text-night">{j.stage === "Newly launched" ? "New launch" : `${j.progress}% built`}</Badge><span className="mt-3 block text-2xl font-extrabold tracking-tight md:text-[32px] md:leading-tight">{j.name}</span><span className="mt-1 block text-sm text-white/85">{j.configs} in {j.locality}, {j.city}</span><span className="mt-2.5 block text-lg font-bold">{inr(j.priceFrom)} to {inr(j.priceTo)}</span></span>
            </span>
            <span className={cn("absolute bottom-5 right-5 flex size-12 items-center justify-center rounded-full bg-white text-night transition-opacity md:bottom-7 md:right-7", on ? "opacity-100 delay-200" : "opacity-0")} aria-hidden><ArrowUpRight className="size-5" /></span>
          </Link>
        </li>); })}
    </ul>
  );
}
