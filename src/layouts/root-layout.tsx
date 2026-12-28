import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { Outlet, ScrollRestoration } from "react-router";
import { toast, Toaster } from "sonner";
import { DemoBar } from "@/components/layout/demo-bar";
import { Skeleton } from "@/components/shared/bits";
import { store } from "@/lib/store";

/** Shown while the first page downloads. */
export function Splash() {
  return (
    <div aria-busy="true" aria-label="Loading Broker Dunia">
      <div className="h-9 bg-primary" />
      <div className="wrap-page space-y-6 py-8"><Skeleton className="h-64" /><div className="grid gap-4 sm:grid-cols-3"><Skeleton className="h-56" /><Skeleton className="h-56" /><Skeleton className="h-56" /></div></div>
    </div>
  );
}
/** Wraps every page: the demo role bar, notifications and scroll position. */
export function RootLayout() {
  useEffect(() => store.onQuota(() => toast.error("This browser's demo storage is full, so the last change won't survive a refresh. Remove some photos or reset the demo.")), []);
  return <MotionConfig reducedMotion="user"><DemoBar /><Outlet /><ScrollRestoration getKey={(l) => (l.key === "default" ? l.pathname + l.search : l.key)} /><Toaster position="top-center" offset={48} mobileOffset={48} toastOptions={{ style: { fontFamily: "var(--font-sans)", borderRadius: 12 } }} /></MotionConfig>;
}
