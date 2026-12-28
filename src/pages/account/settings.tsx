import { useNavigate } from "react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader, Panel, PanelHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/controls";
import { Field, Input, Select } from "@/components/ui/input";
import { useDB, useSession } from "@/lib/store";
import { authService } from "@/services/auth";
import { customerService } from "@/services/customer";
export default function Page() {
  const db = useDB(), { userId } = useSession(), navigate = useNavigate(), me = db.customers.find((c) => c.id === userId), prefs = db.prefs[userId] ?? { emailAlerts: true, meetingReminders: true, marketing: false }, [name, setName] = useState(me?.name ?? ""), [city, setCity] = useState(me?.city ?? "Mumbai"), [err, setErr] = useState("");
  return <><PageHeader title="Account settings" /><div className="max-w-2xl space-y-5"><Panel><PanelHeader title="Profile" body="Brokers see your name only." /><form className="space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); if (name.trim().length < 3) return setErr("Enter your full name."); setErr(""); customerService.updateProfile(name.trim(), city); toast.success("Changes saved"); }}><div className="grid gap-4 sm:grid-cols-2"><Field label="Full name" error={err}><Input value={name} onChange={(e) => setName(e.target.value)} /></Field><Field label="City"><Select value={city} onChange={(e) => setCity(e.target.value)}>{db.cities.map((c) => <option key={c.name}>{c.name}</option>)}</Select></Field></div><Button type="submit">Save changes</Button></form></Panel>
    <Panel><PanelHeader title="Alerts" body="Simulated. No emails are sent in this demo." /><div className="divide-y">{([["emailAlerts", "New matches for saved searches"], ["meetingReminders", "Meeting reminders"], ["marketing", "Market updates and offers"]] as const).map(([k, l]) => <label key={k} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm font-medium">{l}<Switch aria-label={l} checked={prefs[k]} onCheckedChange={(v) => { customerService.setPrefs({ ...prefs, [k]: v }); toast(v ? "Alert turned on" : "Alert turned off"); }} /></label>)}</div></Panel>
    <Panel className="flex flex-wrap items-center justify-between gap-3 p-5"><div><h2 className="font-bold">Log out</h2><p className="text-sm text-muted-foreground">You can continue where you left off next time.</p></div><Button variant="outline" onClick={() => { authService.logout("/account"); navigate("/login"); }}>Log out</Button></Panel></div></>;
}
