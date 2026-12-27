import { ArrowRight, MapPin } from "lucide-react";
import { useArabic } from "./Language";

export default function HomeHero({ onExplore, onOpenBranches }: { onExplore: () => void; onOpenBranches: () => void }) {
  const ar = useArabic();
  return (
    <section id="story" className="home-hero" aria-labelledby="hero-title">
      <picture className="hero-photo">
        <source media="(max-width: 44rem)" srcSet="/editorial/karak-mobile.webp" />
        <img
          src={ar ? "/editorial/karak-rtl.webp" : "/editorial/karak-pour.webp"}
          alt={ar ? "كوب كرك مقانيص مع الشباتي والهيل" : "Karak in our yellow falcon cup with fresh chapati and cardamom"}
          width={1881}
          height={836}
          fetchPriority="high"
        />
      </picture>
      <div className="page-width hero-copy">
        <p className="eyebrow">
          <svg width="49" height="18" viewBox="0 0 49 18" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M0 9 4 5 8 9 4 13ZM9 9 16 2 23 9 16 16ZM13 9 16 12 19 9 16 6ZM24 9 31 2 38 9 31 16ZM28 9 31 12 34 9 31 6ZM39 9 43 5 47 9 43 13Z" />
          </svg>
          {ar ? "صُنع في قطر منذ ٢٠١٣" : "Born in Qatar · Est. 2013"}
        </p>
        <h1 id="hero-title">
          {ar ? "كرك على" : "Karak, the"}<br />
          <em>{ar ? "الطريقة القطرية" : "Qatari way."}</em>
        </h1>
        <p className="hero-description">
          {ar
            ? "كرك بالهيل، وشباتي طازج، وأطباق قطرية نحبّها من الصباح حتى آخر الليل."
            : "Cardamom-spiced karak, fresh chapati and Qatari favourites, from early mornings to late nights."}
        </p>
        <div className="hero-actions">
          <a href="#menu" onClick={onExplore} className="button button-primary">
            {ar ? "تصفّح القائمة" : "Explore menu"} <ArrowRight size={19} aria-hidden="true" />
          </a>
          <a href="#branches" onClick={onOpenBranches} className="button button-outline">
            <MapPin size={18} aria-hidden="true" /> {ar ? "ابحث عن فرع" : "Find a branch"}
          </a>
        </div>
      </div>
    </section>
  );
}
