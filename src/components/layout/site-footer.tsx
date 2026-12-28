import { Link } from "react-router";
import { Logo } from "@/components/shared/bits";
import { useDB } from "@/lib/store";

export function SiteFooter() {
  const db = useDB();
  const cols: [string, [string, string][]][] = [
    ["Explore", [["Homes to buy", "/search?purpose=Buy"], ["Homes to rent", "/search?purpose=Rent"], ["Offices and shops", "/search?purpose=Rent&category=Commercial"], ["New projects", "/projects"], ["Compare properties", "/compare"], ["Track enquiry", "/track"]]],
    ["Cities", db.cities.map((c) => [`Property in ${c.name}`, `/search?purpose=Buy&city=${encodeURIComponent(c.name)}`])],
    ["Owners and brokers", [["Sell or rent out", "/sell"], ["Browse builders", "/builders"], ["Register as a broker", "/register?as=broker"], ["Broker sign in", "/login?as=broker"]]],
    ["Broker Dunia", db.content.pages.map((p) => [p.title, `/info/${p.slug}`])],
  ];
  return (
    <footer className="mt-20 bg-night text-white/75">
      <div className="wrap-page grid gap-10 py-12 md:grid-cols-[1.3fr_3fr]">
        <div><Logo light /><p className="mt-4 max-w-xs text-sm">Send one enquiry. Our team finds the right broker and sets the meeting.</p></div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {cols.map(([h, links]) => <div key={h}><h2 className="text-sm font-bold tracking-normal text-white">{h}</h2><ul className="mt-3 space-y-2 text-sm">{links.map(([l, href]) => <li key={l}><Link to={href} className="hover:text-white hover:underline">{l}</Link></li>)}</ul></div>)}
        </div>
      </div>
      <div className="border-t border-white/15"><div className="wrap-page flex flex-wrap justify-between gap-2 py-4 text-[13px]"><span>Design prototype. Listings, prices and people are samples, and builder names are examples only.</span><Link to="/info/credits" className="hover:text-white hover:underline">Photo credits</Link></div></div>
    </footer>
  );
}
