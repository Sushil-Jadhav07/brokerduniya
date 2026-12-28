import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { newOtp } from "@/services/auth";

/** Simulated one-time code. The code is shown on screen because no SMS or email is sent. */
export function OtpStep({ to, onDone, onBack }: { to: string; onDone: () => void; onBack: () => void }) {
  const [code, setCode] = useState(newOtp), [value, setValue] = useState(""), [error, setError] = useState("");
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (value.replace(/\D/g, "") === code) onDone(); else setError("That code doesn't match. Use the demo code above."); }}>
      <div className="rounded-lg bg-brass-soft px-4 py-3 text-sm">
        <p>No message is sent in this demo. Your code for {to} is:</p>
        <p className="mt-1 flex items-center justify-between"><strong className="tnum text-xl tracking-[0.18em]">{code}</strong><Button size="sm" variant="light" onClick={() => { setValue(code); setError(""); }}>Fill code</Button></p>
      </div>
      <Field label="6-digit code" error={error}><Input value={value} onChange={(e) => setValue(e.target.value)} inputMode="numeric" autoComplete="one-time-code" maxLength={7} autoFocus className="h-12 text-lg tracking-[0.2em]" /></Field>
      <Button type="submit" size="lg" className="w-full">Verify and continue</Button>
      <div className="flex justify-between text-sm"><button type="button" className="font-semibold text-ring hover:underline" onClick={onBack}>Change details</button><button type="button" className="font-semibold text-ring hover:underline" onClick={() => { setCode(newOtp()); setValue(""); setError(""); }}>Get a new code</button></div>
    </form>
  );
}
