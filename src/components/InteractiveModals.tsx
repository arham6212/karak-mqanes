"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Clock, MapPin, Phone, Search, X } from "lucide-react";
import {
  formatPhoneHref, getDisplayPrice, getMapsUrl, matchesBranch,
  type BranchItem, type HomeMenuItem, type PriceTier,
} from "@/lib/types";
import { Price, branchHours, branchName, useArabic } from "./Language";
import { TierToggle } from "./HomeSections";
import BurgerStory from "./burger/BurgerStory";
import { burgerRecipes } from "./burger/motion";
import { BasketLine, type Basket } from "./burger/Basket";

interface ModalProps {
  open: boolean;
  onClose: () => void;
}

function ModalShell({ open, onClose, label, children, cinematic }: ModalProps & {
  label: string;
  children: React.ReactNode;
  cinematic?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    } else {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={cinematic ? "km-modal burger-dialog" : "km-modal"}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === ref.current) onClose(); }}
    >
      {open && <div>{children}</div>}
    </dialog>
  );
}

function CloseButton({ label, onClose }: { label: string; onClose: () => void }) {
  return (
    <button className="icon-button modal-close" type="button" onClick={onClose} aria-label={label}>
      <X size={20} />
    </button>
  );
}

export function ItemDetailModal({ item, priceTier, onChangeTier, onClose, onJumpToBranches, basket, onViewBasket }: {
  item: HomeMenuItem | null;
  priceTier: PriceTier;
  onChangeTier: (tier: PriceTier) => void;
  onClose: () => void;
  onJumpToBranches: () => void;
  basket: Basket;
  onViewBasket: () => void;
}) {
  const ar = useArabic();
  const name = ar ? item?.nameAr : item?.name;
  const recipe = item && burgerRecipes.get(item.id);
  const [failed, setFailed] = useState(false);
  const unavailable = useCallback(() => setFailed(true), []);
  useEffect(() => {
    if (!item) setFailed(false);
  }, [item]);
  if (item && recipe && !failed) {
    return (
      <ModalShell open cinematic label={name!} onClose={onClose}>
        <BurgerStory item={item} recipe={recipe} basket={basket} onClose={onClose} onUnavailable={unavailable}
          onViewBasket={() => { onClose(); onViewBasket(); }} />
      </ModalShell>
    );
  }
  return (
    <ModalShell open={Boolean(item)} onClose={onClose} label={name ?? ""}>
      {item && (
        <>
          <div className="detail-photo">
            <img src={item.image} alt="" />
            <CloseButton label={ar ? "إغلاق" : "Close item details"} onClose={onClose} />
          </div>
          <div className="modal-body">
            <div className="modal-row">
              <h2>{name}</h2>
              <strong className="detail-price"><Price value={getDisplayPrice(item, priceTier)} /></strong>
            </div>
            {item.signaturePrice && <TierToggle priceTier={priceTier} onChangeTier={onChangeTier} />}
            <p>{ar ? item.descriptionAr : item.description}</p>
            {item.sizes.length > 0 && !(priceTier === "signature" && item.signaturePrice) && (
              <ul className="size-list">
                {item.sizes.map((size) => (
                  <li key={size.label}>
                    {ar ? size.labelAr : size.label} · <Price value={size.price} />
                  </li>
                ))}
              </ul>
            )}
            <div className="modal-row detail-actions">
              <span className="time-label">
                <Clock size={16} /> {ar ? (item.time === "Ready" ? "جاهز" : item.time.replace(/mins?/, "دقيقة")) : item.time}
              </span>
              <button type="button" onClick={() => { onClose(); onJumpToBranches(); }} className="button button-primary">
                <MapPin size={16} /> {ar ? "ابحث عن فرع" : "Find a branch"}
              </button>
            </div>
          </div>
        </>
      )}
    </ModalShell>
  );
}

