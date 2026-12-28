import * as React from "react";
import { Checkbox as C, Switch as S, Tabs as T, Slider as Sl } from "radix-ui";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({ label, className, ...p }: React.ComponentProps<typeof C.Root> & { label: React.ReactNode }) {
  const id = React.useId();
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <C.Root id={id} className="flex size-[18px] shrink-0 items-center justify-center rounded border border-input bg-card data-[state=checked]:border-primary data-[state=checked]:bg-primary" {...p}>
        <C.Indicator><Check className="size-3.5 text-white" strokeWidth={3} /></C.Indicator>
      </C.Root>
      <label htmlFor={id} className="cursor-pointer text-sm">{label}</label>
    </span>
  );
}
export const Switch = ({ className, ...p }: React.ComponentProps<typeof S.Root>) => (
  <S.Root className={cn("relative h-6 w-10 shrink-0 rounded-full bg-[#b7b5c8] transition-colors data-[state=checked]:bg-ring", className)} {...p}>
    <S.Thumb className="block size-[18px] translate-x-[3px] rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[19px]" />
  </S.Root>
);
export const Slider = ({ className, thumbLabels, thumbText, ...p }: React.ComponentProps<typeof Sl.Root> & { thumbLabels?: string[]; thumbText?: (v: number) => string }) => (
  <Sl.Root className={cn("relative flex h-6 w-full touch-none select-none items-center", className)} {...p}>
    <Sl.Track className="relative h-2 grow rounded-full bg-[#dad9e5]"><Sl.Range className="absolute h-full rounded-full bg-primary" /></Sl.Track>
    {(p.value ?? p.defaultValue ?? [0]).map((v, i) => <Sl.Thumb key={i} aria-label={thumbLabels?.[i] ?? "Value"} aria-valuetext={thumbText?.(v)} className="block size-6 rounded-full border-[3px] border-primary bg-sun shadow-pop transition-transform hover:scale-110 active:scale-95" />)}
  </Sl.Root>
);

/** Moves one pill behind whichever child is active, so a choice slides instead of jumping. */
function usePill<T extends HTMLElement>() {
  const box = React.useRef<T>(null), [pill, setPill] = React.useState<{ left: number; width: number; top: number; height: number } | null>(null);
  React.useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => { const on = el.querySelector<HTMLElement>('[data-state="active"],[aria-pressed="true"]'); setPill((p) => { if (!on) return null; const n = { left: on.offsetLeft, width: on.offsetWidth, top: on.offsetTop, height: on.offsetHeight }; return p && p.left === n.left && p.width === n.width && p.top === n.top && p.height === n.height ? p : n; }); };
    measure(); const ro = new ResizeObserver(measure), mo = new MutationObserver(measure);
    ro.observe(el); mo.observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["data-state", "aria-pressed"] });
    return () => { ro.disconnect(); mo.disconnect(); };
  }, []);
  return { box, pill };
}
const Pill = ({ pill, className }: { pill: React.CSSProperties | null; className?: string }) => pill && <span aria-hidden className={cn("absolute rounded-full bg-primary transition-[left,width] duration-300 ease-[cubic-bezier(0.3,1.2,0.4,1)]", className)} style={pill} />;

export const Tabs = T.Root;
export const TabsContent = T.Content;
export function TabsList({ className, children, ...p }: React.ComponentProps<typeof T.List>) {
  const { box, pill } = usePill<HTMLDivElement>();
  return <div className="no-scrollbar max-w-full overflow-x-auto"><T.List ref={box} className={cn("relative inline-flex rounded-full bg-[#e6e4ef] p-1", className)} {...p}><Pill pill={pill} />{children}</T.List></div>;
}
export const TabsTrigger = ({ className, ...p }: React.ComponentProps<typeof T.Trigger>) => (
  <T.Trigger className={cn("relative z-[1] flex h-9 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground data-[state=active]:text-white", className)} {...p} />
);
/** Mutually exclusive choice with a sliding pill, e.g. Buy / Rent. */
export function Segmented<V extends string>({ value, onChange, options, label, className, dark }: { value: V; onChange: (v: V) => void; options: { value: V; label: React.ReactNode; title?: string }[]; label: string; className?: string; dark?: boolean }) {
  const { box, pill } = usePill<HTMLDivElement>();
  return (
    <div ref={box} role="group" aria-label={label} className={cn("relative inline-flex rounded-full p-1", dark ? "bg-white/8" : "bg-[#e6e4ef]", className)}>
      <Pill pill={pill} className={dark ? "bg-white" : undefined} />
      {options.map((o) => (
        <button key={o.value} type="button" title={o.title} aria-label={o.title} aria-pressed={value === o.value} onClick={() => onChange(o.value)}
          className={cn("relative z-[1] flex h-8 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold transition-colors [&_svg]:size-4", dark ? "text-white/70 hover:text-white focus-visible:outline-sun" : "text-muted-foreground hover:text-foreground", value === o.value && (dark ? "text-night hover:text-night" : "text-white hover:text-white"))}>{o.label}</button>
      ))}
    </div>
  );
}
export function Chip({ on, className, ...p }: React.ComponentProps<"button"> & { on?: boolean }) {
  return <button type="button" aria-pressed={on} className={cn("inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-input bg-card px-4 text-[13px] font-semibold transition-colors hover:border-primary/50", on && "border-primary bg-primary text-white", className)} {...p} />;
}
