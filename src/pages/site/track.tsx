import { ClipboardList } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { EnquiryTracker } from "@/components/enquiry/tracker";
import { TrackLookup } from "@/components/enquiry/track-lookup";
import { EmptyState, PageHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { useDB, useSession } from "@/lib/store";

export default function TrackPage() {
  const db = useDB(), { userId, role } = useSession(), [params] = useSearchParams(), ref = params.get("ref"), last = params.get("m") ?? "", mine = db.enquiries.filter((e) => e.customerId === userId);
  /* An enquiry opens for the person who sent it, or for anyone who knows the reference and the last four digits. */
  const looked = db.enquiries.find((e) => e.ref === ref && (e.customerId === userId || (last.length === 4 && e.mobile.endsWith(last)))), rest = mine.filter((e) => e !== looked);
  return (
    <div className="wrap-page max-w-[980px]! pt-10"><PageHeader title="Track your enquiry" body="Enter the reference number we gave you, or see everything you've sent from this browser." />
      <div className="mb-8 rounded-3xl border bg-card p-5 shadow-card md:p-6"><TrackLookup /></div>
      {looked && <EnquiryTracker key={looked.id} e={looked} open />}
      {rest.length > 0 && <><h2 className="mb-4 mt-9 text-lg font-bold">{looked ? "Your other enquiries" : "Your enquiries"}</h2><div className="space-y-4">{rest.map((e) => <EnquiryTracker key={e.id} e={e} />)}</div></>}
      {!looked && !rest.length && <EmptyState icon={ClipboardList} title="No enquiries from this browser yet" body="Open a home you like and send an enquiry. Its progress will show here." action={<><Button asChild><Link to="/search">Browse homes</Link></Button><Button asChild variant="outline"><Link to="/enquire">Tell us what you need</Link></Button></>} />}
      {role === "guest" && mine.length > 0 && <p className="mt-6 text-sm text-muted-foreground">Create an account to see these on your next visit. <Link to="/register" className="font-semibold text-ring underline">Create an account</Link></p>}
    </div>
  );
}
