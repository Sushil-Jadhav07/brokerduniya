import { Link } from "react-router";
import { SearchCheck, Trash2 } from "lucide-react";
import { EmptyState, PageHeader, Panel } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/controls";
import { parseFilters, searchListings } from "@/lib/filters";
import { date, plural } from "@/lib/format";
import { useDB, useSession } from "@/lib/store";
import { customerService } from "@/services/customer";
export default function Page() {
  const db = useDB(), { userId } = useSession(), list = db.savedSearches.filter((s) => s.userId === userId);
  return <><PageHeader title="Saved searches" body="With alerts on, you're notified when a new listing matches." />{list.length ? <Panel className="divide-y">{list.map((s) => <div key={s.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-4 md:px-5"><div className="min-w-0 flex-1 basis-56"><Link to={`/search?${s.query}`} className="font-bold hover:underline">{s.name}</Link><p className="text-[13px] text-muted-foreground">{plural(searchListings(db, parseFilters(new URLSearchParams(s.query))).length, "match", "matches")} now, saved {date(s.createdAt)}</p></div><label className="flex items-center gap-2 text-sm">Alerts<Switch aria-label={`Alerts for ${s.name}`} checked={s.alerts} onCheckedChange={() => customerService.toggleAlerts(s.id)} /></label><div className="flex gap-1"><Button asChild variant="outline" size="sm"><Link to={`/search?${s.query}`}>Run search</Link></Button><Button variant="ghost" size="icon-sm" aria-label={`Delete ${s.name}`} onClick={() => customerService.deleteSearch(s.id)}><Trash2 /></Button></div></div>)}</Panel> : <EmptyState icon={SearchCheck} title="No saved searches" body="Set filters on the search page and choose Save search." action={<Button asChild><Link to="/search">Start a search</Link></Button>} />}</>;
}
