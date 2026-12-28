import { ComparisonView } from "@/components/property/comparison";
import { PageHeader } from "@/components/shared/bits";
export default function ComparePage() { return <div className="wrap-page pt-8"><PageHeader title="Compare properties" body="Up to four side by side. The best value in each row is marked." /><ComparisonView /></div>; }
