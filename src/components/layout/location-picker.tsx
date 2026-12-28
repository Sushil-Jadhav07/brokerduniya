import { LocateFixed, MapPin, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { km } from "@/lib/geo";
import { useDB } from "@/lib/store";
import { cn } from "@/lib/utils";
import { customerService } from "@/services/customer";
import type { Locality } from "@/types";

export function LocationPicker({ children }: { children: React.ReactNode }) {
  const db = useDB(), [open, setOpen] = useState(false), [q, setQ] = useState(""), [busy, setBusy] = useState(false);
  const active = db.localities.filter((l) => l.active), found = active.filter((l) => `${l.name} ${l.city}`.toLowerCase().includes(q.toLowerCase()));
  const choose = (l: Locality) => { customerService.setLocation({ label: `${l.name}, ${l.city}`, city: l.city, locality: l.name, lat: l.lat, lng: l.lng, source: "manual" }); setOpen(false); setQ(""); toast(`Showing homes near ${l.name}`); };
  const fallback = (why: string) => { setBusy(false); const l = active.find((x) => x.name === "Bandra West") ?? active[0]; customerService.setLocation({ label: `${l.name}, ${l.city}`, city: l.city, locality: l.name, lat: l.lat, lng: l.lng, source: "simulated" }); setOpen(false); toast(`${why} Using ${l.name}, ${l.city} instead.`); };
  function locate() {
    if (!navigator.geolocation) return fallback("This browser can't share a location.");
    setBusy(true);
    try {
      navigator.geolocation.getCurrentPosition(({ coords }) => {
        const here = { lat: coords.latitude, lng: coords.longitude }, near = [...active].sort((a, b) => km(here, a) - km(here, b))[0];
        if (km(here, near) > 60) return fallback("There are no demo listings near you.");
        setBusy(false); customerService.setLocation({ label: `Near ${near.name}, ${near.city}`, city: near.city, locality: near.name, ...here, source: "device" }); setOpen(false); toast.success("Using your current location");
      }, () => fallback("Location wasn't shared."), { timeout: 8000 });
    } catch { fallback("Location wasn't shared."); }
  }
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent title="Choose your location" description="Used for nearby homes and the distance filter.">
        <DialogBody className="space-y-4">
          <Button variant="secondary" className="w-full" onClick={locate} disabled={busy}><LocateFixed />{busy ? "Finding you…" : "Use my current location"}</Button>
          <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a city or locality" aria-label="Search a city or locality" className="pl-9" /></div>
          {db.cities.map((c) => {
            const l = found.filter((x) => x.city === c.name);
            return l.length > 0 && (
              <div key={c.name}><h3 className="mb-2 text-sm font-bold">{c.name}</h3><div className="flex flex-wrap gap-1.5">
                {l.map((x) => <button key={x.id} type="button" onClick={() => choose(x)} className={cn("flex items-center gap-1 rounded-lg border border-input px-2.5 py-1.5 text-[13px] font-medium hover:border-primary hover:bg-accent", db.location.locality === x.name && "border-primary bg-accent")}>{db.location.locality === x.name && <MapPin className="size-3.5" />}{x.name}</button>)}
              </div></div>
            );
          })}
          {found.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">No locality matches “{q}”. Try a nearby area.</p>}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
