import * as React from "react";
import { DropdownMenu as M, Popover as P } from "radix-ui";
import { cn } from "@/lib/utils";

const panel = "anim-pop z-50 rounded-2xl border bg-card p-1.5 shadow-pop outline-none";
export const DropdownMenu = M.Root, DropdownMenuTrigger = M.Trigger;
export const DropdownMenuContent = ({ className, ...p }: React.ComponentProps<typeof M.Content>) => <M.Portal><M.Content sideOffset={6} align="end" collisionPadding={12} className={cn(panel, "min-w-44", className)} {...p} /></M.Portal>;
export const DropdownMenuItem = ({ className, danger, ...p }: React.ComponentProps<typeof M.Item> & { danger?: boolean }) => (
  <M.Item className={cn("flex cursor-pointer select-none items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium outline-none data-[disabled]:opacity-45 data-[highlighted]:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground", danger && "text-destructive [&_svg]:text-destructive", className)} {...p} />
);
export const DropdownMenuSeparator = () => <M.Separator className="my-1.5 h-px bg-border" />;
export const DropdownMenuLabel = ({ className, ...p }: React.ComponentProps<typeof M.Label>) => <M.Label className={cn("px-2.5 py-1.5 text-xs font-semibold text-muted-foreground", className)} {...p} />;
export const Popover = P.Root, PopoverTrigger = P.Trigger, PopoverClose = P.Close;
export const PopoverContent = ({ className, ...p }: React.ComponentProps<typeof P.Content>) => <P.Portal><P.Content sideOffset={8} align="start" collisionPadding={12} className={cn(panel, "p-4", className)} {...p} /></P.Portal>;
