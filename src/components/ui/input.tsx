import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { Select as S } from "radix-ui";
import { cn } from "@/lib/utils";

const base = "w-full rounded-xl border border-input bg-card text-sm text-foreground transition-colors placeholder:text-[#7a7690] hover:border-[#a7a4bb] focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ring/30 disabled:opacity-50 aria-invalid:border-destructive";
export const Input = ({ className, ...p }: React.ComponentProps<"input">) => <input className={cn(base, "h-10 px-3", className)} {...p} />;
export const Textarea = ({ className, ...p }: React.ComponentProps<"textarea">) => <textarea className={cn(base, "min-h-24 px-3 py-2.5 leading-relaxed", className)} {...p} />;

type Item = { value: string; label: React.ReactNode; disabled?: boolean };
/** Reads <option> children, including lists and fragments. */
function readOptions(children: React.ReactNode): Item[] {
  return React.Children.toArray(children).flatMap((c) => {
    if (!React.isValidElement<{ value?: string | number; disabled?: boolean; children?: React.ReactNode }>(c)) return [];
    if (c.type === React.Fragment) return readOptions(c.props.children);
    const text = React.Children.toArray(c.props.children).join("");
    return [{ value: String(c.props.value ?? text), label: text, disabled: c.props.disabled }];
  });
}
const NONE = "__none";
/** Our own dropdown, drawn with divs so brand colours apply to the open list too. Used like a native select. */
export function Select({ className, wrapClassName, children, value, onChange, id, disabled, light, ...aria }: {
  className?: string; wrapClassName?: string; children: React.ReactNode; value?: string | number; onChange?: (e: { target: { value: string } }) => void; id?: string; disabled?: boolean; /** On a dark background */ light?: boolean;
  "aria-label"?: string; "aria-invalid"?: boolean; "aria-describedby"?: string;
}) {
  const items = readOptions(children), v = String(value ?? "");
  return (
    <div className={cn("relative", wrapClassName)}>
      <S.Root value={v || NONE} onValueChange={(x) => onChange?.({ target: { value: x === NONE ? "" : x } })} disabled={disabled}>
        <S.Trigger id={id} {...aria} className={cn(base, "flex h-10 items-center justify-between gap-2 px-3.5 text-left data-[state=open]:border-ring data-[state=open]:ring-2 data-[state=open]:ring-ring/25", light && "border-0 bg-transparent px-0 text-white hover:border-0 focus-visible:outline-sun data-[state=open]:ring-0", className)}>
          <span className="truncate"><S.Value /></span><S.Icon asChild><ChevronDown className={cn("size-4 shrink-0 transition-transform duration-200 in-data-[state=open]:rotate-180", light ? "text-white/60" : "text-muted-foreground")} /></S.Icon>
        </S.Trigger>
        <S.Portal>
          <S.Content position="popper" sideOffset={8} collisionPadding={12} data-lenis-prevent className="anim-pop z-[60] max-h-[min(320px,var(--radix-select-content-available-height))] min-w-[max(var(--radix-select-trigger-width),160px)] max-w-[min(92vw,360px)] overflow-hidden rounded-2xl border bg-card p-1.5 text-foreground shadow-pop">
            <S.Viewport className="max-h-[300px]">
              {items.map((o) => <S.Item key={o.value} value={o.value || NONE} disabled={o.disabled} className="relative flex cursor-pointer select-none items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium outline-none data-[disabled]:pointer-events-none data-[highlighted]:bg-accent data-[state=checked]:bg-primary data-[state=checked]:text-white data-[disabled]:opacity-40"><S.ItemText>{o.label}</S.ItemText><S.ItemIndicator><Check className="size-4 text-sun" strokeWidth={3} /></S.ItemIndicator></S.Item>)}
            </S.Viewport>
          </S.Content>
        </S.Portal>
      </S.Root>
    </div>
  );
}
export function Field({ label, error, hint, children, className, optional }: { label: string; error?: string; hint?: string; children: React.ReactElement; className?: string; optional?: boolean }) {
  const id = React.useId();
  const child = children as React.ReactElement<Record<string, unknown>>;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-semibold">{label}{optional && <span className="font-normal text-muted-foreground"> (optional)</span>}</label>
      {React.cloneElement(child, { id, "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? `${id}-d` : undefined })}
      {(error || hint) && <p id={`${id}-d`} className={cn("text-[13px]", error ? "font-medium text-destructive" : "text-muted-foreground")}>{error ?? hint}</p>}
    </div>
  );
}
