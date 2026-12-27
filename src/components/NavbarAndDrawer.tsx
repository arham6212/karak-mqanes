"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, ReceiptText, Search, ShoppingBag, X } from "lucide-react";
import { useArabic } from "./Language";

interface NavbarAndDrawerProps {
  basketCount: number;
  orderCount: number;
  onOpenSearch: () => void;
  onOpenOrderModal: () => void;
  onOpenOrders: () => void;
  onExplore: () => void;
  onOpenBranches: () => void;
  onChangeLanguage: () => void;
}

const NAV_LINKS = [
  ["story", "Home", "الرئيسية"],
  ["menu", "Menu", "القائمة"],
  ["heritage", "Our story", "قصتنا"],
  ["market", "Mqanes Market", "سوق مقانيص"],
  ["branches", "Branches", "الفروع"],
];

export function Wordmark({ light = false }: { light?: boolean }) {
  const ar = useArabic();
  return (
    <a href="#story" className="wordmark" aria-label={ar ? "كرك مقانيص الرئيسية" : "Karak Mqanes home"}>
      <img src={`/brand/logos/logo-new-${light ? "white" : "black"}.png`} alt="Karak Mqanes كرك مقانيص" width={666} height={375} />
    </a>
  );
}

export default function NavbarAndDrawer({
  basketCount,
  orderCount,
  onOpenSearch,
  onOpenOrderModal,
  onOpenOrders,
  onExplore,
  onOpenBranches,
  onChangeLanguage,
}: NavbarAndDrawerProps) {
  const ar = useArabic();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [current, setCurrent] = useState("story");

  useEffect(() => {
    function updateCurrent() {
      const visible = NAV_LINKS
        .map(([id]) => document.getElementById(id))
        .filter((el): el is HTMLElement => Boolean(el && !el.hidden));
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
      const section = visible.findLast((element) => element.getBoundingClientRect().top <= window.innerHeight * 0.38);
      setCurrent(atEnd ? visible.at(-1)?.id ?? "story" : section?.id ?? "story");
    }
    updateCurrent();
    window.addEventListener("scroll", updateCurrent);
    return () => window.removeEventListener("scroll", updateCurrent);
  }, []);

  const links = NAV_LINKS.map(([id, en, arabic]) => (
    <a
      key={id}
      href={`#${id}`}
      aria-current={current === id ? "location" : undefined}
      onClick={() => {
        drawerRef.current?.close();
        if (id === "menu") onExplore();
        if (id === "branches") onOpenBranches();
      }}
    >
      {ar ? arabic : en} <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  ));

  return (
    <header className="site-header">
      <div className="page-width header-inner">
        <Wordmark />
        <nav aria-label={ar ? "التنقل الرئيسي" : "Primary navigation"} className="desktop-nav">{links}</nav>
        <div className="header-actions">
          <button type="button" className="language-button" onClick={onChangeLanguage} lang={ar ? "en" : "ar"}>
            {ar ? "EN" : "العربية"}
          </button>
          <button type="button" onClick={onOpenSearch} aria-label={ar ? "بحث في القائمة والفروع" : "Search menu and branches"} className="icon-button">
            <Search size={21} aria-hidden="true" />
          </button>
          {orderCount > 0 && (
            <button
              type="button"
              onClick={onOpenOrders}
              aria-label={ar ? `الطلبات (${orderCount})` : `Orders (${orderCount})`}
              className="icon-button orders-nav-button"
            >
              <ReceiptText size={20} aria-hidden="true" />
              <span className="orders-nav-count">{orderCount}</span>
            </button>
          )}
          <button type="button" onClick={onOpenOrderModal} className="button button-dark header-order">
            <ShoppingBag size={17} aria-hidden="true" />
            {basketCount ? (ar ? "السلة" : "Basket") + " (" + basketCount + ")" : ar ? "اطلب الآن" : "Order now"}
          </button>
          <button
            type="button"
            aria-label={ar ? "افتح قائمة التنقل" : "Open navigation menu"}
            aria-expanded={drawerOpen}
            aria-controls="km-nav-drawer"
            className="icon-button mobile-nav-trigger"
            onClick={() => {
              drawerRef.current?.showModal();
              setDrawerOpen(true);
            }}
          >
            <Menu size={23} aria-hidden="true" />
          </button>
        </div>
      </div>
      <dialog
        ref={drawerRef}
        id="km-nav-drawer"
        aria-label={ar ? "قائمة التنقل" : "Navigation menu"}
        className="km-drawer"
        onClose={() => setDrawerOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) drawerRef.current?.close();
        }}
      >
        <div className="drawer-content">
          <div className="drawer-header">
            <strong>{ar ? "كرك مقانيص" : "Karak Mqanes"}</strong>
            <button type="button" onClick={() => drawerRef.current?.close()} autoFocus aria-label={ar ? "إغلاق" : "Close menu"} className="icon-button">
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          <nav aria-label={ar ? "التنقل" : "Mobile navigation"}>{links}</nav>
        </div>
      </dialog>
    </header>
  );
}
