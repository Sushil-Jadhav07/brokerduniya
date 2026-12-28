import { BadgeCheck, Clock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader, Panel, PanelHeader } from "@/components/shared/bits";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Chip, Switch } from "@/components/ui/controls";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { fileToPreview } from "@/lib/images";
import { useDB, useSession } from "@/lib/store";
import { brokerService } from "@/services/broker";
import { customerService } from "@/services/customer";
import { checkText } from "@/services/enquiries";
import { agentOf } from "@/services/selectors";
const SPECIALS = ["Luxury apartments", "Sea-facing homes", "Villas", "Builder floors", "Rentals", "New projects", "Office space", "Retail space", "Land and plots", "First-time buyers"];
export default function BrokerSettings() {
  const db = useDB(), { userId } = useSession(), me = agentOf(db, userId)!, prefs = db.prefs[userId] ?? { emailAlerts: true, meetingReminders: true, marketing: false }, [f, setF] = useState({ name: me.name, agencyId: me.agencyId, experience: String(me.experience), bio: me.bio, cities: me.cities, specialisations: me.specialisations, languages: me.languages.join(", "), photo: me.photo }), [err, setErr] = useState<Record<string, string>>({});
  const flip = (k: "cities" | "specialisations", v: string) => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] });
  function save(e: React.FormEvent) { e.preventDefault(); const x: Record<string, string> = {}; if (f.name.trim().length < 3) x.name = "Enter your full name."; const bad = checkText(f.bio); if (bad) x.bio = bad; if (!f.cities.length) x.cities = "Choose at least one city."; setErr(x); if (Object.keys(x).length) return; brokerService.updateProfile(userId, { name: f.name.trim(), agencyId: f.agencyId, experience: Number(f.experience) || 0, bio: f.bio, cities: f.cities, specialisations: f.specialisations, languages: f.languages.split(",").map((s) => s.trim()).filter(Boolean), photo: f.photo }); toast.success("Changes saved"); }
  return <><PageHeader title="Profile and settings" body="The admin team uses this to match clients to you. Customers never see it." />
    <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]"><Panel><PanelHeader title="Your profile" /><form onSubmit={save} className="space-y-5 p-5"><div className="flex items-center gap-4"><Avatar name={f.name} photo={f.photo} className="size-20" /><Field label="Profile photo" className="flex-1"><Input type="file" accept="image/*" className="py-1.5" onChange={async (e) => { const x = e.target.files?.[0]; if (x) try { setF({ ...f, photo: await fileToPreview(x, 400) }); } catch (er) { toast.error((er as Error).message); } }} /></Field></div>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Full name" error={err.name}><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field><Field label="Agency"><Select value={f.agencyId} onChange={(e) => setF({ ...f, agencyId: e.target.value })}>{db.agencies.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</Select></Field><Field label="Years of experience"><Input type="number" min={0} max={60} value={f.experience} onChange={(e) => setF({ ...f, experience: e.target.value })} /></Field><Field label="Languages" hint="Separate with commas"><Input value={f.languages} onChange={(e) => setF({ ...f, languages: e.target.value })} /></Field></div>
      <Field label="About you" error={err.bio}><Textarea value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} maxLength={600} /></Field>
      <fieldset><legend className="mb-2 text-sm font-semibold">Cities you work in</legend><div className="flex flex-wrap gap-2">{db.cities.map((c) => <Chip key={c.name} on={f.cities.includes(c.name)} onClick={() => flip("cities", c.name)}>{c.name}</Chip>)}</div>{err.cities && <p className="mt-1.5 text-[13px] text-destructive">{err.cities}</p>}</fieldset>
      <fieldset><legend className="mb-2 text-sm font-semibold">Specialities</legend><div className="flex flex-wrap gap-2">{[...new Set([...SPECIALS, ...me.specialisations])].map((s) => <Chip key={s} on={f.specialisations.includes(s)} onClick={() => flip("specialisations", s)}>{s}</Chip>)}</div></fieldset><Button type="submit">Save changes</Button></form></Panel>
      <div className="space-y-5"><Panel><PanelHeader title="Verification" /><div className="p-5 text-sm">{me.verification === "Verified" ? <><Badge tone="green"><BadgeCheck />Verified</Badge><p className="mt-3 text-muted-foreground">Your registration and identity were checked. You can receive clients.</p></> : <><Badge tone="amber"><Clock />{me.verification}</Badge><p className="mt-3 text-muted-foreground">An admin reviews new brokers. In this demo, switch to Admin and open Broker verification.</p></>}</div></Panel>
        <Panel><PanelHeader title="Alerts" body="Simulated. No emails are sent." /><div className="divide-y">{([["emailAlerts", "New clients from admin"], ["meetingReminders", "Meeting reminders"], ["marketing", "Product updates"]] as const).map(([k, l]) => <label key={k} className="flex items-center justify-between px-5 py-3.5 text-sm font-medium">{l}<Switch aria-label={l} checked={prefs[k]} onCheckedChange={(v) => { customerService.setPrefs({ ...prefs, [k]: v }); toast(v ? "Alert turned on" : "Alert turned off"); }} /></label>)}</div></Panel></div></div></>;
}
