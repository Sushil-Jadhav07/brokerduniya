import { Link, useParams } from "react-router";
import { FileX } from "lucide-react";
import { ListingForm } from "@/components/forms/listing-form";
import { EmptyState } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { useDB, useSession } from "@/lib/store";
export default function EditProperty() {
  const { id = "" } = useParams(), { userId } = useSession(), p = useDB().properties.find((x) => x.id === id && x.agentId === userId);
  return p ? <ListingForm key={p.id} initial={p} /> : <EmptyState icon={FileX} title="Listing not found" body="It may have been deleted, or it belongs to another agent." action={<Button asChild><Link to="/broker/properties">My properties</Link></Button>} />;
}
