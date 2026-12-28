import { ClipboardList } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { EnquiryTracker } from "@/components/enquiry/tracker";
import { EmptyState, PageHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/controls";
import { useDB, useSession } from "@/lib/store";
import { isOpen } from "@/services/enquiries";
import type { Enquiry } from "@/types";

const TABS = { All: () => true, "In progress": isOpen, Finished: (e: Enquiry) => !isOpen(e) } as const;
export default function Page() {
  const db = useDB(), { userId } = useSession(), [tab, setTab] = useState<keyof typeof TABS>("All"), mine = db.enquiries.filter((e) => e.customerId === userId).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), list = mine.filter(TABS[tab]);
  return <><PageHeader title="My enquiries" body="Where each one stands, and your meeting times."><Button asChild><Link to="/enquire">New enquiry</Link></Button></PageHeader><div className="mb-5 flex flex-wrap gap-2">{(Object.keys(TABS) as (keyof typeof TABS)[]).map((t) => <Chip key={t} on={tab === t} onClick={() => setTab(t)}>{t} ({mine.filter(TABS[t]).length})</Chip>)}</div>
    {list.length ? <div className="space-y-4">{list.map((e) => <EnquiryTracker key={e.id} e={e} />)}</div> : <EmptyState icon={ClipboardList} title="No enquiries here" body="Open a home you like and send an enquiry. Its progress shows here." action={<Button asChild><Link to="/search">Browse homes</Link></Button>} />}</>;
}
