import HomeClient from "@/components/HomeClient";
import homeData from "@/data/home-data.json";
import branches from "@/data/branches.json";

export default function HomePage() {
  return <HomeClient items={[...homeData.highlights, ...homeData.burgerLineup]} branches={branches} />;
}
