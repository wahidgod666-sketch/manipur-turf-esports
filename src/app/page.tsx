import { getTournaments } from "@/lib/db";
import Home from "@/components/home";

export default async function HomePage() {
  const tournaments = await getTournaments();
  return <Home tournaments={tournaments} />;
}
