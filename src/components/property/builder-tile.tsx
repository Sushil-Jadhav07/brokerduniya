import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { Photo } from "@/components/shared/photo";
import { publicListings } from "@/lib/filters";
import { inr, plural } from "@/lib/format";
import { useDB } from "@/lib/store";

/** Counts and cities come from live listings, so a tile never claims more than the site shows. */
export function useBuilders() {
  const db = useDB(), live = publicListings(db);
  return db.builders.filter((b) => b.active).map((b) => {
    const list = live.filter((p) => p.builderId === b.id), projects = db.projects.filter((j) => j.active && j.builderId === b.id), sale = list.filter((p) => p.purpose === "Buy").map((p) => p.price);
    return { builder: b, list, projects, cities: [...new Set([...list.map((p) => p.city), ...projects.map((j) => j.city)])], from: sale.length ? Math.min(...sale) : 0 };
  }).sort((a, b) => b.list.length - a.list.length);
}
export function BuilderTile({ item }: { item: ReturnType<typeof useBuilders>[number] }) {
  const { builder: b, list, projects, cities, from } = item;
  return (
    <Link to={`/builders/${b.id}`} className="group flex h-full flex-col overflow-hidden rounded-3xl border bg-card p-1.5 shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-pop md:p-2">
      <span className="relative block overflow-hidden rounded-[18px]">
        <Photo src={b.image} alt="" className="aspect-[4/3] [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-[1.07]" sizes="(min-width:1024px) 340px, 50vw" />
        {projects.length > 0 && <span className="absolute left-2.5 top-2.5 rounded-full bg-sun px-2.5 py-1 text-xs font-bold text-night">{plural(projects.length, "new project")}</span>}
        <span className="absolute bottom-2.5 right-2.5 flex size-9 items-center justify-center rounded-full bg-white text-primary shadow-card transition-colors group-hover:bg-sun group-hover:text-night md:size-10"><ArrowUpRight className="size-[18px] transition-transform duration-300 group-hover:rotate-45" /></span>
      </span>
      <span className="flex flex-1 flex-col px-2.5 pb-3 pt-3.5 md:px-3"><span className="block text-base font-extrabold leading-tight tracking-tight md:text-lg">{b.name}</span><span className="mt-1 line-clamp-2 text-[13px] text-muted-foreground md:line-clamp-1">{cities.slice(0, 3).join(", ") || "Coming soon"}</span>
        <span className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 pt-3 text-[13px]"><span className="font-semibold">{plural(list.length, "property", "properties")}</span>{from > 0 && <span className="font-bold text-primary">From {inr(from)}</span>}</span></span>
    </Link>
  );
}
