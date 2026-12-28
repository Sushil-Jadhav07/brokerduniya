import { Link } from "react-router";
import { useState } from "react";
import { Photo } from "@/components/shared/photo";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Field, Select, Textarea } from "@/components/ui/input";
import type { Property } from "@/types";
export const PropertyCell = ({ p, href }: { p: Property; href?: string }) => <Link to={href ?? `/properties/${p.id}`} className="flex items-center gap-3"><Photo src={p.images[0]} alt="" className="h-11 w-16 shrink-0 rounded-md" sizes="64px" /><span className="min-w-0"><span className="line-clamp-1 font-semibold hover:underline">{p.title}</span><span className="block truncate text-[13px] text-muted-foreground">{p.locality}, {p.city}</span></span></Link>;
export const PersonCell = ({ name, sub, photo }: { name: string; sub?: string; photo?: string }) => <span className="flex min-w-0 items-center gap-3"><Avatar name={name} photo={photo} className="size-9 text-xs" /><span className="min-w-0"><span className="block truncate font-semibold">{name}</span>{sub && <span className="block truncate text-[13px] text-muted-foreground">{sub}</span>}</span></span>;
/** Rejecting always needs a reason, because the broker reads it. */
export function ReasonDialog({ open, onClose, title, presets, action, onSubmit }: { open: boolean; onClose: () => void; title: string; presets: string[]; action: string; onSubmit: (reason: string) => void }) {
  const [preset, setPreset] = useState(""), [text, setText] = useState(""), [err, setErr] = useState("");
  const close = () => { setPreset(""); setText(""); setErr(""); onClose(); };
  return <Dialog open={open} onOpenChange={(o) => !o && close()}><DialogContent title={title} description="The broker sees this reason."><form className="flex min-h-0 flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); const r = [preset, text.trim()].filter(Boolean).join(" "); if (!r) return setErr("Choose a reason or write one."); onSubmit(r); close(); }}><DialogBody className="space-y-4"><Field label="Reason" error={err}><Select value={preset} onChange={(e) => { setPreset(e.target.value); setErr(""); }}><option value="">Choose a reason</option>{presets.map((p) => <option key={p}>{p}</option>)}</Select></Field><Field label="Add detail" optional><Textarea value={text} onChange={(e) => { setText(e.target.value); setErr(""); }} maxLength={300} /></Field></DialogBody><DialogFooter><Button variant="outline" onClick={close}>Cancel</Button><Button type="submit" variant="destructive">{action}</Button></DialogFooter></form></DialogContent></Dialog>;
}
export const LISTING_REASONS = ["Photos are unclear or don't match the property.", "The price looks incorrect for this area.", "Important details are missing.", "This looks like a duplicate listing.", "The description breaks our content rules."];
