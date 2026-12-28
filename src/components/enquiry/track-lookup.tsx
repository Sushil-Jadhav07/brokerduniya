import { Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDB } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Reference number plus the last four digits of the mobile used on the form. */
export function TrackLookup({ dark }: { dark?: boolean }) {
  const db = useDB(), navigate = useNavigate(), [ref, setRef] = useState(""), [last, setLast] = useState(""), [err, setErr] = useState("");
  function go(e: React.FormEvent) {
    e.preventDefault(); const r = ref.trim().toUpperCase().replace(/^BD-?/, "BD-"), hit = db.enquiries.find((x) => x.ref === r && x.mobile.endsWith(last) && last.length === 4);
    if (!hit) return setErr("We can't find that enquiry. Check the reference number and the last 4 digits of your mobile.");
    navigate(`/track?ref=${hit.ref}&m=${last}`);
  }
  const box = cn("h-12 rounded-full px-5", dark && "border-white/25 bg-white/10 text-white placeholder:text-white/60 hover:border-white/50");
  return <form onSubmit={go} noValidate><div className="flex flex-col gap-2.5 sm:flex-row"><Input value={ref} onChange={(e) => { setRef(e.target.value); setErr(""); }} aria-label="Reference number" placeholder="Reference, like BD-4101" className={box} /><Input value={last} onChange={(e) => { setLast(e.target.value.replace(/\D/g, "").slice(0, 4)); setErr(""); }} inputMode="numeric" aria-label="Last 4 digits of your mobile" placeholder="Last 4 digits of mobile" className={cn(box, "sm:max-w-56")} /><Button type="submit" size="lg" variant="sun"><Search />Check update</Button></div>{err && <p role="alert" className={cn("mt-2.5 text-sm font-medium", dark ? "text-sun" : "text-destructive")}>{err}</p>}</form>;
}
