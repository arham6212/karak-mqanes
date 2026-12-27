"use client";

import { useEffect, useState } from "react";
import NavbarAndDrawer from "./NavbarAndDrawer";
import HomeHero from "./HomeHero";
import HomeSections, { HomeFooter, type MenuTab } from "./HomeSections";
import { ItemDetailModal, OrderConciergeModal, SearchModal } from "./InteractiveModals";
import { ArabicContext } from "./Language";
import { useBurgerBasket } from "./burger/Basket";
import type { BranchItem, HomeMenuItem, PriceTier } from "@/lib/types";

interface HomeClientProps {
  items: HomeMenuItem[];
  branches: BranchItem[];
}

export default function HomeClient({ items, branches }: HomeClientProps) {
  const [ar, setArabic] = useState(false);
  const [menuTab, setMenuTab] = useState<MenuTab>("favourites");
  const [priceTier, setPriceTier] = useState<PriceTier>("takeaway");
  const [selectedItem, setSelectedItem] = useState<HomeMenuItem | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const basket = useBurgerBasket(items);

  useEffect(() => {
    setArabic(localStorage.getItem("km-language") === "ar");
    function openLinkedMenu() {
      if (location.hash === "#burgers") {
        setMenuTab("burgers");
        document.getElementById("menu")?.scrollIntoView();
      } else if (location.hash === "#menu") {
        setMenuTab("all");
      }
    }
    openLinkedMenu();
    window.addEventListener("hashchange", openLinkedMenu);
    return () => window.removeEventListener("hashchange", openLinkedMenu);
  }, []);

  useEffect(() => {
    document.documentElement.lang = ar ? "ar" : "en";
    document.documentElement.dir = ar ? "rtl" : "ltr";
  }, [ar]);

  const explore = () => setMenuTab("all");
  const startOrder = () => setOrderOpen(true);

  return (
    <ArabicContext.Provider value={ar}>
      <NavbarAndDrawer
        basketCount={basket?.count ?? 0}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenOrderModal={startOrder}
        onExplore={explore}
        onChangeLanguage={() => {
          localStorage.setItem("km-language", ar ? "en" : "ar");
          setArabic(!ar);
        }}
      />
      <main>
        <HomeHero onExplore={explore} />
        <HomeSections
          items={items}
          branches={branches}
          menuTab={menuTab}
          onMenuTab={setMenuTab}
          priceTier={priceTier}
          onChangeTier={setPriceTier}
          onSelectItem={setSelectedItem}
          onOpenOrderModal={startOrder}
        />
      </main>
      <HomeFooter />
      <ItemDetailModal
        item={selectedItem}
        priceTier={priceTier}
        onChangeTier={setPriceTier}
        onClose={() => setSelectedItem(null)}
        basket={basket}
        onViewBasket={startOrder}
        onJumpToBranches={() => document.getElementById("branches")?.scrollIntoView()}
      />
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        items={items}
        branches={branches}
        priceTier={priceTier}
        onSelectItem={setSelectedItem}
      />
      <OrderConciergeModal
        basket={basket}
        open={orderOpen}
        onClose={() => setOrderOpen(false)}
        signatureBranches={branches.filter((branch) => branch.isSignature)}
      />
    </ArabicContext.Provider>
  );
}
