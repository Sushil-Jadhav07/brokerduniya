import * as React from "react";
import { AlertDialog as A, Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "./button";

export const Dialog = D.Root, DialogTrigger = D.Trigger, DialogClose = D.Close;
const overlay = "anim-fade fixed inset-0 z-50 bg-[#100d21]/55";

export function DialogContent({ title, description, children, className, side, ...p }: Omit<React.ComponentProps<typeof D.Content>, "title"> & { title: string; description?: string; side?: "right" | "left" }) {
  return (
    <D.Portal>
      <D.Overlay className={overlay} />
      <D.Content {...(description ? {} : { "aria-describedby": undefined })}
        className={cn("fixed z-50 flex flex-col bg-card shadow-pop outline-none",
          side ? cn("inset-y-0 w-[min(92vw,420px)]", side === "right" ? "anim-slide right-0" : "anim-slide-left left-0")
            : "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-3xl sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[88dvh] sm:w-[min(92vw,520px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl", className)} {...p}>
        <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
          <div><D.Title className="text-lg font-bold">{title}</D.Title>{description && <D.Description className="mt-1 text-sm text-muted-foreground">{description}</D.Description>}</div>
          <D.Close className="-mr-1.5 flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted" aria-label="Close"><X className="size-4" /></D.Close>
        </div>
        {children}
      </D.Content>
    </D.Portal>
  );
}
export const DialogBody = ({ className, ...p }: React.ComponentProps<"div">) => <div data-lenis-prevent className={cn("flex-1 overflow-y-auto px-5 py-5", className)} {...p} />;
export const DialogFooter = ({ className, ...p }: React.ComponentProps<"div">) => <div className={cn("flex flex-wrap justify-end gap-2 border-t px-5 py-4", className)} {...p} />;

export interface ConfirmOptions { title: string; body: string; action: string; destructive?: boolean; onConfirm: () => void }
export function ConfirmDialog({ options, onClose }: { options: ConfirmOptions | null; onClose: () => void }) {
  return (
    <A.Root open={!!options} onOpenChange={(o) => !o && onClose()}>
      <A.Portal>
        <A.Overlay className={overlay} />
        <A.Content className="anim-fade fixed left-1/2 top-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-card p-6 shadow-pop">
          <A.Title className="text-lg font-bold">{options?.title}</A.Title>
          <A.Description className="mt-2 text-sm text-muted-foreground">{options?.body}</A.Description>
          <div className="mt-6 flex justify-end gap-2">
            <A.Cancel className={buttonVariants({ variant: "outline" })}>Cancel</A.Cancel>
            <A.Action className={buttonVariants({ variant: options?.destructive ? "destructive" : "default" })} onClick={options?.onConfirm}>{options?.action}</A.Action>
          </div>
        </A.Content>
      </A.Portal>
    </A.Root>
  );
}
