import { PageHeader } from "@/components/shared/bits";
import { useDB, useSession } from "@/lib/store";
import { MeetingBoard } from "@/pages/admin/meetings";
export default function BrokerMeetings() { const db = useDB(), { userId } = useSession(); return <><PageHeader title="Meetings" body="The admin team sets these. Ask for another time if you can't make it." /><MeetingBoard list={db.meetings.filter((m) => m.agentId === userId)} by="broker" /></>; }
