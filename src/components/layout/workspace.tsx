import { Link, useLocation, useNavigate } from "react-router";
import { ExternalLink, LogOut, Menu, ShieldAlert, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/menu";
import { EmptyState, Logo } from "@/components/shared/bits";
import { accountSuspended } from "@/hooks/use-actions";
import { useDB, useSession } from "@/lib/store";
import { cn } from "@/lib/utils";
import { authService } from "@/services/auth";
import { agentOf, userName } from "@/services/selectors";
import type { Role } from "@/types";
import { NotificationBell } from "./notification-bell";

export interface NavItem { label: string; href: string; icon: LucideIcon; count?: number }
export interface NavGroup { label?: string; items: NavItem[] }

export function RoleGate({ role, children }: { role: Exclude<Role, "guest">; children: React.ReactNode }) {
  const s = useSession(), db = useDB(), navigate = useNavigate(), { pathname: path } = useLocation();
  const label = role === "broker" ? "broker" : role;
  if (s.role !== role) return (
    <div className="wrap-page py-16"><EmptyState icon={ShieldAlert} title={`This page is for the ${label} role`} body="Sign in to continue, or switch the demo role to look around."
      action={<><Button onClick={() => authService.switchRole(role)}>Continue as demo {label}</Button><Button variant="outline" onClick={() => navigate(`/login?as=${role}&next=${encodeURIComponent(path)}`)}>Sign in</Button></>} /></div>
  );
  if (accountSuspended(db, s)) return <div className="wrap-page py-16"><EmptyState icon={ShieldAlert} title="This account is suspended" body="An admin paused this account. In the demo, switch to Admin and reactivate it to continue." action={<Button onClick={() => authService.switchRole("admin")}>Switch to Admin</Button>} /></div>;
  return children;
}

function Nav({ groups, home, onGo }: { groups: NavGroup[]; home: string; onGo?: () => void }) {
  const { pathname: path } = useLocation();
  const best = groups.flatMap((g) => g.items).filter((n) => path === n.href || (n.href !== home && path.startsWith(`${n.href}/`))).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <nav aria-label="Workspace" className="space-y-4">
      {groups.map((g, i) => (
        <div key={g.label ?? i}>{g.label && <p className="px-3 pb-1 text-xs font-semibold text-muted-foreground">{g.label}</p>}
          <ul className="space-y-0.5">{g.items.map((n) => {
            const on = n.href === best;
            return <li key={n.href}><Link to={n.href} onClick={onGo} aria-current={on ? "page" : undefined} className={cn("flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-[#464451] hover:bg-muted", on && "bg-accent font-semibold text-primary hover:bg-accent")}><n.icon className="size-[17px]" />{n.label}{!!n.count && <span className="tnum ml-auto rounded-md bg-brass-soft px-1.5 text-xs font-bold text-[#7c4f07]">{n.count}</span>}</Link></li>;
          })}</ul></div>
      ))}
    </nav>
  );
}
export function Workspace({ role, title, home, groups, children }: { role: "broker" | "admin"; title: string; home: string; groups: NavGroup[]; children: React.ReactNode }) {
  const db = useDB(), { userId } = useSession(), navigate = useNavigate(), { pathname: path } = useLocation(), [open, setOpen] = useState(false);
  const name = userName(db, userId), photo = role === "broker" ? agentOf(db, userId)?.photo : undefined;
  return (
    <div className="mx-auto max-w-[1400px] xl:border-x lg:grid lg:grid-cols-[222px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r bg-card lg:flex">
        <div className="flex h-14 items-center border-b px-5"><Logo /></div>
        <div className="flex-1 overflow-y-auto p-3"><Nav groups={groups} home={home} /></div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-card px-4 md:px-6">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button variant="ghost" size="icon" className="-ml-2 lg:hidden" aria-label="Open navigation"><Menu className="size-5" /></Button></DialogTrigger>
            <DialogContent title={title} side="left"><div className="flex-1 overflow-y-auto p-3"><Nav groups={groups} home={home} onGo={() => setOpen(false)} /></div></DialogContent>
          </Dialog>
          <span className="truncate text-sm font-bold">{title}</span>
          <div className="ml-auto flex items-center gap-1">
            <Button asChild variant="ghost" size="sm" className="hidden sm:flex"><Link to="/">View marketplace<ExternalLink /></Link></Button>
            <NotificationBell all={`${home}/notifications`} />
            <DropdownMenu>
              <DropdownMenuTrigger className="ml-1 flex items-center gap-2 rounded-lg p-1 hover:bg-muted" aria-label="Account menu"><Avatar name={name} photo={photo} className="size-8 text-xs" /><span className="hidden text-left text-[13px] font-semibold md:block">{name}</span></DropdownMenuTrigger>
              <DropdownMenuContent className="w-52"><DropdownMenuLabel>{role === "broker" ? "Broker account" : "Admin account"}</DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => navigate(`${home}/settings`)}>Settings</DropdownMenuItem>
                <DropdownMenuSeparator /><DropdownMenuItem onSelect={() => { authService.logout(path); navigate("/login"); }}><LogOut />Log out</DropdownMenuItem></DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="min-h-[calc(100dvh-92px)] px-4 py-5 md:px-6 md:py-6">{children}</main>
      </div>
    </div>
  );
}
