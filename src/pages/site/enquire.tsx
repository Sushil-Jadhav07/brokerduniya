import { useState } from "react";
import { useNavigate } from "react-router";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { SplitHeading } from "@/components/motion";
import { Photo } from "@/components/shared/photo";
import { Segmented } from "@/components/ui/controls";
import { Field, Select } from "@/components/ui/input";
import { BUY_BUDGETS, RENT_BUDGETS } from "@/lib/filters";
import { inr } from "@/lib/format";
import { store, useDB } from "@/lib/store";

/** For people who haven't picked a home yet. */
export default function EnquirePage() {
  const db = useDB(), navigate = useNavigate(), [f, setF] = useState({ want: "Buy" as "Buy" | "Rent", type: "Apartment", city: db.location.city, bhk: "2 BHK", budget: "" }), homes = ["Apartment", "Villa", "Builder floor", "Penthouse"].includes(f.type);
  const read = () => ({ city: f.city, budget: `${f.want === "Buy" ? "To buy" : "To rent"}: ${homes ? `${f.bhk} ` : ""}${f.type.toLowerCase()}${f.budget ? `, up to ${inr(Number(f.budget))}` : ""}` });
  return (
    <div className="wrap-page grid gap-10 pt-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pt-12">
      <div><SplitHeading as="h1" className="text-[36px] font-extrabold tracking-[-0.035em] md:text-[52px]">Tell us what you're looking for</SplitHeading><p className="mt-3 max-w-[46ch] text-muted-foreground">No need to search every listing. Share your requirement, and our team finds matching homes and sets the meeting.</p><Photo src="living-12.webp" alt="Bright living room with plants and warm wood" className="mt-8 hidden aspect-[5/4] rounded-[32px] lg:block" sizes="640px" /></div>
      <div className="h-fit rounded-3xl border bg-card p-5 shadow-card md:p-7">
        <EnquiryForm about={{ kind: "Requirement", propertyId: null, read }} onSent={(id) => navigate(`/track?ref=${store.db.enquiries.find((e) => e.id === id)?.ref}`)} messageLabel="Anything else">
          <Segmented label="Buy or rent" value={f.want} onChange={(want) => setF({ ...f, want, budget: "" })} className="flex" options={[{ value: "Buy", label: "I want to buy" }, { value: "Rent", label: "I want to rent" }]} />
          <div className="grid gap-4 sm:grid-cols-2"><Field label="City"><Select value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}>{db.cities.map((c) => <option key={c.name}>{c.name}</option>)}</Select></Field><Field label="Property type"><Select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{db.types.filter((t) => t.active).map((t) => <option key={t.id}>{t.name}</option>)}</Select></Field>{homes && <Field label="Bedrooms"><Select value={f.bhk} onChange={(e) => setF({ ...f, bhk: e.target.value })}>{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n} BHK</option>)}</Select></Field>}<Field label="Budget"><Select value={f.budget} onChange={(e) => setF({ ...f, budget: e.target.value })}><option value="">Not decided</option>{(f.want === "Buy" ? BUY_BUDGETS : RENT_BUDGETS).map((b) => <option key={b} value={b}>Up to {inr(b)}</option>)}</Select></Field></div>
        </EnquiryForm>
      </div>
    </div>
  );
}
