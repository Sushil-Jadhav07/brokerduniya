import { Link } from "react-router";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, Star, TrendingDown, TrendingUp } from "lucide-react";
import NumberFlow from "@number-flow/react";
import * as React from "react";
import { cn } from "@/lib/utils";

export function Logo({ light, className }: { light?: boolean; className?: string }) {
  return <Link to="/" aria-label="Broker Dunia, home" className={cn("inline-flex shrink-0", className)}><img src={light ? "/logo-white.png" : "/logo.png"} alt="Broker Dunia" width={720} height={88} className="h-[22px] w-auto" /></Link>;
}
export function EmptyState({ icon: Icon, title, body, action, className }: { icon: LucideIcon; title: string; body: string; action?: React.ReactNode; className?: string }) {
  const sheet = "absolute inset-x-0 mx-auto h-24 w-36 rounded-2xl border bg-card transition-transform duration-300";
  return (
    <div className={cn("group flex flex-col items-center rounded-2xl border bg-card px-6 py-12 text-center", className)}>
      <div className="relative mb-6 h-28 w-52" aria-hidden>
        <span className={cn(sheet, "top-3 -translate-x-7 -rotate-[9deg] bg-[#eceaf4] group-hover:-translate-x-10 group-hover:-rotate-[13deg]")} />
        <span className={cn(sheet, "top-3 translate-x-7 rotate-[9deg] bg-[#eceaf4] group-hover:translate-x-10 group-hover:rotate-[13deg]")} />
        <span className={cn(sheet, "top-0 flex flex-col p-3.5 shadow-pop group-hover:-translate-y-1")}><span className="flex size-9 items-center justify-center rounded-xl bg-sun text-night"><Icon className="size-[18px]" /></span><span className="mt-auto h-1.5 w-4/5 rounded-full bg-[#e1e0eb]" /><span className="mt-1.5 h-1.5 w-1/2 rounded-full bg-[#e1e0eb]" /></span>
      </div>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}
export function PageHeader({ title, body, children }: { title: string; body?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div><h1 className="text-[22px] font-extrabold md:text-2xl">{title}</h1>{body && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{body}</p>}</div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
export const Panel = ({ className, ...p }: React.ComponentProps<"section">) => <section className={cn("rounded-2xl border bg-card shadow-card", className)} {...p} />;
export function PanelHeader({ title, body, children }: { title: string; body?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b px-4 py-3 md:px-5">
      <div><h2 className="text-[15px] font-bold">{title}</h2>{body && <p className="text-[13px] text-muted-foreground">{body}</p>}</div>{children}
    </div>
  );
}
/** Whole numbers roll up when they first show and whenever they change. */
export function Rolling({ value, className }: { value: number; className?: string }) {
  const [v, setV] = React.useState(0);
  React.useEffect(() => setV(value), [value]);
  return <NumberFlow value={v} locales="en-IN" className={className} />;
}
export interface Stat { label: string; value: number | string; note?: string; href?: string; alert?: boolean; /** Percent change against the period before */ change?: number }
export function StatStrip({ items }: { items: Stat[] }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3", items.length >= 7 ? "sm:grid-cols-4" : "sm:grid-cols-[repeat(auto-fit,minmax(148px,1fr))]")}>
      {items.map((s) => {
        const inner = <>
          <span className="flex items-center justify-between gap-2 text-[13px] font-medium text-muted-foreground"><span className="truncate">{s.label}</span>{s.alert && <span className="size-2 shrink-0 rounded-full bg-brass" />}</span>
          <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1"><span className="text-[26px] font-extrabold leading-none tracking-tight">{typeof s.value === "number" ? <Rolling value={s.value} /> : s.value}</span>
            {s.change !== undefined && <span className={cn("inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-bold", s.change >= 0 ? "bg-[#e0f1e7] text-[#0f5a3d]" : "bg-destructive-soft text-[#94291f]")}>{s.change >= 0 ? <TrendingUp className="size-3" aria-label="Up" /> : <TrendingDown className="size-3" aria-label="Down" />}{Math.abs(s.change)}%</span>}</span>
          {(s.note || s.href) && <span className="mt-auto flex items-end justify-between gap-2 pt-3 text-xs text-muted-foreground"><span>{s.note}</span>{s.href && <ArrowUpRight className="size-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />}</span>}
        </>, box = "flex flex-col rounded-2xl border bg-card p-4 shadow-card max-sm:last:odd:col-span-2";
        return s.href ? <Link key={s.label} to={s.href} className={cn(box, "group transition-colors hover:border-ring")}>{inner}</Link> : <div key={s.label} className={box}>{inner}</div>;
      })}
    </div>
  );
}
/** Last seven days against the seven before, from the daily analytics. */
export const weekChange = (days: number[]) => { const sum = (l: number[]) => l.reduce((a, b) => a + b, 0), a = sum(days.slice(-7)), b = sum(days.slice(-14, -7)); return b ? Math.round((a / b - 1) * 100) : undefined; };
export const Rating = ({ value, count, className }: { value: number; count?: number; className?: string }) => (
  <span className={cn("inline-flex items-center gap-1 text-sm font-semibold", className)}>
    {value > 0 ? <><Star className="size-4 fill-[#d9961f] text-[#d9961f]" aria-hidden /><span className="sr-only">Rated </span>{value.toFixed(1)}{count !== undefined && <span className="font-normal text-muted-foreground">({count})</span>}</> : <span className="font-normal text-muted-foreground">No ratings yet</span>}
  </span>
);
export const Skeleton = ({ className }: { className?: string }) => <div className={cn("animate-pulse rounded-lg bg-[#e2e1eb]", className)} />;
