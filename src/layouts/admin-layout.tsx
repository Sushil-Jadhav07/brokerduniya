import { Outlet } from "react-router";
import { BadgeCheck, BarChart3, Bell, Building, Building2, CalendarCheck, ClipboardCheck, CreditCard, FileText, Flag, LayoutDashboard, Send, Settings, Star, Tags, UserRound, UsersRound } from "lucide-react";
import { RoleGate, Workspace } from "@/components/layout/workspace";
import { nextStep } from "@/services/enquiries";
import { useDB } from "@/lib/store";
export default function AdminLayout() {
  const db = useDB();
  return <RoleGate role="admin"><Workspace role="admin" title="Admin panel" home="/admin" groups={[
    { items: [{ label: "Overview", href: "/admin", icon: LayoutDashboard }] },
    { label: "Enquiry desk", items: [{ label: "Enquiries", href: "/admin/enquiries", icon: Send, count: db.enquiries.filter((e) => nextStep(db, e)).length }, { label: "Meetings", href: "/admin/meetings", icon: CalendarCheck, count: db.meetings.filter((m) => m.status === "Change requested").length }] },
    { label: "Review", items: [{ label: "Listing approvals", href: "/admin/approvals", icon: ClipboardCheck, count: db.properties.filter((p) => p.status === "Pending Approval").length }, { label: "Verify brokers", href: "/admin/verification", icon: BadgeCheck, count: db.agents.filter((a) => a.verification === "Pending").length }, { label: "Listing reports", href: "/admin/reports", icon: Flag, count: db.reports.filter((r) => r.status === "Open").length }] },
    { label: "People", items: [{ label: "Customers", href: "/admin/customers", icon: UserRound }, { label: "Brokers", href: "/admin/brokers", icon: UsersRound }, { label: "Agencies", href: "/admin/agencies", icon: Building }] },
    { label: "Marketplace", items: [{ label: "Properties", href: "/admin/properties", icon: Building2 }, { label: "Featured listings", href: "/admin/featured", icon: Star }, { label: "Builders and areas", href: "/admin/catalogue", icon: Tags }] },
    { label: "Business", items: [{ label: "Plans and payments", href: "/admin/plans", icon: CreditCard }, { label: "Analytics", href: "/admin/analytics", icon: BarChart3 }] },
    { label: "Platform", items: [{ label: "Content", href: "/admin/content", icon: FileText }, { label: "Notifications", href: "/admin/notifications", icon: Bell, count: db.notifications.filter((n) => n.to === "admin" && !n.read).length }, { label: "Settings", href: "/admin/settings", icon: Settings }] },
  ]}><Outlet /></Workspace></RoleGate>;
}
