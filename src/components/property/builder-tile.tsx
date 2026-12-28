import { ArrowUpRight, Building2 } from "lucide-react";
import { Link } from "react-router";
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
    <Link to={`/builders/${b.id}`} className="group relative flex h-full min-h-44 flex-col overflow-hidden rounded-3xl border bg-card p-4 md:p-5 shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-pop">
      <span aria-hidden className="absolute -right-10 -top-10 size-32 rounded-full bg-accent transition-transform duration-500 group-hover:scale-[7]" />
      <span className="relative flex items-start justify-between"><span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-white"><Building2 className="size-5" /></span><span className="flex size-9 items-center justify-center rounded-full bg-card text-primary transition-colors group-hover:bg-sun group-hover:text-night"><ArrowUpRight className="size-4" /></span></span>
      <span className="relative mt-auto pt-6"><span className="block text-lg font-extrabold leading-tight tracking-tight">{b.name}</span><span className="mt-1 block text-[13px] text-muted-foreground">{plural(list.length, "property", "properties")}{projects.length > 0 && `, ${plural(projects.length, "new project")}`}</span><span className="mt-0.5 line-clamp-2 text-[13px] md:line-clamp-1 text-muted-foreground">{cities.slice(0, 3).join(", ") || "Coming soon"}{from > 0 && `, from ${inr(from)}`}</span></span>
    </Link>
  );
}
