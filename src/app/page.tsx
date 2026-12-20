import { getTournaments, getTeams } from "@/lib/db";
import Home from "@/components/home";

export default async function HomePage({
  searchParams,
}: {
  searchParams: { town?: string } | Promise<{ town?: string }>;
}) {
  const params = await Promise.resolve(searchParams);
  const [tournaments, teams] = await Promise.all([
    getTournaments(),
    getTeams(),
  ]);
  return <Home tournaments={tournaments} teams={teams} town={params.town} />;
}
