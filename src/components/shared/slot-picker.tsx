import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { localDate } from "@/data/seed";
import { time12 } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SLOTS } from "@/services/enquiries";

const at = (s: string) => new Date(`${s}T00:00`), AHEAD = 60;
/** Month calendar with time buttons, used to book and to move a visit. */
export function SlotFields({ date, time, onDate, onTime, error }: { date: string; time: string; onDate: (v: string) => void; onTime: (v: string) => void; error?: string }) {
  const today = localDate(new Date()), last = localDate(new Date(Date.now() + AHEAD * 864e5)), nowH = new Date().toTimeString().slice(0, 5), grid = useRef<HTMLDivElement>(null);
  const [month, setMonth] = useState(() => { const d = at(date || today); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const lead = (month.getDay() + 6) % 7, count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(), days = Array.from({ length: count }, (_, i) => localDate(new Date(month.getFullYear(), month.getMonth(), i + 1)));
  const open = (d: string) => d >= today && d <= last, focusable = days.includes(date) && open(date) ? date : days.find(open);
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  function keys(e: React.KeyboardEvent, d: string) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!step) return;
    e.preventDefault(); const n = at(d); n.setDate(n.getDate() + step); const to = localDate(n); if (!open(to)) return;
    if (n.getMonth() !== month.getMonth()) setMonth(new Date(n.getFullYear(), n.getMonth(), 1));
    setTimeout(() => grid.current?.querySelector<HTMLElement>(`[data-day="${to}"]`)?.focus(), 0);
  }
  const nav = "flex size-8 items-center justify-center rounded-full hover:bg-muted disabled:opacity-30";
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-[1fr_128px]">
        <div role="group" aria-label="Date" className="rounded-2xl border p-3">
          <div className="mb-2 flex items-center justify-between"><button type="button" className={nav} aria-label="Previous month" disabled={days[0] <= today} onClick={() => shift(-1)}><ChevronLeft className="size-4" /></button><span className="text-sm font-bold" aria-live="polite">{month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</span><button type="button" className={nav} aria-label="Next month" disabled={days[count - 1] >= last} onClick={() => shift(1)}><ChevronRight className="size-4" /></button></div>
          <div className="grid grid-cols-7 text-center text-xs font-semibold text-muted-foreground" aria-hidden>{["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={i} className="py-1">{d}</span>)}</div>
          <div ref={grid} className="grid grid-cols-7 place-items-center gap-y-0.5">
            {days.map((d, i) => <button key={d} type="button" data-day={d} disabled={!open(d)} aria-pressed={d === date} aria-current={d === today ? "date" : undefined} tabIndex={d === focusable ? 0 : -1} aria-label={at(d).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} onKeyDown={(e) => keys(e, d)} onClick={() => onDate(d)} style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}
              className={cn("tnum relative flex size-9 items-center justify-center rounded-full text-sm font-semibold transition-colors enabled:hover:bg-muted disabled:font-normal disabled:text-[#a3a0b5]", d === today && "after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-current", d === date && "bg-primary text-white enabled:hover:bg-primary-hover")}>{i + 1}</button>)}
          </div>
        </div>
        <div role="group" aria-label="Time" className="grid grid-cols-3 content-start gap-1.5 sm:grid-cols-1">
          {SLOTS.map((s) => <button key={s} type="button" disabled={date === today && s <= nowH} aria-pressed={s === time} onClick={() => onTime(s)} className={cn("tnum h-10 rounded-full border border-input text-[13px] font-semibold transition-colors enabled:hover:border-primary disabled:opacity-35", s === time && "border-sun bg-sun text-night enabled:hover:border-sun")}>{time12(s)}</button>)}
        </div>
      </div>
      {error && <p role="alert" className="mt-2 text-[13px] font-medium text-destructive">{error}</p>}
    </div>
  );
}
