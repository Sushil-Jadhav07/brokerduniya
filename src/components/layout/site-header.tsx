import { ClipboardList, Heart, LayoutDashboard, LogOut, Menu, Settings, UserRound } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/menu";
import { Logo } from "@/components/shared/bits";
import { useDB, useSession } from "@/lib/store";
import { cn } from "@/lib/utils";
import { authService } from "@/services/auth";
import { isOpen } from "@/services/enquiries";
import { agentOf, userName } from "@/services/selectors";
import { NotificationBell } from "./notification-bell";

const NAV = [{ label: "Buy", href: "/search?purpose=Buy" }, { label: "Rent", href: "/search?purpose=Rent" }, { label: "Builders", href: "/builders" }, { label: "New projects", href: "/projects" }, { label: "Sell", href: "/sell" }];
export function SiteHeader() {
  const { pathname: path } = useLocation(), [params] = useSearchParams(), db = useDB(), { role, userId } = useSession(), navigate = useNavigate(), [open, setOpen] = useState(false), [scrolled, setScrolled] = useState(false);
  const home = path === "/", over = home && !scrolled, name = userName(db, userId), saved = (db.saved[userId] ?? []).length, live = db.enquiries.filter((e) => e.customerId === userId && isOpen(e)).length, staff = role === "broker" || role === "admin";
  useEffect(() => { if (!home) return; const f = () => setScrolled(window.scrollY > 480); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, [home]);
  const isOn = (href: string) => (href.startsWith("/search") ? path === "/search" && (params.get("purpose") ?? "Buy") === href.split("=")[1] : path.startsWith(href));
  const work = role === "broker" ? "/broker" : role === "admin" ? "/admin" : "/account", ghost = over ? "text-white hover:bg-white/15" : "";
  const logout = () => { authService.logout(path); toast("You're logged out"); navigate("/"); };
  const count = (n: number) => n > 0 && <span className="absolute -right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sun px-1 text-[10px] font-bold text-night">{n}</span>;
  return (
    <div className={cn(home ? "relative z-30 mx-auto h-0 max-w-[1300px]" : "contents")}>
      <header className={cn("z-30", over ? "absolute inset-x-2 top-2 text-white md:inset-x-3 md:top-3" : home ? "fixed inset-x-0 top-0 border-b bg-card/95 backdrop-blur" : "sticky top-0 border-b bg-card/95 backdrop-blur")}>
        <motion.div key={String(over)} initial={home ? { opacity: 0, y: over ? 0 : -16 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className={cn("flex h-16 items-center justify-between gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]", over ? "px-4 md:px-7" : "wrap-page")}>
          <Logo light={over} />
          <nav aria-label="Main" className={cn("hidden items-center rounded-full p-1 lg:flex", over ? "bg-white/14 backdrop-blur-md" : "bg-muted")}>
            {NAV.map((n) => { const on = isOn(n.href); return <Link key={n.label} to={n.href} aria-current={on ? "page" : undefined} className={cn("relative whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition-colors", over ? "text-white hover:bg-white hover:text-night" : on ? "text-white" : "text-muted-foreground hover:text-foreground")}>{on && !over && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}<span className="relative">{n.label}</span></Link>; })}
          </nav>
          <div className="flex items-center justify-end gap-0.5">
            <Button asChild variant="ghost" size="icon" className={cn("relative hidden sm:flex", ghost)}><Link to="/saved" aria-label={`Saved properties, ${saved}`} title="Saved properties"><Heart className="size-[18px]" />{count(saved)}</Link></Button>
            {!staff && <Button asChild variant="ghost" size="icon" className={cn("relative", ghost)}><Link to="/track" aria-label={`Track enquiry, ${live} open`} title="Track enquiry"><ClipboardList className="size-[18px]" />{count(live)}</Link></Button>}
            {role !== "guest" && <NotificationBell className={ghost} all={`${work}/notifications`} />}
            {role === "guest" && <Button asChild variant="ghost" className={cn("hidden px-3.5 sm:flex", ghost)}><Link to="/login">Log in</Link></Button>}
            {!staff && <Button asChild variant="sun" className="ml-1 hidden sm:flex"><Link to="/enquire">Enquire now</Link></Button>}
            {role !== "guest" && <DropdownMenu>
              <DropdownMenuTrigger className="ml-1.5 rounded-full" aria-label="Account menu"><Avatar name={name} photo={role === "broker" ? agentOf(db, userId)?.photo : undefined} className="size-9 text-[13px]" /></DropdownMenuTrigger>
              <DropdownMenuContent className="w-56"><DropdownMenuLabel className="text-sm text-foreground">{name}</DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => navigate(work)}><LayoutDashboard />{role === "customer" ? "My dashboard" : "Open workspace"}</DropdownMenuItem>
                {role === "customer" && <><DropdownMenuItem onSelect={() => navigate("/account/enquiries")}><ClipboardList />My enquiries</DropdownMenuItem><DropdownMenuItem onSelect={() => navigate("/account/settings")}><Settings />Account settings</DropdownMenuItem></>}
                <DropdownMenuSeparator /><DropdownMenuItem onSelect={logout}><LogOut />Log out</DropdownMenuItem></DropdownMenuContent>
            </DropdownMenu>}
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild><Button variant="ghost" size="icon" className={cn("lg:hidden", ghost)} aria-label="Open menu"><Menu className="size-5" /></Button></DialogTrigger>
              <DialogContent title="Menu" side="right">
                <nav aria-label="Mobile" className="flex-1 overflow-y-auto p-3" data-lenis-prevent>{[...NAV, { label: "Saved properties", href: "/saved" }, { label: "Track enquiry", href: "/track" }, { label: "Compare", href: "/compare" }].map((n) => <DialogClose asChild key={n.label}><Link to={n.href} className="block rounded-xl px-3 py-3 font-semibold hover:bg-muted">{n.label}</Link></DialogClose>)}</nav>
                <div className="space-y-2 border-t p-4"><DialogClose asChild><Button asChild variant="sun" className="w-full"><Link to="/enquire">Enquire now</Link></Button></DialogClose>
                  {role === "guest" ? <><DialogClose asChild><Button asChild className="w-full"><Link to="/login">Log in</Link></Button></DialogClose><DialogClose asChild><Button asChild variant="outline" className="w-full"><Link to="/register">Create an account</Link></Button></DialogClose></>
                    : <><DialogClose asChild><Button asChild className="w-full"><Link to={work}><UserRound />{role === "customer" ? "My dashboard" : "Open workspace"}</Link></Button></DialogClose><DialogClose asChild><Button variant="outline" className="w-full" onClick={logout}><LogOut />Log out</Button></DialogClose></>}</div>
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>
      </header>
    </div>
  );
}
