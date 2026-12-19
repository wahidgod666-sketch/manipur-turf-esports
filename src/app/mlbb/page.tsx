import { getTournamentsByArena, getMatches } from "@/lib/db";
import MlbbBody from "@/components/mlbb-body";

export default async function MlbbPage() {
  const [tournaments, matches] = await Promise.all([
    getTournamentsByArena("mlbb"),
    getMatches(),
  ]);
  return <MlbbBody tournaments={tournaments} matches={matches} />;
}
