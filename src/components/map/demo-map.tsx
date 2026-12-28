import { LocateFixed, Minus, Plus } from "lucide-react";
import * as React from "react";
import { inr } from "@/lib/format";
import { useDB } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { Property, Region } from "@/types";
import { REGIONS } from "./regions";

interface Pt { lat: number; lng: number }
interface View { x: number; y: number; s: number }
type Pin = Pick<Property, "id" | "lat" | "lng" | "price" | "title" | "purpose">;
const MIN = 900, MAX = 60000;

/** Offline, key-free demo map: pan, zoom, price markers and clusters. Swap this file for a map SDK in production. */
export function DemoMap({ region, pins, selected, hovered, onSelect, onHover, onRegion, regionCounts, pick, onPick, className, you, single }: {
  region: Region; pins: Pin[]; selected?: string | null; hovered?: string | null; onSelect?: (id: string) => void; onHover?: (id: string | null) => void;
  onRegion?: (r: Region) => void; regionCounts?: Record<Region, number>; pick?: Pt | null; onPick?: (p: Pt) => void; className?: string; you?: boolean; single?: boolean;
}) {
  const db = useDB(), shape = REGIONS[region], box = React.useRef<HTMLDivElement>(null), uid = React.useId();
  const [size, setSize] = React.useState({ w: 0, h: 0 });
  const k = Math.cos((shape.center[0] * Math.PI) / 180);
  const proj = React.useCallback((p: Pt) => ({ x: p.lng * k, y: -p.lat }), [k]);
  const [view, setView] = React.useState<View | null>(null);
  const drag = React.useRef<{ x: number; y: number; v: View; moved: boolean } | null>(null);

  React.useEffect(() => {
    const el = box.current!; const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el); return () => ro.disconnect();
  }, []);

  const fit = React.useCallback((): View | null => {
    if (!size.w || !size.h) return null;
    const pts = pins.map(proj), base = Math.min(size.w, size.h) / shape.span;
    if (pick) { const p = proj(pick); return { ...p, s: 9000 }; }
    if (single && pts[0]) return { ...pts[0], s: 9000 };
    if (!pts.length) return { ...proj({ lat: shape.center[0], lng: shape.center[1] }), s: base };
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min((size.w - 130) / Math.max(x1 - x0, 0.004), (size.h - 130) / Math.max(y1 - y0, 0.004), 9000);
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, s: Math.max(MIN, s) };
  }, [size, pins, proj, pick, shape, single]);

  /* Refit only when the result set, region or size changes, not on every render. */
  const key = `${region}|${pins.map((p) => p.id).join()}|${size.w}x${size.h}`;
  const last = React.useRef("");
  React.useEffect(() => { if (last.current !== key) { const v = fit(); if (v) { last.current = key; setView(v); } } }, [key, fit]);

  /* Bring a listing chosen in the list into view. */
  React.useEffect(() => {
    const p = pins.find((x) => x.id === selected); if (!p || !size.w) return;
    setView((v) => { if (!v) return v; const q = proj(p), sx = (q.x - v.x) * v.s + size.w / 2, sy = (q.y - v.y) * v.s + size.h / 2; return sx < 70 || sy < 60 || sx > size.w - 70 || sy > size.h - 40 ? { ...v, x: q.x, y: q.y } : v; });
  }, [selected]); // eslint-disable-line react-hooks/exhaustive-deps

  const zoom = (f: number, at?: { x: number; y: number }) => setView((v) => {
    if (!v) return v; const s = Math.min(MAX, Math.max(MIN, v.s * f)); if (!at) return { ...v, s };
    const wx = v.x + (at.x - size.w / 2) / v.s, wy = v.y + (at.y - size.h / 2) / v.s; return { x: wx - (at.x - size.w / 2) / s, y: wy - (at.y - size.h / 2) / s, s };
  });
  const zoomRef = React.useRef(zoom); React.useEffect(() => { zoomRef.current = zoom; });
  React.useEffect(() => {
    const el = box.current!; const wheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey && !onSelect) return; e.preventDefault(); const r = el.getBoundingClientRect(); zoomRef.current(e.deltaY < 0 ? 1.2 : 1 / 1.2, { x: e.clientX - r.left, y: e.clientY - r.top }); };
    el.addEventListener("wheel", wheel, { passive: false }); return () => el.removeEventListener("wheel", wheel);
  }, [onSelect]);

  const v = view, scr = (p: Pt) => { const q = proj(p); return { x: (q.x - v!.x) * v!.s + size.w / 2, y: (q.y - v!.y) * v!.s + size.h / 2 }; };
  const path = (l: [number, number][], close = false) => l.map(([la, ln], i) => { const q = scr({ lat: la, lng: ln }); return `${i ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join("") + (close ? "Z" : "");
  const inside = (q: { x: number; y: number }) => q.x > -60 && q.y > -40 && q.x < size.w + 60 && q.y < size.h + 40;

  /* Greedy screen-space clusters. The selected and hovered pins always stand alone. */
  const groups: { x: number; y: number; pins: Pin[] }[] = [];
  if (v) for (const p of pins) {
    const q = scr(p), solo = p.id === selected || p.id === hovered || v.s > 24000;
    const g = !solo && groups.find((g) => !g.pins.some((x) => x.id === selected || x.id === hovered) && Math.abs(g.x - q.x) < 62 && Math.abs(g.y - q.y) < 32);
    if (g) g.pins.push(p); else groups.push({ ...q, pins: [p] });
  }
  /* Skip a place name when it would print over another one. */
  const names: { id: string; name: string; x: number; y: number }[] = [];
  if (v) for (const l of db.localities) { if (l.region !== region) continue; const q = { ...scr(l), id: l.id, name: l.name }; if (inside(q) && !names.some((n) => Math.abs(n.y - q.y) < 16 && Math.abs(n.x - q.x) < (n.name.length + l.name.length) * 3.6)) names.push(q); }
  let step = 0.004; if (v) while (step * v.s < 34) step *= 2;
  const g = v ? step * v.s : 40, origin = v ? scr({ lat: shape.center[0], lng: shape.center[1] }) : { x: 0, y: 0 };

  return (
    <div ref={box} className={cn("relative touch-none select-none overflow-hidden bg-[#eceee6]", className)} data-lenis-prevent role="application" aria-label={`Demo map of ${shape.name}`}
      onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button") || !v) return; drag.current = { x: e.clientX, y: e.clientY, v, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 4) d.moved = true; if (d.moved) setView({ ...d.v, x: d.v.x - dx / d.v.s, y: d.v.y - dy / d.v.s }); }}
      onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d && !d.moved && onPick && v) { const r = box.current!.getBoundingClientRect(); onPick({ lng: (v.x + (e.clientX - r.left - size.w / 2) / v.s) / k, lat: -(v.y + (e.clientY - r.top - size.h / 2) / v.s) }); } }}
      onPointerCancel={() => { drag.current = null; }}>
      {v && (
        <svg width={size.w} height={size.h} className="absolute inset-0 cursor-grab active:cursor-grabbing" aria-hidden>
          <defs><pattern id={uid} width={g} height={g * 0.8} patternUnits="userSpaceOnUse" patternTransform={`translate(${origin.x} ${origin.y}) rotate(14)`}><path d={`M0 0H${g}M0 0V${g * 0.8}`} stroke="#fff" strokeWidth={2} fill="none" /></pattern></defs>
          <rect width="100%" height="100%" fill={`url(#${uid})`} />
          {shape.parks.map((p, i) => <path key={i} d={path(p, true)} fill="#cfe0c8" stroke="#cfe0c8" strokeWidth={8} strokeLinejoin="round" />)}
          {shape.roads.map((p, i) => <path key={i} d={path(p)} fill="none" stroke="#d9d3c0" strokeWidth={v.s > 5000 ? 10 : 6} strokeLinejoin="round" strokeLinecap="round" />)}
          {shape.roads.map((p, i) => <path key={i} d={path(p)} fill="none" stroke="#fffdf6" strokeWidth={v.s > 5000 ? 7 : 4} strokeLinejoin="round" strokeLinecap="round" />)}
          {shape.water.map((p, i) => <path key={i} d={path(p, true)} fill="#bcd8dc" stroke="#bcd8dc" strokeWidth={5} strokeLinejoin="round" />)}
          {shape.rivers.map((p, i) => <path key={i} d={path(p)} fill="none" stroke="#bcd8dc" strokeWidth={v.s > 5000 ? 22 : 12} strokeLinejoin="round" strokeLinecap="round" />)}
          <g fontSize={12} textAnchor="middle" style={{ paintOrder: "stroke" }} stroke="#ffffffcc" strokeWidth={3} strokeLinejoin="round">
            {shape.labels.map((l) => { const q = scr({ lat: l.at[0], lng: l.at[1] }); return <text key={l.text} x={q.x} y={q.y} fill={l.kind === "water" ? "#47808a" : "#4f7a4b"} stroke="none" fontStyle="italic">{l.text}</text>; })}
            {names.map((n) => <text key={n.id} x={n.x} y={n.y + 26} fill="#55605a" fontWeight={600}>{n.name}</text>)}
          </g>
        </svg>
      )}
      {v && you && db.localities.find((l) => l.city === db.location.city)?.region === region && (() => { const q = scr(db.location); return <span title={db.location.label} className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white bg-[#2b6cb8] shadow-pop" style={{ left: q.x, top: q.y }} />; })()}
      {v && groups.filter(inside).map((gr) => {
        const p = gr.pins[0], on = p.id === selected || p.id === hovered;
        if (gr.pins.length > 1) return <button key={p.id} type="button" onClick={() => { const c = gr.pins.map(proj); setView({ x: c.reduce((a, b) => a + b.x, 0) / c.length, y: c.reduce((a, b) => a + b.y, 0) / c.length, s: Math.min(MAX, v.s * 2.6) }); }}
          aria-label={`${gr.pins.length} properties, zoom in`} style={{ left: gr.x, top: gr.y }} className="absolute flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-primary text-[13px] font-bold text-white shadow-pop">{gr.pins.length}</button>;
        return (
          <button key={p.id} type="button" data-pin={p.id} aria-pressed={p.id === selected} aria-label={`${p.title}, ${inr(p.price)}`} onClick={() => onSelect?.(p.id)} onMouseEnter={() => onHover?.(p.id)} onMouseLeave={() => onHover?.(null)} style={{ left: gr.x, top: gr.y }}
            className={cn("absolute z-[1] -translate-x-1/2 -translate-y-full rounded-lg border bg-card px-2 py-1 text-[12px] font-bold shadow-pop after:absolute after:left-1/2 after:top-full after:-translate-x-1/2 after:border-[5px] after:border-transparent after:border-t-card", on && "z-10 border-primary bg-primary text-white after:border-t-primary", p.id === selected && "ring-2 ring-brass ring-offset-1")}>{inr(p.price)}</button>
        );
      })}
      {v && pick && (() => { const q = scr(pick); return <svg viewBox="0 0 28 36" className="pointer-events-none absolute w-8 -translate-x-1/2 -translate-y-full" style={{ left: q.x, top: q.y }} aria-label="Chosen position"><path d="M14 35S26 22 26 13A12 12 0 0 0 2 13c0 9 12 22 12 22z" fill="#12392f" stroke="#fff" strokeWidth={2} /><circle cx={14} cy={13} r={4.5} fill="#fff" /></svg>; })()}
      <div className="absolute right-3 top-3 flex flex-col overflow-hidden rounded-lg border bg-card shadow-card">
        <button type="button" className="flex size-9 items-center justify-center hover:bg-muted" aria-label="Zoom in" onClick={() => zoom(1.5)}><Plus className="size-4" /></button>
        <button type="button" className="flex size-9 items-center justify-center border-y hover:bg-muted" aria-label="Zoom out" onClick={() => zoom(1 / 1.5)}><Minus className="size-4" /></button>
        <button type="button" className="flex size-9 items-center justify-center hover:bg-muted" aria-label="Fit map to results" onClick={() => setView(fit())}><LocateFixed className="size-4" /></button>
      </div>
      {onRegion && (
        <div className="no-scrollbar absolute left-3 right-16 top-3 flex gap-1.5 overflow-x-auto">
          {(Object.keys(REGIONS) as Region[]).map((r) => <button key={r} type="button" aria-pressed={r === region} onClick={() => onRegion(r)} className={cn("whitespace-nowrap rounded-lg border bg-card px-2.5 py-1.5 text-[12px] font-semibold shadow-card", r === region && "border-primary bg-primary text-white")}>{REGIONS[r].name}{regionCounts && ` (${regionCounts[r]})`}</button>)}
        </div>
      )}
      <span className="pointer-events-none absolute bottom-1.5 right-2 rounded bg-white/70 px-1.5 text-[11px] text-muted-foreground">Illustrative demo map</span>
    </div>
  );
}
