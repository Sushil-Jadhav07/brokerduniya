import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useDB, useSession } from "@/lib/store";
import { customerService } from "@/services/customer";
import type { DB, Session } from "@/types";

export function accountSuspended(db: DB, s: Session) {
  if (s.role === "customer") return db.customers.find((c) => c.id === s.userId)?.status === "Suspended";
  if (s.role === "broker") return db.agents.find((a) => a.id === s.userId)?.status === "Suspended";
  return false;
}
/** Save and compare, with feedback, for any card or page. */
export function useListingActions(id: string) {
  const db = useDB(), { userId } = useSession(), navigate = useNavigate();
  const saved = (db.saved[userId] ?? []).includes(id), compared = (db.compare[userId] ?? []).includes(id);
  return {
    saved, compared,
    toggleSaved: () => { const on = customerService.toggleSaved(id); if (on) toast.success("Saved", { action: { label: "View saved", onClick: () => navigate("/saved") } }); else toast("Removed from saved"); },
    toggleCompare: () => { const r = customerService.toggleCompare(id); if (r === "full") toast.warning("You can compare up to 4 properties. Remove one first."); else toast(r === "added" ? "Added to compare" : "Removed from compare"); },
  };
}
export function useDebounced<T>(value: T, ms = 250) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}
