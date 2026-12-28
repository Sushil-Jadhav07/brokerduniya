import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[color,background-color,border-color,transform] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        sun: "bg-sun text-night hover:bg-[#ffc772]",
        outline: "border border-input bg-card text-foreground hover:border-primary/40 hover:bg-muted",
        secondary: "bg-accent text-accent-foreground hover:bg-[#d4d1ea]",
        ghost: "text-foreground hover:bg-muted",
        light: "bg-white text-primary hover:bg-white/90",
        destructive: "bg-destructive text-white hover:bg-[#972c25]",
        link: "h-auto! px-0! text-ring underline-offset-4 hover:underline",
      },
      size: { default: "h-10 px-5 text-sm", sm: "h-8 px-3.5 text-[13px]", lg: "h-12 px-6 text-[15px]", icon: "size-10", "icon-sm": "size-8" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
export function Button({ className, variant, size, asChild, type, ...props }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp type={asChild ? undefined : (type ?? "button")} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
