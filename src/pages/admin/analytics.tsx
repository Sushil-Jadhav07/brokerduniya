import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BarList, ChartPanel, last30 } from "@/components/shared/charts";
import { PageHeader, StatStrip } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { inr } from "@/lib/format";
import { useDB } from "@/lib/store";
import { agentOf } from "@/services/selectors";
export default function Page() {
  const db = useDB(), [range, setRange] = useState<"7" | "14" | "30">("30"), n = Number(range), labels = last30().slice(-n), all = Object.values(db.analytics), daily = labels.map((label, i) => ({ label, v: all.reduce((s, a) => s + (a.slice(-n)[i]?.v ?? 0), 0), e: all.reduce((s, a) => s + (a.slice(-n)[i]?.e ?? 0), 0) }));
  const views = daily.reduce((s, d) => s + d.v, 0), leads = daily.reduce((s, d) => s + d.e, 0), live = db.properties.filter((p) => p.status === "Published");
  const months = Array.from({ length: 6 }, (_, i) => { const t = new Date(); t.setDate(1); t.setMonth(t.getMonth() - (5 - i)); return { label: t.toLocaleDateString("en-IN", { month: "short" }), a: db.transactions.filter((x) => { const d = new Date(x.createdAt); return x.status === "Paid" && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear(); }).reduce((s, x) => s + x.amount, 0) }; });
  function csv() { const text = ["Date,Views,Enquiries", ...daily.map((d) => `${d.label},${d.v},${d.e}`)].join("\n"), a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = `broker-dunia-report-${range}-days.csv`; a.click(); URL.revokeObjectURL(a.href); toast.success("Report downloaded"); }
  return <><PageHeader title="Analytics and reports" body="Figures come from the demo data in this browser."><Segmented label="Period" value={range} onChange={setRange} options={[{ value: "7", label: "7 days" }, { value: "14", label: "14 days" }, { value: "30", label: "30 days" }]} /><Button variant="outline" onClick={csv}><Download />Download CSV</Button></PageHeader>
    <StatStrip items={[{ label: "Listing views", value: views }, { label: "Enquiries", value: leads }, { label: "Enquiry rate", value: `${views ? ((leads / views) * 100).toFixed(1) : "0.0"}%` }, { label: "Meetings completed", value: db.meetings.filter((v) => v.status === "Completed").length }, { label: "Value on market", value: inr(live.filter((p) => p.purpose === "Buy").reduce((s, p) => s + p.price, 0)), note: "Homes and shops for sale" }]} />
    <div className="mt-5 grid gap-5 lg:grid-cols-2"><ChartPanel title="Views per day" kind="area" data={daily} series={[{ key: "v", label: "Views" }]} /><ChartPanel title="Enquiries per day" kind="bar" data={daily} series={[{ key: "e", label: "Enquiries", color: "var(--chart-2)" }]} /><ChartPanel title="Plan revenue by month" body="Simulated payments" kind="bar" data={months} format={inr} series={[{ key: "a", label: "Revenue" }]} /><ChartPanel title="Live listings by city" kind="bar" data={db.cities.map((c) => ({ label: c.name, b: live.filter((p) => p.city === c.name && p.purpose === "Buy").length, r: live.filter((p) => p.city === c.name && p.purpose === "Rent").length }))} series={[{ key: "b", label: "For sale" }, { key: "r", label: "For rent" }]} />
      <BarList title="Top brokers by views" items={db.agents.map((a) => ({ label: agentOf(db, a.id)!.name, value: db.properties.filter((p) => p.agentId === a.id).reduce((s, p) => s + p.views, 0) })).sort((a, b) => b.value - a.value).slice(0, 6)} /><BarList title="Enquiries by stage" items={["New", "In review", "Broker assigned", "Meeting set", "Completed", "Closed"].map((s) => ({ label: s, value: db.enquiries.filter((e) => e.status === s).length }))} /></div></>;
}
