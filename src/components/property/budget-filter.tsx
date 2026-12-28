import { ChevronDown } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/controls";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/menu";
import { matches, publicListings, type Filters } from "@/lib/filters";
import { inr, plural } from "@/lib/format";
import { useDB } from "@/lib/store";
import { cn } from "@/lib/utils";

const BUY = [0, 5e6, 1e7, 1.5e7, 2e7, 3e7, 5e7, 7.5e7, 1e8, 1.5e8, 2e8, 3e8], RENT = [0, 2e4, 3e4, 5e4, 7.5e4, 1e5, 2e5, 3e5, 4e5, 6e5, 8e5];
export const budgetLabel = (min: number, max: number) => (min && max ? `${inr(min)} to ${inr(max)}` : max ? `Up to ${inr(max)}` : min ? `From ${inr(min)}` : "Any budget");

/** Two-handle slider on uneven price steps, with bars showing how many live listings sit in each step. */
export function BudgetSlider({ f, onCommit }: { f: Filters; onCommit: (min: number, max: number) => void }) {
  const db = useDB(), steps = f.purpose === "Rent" ? RENT : BUY, end = steps.length - 1;
  const near = (n: number) => steps.reduce((b, s, i) => (Math.abs(s - n) < Math.abs(steps[b] - n) ? i : b), 0);
  const [v, setV] = useState<number[]>([near(f.min), f.max ? near(f.max) : end]);
  useEffect(() => { setV([near(f.min), f.max ? near(f.max) : end]); }, [f.min, f.max, f.purpose]); // eslint-disable-line react-hooks/exhaustive-deps
  const pool = useMemo(() => publicListings(db).filter((p) => matches(db, p, { ...f, min: 0, max: 0 })), [db, f]);
  const bars = steps.slice(0, end).map((s, i) => pool.filter((p) => p.price >= s && (i === end - 1 || p.price < steps[i + 1])).length), top = Math.max(1, ...bars);
  const lo = steps[v[0]], hi = v[1] === end ? 0 : steps[v[1]], n = pool.filter((p) => p.price >= lo && (!hi || p.price <= hi)).length;
  const text = (i: number) => (i === 0 ? "No minimum" : i === end ? "No maximum" : inr(steps[i]));
  return (
    <div>
      <p className="flex items-baseline justify-between gap-3"><strong className="text-lg tracking-tight">{budgetLabel(lo, hi)}</strong><span className="text-[13px] text-muted-foreground" aria-live="polite">{plural(n, "match", "matches")}</span></p>
      <div className="mt-4 flex h-16 items-end gap-1 px-3" aria-hidden>{bars.map((b, i) => <span key={i} className={cn("flex-1 rounded-t-[4px] transition-colors", i >= v[0] && i < v[1] ? "bg-ring/45" : "bg-[#e1e0eb]")} style={{ height: `${b ? 12 + (b / top) * 88 : 4}%` }} />)}</div>
      <Slider min={0} max={end} step={1} minStepsBetweenThumbs={1} value={v} onValueChange={setV} onValueCommit={([a, b]) => onCommit(steps[a], b === end ? 0 : steps[b])} thumbLabels={["Minimum budget", "Maximum budget"]} thumbText={text} className="-mt-3" />
      <div className="mt-1 flex justify-between text-xs text-muted-foreground"><span>{f.purpose === "Rent" ? "₹0 a month" : "₹0"}</span><span>{inr(steps[end])} and above</span></div>
    </div>
  );
}
export function BudgetFilter({ f, onCommit, className }: { f: Filters; onCommit: (min: number, max: number) => void; className?: string }) {
  const on = f.min > 0 || f.max > 0;
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="outline" aria-label={`Budget: ${budgetLabel(f.min, f.max)}`} className={cn("justify-between px-4", on && "border-primary bg-accent", className)}><span className="truncate">{on ? budgetLabel(f.min, f.max) : "Budget"}</span><ChevronDown className="text-muted-foreground" /></Button></PopoverTrigger>
      <PopoverContent className="w-[min(92vw,360px)] p-5"><BudgetSlider f={f} onCommit={onCommit} /><div className="mt-5 flex justify-between"><Button variant="ghost" size="sm" disabled={!on} onClick={() => onCommit(0, 0)}>Clear</Button><PopoverClose asChild><Button size="sm">Done</Button></PopoverClose></div></PopoverContent>
    </Popover>
  );
}
