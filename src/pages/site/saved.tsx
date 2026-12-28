import { Link } from "react-router";
import { SavedList } from "@/components/property/saved-list";
import { PageHeader } from "@/components/shared/bits";
import { useSession } from "@/lib/store";
export default function SavedPage() { const guest = useSession().role === "guest"; return <div className="wrap-page pt-8"><PageHeader title="Saved properties" body={guest ? "Kept on this browser. Create an account and they move with you." : undefined}>{guest && <Link to="/register" className="text-sm font-semibold text-ring hover:underline">Create an account</Link>}</PageHeader><SavedList /></div>; }
