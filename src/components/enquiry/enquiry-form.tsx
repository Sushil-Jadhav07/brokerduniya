import { ArrowRight, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { accountSuspended } from "@/hooks/use-actions";
import { useDB, useSession } from "@/lib/store";
import { authService } from "@/services/auth";
import { enquiryService, type NewEnquiry } from "@/services/enquiries";
import { customerName } from "@/services/selectors";

const TIMES = ["This weekend", "Weekday mornings", "Weekday evenings", "Next week"];
/** The one way a viewer reaches us. `extra` adds what the page already knows, such as the listing. */
export function EnquiryForm({ about, onSent, check, children, submitLabel = "Send enquiry", messageLabel = "Message", preview }: {
  about: Pick<NewEnquiry, "kind" | "propertyId"> & { read?: () => Partial<NewEnquiry> }; onSent: (id: string) => void; /** Extra fields can stop the form */ check?: () => boolean; children?: React.ReactNode; submitLabel?: string; messageLabel?: string; preview?: boolean;
}) {
  const db = useDB(), s = useSession(), [f, setF] = useState({ name: s.role === "customer" ? customerName(db, s.userId) : "", mobile: "", preferred: "", message: "" }), [err, setErr] = useState<Record<string, string>>({});
  const up = (p: Partial<typeof f>) => { setF({ ...f, ...p }); setErr({}); };
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (preview) return void toast("Customers use this form. It's off in preview.");
    if (s.role === "broker" || s.role === "admin") return void toast("Only customers send enquiries", { action: { label: "Switch to Customer", onClick: () => authService.switchRole("customer") } });
    if (accountSuspended(db, s)) return void toast.error("This account is suspended, so it can't send enquiries.");
    const ok = check ? check() : true;
    if (!ok) return;
    const r = enquiryService.submit({ ...about.read?.(), kind: about.kind, propertyId: about.propertyId, name: f.name, mobile: f.mobile, message: f.message, preferred: f.preferred || undefined });
    if (!r.ok) return setErr({ [r.field]: r.message });
    toast.success("Enquiry sent", { description: "Our team will review it and update you." }); onSent(r.id);
  }
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {children}
      <Field label="Your name" error={err.name}><Input value={f.name} onChange={(e) => up({ name: e.target.value })} autoComplete="name" /></Field>
      <Field label="Mobile number" error={err.mobile}><Input value={f.mobile} onChange={(e) => up({ mobile: e.target.value })} type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" /></Field>
      <Field label="Best time to meet" optional><Select value={f.preferred} onChange={(e) => up({ preferred: e.target.value })}><option value="">Any time</option>{TIMES.map((t) => <option key={t}>{t}</option>)}</Select></Field>
      <Field label={messageLabel} optional error={err.message}><Textarea value={f.message} onChange={(e) => up({ message: e.target.value })} maxLength={600} className="min-h-20" placeholder="Anything you want us to know" /></Field>
      <Button type="submit" variant="sun" size="lg" className="w-full">{submitLabel}<ArrowRight /></Button>
      <p className="flex gap-2 text-[13px] text-muted-foreground"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-ring" />Only our admin team sees your number.</p>
    </form>
  );
}
