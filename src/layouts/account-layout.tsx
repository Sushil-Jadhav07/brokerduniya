import { Link, Outlet, useLocation } from "react-router";
import { Bell, ClipboardList, Eye, GitCompareArrows, Heart, LayoutDashboard, SearchCheck, Settings } from "lucide-react";
import { RoleGate } from "@/components/layout/workspace";
import { useDB, useSession } from "@/lib/store";
import { isOpen } from "@/services/enquiries";
import { cn } from "@/lib/utils";
export default function AccountLayout() {
  const db = useDB(), { userId } = useSession(), { pathname: path } = useLocation();
  const live = db.enquiries.filter((e) => e.customerId === userId && isOpen(e)).length, notes = db.notifications.filter((n) => n.to === userId && !n.read).length;
  const nav = [["Overview", "", LayoutDashboard], ["Saved properties", "/saved", Heart], ["Recently viewed", "/recent", Eye], ["Saved searches", "/searches", SearchCheck], ["Comparisons", "/comparisons", GitCompareArrows], ["My enquiries", "/enquiries", ClipboardList, live], ["Notifications", "/notifications", Bell, notes], ["Account settings", "/settings", Settings]] as const;
  return <RoleGate role="customer"><div className="wrap-page grid gap-6 pt-6 lg:grid-cols-[216px_minmax(0,1fr)] lg:gap-8"><nav aria-label="My account" className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 lg:sticky lg:top-20 lg:mx-0 lg:block lg:h-fit lg:space-y-0.5 lg:px-0">{nav.map(([label, href, Icon, n]) => { const to = `/account${href}`, on = path === to; return <Link key={label} to={to} aria-current={on ? "page" : undefined} className={cn("flex h-9 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium text-[#464451] hover:bg-muted", on && "bg-accent font-semibold text-primary hover:bg-accent")}><Icon className="size-[17px]" />{label}{!!n && <span className="ml-auto rounded-md bg-brass-soft px-1.5 text-xs font-bold text-[#7c4f07]">{n}</span>}</Link>; })}</nav><div className="min-w-0"><Outlet /></div></div></RoleGate>;
}
