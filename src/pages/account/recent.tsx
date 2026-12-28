import { SavedList } from "@/components/property/saved-list";
import { PageHeader } from "@/components/shared/bits";
export default function Page() { return <><PageHeader title="Recently viewed" body="The last 12 properties you opened." /><SavedList kind="recent" /></>; }
