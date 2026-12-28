import { ArrowRight, MapPin, Search } from "lucide-react";
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { TrackLookup } from "@/components/enquiry/track-lookup";
import { HowItWorks } from "@/components/home/how-it-works";
import { Locations } from "@/components/home/locations";
import { LocationPicker } from "@/components/layout/location-picker";
import { gsap, Marquee, MOTION_OK, Parallax, Reveal, SplitHeading, useGSAP } from "@/components/motion";
import { BuilderTile, useBuilders } from "@/components/property/builder-tile";
import { ProjectRow } from "@/components/property/project-row";
import { PropertyCard } from "@/components/property/property-card";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { Select } from "@/components/ui/input";
import { BUY_BUDGETS, publicListings, RENT_BUDGETS, toQuery } from "@/lib/filters";
import { inr } from "@/lib/format";
import { useDB, useSession } from "@/lib/store";
import { cn } from "@/lib/utils";

type Tab = "Buy" | "Rent" | "Commercial";
function HeroSearch() {
  const db = useDB(), navigate = useNavigate(), [tab, setTab] = useState<Tab>("Buy"), [type, setType] = useState(""), [max, setMax] = useState(""), [q, setQ] = useState(""), [deal, setDeal] = useState<"Buy" | "Rent">("Rent");
  const purpose = tab === "Commercial" ? deal : tab, budgets = purpose === "Rent" ? RENT_BUDGETS : BUY_BUDGETS;
  const types = db.types.filter((t) => t.active && t.group === (tab === "Commercial" ? "Commercial" : "Residential"));
  const go = (e: React.FormEvent) => { e.preventDefault(); navigate(`/search?${toQuery({ purpose, category: tab === "Commercial" ? "Commercial" : "Residential", city: q ? "" : db.location.city, q, types: type ? [type] : [], max: Number(max) })}`); };
  const cell = "h-7 font-semibold", box = "min-w-0 border-white/12 px-4 py-2 text-left focus-within:bg-white/8", cap = "block truncate text-[13px] text-white/60";
  return (
    <form onSubmit={go} className="rounded-[22px] bg-night p-2.5 text-white" aria-label="Property search">
      <div className="flex items-center justify-between gap-2 px-1.5 pb-1.5">
        <Segmented dark label="Looking to" value={tab} onChange={(t: Tab) => { setTab(t); setType(""); setMax(""); }} options={[{ value: "Buy", label: "Buy" }, { value: "Rent", label: "Rent" }, { value: "Commercial", label: "Commercial" }]} />
        {tab === "Commercial" && <Select light aria-label="Lease or buy" value={deal} onChange={(e) => { setDeal(e.target.value as "Buy" | "Rent"); setMax(""); }} className={cell} wrapClassName="w-24"><option value="Rent">To lease</option><option value="Buy">To buy</option></Select>}
      </div>
      <div className="grid items-center sm:grid-cols-2 lg:grid-cols-[1.15fr_1.15fr_1fr_1fr_auto] lg:[&>*+*]:border-l">
        <LocationPicker><button type="button" className={cn(box, "rounded-xl hover:bg-white/8 focus-visible:outline-sun")}><span className={cap}>Location</span><span className="flex h-7 items-center gap-1.5 text-sm font-semibold"><MapPin className="size-4 shrink-0 text-sun" /><span className="truncate">{db.location.label}</span></span></button></LocationPicker>
        <label className={box}><span className={cap}>Area, project or builder</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Any" className="h-7 w-full bg-transparent text-sm font-semibold outline-none placeholder:font-normal placeholder:text-white/60" /></label>
        <div className={box}><span className={cap}>Property type</span><Select light aria-label="Property type" value={type} onChange={(e) => setType(e.target.value)} className={cell}><option value="">Any type</option>{types.map((t) => <option key={t.id}>{t.name}</option>)}</Select></div>
        <div className={box}><span className={cap}>Max budget</span><Select light aria-label="Max budget" value={max} onChange={(e) => setMax(e.target.value)} className={cell}><option value="">Any</option>{budgets.map((b) => <option key={b} value={b}>{inr(b)}</option>)}</Select></div>
        <div className="mt-2 border-0! pl-2 sm:col-span-2 lg:col-span-1 lg:mt-0"><button type="submit" aria-label="Search" className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-sun font-bold text-night transition-colors hover:bg-[#ffc772] focus-visible:outline-white lg:size-12"><Search className="size-5" /><span className="lg:hidden">Search</span></button></div>
      </div>
    </form>
  );
}
function Section({ title, body, href, link, children, className }: { title: string; body?: string; href?: string; link?: string; children: React.ReactNode; className?: string }) {
  return <section className={cn("wrap-page pt-20 md:pt-28", className)}><div className="mb-6 flex items-end justify-between gap-6"><div><SplitHeading className="text-[28px] font-extrabold tracking-[-0.03em] md:text-[38px]">{title}</SplitHeading>{body && <p className="mt-2 text-muted-foreground">{body}</p>}</div>{href && <Button asChild variant="outline" className="hidden sm:flex"><Link to={href}>{link}<ArrowRight /></Link></Button>}</div>{children}</section>;
}
const carousel = "no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 lg:grid-cols-4 [&>*]:w-[82%] [&>*]:shrink-0 [&>*]:snap-center sm:[&>*]:w-[45%] md:[&>*]:w-auto";

export default function HomePage() {
  const db = useDB(), { userId } = useSession(), hero = useRef<HTMLElement>(null), all = publicListings(db), loc = db.location, builders = useBuilders();
  const featured = all.filter((p) => p.featured).sort((a, b) => +(b.city === loc.city) - +(a.city === loc.city) || b.views - a.views).slice(0, 4);
  const recentIds = db.recent[userId] ?? [], recent = recentIds.map((id) => all.find((p) => p.id === id)).filter((p) => !!p).slice(0, 4);
  const seen = [...recentIds, ...(db.saved[userId] ?? [])].map((id) => db.properties.find((p) => p.id === id)).filter((p) => !!p);
  const recs = all.filter((p) => !seen.some((s) => s.id === p.id) && !featured.includes(p)).map((p) => ({ p, s: seen.length ? seen.reduce((n, s) => n + (s.city === p.city ? 2 : 0) + (s.purpose === p.purpose ? 2 : 0) + (s.bhk === p.bhk ? 2 : 0) + (s.type === p.type ? 1 : 0), 0) : (p.city === loc.city ? 3 : 0) + p.views / 2000 })).sort((a, b) => b.s - a.s).slice(0, 4).map((x) => x.p);
  const projects = db.projects.filter((j) => j.active);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from("[data-hero-img]", { scale: 1.12, duration: 1.8, ease: "power3.out" });
      gsap.from("[data-hero-in]", { y: 28, autoAlpha: 0, duration: 0.9, delay: 0.45, ease: "power3.out", stagger: 0.12, clearProps: "transform" });
      gsap.to("[data-hero-drift]", { yPercent: 12, ease: "none", scrollTrigger: { trigger: hero.current, start: "top top", end: "bottom top", scrub: true } });
    });
  }, { scope: hero });
  return (
    <>
      <section ref={hero} className="mx-auto max-w-full p-2 md:p-3">
        <div className="relative overflow-hidden rounded-[28px] bg-night text-white lg:h-[calc(100dvh-60px)] lg:max-h-[860px] lg:min-h-[620px]">
          <div data-hero-drift className="absolute inset-0"><div data-hero-img className="size-full"><Photo src="hero.webp" alt="Low timber and concrete house with lit windows under a grey sky" priority sizes="100vw" className="size-full bg-night" /></div></div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(12,11,22,0.42)_0%,rgba(12,11,22,0)_26%,rgba(12,11,22,0)_46%,rgba(12,11,22,0.45)_74%,rgba(12,11,22,0.78)_100%)]" />
          <div className="relative flex min-h-[560px] flex-col justify-end gap-5 px-5 pb-8 pt-28 md:px-8 lg:absolute lg:inset-0 lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,60%)] lg:items-end lg:gap-8 lg:p-0">
            <SplitHeading as="h1" delay={0.25} className="max-w-[12ch] text-[42px] font-semibold leading-[1.05] tracking-[-0.045em] md:text-[60px] lg:pb-9 lg:pl-9 lg:text-[clamp(42px,4.5vw,62px)]">{db.content.heroTitle}</SplitHeading>
            <p data-hero-in className="max-w-[42ch] text-white/85 lg:mb-[188px] lg:justify-self-end lg:pr-9 lg:text-[15px]">{db.content.heroText}</p>
          </div>
          <div data-hero-in className="absolute bottom-0 right-0 hidden w-[60%] min-w-[660px] lg:block"><div className="dock-notch"><HeroSearch /></div></div>
        </div>
        <div className="mt-2 lg:hidden"><HeroSearch /></div>
      </section>

      <Locations />

      <Section title="Featured properties" body="Hand-picked homes and offices, checked by our team." href="/search?purpose=Buy" link="See all homes"><Reveal className={carousel}>{featured.map((p) => <PropertyCard key={p.id} p={p} />)}</Reveal></Section>

      <HowItWorks />

      {projects.length > 0 && <Section title="New residential projects" body="Under construction or newly launched." href="/projects" link="See all projects"><Reveal each={false}><ProjectRow projects={projects.slice(0, 5)} /></Reveal></Section>}

      <section className="wrap-page pt-20 md:pt-28"><Reveal each={false} className="grid items-center gap-6 rounded-[32px] border bg-card p-6 shadow-card md:p-10 lg:grid-cols-[1fr_1.35fr] lg:gap-12"><div><h2 className="text-[26px] font-extrabold tracking-[-0.03em] md:text-[32px]">Already sent an enquiry?</h2><p className="mt-2 text-muted-foreground">See where it stands, and confirm your meeting time.</p></div><TrackLookup /></Reveal></section>

      {recs.length > 0 && <Section title={seen.length ? "Recommended for you" : `Popular in ${loc.city}`} body={seen.length ? "Based on the homes you viewed and saved." : undefined}><Reveal className={carousel}>{recs.map((p) => <PropertyCard key={p.id} p={p} />)}</Reveal></Section>}

      <section className="wrap-page pt-20 md:pt-28"><div className="relative overflow-hidden rounded-[32px]"><Parallax amount={16} className="absolute inset-0"><Photo src="hero-dusk.webp" alt="" className="size-full" sizes="1400px" /></Parallax><div className="absolute inset-0 bg-gradient-to-r from-[#0c0b16]/80 via-[#0c0b16]/40 to-transparent" /><Reveal className="relative max-w-lg p-7 text-white md:px-12 md:py-20"><h2 className="text-[30px] font-extrabold tracking-[-0.03em] md:text-[44px]">Own a property? We'll find the buyer.</h2><p className="mt-3 text-white/85">Share the basics and your price. Our team takes it from there.</p><Button asChild variant="sun" size="lg" className="mt-6"><Link to="/sell">Sell or rent out</Link></Button></Reveal></div></section>

      {recent.length > 0 && <Section title="Recently viewed"><Reveal className={carousel}>{recent.map((p) => <PropertyCard key={p.id} p={p} />)}</Reveal></Section>}

      {db.settings.showBuilders && builders.length > 0 && <>
        <Section title="Search by builder" body="Pick a builder to see their homes and projects." href="/builders" link="See all builders"><Reveal className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">{builders.slice(0, 8).map((b) => <BuilderTile key={b.builder.id} item={b} />)}</Reveal></Section>
        <div className="wrap-page"><Marquee className="mt-6 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]">{builders.map((b) => <Link key={b.builder.id} to={`/builders/${b.builder.id}`} className="flex items-center gap-3 whitespace-nowrap rounded-full border bg-card py-2 pl-2 pr-6 text-lg font-bold tracking-tight text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white"><Photo src={b.builder.image} alt="" className="size-11 rounded-full" sizes="44px" />{b.builder.name}</Link>)}</Marquee></div>
      </>}
    </>
  );
}
