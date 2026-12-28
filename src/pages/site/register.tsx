import { Link, useNavigate, useSearchParams } from "react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AuthFrame } from "@/components/layout/auth-frame";
import { OtpStep } from "@/components/shared/otp";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox, Segmented } from "@/components/ui/controls";
import { Field, Input, Select } from "@/components/ui/input";
import { fileToPreview } from "@/lib/images";
import { useDB, useSession } from "@/lib/store";
import { plural } from "@/lib/format";
import { authService } from "@/services/auth";
export default function RegisterPage() {
  const db = useDB(), s = useSession(), navigate = useNavigate(), [params] = useSearchParams(), [as, setAs] = useState<"customer" | "broker">(params.get("as") === "broker" ? "broker" : "customer"), [step, setStep] = useState(1), [err, setErr] = useState<Record<string, string>>({});
  const [f, setF] = useState({ name: "", contact: "", city: db.location.city, agencyId: "g1", experience: "3", specialisation: "Apartments", photo: "", terms: false }), up = (p: Partial<typeof f>) => { setF({ ...f, ...p }); setErr({}); };
  const kept = s.role === "guest" ? (db.saved.guest ?? []).length + db.enquiries.filter((c) => c.customerId === "guest").length : 0;
  function submit(e: React.FormEvent) { e.preventDefault(); const x: Record<string, string> = {}; if (f.name.trim().length < 3) x.name = "Enter your full name."; const c = f.contact.replace(/[\s-]/g, ""); if (!/^[6-9]\d{9}$/.test(c) && !/^\S+@\S+\.\S{2,}$/.test(c)) x.contact = "Enter a 10-digit mobile number or an email."; if (!f.terms) x.terms = "Accept the terms to continue."; setErr(x); if (!Object.keys(x).length) setStep(2); }
  function done() {
    if (as === "customer") { authService.registerCustomer(f.name.trim(), f.city); toast.success("Account created", { description: kept ? "Your saved homes and enquiries came with you." : undefined }); navigate("/account"); }
    else { authService.registerBroker({ name: f.name.trim(), agencyId: f.agencyId, city: f.city, experience: Number(f.experience), specialisation: f.specialisation, photo: f.photo }); toast.success("Broker account created", { description: "An admin will verify it." }); navigate("/broker"); }
  }
  return (
    <AuthFrame title={as === "customer" ? "Create an account" : "Register as a broker"} body={as === "customer" ? "Save homes, get alerts and follow your enquiries." : "List properties and meet clients our team sends you. An admin verifies every broker."}>
      {step === 2 ? <OtpStep to={f.contact} onDone={done} onBack={() => setStep(1)} /> : <>
        <Segmented label="Account type" value={as} onChange={(v) => { setAs(v); setErr({}); }} className="flex" options={[{ value: "customer", label: "Customer" }, { value: "broker", label: "Broker" }]} />
        {kept > 0 && as === "customer" && <p className="mt-4 rounded-lg bg-accent px-4 py-3 text-sm text-primary">{plural(kept, "saved home or enquiry", "saved homes and enquiries")} from this browser will move to your new account.</p>}
        <form onSubmit={submit} noValidate className="mt-5 space-y-4"><Field label="Full name" error={err.name}><Input value={f.name} onChange={(e) => up({ name: e.target.value })} autoComplete="name" /></Field><Field label="Mobile number or email" error={err.contact} hint="Used for the demo code only. It isn't stored or shown."><Input value={f.contact} onChange={(e) => up({ contact: e.target.value })} /></Field><Field label="City"><Select value={f.city} onChange={(e) => up({ city: e.target.value })}>{db.cities.map((c) => <option key={c.name}>{c.name}</option>)}</Select></Field>
          {as === "broker" && <><div className="flex items-center gap-4"><Avatar name={f.name || "New Broker"} photo={f.photo || undefined} className="size-16" /><Field label="Profile photo" optional className="min-w-0 flex-1"><Input type="file" accept="image/*" className="py-1.5" onChange={async (e) => { const x = e.target.files?.[0]; if (x) try { up({ photo: await fileToPreview(x, 400) }); } catch (er) { toast.error((er as Error).message); } }} /></Field></div><Field label="Agency"><Select value={f.agencyId} onChange={(e) => up({ agencyId: e.target.value })}>{db.agencies.filter((g) => g.status === "Active").map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</Select></Field><div className="grid grid-cols-2 gap-3"><Field label="Experience"><Select value={f.experience} onChange={(e) => up({ experience: e.target.value })}>{[1, 2, 3, 5, 8, 10, 15, 20].map((n) => <option key={n} value={n}>{plural(n, "year")}</option>)}</Select></Field><Field label="Speciality"><Select value={f.specialisation} onChange={(e) => up({ specialisation: e.target.value })}>{["Apartments", "Villas", "Rentals", "Office space", "Retail space", "Land and plots"].map((x) => <option key={x}>{x}</option>)}</Select></Field></div></>}
          <div><Checkbox checked={f.terms} onCheckedChange={(v) => up({ terms: v === true })} label={<>I accept the <Link to="/info/terms" className="font-semibold text-ring underline">demo terms</Link></>} />{err.terms && <p className="mt-1.5 text-[13px] font-medium text-destructive">{err.terms}</p>}</div>
          <Button type="submit" size="lg" className="w-full">Get a code</Button></form><p className="mt-5 text-center text-sm text-muted-foreground">Already registered? <Link to="/login" className="font-semibold text-ring hover:underline">Log in</Link></p></>}
    </AuthFrame>
  );
}
