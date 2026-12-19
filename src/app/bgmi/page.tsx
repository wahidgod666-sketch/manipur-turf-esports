import { getTournamentsByArena, getTeams } from "@/lib/db";
import BgmiBody from "@/components/bgmi-body";

export default async function BgmiPage() {
  const [tournaments, teams] = await Promise.all([
    getTournamentsByArena("bgmi"),
    getTeams(),
  ]);
  return <BgmiBody tournaments={tournaments} teams={teams} />;
}
