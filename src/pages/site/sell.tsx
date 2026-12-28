import { useState } from "react";
import { useNavigate } from "react-router";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { Parallax, SplitHeading } from "@/components/motion";
import { ImageUpload } from "@/components/shared/image-upload";
import { Photo } from "@/components/shared/photo";
import { Segmented } from "@/components/ui/controls";
import { Field, Input, Select } from "@/components/ui/input";
import { publicListings } from "@/lib/filters";
import { inr, inrFull } from "@/lib/format";
import { store, useDB } from "@/lib/store";

const digits = (s: string) => s.replace(/\D/g, "");
export default function SellPage() {
  const db = useDB(), navigate = useNavigate(), [f, setF] = useState({ purpose: "Sell" as "Sell" | "Rent out", type: "Apartment", city: db.location.city, locality: db.location.locality, bhk: "2", area: "", price: "" }), [images, setImages] = useState<string[]>([]), [err, setErr] = useState<Record<string, string>>({});
  const up = (k: keyof typeof f, v: string) => { setF((x) => ({ ...x, [k]: v, ...(k === "city" ? { locality: "" } : {}) })); setErr((e) => ({ ...e, [k]: "" })); };
  const places = db.localities.filter((l) => l.city === f.city && l.active), residential = db.types.find((t) => t.name === f.type)?.group !== "Commercial" && f.type !== "Plot", area = Number(f.area), price = Number(f.price);
  const comps = publicListings(db).filter((p) => p.city === f.city && p.type === f.type && p.purpose === (f.purpose === "Sell" ? "Buy" : "Rent")), rate = comps.length ? comps.reduce((n, p) => n + p.price / p.area, 0) / comps.length : 0;
  function check() { const x: Record<string, string> = {}; if (!f.locality) x.locality = "Choose an area."; if (area < 100) x.area = "Enter the area in sq ft, at least 100."; if (price < 1000) x.price = "Enter the price you expect in rupees."; setErr(x); return !Object.keys(x).length; }
  const read = () => ({ city: f.city, sell: { purpose: f.purpose, type: f.type, city: f.city, locality: f.locality, bhk: residential ? Number(f.bhk) : 0, area, price, images } });
  return (
    <div className="wrap-page pt-3"><div className="relative overflow-hidden rounded-[32px]"><Parallax amount={14} className="h-72 md:h-96"><Photo src="hero-dusk.webp" alt="Modern house lit at dusk" priority sizes="1400px" className="size-full" /></Parallax><div className="absolute inset-0 flex items-end bg-gradient-to-t from-[#0c0b16]/75 via-[#0c0b16]/15 to-transparent p-6 text-white md:p-10"><div><SplitHeading as="h1" className="text-4xl font-extrabold tracking-[-0.035em] md:text-6xl">Sell your property</SplitHeading><p className="mt-3 max-w-xl text-white/90">Tell us the basics. Our team finds the buyer and sets the meetings.</p></div></div></div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-3xl border bg-card p-5 shadow-card md:p-8"><EnquiryForm about={{ kind: "Sell", propertyId: null, read }} check={check} onSent={(id) => navigate(`/track?ref=${store.db.enquiries.find((e) => e.id === id)?.ref}`)} submitLabel="Send to our team" messageLabel="Anything we should know">
          <h2 className="text-lg font-bold">Your property</h2><Segmented label="What do you want to do" value={f.purpose} onChange={(v) => up("purpose", v)} options={[{ value: "Sell", label: "Sell it" }, { value: "Rent out", label: "Rent it out" }]} />
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Property type"><Select value={f.type} onChange={(e) => up("type", e.target.value)}>{db.types.filter((t) => t.active).map((t) => <option key={t.id}>{t.name}</option>)}</Select></Field>{residential && <Field label="Bedrooms"><Select value={f.bhk} onChange={(e) => up("bhk", e.target.value)}>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} BHK</option>)}</Select></Field>}<Field label="City"><Select value={f.city} onChange={(e) => up("city", e.target.value)}>{db.cities.map((c) => <option key={c.name}>{c.name}</option>)}</Select></Field><Field label="Area" error={err.locality}><Select value={f.locality} onChange={(e) => up("locality", e.target.value)}><option value="">Choose an area</option>{places.map((l) => <option key={l.id}>{l.name}</option>)}</Select></Field><Field label={f.type === "Plot" ? "Plot size (sq ft)" : "Carpet area (sq ft)"} error={err.area}><Input inputMode="numeric" value={f.area} onChange={(e) => up("area", digits(e.target.value))} placeholder="1100" /></Field><Field label={f.purpose === "Sell" ? "Expected price (₹)" : "Expected monthly rent (₹)"} error={err.price} hint={price ? inrFull(price) + (price >= 1e5 ? ` (${inr(price)})` : "") : undefined}><Input inputMode="numeric" value={f.price} onChange={(e) => up("price", digits(e.target.value))} /></Field></div>
          {rate > 0 && area >= 100 && <p className="rounded-2xl bg-accent px-4 py-3 text-sm text-primary">Similar listings in {f.city} ask about {inrFull(rate)} per sq ft. For {area.toLocaleString("en-IN")} sq ft that is around <strong>{inr(rate * area)}</strong>.</p>}
          <div><p className="mb-1.5 text-sm font-semibold">Photos <span className="font-normal text-muted-foreground">(optional)</span></p><ImageUpload images={images} onChange={setImages} max={6} /></div><h2 className="border-t pt-5 text-lg font-bold">About you</h2>
        </EnquiryForm></div>
        <aside><h2 className="text-lg font-bold">What happens next</h2><ol className="mt-4 space-y-5">{[["We review it", "Our team checks the details and suggests a fair price."], ["We choose a broker", "Someone who knows your area visits and prepares the listing."], ["We set the meetings", "Interested buyers come through us, so your number stays private."]].map(([t, b], i) => <li key={t} className="flex gap-3.5"><span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sun text-sm font-bold text-night">{i + 1}</span><div><p className="font-bold">{t}</p><p className="text-sm text-muted-foreground">{b}</p></div></li>)}</ol></aside>
      </div></div>
  );
}
