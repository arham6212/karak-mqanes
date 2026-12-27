"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, ChevronUp, Clock, MapPin, Phone, Play, Search } from "lucide-react";
import {
  formatPhoneHref, getDisplayPrice, getMapsUrl, isBranchOpenNow, matchesBranch,
  type BranchItem, type HomeMenuItem, type PriceTier,
} from "@/lib/types";
import { Price, branchHours, branchName, useArabic } from "./Language";
import { Wordmark } from "./NavbarAndDrawer";
import { burgerRecipes } from "./burger/motion";
import { prepareBurger } from "./burger/stage";
import { prepareLatte } from "./spanish-latte/draw";

const categories = [
  ["all", "All", "الكل", []],
  ["drinks", "Karak & drinks", "الكرك والمشروبات", ["hotdrinks", "coffee", "cold-drinks", "mqanes market"]],
  ["breakfast", "Breakfast", "الفطور", ["breakfast", "heavy-dish", "starters"]],
  ["burgers", "Burgers", "البرجر", ["burger", "burgers"]],
  ["mains", "Mains", "الرئيسية", ["meals", "pasta"]],
  ["sweets", "Sweets & boxes", "الحلويات والبوكسات", ["sweets", "family-fav"]],
] as const;

export type MenuTab = "favourites" | (typeof categories)[number][0];
const favourites = ["chapati-keema", "karak-tea", "beef-burger", "shakshooka-sahan"];

type Pricing = { priceTier: PriceTier; onChangeTier: (tier: PriceTier) => void };

interface HomeSectionsProps extends Pricing {
  items: HomeMenuItem[];
  branches: BranchItem[];
  branchesOpen: boolean;
  onCloseBranches: () => void;
  menuTab: MenuTab;
  onMenuTab: (tab: MenuTab) => void;
  onSelectItem: (item: HomeMenuItem) => void;
  onOpenOrderModal: () => void;
}

