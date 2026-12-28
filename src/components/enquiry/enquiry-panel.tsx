import { Check } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useDB, useSession } from "@/lib/store";
import { openEnquiry } from "@/services/enquiries";
import type { Enquiry } from "@/types";
import { EnquiryForm } from "./enquiry-form";
import { EnquiryTracker } from "./tracker";

type Props = { subjectId: string; kind: Enquiry["kind"]; preview?: boolean };
/** Side panel on listing pages: the form, or the live status once someone has enquired. */
export function EnquiryPanel({ subjectId, kind, preview }: Props) {
  const db = useDB(), { userId } = useSession(), e = preview ? undefined : openEnquiry(db, subjectId, userId), [sent, setSent] = useState(false);
  if (e) return (
    <div>
      <div className="mb-5 flex items-center gap-3">{sent && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 16 }} className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sun text-night"><Check strokeWidth={3} className="size-5" /></motion.span>}<div><h2 className="text-lg font-bold">{sent ? "We have your enquiry" : "Your enquiry"}</h2><p className="tnum text-sm text-muted-foreground">Reference <strong className="text-foreground">{e.ref}</strong></p></div></div>
      <EnquiryTracker e={e} compact /><Button asChild variant="outline" className="mt-5 w-full"><Link to={`/track?ref=${e.ref}`}>Open full tracking</Link></Button>
    </div>
  );
  return <div><h2 className="text-lg font-bold">Interested? Send an enquiry</h2><p className="mb-5 mt-1 text-sm text-muted-foreground">Our team arranges the meeting for you.</p><EnquiryForm about={{ kind, propertyId: subjectId }} onSent={() => setSent(true)} preview={preview} /></div>;
}
/** Bottom bar on phones. */
export function EnquiryBar({ price, ...p }: Props & { price: React.ReactNode }) {
  const db = useDB(), { userId } = useSession(), e = openEnquiry(db, p.subjectId, userId);
  return <Dialog><div className="flex items-center justify-between gap-3"><span className="min-w-0 truncate">{price}</span><DialogTrigger asChild><Button variant="sun" className="px-6">{e ? "Track enquiry" : "Enquire now"}</Button></DialogTrigger></div><DialogContent title={e ? "Your enquiry" : "Enquire"}><DialogBody><EnquiryPanel {...p} /></DialogBody></DialogContent></Dialog>;
}
