import { Link } from "react-router";
import { MapPinOff } from "lucide-react";
import { EmptyState } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
export default function NotFound() {
  return <div className="wrap-page py-16"><EmptyState icon={MapPinOff} title="This page doesn't exist" body="The link may be old, or the listing may have been removed." action={<><Button asChild><Link to="/search">Browse properties</Link></Button><Button asChild variant="outline"><Link to="/">Go home</Link></Button></>} /></div>;
}
