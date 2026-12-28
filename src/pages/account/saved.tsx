import { SavedList } from "@/components/property/saved-list";
import { PageHeader } from "@/components/shared/bits";
export default function Page() { return <><PageHeader title="Saved properties" body="Homes you've kept to look at again." /><SavedList kind="saved" /></>; }
