import { Check, Copy, Flag, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { enquiryService } from "@/services/enquiries";

const REASONS = ["Incorrect price or details", "Already sold or rented", "Misleading photos", "Suspected fraud", "Duplicate listing"];
export function ShareReport({ id, title, disabled }: { id: string; title: string; disabled?: boolean }) {
  const [mode, setMode] = useState<"share" | "report" | null>(null), [done, setDone] = useState(false), [reason, setReason] = useState(""), [details, setDetails] = useState(""), [err, setErr] = useState(""), close = () => setMode(null);
  async function copy() { try { await navigator.clipboard.writeText(window.location.href); setDone(true); setTimeout(() => setDone(false), 2000); toast.success("Link copied"); } catch { toast.error("Copying is blocked here. Select the link and copy it."); } }
  return <>
    <Button variant="outline" size="sm" onClick={() => setMode("share")}><Share2 />Share</Button><Button variant="ghost" size="sm" disabled={disabled} onClick={() => setMode("report")}><Flag />Report</Button>
    <Dialog open={mode === "share"} onOpenChange={close}><DialogContent title="Share this property" description={title}><DialogBody><div className="flex gap-2"><Input readOnly value={window.location.href} aria-label="Property link" onFocus={(e) => e.target.select()} /><Button onClick={copy}>{done ? <Check /> : <Copy />}{done ? "Copied" : "Copy"}</Button></div></DialogBody></DialogContent></Dialog>
    <Dialog open={mode === "report"} onOpenChange={close}><DialogContent title="Report this listing" description="Reports go to the admin team."><form className="flex min-h-0 flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); if (!reason) return setErr("Choose a reason."); enquiryService.report(id, reason, details); close(); setReason(""); setDetails(""); toast.success("Report sent", { description: "Our team will review it." }); }}><DialogBody className="space-y-4"><Field label="Reason" error={err}><Select value={reason} onChange={(e) => { setReason(e.target.value); setErr(""); }}><option value="">Choose a reason</option>{REASONS.map((r) => <option key={r}>{r}</option>)}</Select></Field><Field label="Details" optional><Textarea value={details} onChange={(e) => setDetails(e.target.value)} maxLength={500} /></Field></DialogBody><DialogFooter><Button variant="outline" onClick={close}>Cancel</Button><Button type="submit" variant="destructive">Send report</Button></DialogFooter></form></DialogContent></Dialog>
  </>;
}
