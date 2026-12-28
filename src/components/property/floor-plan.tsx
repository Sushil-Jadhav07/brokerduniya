import type { Property } from "@/types";
/** Schematic drawn from the listing's own numbers, so every listing has a plan. */
export function FloorPlan({ p }: { p: Pick<Property, "bhk" | "bathrooms" | "area" | "category" | "type"> }) {
  const W = 720, H = 400, rooms: { x: number; y: number; w: number; h: number; n: string; s?: number; wet?: boolean }[] = [];
  if (p.type === "Plot") rooms.push({ x: 0, y: 0, w: W, h: H, n: "Plot", s: 1 });
  else if (p.category === "Commercial") rooms.push({ x: 0, y: 0, w: 470, h: 280, n: p.type === "Retail shop" ? "Shop floor" : "Workspace", s: 0.6 }, { x: 470, y: 0, w: 250, h: 150, n: p.type === "Retail shop" ? "Storage" : "Meeting room", s: 0.14 }, { x: 470, y: 150, w: 250, h: 130, n: "Pantry", s: 0.08, wet: true }, { x: 0, y: 280, w: 470, h: 120, n: "Reception", s: 0.12 }, { x: 470, y: 280, w: 250, h: 120, n: "Washrooms", s: 0.06, wet: true });
  else {
    const n = Math.min(5, p.bhk), top = Math.ceil(n / 2), bot = n - top, bw = 420 / top;
    rooms.push({ x: 0, y: 0, w: 300, h: 230, n: "Living and dining", s: 0.3 }, { x: 0, y: 230, w: 180, h: 170, n: "Kitchen", s: 0.1, wet: true }, { x: 180, y: 230, w: 120, h: 80, n: "Bath", wet: true }, { x: 180, y: 310, w: 120, h: 90, n: "Entry" });
    for (let i = 0; i < top; i++) rooms.push({ x: 300 + i * bw, y: 0, w: bw, h: 180, n: i ? `Bedroom ${i + 1}` : p.type === "Studio" ? "Sleeping area" : "Main bedroom", s: i ? 0.12 : 0.16 });
    if (bot) { const w = 420 / (bot + 0.5); for (let i = 0; i < bot; i++) rooms.push({ x: 300 + i * w, y: 180, w, h: 220, n: `Bedroom ${top + i + 1}`, s: 0.11 }); rooms.push({ x: 300 + bot * w, y: 180, w: w / 2, h: 220, n: "Bath", wet: true }); }
    else rooms.push({ x: 300, y: 180, w: 420, h: 220, n: "Balcony", s: 0.08 });
  }
  return (
    <figure><svg viewBox="-10 -10 740 420" className="w-full rounded-xl border bg-[#fbfbfd]" role="img" aria-label={`Schematic floor plan, ${p.area} square feet`}>
      {rooms.map((r, i) => <g key={i}><rect x={r.x} y={r.y} width={r.w} height={r.h} fill={r.wet ? "#e4e1f3" : "#fff"} stroke="#1d1c24" strokeWidth={3} /><path d={`M${r.x + r.w / 2 - 18} ${r.y + r.h}h36`} stroke="#fbfbfd" strokeWidth={6} />
        <text x={r.x + r.w / 2} y={r.y + r.h / 2} textAnchor="middle" fontSize={r.w < 100 ? 12 : 15} fontWeight={700} fill="#1d1c24">{r.n}</text>{r.s && <text x={r.x + r.w / 2} y={r.y + r.h / 2 + 20} textAnchor="middle" fontSize={13} fill="#57546d">{Math.round((p.area * r.s) / 5) * 5} sq ft</text>}</g>)}
      <rect x={0} y={0} width={W} height={H} fill="none" stroke="#1d1c24" strokeWidth={7} />
    </svg><figcaption className="mt-2 text-[13px] text-muted-foreground">Schematic only. Ask for the approved plan at your meeting.</figcaption></figure>
  );
}
