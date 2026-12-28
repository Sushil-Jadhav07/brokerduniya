import { Link, useNavigate, useSearchParams } from "react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AuthFrame } from "@/components/layout/auth-frame";
import { OtpStep } from "@/components/shared/otp";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { Field, Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";
import { authService, HOME } from "@/services/auth";
import { agentOf } from "@/services/selectors";
type As = "customer" | "broker" | "admin";
export default function LoginPage() {
  const { last, db } = useStore(), navigate = useNavigate(), [params] = useSearchParams(), given = params.get("as"), [as, setAs] = useState<As>(given === "broker" || given === "admin" ? given : "customer"), [via, setVia] = useState<"mobile" | "email">("mobile"), [value, setValue] = useState(""), [error, setError] = useState(""), [step, setStep] = useState(1);
  const next = params.get("next"), dest = next?.startsWith("/") && !next.startsWith("//") ? next : null;
  function submit(e: React.FormEvent) { e.preventDefault(); const ok = via === "mobile" ? /^[6-9]\d{9}$/.test(value.replace(/[\s-]/g, "")) : /^\S+@\S+\.\S{2,}$/.test(value); if (!ok) return setError(via === "mobile" ? "Enter a 10-digit mobile number starting with 6 to 9." : "Enter an email like name@example.com."); setError(""); setStep(2); }
  function done() { authService.signIn(as); toast.success(as === "customer" ? "Signed in as Aarav Mehta" : as === "broker" ? "Signed in as Rohan Deshmukh" : "Signed in as admin"); navigate(dest ?? HOME[as]); }
  return (
    <AuthFrame title="Log in" body="Any valid-looking number or email works. This demo signs you in to a sample account.">
      {last && step === 1 && <div className="mb-6 flex items-center gap-3 rounded-2xl border bg-card p-3.5"><Avatar name={last.name} photo={last.role === "broker" ? agentOf(db, last.userId)?.photo : undefined} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{last.name}</p><p className="text-[13px] text-muted-foreground">Continue where you left off</p></div><Button size="sm" onClick={() => { const p = authService.resume(); toast.success("Welcome back"); navigate(p); }}>Continue</Button></div>}
      {step === 2 ? <OtpStep to={value} onDone={done} onBack={() => setStep(1)} /> : <>
        <Segmented label="Sign in as" value={as} onChange={setAs} className="flex" options={[{ value: "customer", label: "Customer" }, { value: "broker", label: "Broker" }, { value: "admin", label: "Admin" }]} />
        <form onSubmit={submit} noValidate className="mt-5 space-y-4"><Field label={via === "mobile" ? "Mobile number" : "Email"} error={error}><Input value={value} onChange={(e) => setValue(e.target.value)} type={via === "mobile" ? "tel" : "email"} placeholder={via === "mobile" ? "98765 43210" : "name@example.com"} className="h-12 text-base" /></Field><Button type="submit" size="lg" className="w-full">Get a code</Button></form>
        <button type="button" className="mt-3 text-sm font-semibold text-ring hover:underline" onClick={() => { setVia(via === "mobile" ? "email" : "mobile"); setValue(""); setError(""); }}>Use {via === "mobile" ? "email" : "mobile"} instead</button>
        <div className="mt-6 space-y-3 border-t pt-6"><Button variant="outline" size="lg" className="w-full" onClick={() => { authService.switchRole("guest"); navigate(dest && !dest.startsWith("/account") ? dest : "/"); }}>Continue as guest</Button><p className="text-center text-sm text-muted-foreground">New here? <Link to="/register" className="font-semibold text-ring hover:underline">Create an account</Link> or <Link to="/register?as=broker" className="font-semibold text-ring hover:underline">register as a broker</Link></p></div></>}
    </AuthFrame>
  );
}
