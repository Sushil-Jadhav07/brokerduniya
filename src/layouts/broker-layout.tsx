import { Outlet } from "react-router";
import { BarChart3, Bell, Building2, CalendarCheck, CirclePlus, CreditCard, LayoutDashboard, Settings, UsersRound } from "lucide-react";
import { RoleGate, Workspace } from "@/components/layout/workspace";
import { useDB, useSession } from "@/lib/store";
export default function BrokerLayout() {
  const db = useDB(), { userId } = useSession();
  return <RoleGate role="broker"><Workspace role="broker" title="Broker workspace" home="/broker" groups={[
    { items: [{ label: "Overview", href: "/broker", icon: LayoutDashboard }] },
    { label: "Listings", items: [{ label: "My properties", href: "/broker/properties", icon: Building2 }, { label: "Add property", href: "/broker/properties/new", icon: CirclePlus }] },
    { label: "Clients", items: [{ label: "My clients", href: "/broker/clients", icon: UsersRound, count: db.enquiries.filter((e) => e.brokerId === userId && e.brokerState === "Waiting").length }, { label: "Meetings", href: "/broker/meetings", icon: CalendarCheck, count: db.meetings.filter((m) => m.agentId === userId && ["Scheduled", "Confirmed"].includes(m.status)).length }] },
    { label: "Business", items: [{ label: "Analytics", href: "/broker/analytics", icon: BarChart3 }, { label: "Subscription plans", href: "/broker/plans", icon: CreditCard }] },
    { label: "Account", items: [{ label: "Notifications", href: "/broker/notifications", icon: Bell, count: db.notifications.filter((n) => n.to === userId && !n.read).length }, { label: "Profile and settings", href: "/broker/settings", icon: Settings }] },
  ]}><Outlet /></Workspace></RoleGate>;
}
