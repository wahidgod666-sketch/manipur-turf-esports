import { getTurfs, getScrimPosts, getSponsors } from "@/lib/db";
import TurfBody from "@/components/turf-body";

export default async function TurfPage() {
  const [turfs, scrims, sponsors] = await Promise.all([
    getTurfs(),
    getScrimPosts("turf"),
    getSponsors("turf"),
  ]);
  return <TurfBody turfs={turfs} scrims={scrims} sponsors={sponsors} />;
}
