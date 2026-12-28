import { Link, useParams } from "react-router";
import { FileX, Pencil } from "lucide-react";
import { PropertyView } from "@/components/property/property-view";
import { EmptyState } from "@/components/shared/bits";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDB, useSession } from "@/lib/store";
export default function PreviewProperty() {
  const { id = "" } = useParams(), { userId } = useSession(), p = useDB().properties.find((x) => x.id === id && x.agentId === userId);
  if (!p) return <EmptyState icon={FileX} title="Listing not found" body="It may have been deleted, or it belongs to another broker." action={<Button asChild><Link to="/broker/properties">My properties</Link></Button>} />;
  return <><div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3"><p className="flex flex-wrap items-center gap-2 text-sm"><strong>Customer preview</strong><StatusBadge status={p.status} />{p.rejectionReason && <span className="text-destructive">{p.rejectionReason}</span>}</p><div className="flex gap-2"><Button asChild variant="outline" size="sm"><Link to="/broker/properties">Back to listings</Link></Button><Button asChild size="sm"><Link to={`/broker/properties/${p.id}/edit`}><Pencil />Edit</Link></Button></div></div><div className="overflow-clip rounded-2xl border bg-background pb-6 [&_.wrap-page]:px-4 md:[&_.wrap-page]:px-6"><PropertyView p={p} preview /></div></>;
}
