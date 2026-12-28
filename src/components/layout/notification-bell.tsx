import { Link } from "react-router";
import { Bell, CalendarCheck, Home, Send, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@/components/ui/menu";
import { EmptyState, PageHeader, Panel } from "@/components/shared/bits";
import { ago } from "@/lib/format";
import { useDB, useSession } from "@/lib/store";
import { cn } from "@/lib/utils";
import { notificationService } from "@/services/notifications";
import type { Notification } from "@/types";

const ICON = { meeting: CalendarCheck, listing: Home, enquiry: Send, account: UserCheck };
function Item({ n }: { n: Notification }) {
  const Icon = ICON[n.kind];
  return (
    <Link to={n.href} onClick={() => notificationService.read(n.id)} className={cn("flex w-full gap-3 px-4 py-3 text-left hover:bg-muted focus-visible:-outline-offset-2", !n.read && "bg-[#f3f2f9]")}>
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-primary"><Icon className="size-4" /></span>
      <span className="min-w-0 flex-1"><span className="flex items-baseline justify-between gap-2"><span className="text-sm font-semibold">{n.title}</span><span className="shrink-0 text-xs text-muted-foreground">{ago(n.createdAt)}</span></span><span className="mt-0.5 line-clamp-2 block text-[13px] text-muted-foreground">{n.body}</span></span>
      {!n.read && <span className="mt-2 size-2 shrink-0 rounded-full bg-brass" aria-label="Unread" />}
    </Link>
  );
}
export function NotificationBell({ all, className }: { all: string; className?: string }) {
  const db = useDB(), { userId } = useSession(), list = db.notifications.filter((n) => n.to === userId), unread = list.filter((n) => !n.read).length;
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="ghost" size="icon" className={cn("relative", className)} aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}><Bell className="size-[18px]" />{unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brass px-1 text-[10px] font-bold text-white">{unread}</span>}</Button></PopoverTrigger>
      <PopoverContent align="end" className="w-[min(92vw,360px)] overflow-hidden p-0">
        <div className="flex items-center justify-between border-b px-4 py-3"><span className="font-bold">Notifications</span>{unread > 0 && <button type="button" className="text-[13px] font-semibold text-ring hover:underline" onClick={() => notificationService.readAll(userId)}>Mark all read</button>}</div>
        <div className="max-h-80 divide-y overflow-y-auto">{list.length ? list.slice(0, 6).map((n) => <PopoverClose asChild key={n.id}><div><Item n={n} /></div></PopoverClose>) : <p className="px-4 py-8 text-center text-sm text-muted-foreground">You're all caught up.</p>}</div>
        <PopoverClose asChild><Link to={all} className="block border-t py-2.5 text-center text-sm font-semibold text-ring hover:bg-muted">See all notifications</Link></PopoverClose>
      </PopoverContent>
    </Popover>
  );
}
export function NotificationsPage() {
  const db = useDB(), { userId } = useSession(), list = db.notifications.filter((n) => n.to === userId);
  return (
    <>
      <PageHeader title="Notifications" body="Updates on listings, enquiries and meetings.">{list.length > 0 && <><Button variant="outline" size="sm" onClick={() => notificationService.readAll(userId)}>Mark all read</Button><Button variant="ghost" size="sm" onClick={() => notificationService.clear(userId)}>Clear all</Button></>}</PageHeader>
      {list.length ? <Panel className="divide-y overflow-hidden">{list.map((n) => <Item key={n.id} n={n} />)}</Panel> : <EmptyState icon={Bell} title="No notifications" body="When something changes on a listing, enquiry or meeting, you'll see it here." />}
    </>
  );
}
