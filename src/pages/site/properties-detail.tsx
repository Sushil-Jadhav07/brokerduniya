import { Link, useParams } from "react-router";
import { HomeIcon } from "lucide-react";
import { useEffect } from "react";
import { PropertyView } from "@/components/property/property-view";
import { EmptyState } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { isPublic } from "@/lib/filters";
import { useDB, useSession } from "@/lib/store";
import { customerService } from "@/services/customer";
export default function PropertyPage() {
  const { id = "" } = useParams(), db = useDB(), { role, userId } = useSession(), p = db.properties.find((x) => x.id === id);
  const known = db.enquiries.some((e) => e.propertyId === id && e.customerId === userId);
  const visible = !!p && (isPublic(db, p) || (["Sold", "Rented"].includes(p.status) && known) || role === "admin" || (role === "broker" && p.agentId === userId));
  useEffect(() => { if (visible) customerService.recordView(id); }, [id, visible]);
  if (!p || !visible) return <div className="wrap-page py-16"><EmptyState icon={HomeIcon} title="This property isn't available" body="It may have been sold, rented or taken down." action={<Button asChild><Link to="/search">See similar properties</Link></Button>} /></div>;
  return <PropertyView key={p.id} p={p} preview={(role === "broker" || role === "admin") && !isPublic(db, p)} />;
}
