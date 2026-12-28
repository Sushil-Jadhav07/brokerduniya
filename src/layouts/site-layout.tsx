import { motion } from "motion/react";
import { Outlet, useLocation } from "react-router";
import { SmoothScroll } from "@/components/motion";
import { X } from "lucide-react";
import { useState } from "react";
import { CompareTray } from "@/components/layout/compare-tray";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useDB } from "@/lib/store";
export default function SiteLayout() {
  const { pathname } = useLocation();
  const note = useDB().content.announcement, [hidden, setHidden] = useState("");
  return <><SmoothScroll />{note && hidden !== note && <div className="flex items-center justify-center gap-3 bg-brass-soft px-4 py-2 text-center text-sm font-medium">{note}<button type="button" aria-label="Dismiss announcement" onClick={() => setHidden(note)}><X className="size-4" /></button></div>}<SiteHeader /><main className="min-h-[60vh]"><motion.div key={pathname.startsWith("/account") ? "/account" : pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}><Outlet /></motion.div></main><SiteFooter /><CompareTray /></>;
}
