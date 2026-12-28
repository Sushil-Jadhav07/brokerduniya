import { Link } from "react-router";
import { Eye, Heart } from "lucide-react";
import { EmptyState } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { isPublic } from "@/lib/filters";
import { plural } from "@/lib/format";
import { useDB, useSession } from "@/lib/store";
import { customerService } from "@/services/customer";
import { PropertyCard } from "./property-card";
export function SavedList({ kind = "saved" }: { kind?: "saved" | "recent" }) {
  const db = useDB(), { userId } = useSession(), all = (db[kind][userId] ?? []).map((id) => db.properties.find((p) => p.id === id)).filter((p) => !!p), list = all.filter((p) => isPublic(db, p)), gone = all.length - list.length;
  if (!list.length) return <EmptyState icon={kind === "saved" ? Heart : Eye} title={kind === "saved" ? "No saved properties" : "No recently viewed properties"} body={kind === "saved" ? "Tap the heart on any listing to keep it here." : "Homes you open will show up here."} action={<Button asChild><Link to="/search">Browse properties</Link></Button>} />;
  return <>{gone > 0 && kind === "saved" && <p className="mb-4 rounded-lg bg-brass-soft px-4 py-2.5 text-sm">{plural(gone, "saved property is", "saved properties are")} no longer available and hidden from this list.</p>}{kind === "recent" && <div className="mb-3 flex justify-end"><Button size="sm" variant="ghost" onClick={() => customerService.clearRecent()}>Clear history</Button></div>}<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={p} />)}</div></>;
}
