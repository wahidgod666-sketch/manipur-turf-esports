import { getTournaments } from "@/lib/db";
import OrganizerBody from "@/components/organizer-body";

export default async function OrganizerPage() {
  const tournaments = await getTournaments();
  return <OrganizerBody tournaments={tournaments} />;
}
