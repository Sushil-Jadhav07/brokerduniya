import { Link, useLocation } from "react-router";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/shared/photo";
import { useDB, useSession } from "@/lib/store";
import { customerService } from "@/services/customer";
import { subjectOf } from "@/services/selectors";

export function CompareTray() {
  const db = useDB(), { userId } = useSession(), { pathname: path } = useLocation(), ids = db.compare[userId] ?? [];
  if (!ids.length || !(path === "/search" || path === "/saved" || path.startsWith("/properties/") || path === "/")) return null;
  return (
    <div className="anim-pop fixed inset-x-3 bottom-3 z-30 mx-auto flex w-fit max-w-[calc(100vw-24px)] items-center gap-3 rounded-2xl border bg-card p-2 shadow-pop" role="region" aria-label="Compare">
      <ul className="flex gap-1.5">{ids.map((id) => { const s = subjectOf(db, id); return <li key={id} className="relative"><Photo src={s.image} alt={s.title} className="size-11 rounded-lg" sizes="44px" /><button type="button" aria-label={`Remove ${s.title}`} onClick={() => customerService.toggleCompare(id)} className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full border bg-card"><X className="size-3" /></button></li>; })}</ul>
      {ids.length > 1 ? <Button asChild size="sm"><Link to="/compare">Compare {ids.length}</Link></Button> : <span className="px-1 text-[13px] text-muted-foreground">Add one more to compare</span>}
      <Button variant="ghost" size="icon-sm" aria-label="Clear compare" onClick={() => customerService.clearCompare()}><X /></Button>
    </div>
  );
}