export default function HomeSections({
  items, branches, branchesOpen, onCloseBranches, menuTab, onMenuTab, priceTier, onChangeTier, onSelectItem, onOpenOrderModal,
}: HomeSectionsProps) {
  const ar = useArabic();
  const preview = menuTab === "favourites";
  const selected: readonly string[] = categories.find(([id]) => id === menuTab)?.[3] ?? [];
  const visibleItems = preview
    ? favourites.flatMap((id) => items.filter((item) => item.id === id))
    : items.filter((item) => !selected.length || selected.includes(item.category));

  return (
    <>
      <section id="menu" className="page-width home-section" aria-labelledby="menu-title">
        <div className="section-heading">
          <h2 id="menu-title">
            {preview ? (ar ? "مختارات مقانيص" : "House favourites") : (ar ? "قائمتنا" : "Our menu")}
          </h2>
          <button type="button" className="text-link" aria-expanded={!preview} aria-controls="menu-list"
            onClick={() => onMenuTab(preview ? "all" : "favourites")}>
            {preview ? (ar ? "عرض القائمة" : "View menu") : (ar ? "عرض المختارات" : "Show favourites")}
            {preview ? <ArrowRight size={19} /> : <ChevronUp size={18} />}
          </button>
        </div>
        <div id="menu-list">
          {!preview && (
            <div className="menu-controls">
              <div className="filter-row" role="group" aria-label={ar ? "تصفية حسب الصنف" : "Filter menu by category"}>
                {categories.map(([id, en, arabic]) => (
                  <button key={id} type="button" aria-pressed={menuTab === id} onClick={() => onMenuTab(id)} className="filter-button">
                    {ar ? arabic : en}
                  </button>
                ))}
              </div>
              <TierToggle priceTier={priceTier} onChangeTier={onChangeTier} />
            </div>
          )}
          <div className="menu-grid">
            {visibleItems.map((item) => {
              const recipe = burgerRecipes.get(item.id);
              const isLatteStory = item.id === "spanish-latte";
              const hasStory = Boolean(recipe || isLatteStory);
              const warmStory = recipe
                ? () => { void prepareBurger(recipe).catch(() => {}); }
                : isLatteStory
                  ? () => { void prepareLatte().catch(() => {}); }
                  : undefined;
              return (
                <button type="button" key={item.id} onClick={() => onSelectItem(item)} className="menu-card" aria-haspopup="dialog"
                  onPointerEnter={warmStory} onFocus={warmStory}>
                  <img src={item.image} alt="" loading="lazy" width={600} height={450} />
                  {hasStory && (
                    <span className="burger-play"><Play fill="currentColor" size={15} />
                      <span className="sr-only">{ar ? "شاهد التحضير" : "Watch it come together"}</span>
                    </span>
                  )}
                  <span className="menu-card-copy">
                    <strong>{ar ? item.nameAr : item.name}</strong>
                    <span className="menu-card-price"><Price value={getDisplayPrice(item, priceTier)} /></span>
                  </span>
                  <span className="secondary-name" lang={ar ? "en" : "ar"}>{ar ? item.name : item.nameAr}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section id="heritage" className="story-panel" aria-labelledby="heritage-title">
        <img src="/editorial/hero-broad-dark-fire.webp" alt="" loading="lazy" width={1600} height={1096} />
        <div className="page-width">
          <div className="panel-copy">
            <p className="eyebrow">{ar ? "قصتنا" : "Our story"}</p>
            <h2 id="heritage-title">{ar ? "بدأت الحكاية حول النار" : "It started around a campfire."}</h2>
            <p>
              {ar
                ? "كان الصقّارون يجتمعون حول النار بعد يوم في البر، يتبادلون القصص ويتشاركون كرك الهيل. من تلك الجلسات استلهمنا كرك مقانيص، وافتتحنا أول فرع لنا في قرية الشمال عام ٢٠١٣."
                : "After a day in the desert, Qatari falconers would gather around the fire to share stories over a pot of karak. In 2013, we brought that tradition to our first shop in Shamal Village."}
            </p>
          </div>
        </div>
      </section>

      <section id="market" className="page-width home-section market-panel" aria-labelledby="market-title">
        <div className="market-photo">
          <img src="/editorial/mqanes-market.webp" alt={ar ? "دلّة مقانيص وكوب السفر" : "Yellow Mqanes dallah and travel mug"} loading="lazy" width={1448} height={1086} />
        </div>
        <div className="panel-copy">
          <p className="eyebrow">{ar ? "سوق مقانيص" : "Mqanes Market"}</p>
          <h2 id="market-title">{ar ? "لجمعة الأهل والأصحاب" : "Karak for the whole majlis."}</h2>
          <p>
            {ar
              ? "خذ معك دلّة كرك أو قهوة عربية، وكمل جمعتكم ببوكس الشباتي أو الفطور. وفي السوق تلقى أكواب مقانيص والترامس وعلب الشاي."
              : "Bring a dallah of karak or Arabic coffee to your next gathering, with a box of warm chapati to pass around. Find our travel mugs, thermoses and tea tins in the market."}
          </p>
          <button type="button" onClick={onOpenOrderModal} className="button button-dark">
            {ar ? "اطلب للجمعة" : "Order for a gathering"} <ArrowUpRight size={18} />
          </button>
        </div>
      </section>
      <BranchFinder branches={branches} open={branchesOpen} onClose={onCloseBranches} />
    </>
  );
}

export function TierToggle({ priceTier, onChangeTier }: Pricing) {
  const ar = useArabic();
  return (
    <div className="segmented-control" role="group" aria-label={ar ? "أسعار الفروع" : "Select branch pricing tier"}>
      <button type="button" aria-pressed={priceTier === "takeaway"} onClick={() => onChangeTier("takeaway")}>
        {ar ? "تيك أواي" : "Takeaway"}
      </button>
      <button type="button" aria-pressed={priceTier === "signature"} onClick={() => onChangeTier("signature")}>
        {ar ? "سيجنتشر" : "Signature"}
      </button>
    </div>
  );
}

const branchFilters = [
  ["all", "All", "الكل"],
  ["signature", "Signature", "سيجنتشر"],
  ["24h", "24 hours", "٢٤ ساعة"],
] as const;

function BranchFinder({ branches, open, onClose }: { branches: BranchItem[]; open: boolean; onClose: () => void }) {
  const ar = useArabic();
  const [filter, setFilter] = useState<(typeof branchFilters)[number][0]>("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const results = branches.filter((branch) => {
    if (filter === "signature" && !branch.isSignature) return false;
    if (filter === "24h" && !branch.hours.includes("24")) return false;
    return matchesBranch(branch, query);
  });
  const canExpand = results.length > 3 && filter === "all" && !query.trim();
  const visible = canExpand && !expanded ? results.slice(0, 3) : results;

  return (
    <section id="branches" hidden={!open} className="page-width home-section" aria-labelledby="branches-title">
      <div className="section-heading">
        <h2 id="branches-title">{ar ? "ابحث عن فرع" : "Find a branch"}</h2>
        <div className="branch-controls">
          <label className="branch-search">
            <Search size={17} aria-hidden="true" />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
              placeholder={ar ? "الفرع أو المنطقة" : "Area or branch"}
              aria-label={ar ? "بحث عن فرع" : "Search Karak Mqanes branches"} />
          </label>
          <div className="segmented-control" role="group" aria-label={ar ? "تصفية الفروع" : "Filter branches"}>
            {branchFilters.map(([key, en, arabic]) => (
              <button key={key} type="button" onClick={() => setFilter(key)} aria-pressed={filter === key}>
                {ar ? arabic : en}
              </button>
            ))}
          </div>
          <button type="button" className="text-link" onClick={onClose}>
            {ar ? "إخفاء" : "Hide"}
          </button>
        </div>
      </div>
      <div className="branch-grid">
        {visible.map((branch) => (
          <article key={branch.id} className="branch-card">
            <div className="branch-card-heading">
              <h3>{branchName(branch, ar)}</h3>
              {branch.isSignature && <span>{ar ? "سيجنتشر" : "Signature"}</span>}
            </div>
            <p><MapPin size={16} /> {ar ? branch.locationAr : branch.location}</p>
            <p>
              <Clock size={16} /> <bdi dir="ltr">{branchHours(branch.hours, ar)}</bdi>
              {now && (isBranchOpenNow(branch.hours, now)
                ? <span className="branch-open">{ar ? "مفتوح" : "Open"}</span>
                : <span>{ar ? "مغلق" : "Closed"}</span>)}
            </p>
            <div className="branch-card-actions">
              <a href={formatPhoneHref(branch.phone)} className="text-link"><Phone size={15} /> {ar ? "اتصل" : "Call"}</a>
              <a href={getMapsUrl(branch)} target="_blank" rel="noreferrer" className="text-link">
                {ar ? "الاتجاهات" : "Directions"} <ArrowUpRight size={16} />
              </a>
            </div>
          </article>
        ))}
      </div>
      {results.length === 0 && <p role="status">{ar ? "لم نجد فرعاً مطابقاً. جرّب منطقة أخرى." : "No matching branches. Try another area or filter."}</p>}
      {canExpand && (
        <button type="button" aria-expanded={expanded} className="button button-outline show-branches" onClick={() => setExpanded(!expanded)}>
          {expanded ? (ar ? "عرض أقل" : "Show fewer") : (ar ? `عرض جميع الفروع (${branches.length})` : `Show all ${branches.length} branches`)}
          {expanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
        </button>
      )}
    </section>
  );
}

export function HomeFooter({ onOpenBranches }: { onOpenBranches?: () => void }) {
  const ar = useArabic();
  return (
    <footer className="site-footer">
      <div className="page-width footer-inner">
        <Wordmark light />
        <div className="footer-links">
          {onOpenBranches && (
            <a href="#branches" onClick={onOpenBranches}>{ar ? "الفروع" : "Branches"}</a>
          )}
          <a dir="ltr" href="tel:+97444821527">+974 4482 1527</a>
          <a href="mailto:info@karakmqanes.com">info@karakmqanes.com</a>
        </div>
        <div className="footer-links">
          <a href="https://www.instagram.com/karakmqanes/?hl=en" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://x.com/Karakmqanes" target="_blank" rel="noreferrer">X</a>
          <a href="https://www.facebook.com/karak.mqanes/" target="_blank" rel="noreferrer">Facebook</a>
        </div>
      </div>
      <div className="page-width footer-note">
        <span>© {new Date().getFullYear()} {ar ? "كرك مقانيص" : "Karak Mqanes"}</span>
        <a className="text-link" href="#story">{ar ? "العودة للأعلى" : "Back to top"} <ArrowUp size={15} /></a>
      </div>
    </footer>
  );
}