export function SearchModal({ open, onClose, items, branches, priceTier, onSelectItem }: ModalProps & {
  items: HomeMenuItem[];
  branches: BranchItem[];
  priceTier: PriceTier;
  onSelectItem: (item: HomeMenuItem) => void;
}) {
  const ar = useArabic();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const foundItems = q ? items.filter((item) =>
    [item.name, item.nameAr, item.category, item.description, item.descriptionAr]
      .some((field) => field.toLowerCase().includes(q))) : items.slice(0, 6);
  const foundBranches = branches.filter((branch) => q ? matchesBranch(branch, q) : branch.isSignature);
  const label = ar ? "بحث في القائمة والفروع" : "Search menu and branches";

  return (
    <ModalShell open={open} onClose={onClose} label={label}>
      <div className="search-heading">
        <Search size={20} />
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder={ar ? "صنف أو فرع" : "Dish or branch"} aria-label={label} autoFocus />
        <CloseButton onClose={onClose} label={ar ? "إغلاق البحث" : "Close search"} />
      </div>
      <div className="modal-body search-results">
        <h3>{ar ? "القائمة" : "Menu"}</h3>
        {!foundItems.length && <p>{ar ? "لم نجد أصنافاً مطابقة." : "No matching dishes."}</p>}
        {foundItems.map((item) => (
          <button type="button" key={item.id} className="search-item"
            onClick={() => { onClose(); onSelectItem(item); }}>
            <img src={item.image} alt="" width={54} height={54} />
            <strong>{ar ? item.nameAr : item.name}</strong>
            <Price value={getDisplayPrice(item, priceTier)} />
          </button>
        ))}
        <h3>{ar ? "الفروع" : "Branches"}</h3>
        {!foundBranches.length && <p>{ar ? "لم نجد فروعاً مطابقة." : "No matching branches."}</p>}
        {foundBranches.map((branch) => (
          <a key={branch.id} href={getMapsUrl(branch)} target="_blank" rel="noreferrer" className="modal-row branch-result">
            <span>
              <strong>{branchName(branch, ar)}</strong>
              <bdi dir="ltr">{branchHours(branch.hours, ar)}</bdi>
            </span>
            <span className="text-link">{ar ? "خريطة" : "Map"} <ArrowUpRight size={16} /></span>
          </a>
        ))}
      </div>
    </ModalShell>
  );
}

export function OrderConciergeModal({ open, onClose, signatureBranches, basket }: ModalProps & {
  signatureBranches: BranchItem[];
  basket: Basket;
}) {
  const ar = useArabic();
  const title = basket.count ? (ar ? "سلتك" : "Your basket") : ar ? "اطلب من مقانيص" : "Order from Karak Mqanes";
  return (
    <ModalShell open={open} onClose={onClose} label={title}>
      <div className="modal-body">
        <div className="modal-row">
          <h2>{title}</h2>
          <CloseButton label={ar ? "إغلاق خيارات الطلب" : "Close order options"} onClose={onClose} />
        </div>
        {basket.count ? <>
          {basket.lines.map((item) => <BasketLine key={item.id} item={item} basket={basket} />)}
          <p>{ar ? "اتصل لتأكيد طلبك أو اختر الأصناف من جديد في تطبيق طلبات للتوصيل." : "Call to place your order, or select your items again on Talabat for delivery."}</p>
        </> : <p>{ar ? "اطلب التوصيل عبر طلبات، أو اتصل بنا للاستلام وطلبات الجمعات." : "Choose delivery through Talabat or call us for pickup and gathering orders."}</p>}
        <div className="order-actions">
          <a href="https://www.talabat.com/qatar/karak-mqanes" target="_blank" rel="noreferrer" className="button button-primary">
            {ar ? "التوصيل عبر طلبات" : "Order on Talabat"} <ArrowUpRight size={17} />
          </a>
          <a href="tel:+97444821527" className="button button-outline"><Phone size={16} /> <bdi>+974 4482 1527</bdi></a>
        </div>
        <div>
          <h3>{ar ? "فروع سيجنتشر" : "Signature branches"}</h3>
          {signatureBranches.map((branch) => (
            <a key={branch.id} className="modal-row branch-result" href={formatPhoneHref(branch.phone)}
              aria-label={(ar ? "اتصل " : "Call ") + branchName(branch, ar)}>
              <span>
                <strong>{branchName(branch, ar)}</strong>
                <bdi dir="ltr">{branchHours(branch.hours, ar)}</bdi>
              </span>
              <Phone size={17} />
            </a>
          ))}
        </div>
        <a href="#branches" onClick={onClose} className="text-link">
          <MapPin size={16} /> {ar ? "تصفّح جميع الفروع" : "Browse all branches"}
        </a>
      </div>
    </ModalShell>
  );
}
