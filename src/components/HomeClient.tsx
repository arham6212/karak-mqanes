"use client";

import { useEffect, useState } from "react";
import NavbarAndDrawer from "./NavbarAndDrawer";
import HomeHero from "./HomeHero";
import HomeSections, { HomeFooter, type MenuTab } from "./HomeSections";
import { ItemDetailModal, OrderConciergeModal, SearchModal } from "./InteractiveModals";
import { ArabicContext } from "./Language";
import { useBurgerBasket } from "./burger/Basket";
import type { BranchItem, HomeMenuItem, OrderRecord, PriceTier } from "@/lib/types";

interface HomeClientProps {
  items: HomeMenuItem[];
  branches: BranchItem[];
}

const ORDERS_KEY = "km-demo-orders";

export default function HomeClient({ items, branches }: HomeClientProps) {
  const [ar, setArabic] = useState(false);
  const [menuTab, setMenuTab] = useState<MenuTab>("favourites");
  const [priceTier, setPriceTier] = useState<PriceTier>("takeaway");
  const [branchesOpen, setBranchesOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<HomeMenuItem | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderTab, setOrderTab] = useState<"basket" | "orders">("basket");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const basket = useBurgerBasket(items, priceTier);

  useEffect(() => {
    setArabic(localStorage.getItem("km-language") === "ar");
    try {
      const saved = localStorage.getItem(ORDERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as OrderRecord[];
        if (Array.isArray(parsed)) setOrders(parsed);
      }
    } catch {
      /* Ignore storage failures in restricted browsing modes. */
    }

    function openLinkedMenu() {
      if (location.hash === "#burgers") {
        setMenuTab("burgers");
        document.getElementById("menu")?.scrollIntoView();
      } else if (location.hash === "#menu") {
        setMenuTab("all");
      } else if (location.hash === "#branches") {
        setBranchesOpen(true);
        requestAnimationFrame(() => {
          document.getElementById("branches")?.scrollIntoView({ behavior: "smooth" });
        });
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
  const openBranches = () => {
    setBranchesOpen(true);
    requestAnimationFrame(() => {
      document.getElementById("branches")?.scrollIntoView({ behavior: "smooth" });
    });
  };
  const browseMenu = () => {
    setMenuTab("all");
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
  };
  const openBasket = () => {
    setOrderTab("basket");
    setOrderOpen(true);
  };
  const openOrders = () => {
    setOrderTab("orders");
    setOrderOpen(true);
  };

  function persistOrders(next: OrderRecord[]) {
    setOrders(next);
    try {
      if (next.length) localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
      else localStorage.removeItem(ORDERS_KEY);
    } catch {
      /* Keep current session orders even when storage is unavailable. */
    }
  }

  function handlePlaceOrder() {
    if (!basket.count) return;
    const order: OrderRecord = {
      id: `KM-${Math.floor(100 + Math.random() * 900)}`,
      lines: basket.entries.map((entry) => ({
        key: entry.key,
        name: entry.item.name,
        nameAr: entry.item.nameAr,
        image: entry.item.image,
        sizeLabel: entry.size?.label,
        sizeLabelAr: entry.size?.labelAr,
        count: entry.count,
        lineTotal: entry.lineAmount,
      })),
      total: basket.subtotalAmount,
      createdAt: Date.now(),
    };
    persistOrders([order, ...orders]);
    basket.clear();
    setOrderTab("orders");
    setOrderOpen(true);
  }

  return (
    <ArabicContext.Provider value={ar}>
      <NavbarAndDrawer
        basketCount={basket.count}
        orderCount={orders.length}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenOrderModal={openBasket}
        onOpenOrders={openOrders}
        onExplore={explore}
        onOpenBranches={openBranches}
        onChangeLanguage={() => {
          localStorage.setItem("km-language", ar ? "en" : "ar");
          setArabic(!ar);
        }}
      />
      <main>
        <HomeHero onExplore={explore} onOpenBranches={openBranches} />
        <HomeSections
          items={items}
          branches={branches}
          branchesOpen={branchesOpen}
          onCloseBranches={() => setBranchesOpen(false)}
          menuTab={menuTab}
          onMenuTab={setMenuTab}
          priceTier={priceTier}
          onChangeTier={setPriceTier}
          onSelectItem={setSelectedItem}
          onOpenOrderModal={openBasket}
        />
      </main>
      <HomeFooter onOpenBranches={openBranches} />
      <ItemDetailModal
        item={selectedItem}
        priceTier={priceTier}
        onChangeTier={setPriceTier}
        onClose={() => setSelectedItem(null)}
        basket={basket}
        orderCount={orders.length}
        onViewBasket={openBasket}
        onViewOrders={openOrders}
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
        orders={orders}
        open={orderOpen}
        tab={orderTab}
        onTabChange={setOrderTab}
        onClose={() => setOrderOpen(false)}
        onPlaceOrder={handlePlaceOrder}
        onClearOrders={() => persistOrders([])}
        onBrowseMenu={browseMenu}
      />
    </ArabicContext.Provider>
  );
}
