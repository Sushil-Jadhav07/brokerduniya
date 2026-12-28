import { useNavigate } from "react-router";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageHeader, Panel, PanelHeader } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/controls";
import { ConfirmDialog, type ConfirmOptions } from "@/components/ui/dialog";
import { store, useDB } from "@/lib/store";
import { adminService } from "@/services/admin";
export default function Page() {
  const { settings: s } = useDB(), navigate = useNavigate(), [confirm, setConfirm] = useState<ConfirmOptions | null>(null);
  const rows = [["contactShield", "Hold back contact details", "Checks notes, enquiries and listings for phone numbers, emails and links. A front-end simulation, not secure enforcement."], ["autoVerifyListings", "Verify listings on approval", "Approved listings get the verified badge."], ["showBuilders", "Show builders on the homepage", "Lets customers search by builder from the last homepage section."], ["ownerPublishing", "Direct owner publishing", "Off until the business rules are confirmed. Turning it on only changes the note on the sell page."]] as const;
  return <><PageHeader title="Platform settings" /><div className="max-w-3xl space-y-5"><Panel><PanelHeader title="Marketplace rules" /><div className="divide-y">{rows.map(([k, l, b]) => <label key={k} className="flex items-center justify-between gap-6 px-5 py-4"><span><span className="block text-sm font-semibold">{l}</span><span className="mt-0.5 block text-[13px] text-muted-foreground">{b}</span></span><Switch aria-label={l} checked={s[k]} onCheckedChange={(v) => { adminService.saveSettings({ [k]: v }); toast.success("Setting saved"); }} /></label>)}</div></Panel>
    <Panel className="flex flex-wrap items-center justify-between gap-4 p-5"><div><h2 className="font-bold">Reset demo data</h2><p className="text-sm text-muted-foreground">Restores the original listings, people and enquiries.</p></div><Button variant="destructive" onClick={() => setConfirm({ title: "Reset the demo?", body: "This clears every change made in this browser.", action: "Reset demo", destructive: true, onConfirm: () => { store.reset(); navigate("/"); toast.success("Demo reset"); } })}><RotateCcw />Reset demo</Button></Panel></div><ConfirmDialog options={confirm} onClose={() => setConfirm(null)} /></>;
}
