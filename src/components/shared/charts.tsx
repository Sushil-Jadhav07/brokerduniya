import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { num } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Panel, PanelHeader } from "./bits";

type Row = { label: string } & Record<string, string | number>;
export interface Series { key: string; label: string; color?: string }
const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
const axis = { tick: { fontSize: 12, fill: "#57546d" }, tickLine: false, axisLine: false } as const;

function Tip({ active, payload, label, format }: { active?: boolean; payload?: { name?: string | number; value?: unknown; color?: string }[]; label?: unknown; format: (n: number) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-card px-3 py-2 text-[13px] shadow-pop">
      <p className="font-semibold">{String(label)}</p>
      {payload.map((p) => <p key={String(p.name)} className="mt-0.5 flex items-center gap-2 text-muted-foreground"><span className="size-2 rounded-full" style={{ background: p.color }} />{p.name}<span className="tnum ml-auto pl-3 font-semibold text-foreground">{format(Number(p.value))}</span></p>)}
    </div>
  );
}

/** Chart with a heading, legend for two or more series, and a table view. */
export function ChartPanel({ title, body, data, series, kind, format = num, height = 240, className }: { title: string; body?: string; data: Row[]; series: Series[]; kind: "area" | "bar"; format?: (n: number) => string; height?: number; className?: string }) {
  const [table, setTable] = useState(false);
  const color = (s: Series, i: number) => s.color ?? COLORS[i];
  const common = { data, margin: { top: 8, right: 8, left: 0, bottom: 0 } };
  const parts = <>
    <CartesianGrid vertical={false} stroke="#e5e4ee" />
    <XAxis dataKey="label" {...axis} minTickGap={24} />
    <YAxis {...axis} width={48} tickFormatter={(v) => format(Number(v))} allowDecimals={false} />
  </>;
  return (
    <Panel className={cn("min-w-0", className)}>
      <PanelHeader title={title} body={body}><button type="button" onClick={() => setTable(!table)} className="shrink-0 text-[13px] font-semibold text-ring hover:underline">{table ? "Show chart" : "Show table"}</button></PanelHeader>
      <div className="p-4">
        {series.length > 1 && <div className="mb-3 flex flex-wrap gap-4 text-[13px] text-muted-foreground">{series.map((s, i) => <span key={s.key} className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm" style={{ background: color(s, i) }} />{s.label}</span>)}</div>}
        {table ? (
          <div className="overflow-y-auto" style={{ maxHeight: height }}><table className="w-full text-left text-sm"><thead><tr className="border-b text-[13px] text-muted-foreground"><th className="py-1.5 font-semibold">Period</th>{series.map((s) => <th key={s.key} className="py-1.5 text-right font-semibold">{s.label}</th>)}</tr></thead>
            <tbody>{data.map((r) => <tr key={r.label} className="border-b last:border-0"><td className="py-1.5">{r.label}</td>{series.map((s) => <td key={s.key} className="tnum py-1.5 text-right">{format(Number(r[s.key]))}</td>)}</tr>)}</tbody></table></div>
        ) : (
          <div style={{ height }} role="img" aria-label={`${title}. Use Show table for the figures.`}>
            <ResponsiveContainer width="100%" height="100%">
              {kind === "area" ? (
                <AreaChart {...common}>{parts}<Tooltip content={<Tip format={format} />} cursor={{ stroke: "#a7a4bb" }} />
                  {series.map((s, i) => <Area key={s.key} dataKey={s.key} name={s.label} type="monotone" stroke={color(s, i)} strokeWidth={2} fill={color(s, i)} fillOpacity={0.09} activeDot={{ r: 4, stroke: "#fff", strokeWidth: 2 }} isAnimationActive={false} />)}
                </AreaChart>
              ) : (
                <BarChart {...common} barGap={2}>{parts}<Tooltip content={<Tip format={format} />} cursor={{ fill: "#ecebf2" }} />
                  {series.map((s, i) => <Bar key={s.key} dataKey={s.key} name={s.label} fill={color(s, i)} radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />)}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </Panel>
  );
}
/** Ranked horizontal bars with the value always visible. */
export function BarList({ title, body, items, format = num, className }: { title: string; body?: string; items: { label: string; value: number; note?: string }[]; format?: (n: number) => string; className?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <Panel className={cn("min-w-0", className)}>
      <PanelHeader title={title} body={body} />
      <ul className="space-y-3 p-4 md:px-5">
        {items.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">Nothing to show yet.</li>}
        {items.map((i) => (
          <li key={i.label} title={`${i.label}: ${format(i.value)}`}>
            <div className="flex justify-between gap-3 text-sm"><span className="truncate">{i.label}</span><span className="tnum font-semibold">{format(i.value)}{i.note && <span className="ml-1 font-normal text-muted-foreground">{i.note}</span>}</span></div>
            <div className="mt-1.5 h-2 rounded-r bg-muted"><div className="h-full rounded-r bg-[var(--chart-1)]" style={{ width: `${(i.value / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
/** Labels for the 30 day analytics arrays. */
export const last30 = () => Array.from({ length: 30 }, (_, i) => new Date(Date.now() - (29 - i) * 864e5).toLocaleDateString("en-IN", { day: "numeric", month: "short" }));
