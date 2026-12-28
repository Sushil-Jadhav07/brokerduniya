import { useLocation, useNavigate } from "react-router";
import { ChevronDown, Info, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog, type ConfirmOptions } from "@/components/ui/dialog";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/menu";
import { store, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { authService, DEMO, HOME } from "@/services/auth";
import { userName } from "@/services/selectors";
import type { Role } from "@/types";

const ROLES: { role: Role; label: string; note: string }[] = [
  { role: "guest", label: "Guest", note: "Browse, save and send enquiries" },
  { role: "customer", label: "Customer", note: "Aarav Mehta, looking in Mumbai" },
  { role: "broker", label: "Broker", note: "Rohan Deshmukh, Harbourline Realty" },
  { role: "admin", label: "Admin", note: "Reviews enquiries and sets meetings" },
];
/** Discreet presenter strip. Kept out of page corners so it never covers a button. */
export function DemoBar() {
  const { session, db } = useStore(), navigate = useNavigate(), { pathname } = useLocation();
  const [confirm, setConfirm] = useState<ConfirmOptions | null>(null);
  const label = ROLES.find((r) => r.role === session.role)!.label;
  return (
    <div className="relative z-40 bg-primary text-[13px] text-white/80">
      <div className={cn("flex h-9 items-center justify-between gap-3", /^\/(admin|broker)(\/|$)/.test(pathname) ? "px-4 md:px-6" : "wrap-page")}>
        <span className="flex min-w-0 items-center gap-1.5"><Info className="size-3.5 shrink-0" /><span className="truncate"><span className="hidden sm:inline">Demo prototype. Sign-in, verification and payments are simulated.</span><span className="sm:hidden">Simulated demo</span></span></span>
        <Popover>
          <PopoverTrigger className="flex shrink-0 items-center gap-1.5 rounded px-1.5 py-0.5 font-semibold text-white hover:bg-white/10 focus-visible:outline-white" data-testid="role-switcher">Viewing as {label}<ChevronDown className="size-3.5" /></PopoverTrigger>
          <PopoverContent align="end" className="w-72 p-2">
            <p className="px-2 pb-1 pt-1 text-[13px] font-semibold text-muted-foreground">Switch demo role</p>
            {ROLES.map((r) => {
              const on = session.role === r.role;
              return (
                <PopoverClose key={r.role} onClick={() => { authService.switchRole(r.role); toast(`Now viewing as ${r.label}`); navigate(HOME[r.role]); }}
                  className={cn("flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-muted", on && "bg-accent")}>
                  <span><span className="block text-sm font-semibold">{r.label}</span><span className="block text-xs text-muted-foreground">{on && session.userId !== DEMO[r.role].userId ? userName(db, session.userId) : r.note}</span></span>
                  {on && <span className="size-2 rounded-full bg-ring" aria-label="Current" />}
                </PopoverClose>
              );
            })}
            <div className="mt-1.5 space-y-1 border-t pt-2">
              <PopoverClose onClick={() => setConfirm({ title: "Reset the demo?", body: "This clears every change made in this browser and restores the original sample data.", action: "Reset demo", destructive: true, onConfirm: () => { store.reset(); navigate("/"); toast.success("Demo reset"); } })}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-destructive hover:bg-destructive-soft"><RotateCcw className="size-4" />Reset demo</PopoverClose>
            </div>
          </PopoverContent>
        </Popover>
      </div>
      <ConfirmDialog options={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
