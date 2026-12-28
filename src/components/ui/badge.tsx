import * as React from "react";
import { cn } from "@/lib/utils";

const TONES = {
  green: "bg-[#e0f1e7] text-[#0f5a3d]", amber: "bg-[#fbefd5] text-[#7c4f07]", red: "bg-destructive-soft text-[#94291f]",
  blue: "bg-[#e4edf7] text-[#27507f]", violet: "bg-accent text-primary", grey: "bg-muted text-[#4e4c59]", dark: "bg-primary text-white", white: "bg-white text-foreground shadow-card",
};
export type Tone = keyof typeof TONES;
export function Badge({ tone = "grey", className, ...props }: React.ComponentProps<"span"> & { tone?: Tone }) {
  return <span className={cn("inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold [&_svg]:size-3", TONES[tone], className)} {...props} />;
}
const STATUS: Record<string, Tone> = {
  Published: "green", Active: "green", Verified: "green", Confirmed: "green", Completed: "blue", Paid: "green", Resolved: "green", Accepted: "green", Closed: "blue",
  "Pending Approval": "amber", Pending: "amber", Scheduled: "amber", "Change requested": "red", Waiting: "amber", New: "amber", Open: "amber", "In review": "blue",
  Rejected: "red", Suspended: "red", Cancelled: "red", Failed: "red", Draft: "grey", Inactive: "grey", Dismissed: "grey", Refunded: "grey", Hidden: "grey",
  Sold: "blue", Rented: "blue", "Broker assigned": "violet", "Meeting set": "green",
};
export const StatusBadge = ({ status }: { status: string }) => (
  <Badge tone={STATUS[status] ?? "grey"}><span className="size-1.5 rounded-full bg-current" aria-hidden />{status}</Badge>
);
