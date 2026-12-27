"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  ReceiptText,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import {
  formatPrice,
  getDisplayPrice,
  getMapsUrl,
  getOrderStatus,
  matchesBranch,
  type BranchItem,
  type HomeMenuItem,
  type OrderRecord,
  type OrderStatus,
  type PriceTier,
} from "@/lib/types";
import { Price, branchHours, branchName, useArabic } from "./Language";
import BurgerStory from "./burger/BurgerStory";
import { burgerRecipes } from "./burger/motion";
import { BasketLine, type Basket } from "./burger/Basket";
import SpanishLatteStory from "./spanish-latte/SpanishLatteStory";
import ItemScreen from "./ItemScreen";
import "./item-screen.css";

interface ModalProps {
  open: boolean;
  onClose: () => void;
}

function ModalShell({
  open,
  onClose,
  label,
  children,
  className,
}: ModalProps & {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={className ?? "km-modal"}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
    >
      {open && <div>{children}</div>}
    </dialog>
  );
}

function CloseButton({ label, onClose }: { label: string; onClose: () => void }) {
  return (
    <button className="icon-button modal-close" type="button" onClick={onClose} aria-label={label}>
      <X size={20} aria-hidden="true" />
    </button>
  );
}

export function ItemDetailModal({
  item,
  priceTier,
  onChangeTier,
  onClose,
  basket,
  orderCount,
  onViewBasket,
  onViewOrders,
}: {
  item: HomeMenuItem | null;
  priceTier: PriceTier;
  onChangeTier: (tier: PriceTier) => void;
  onClose: () => void;
  basket: Basket;
  orderCount: number;
  onViewBasket: () => void;
  onViewOrders: () => void;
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
      <ModalShell open className="km-modal burger-dialog" label={name!} onClose={onClose}>
        <BurgerStory
          item={item}
          recipe={recipe}
          basket={basket}
          onClose={onClose}
          onUnavailable={unavailable}
          onViewBasket={() => {
            onClose();
            onViewBasket();
          }}
        />
      </ModalShell>
    );
  }

  if (item && item.id === "spanish-latte" && !failed) {
    return (
      <ModalShell open className="km-modal latte-dialog" label={name!} onClose={onClose}>
        <SpanishLatteStory
          item={item}
          priceTier={priceTier}
          basket={basket}
          onClose={onClose}
          onUnavailable={unavailable}
          onViewBasket={() => {
            onClose();
            onViewBasket();
          }}
        />
      </ModalShell>
    );
  }

  return (
    <ModalShell open={Boolean(item)} className="km-modal burger-dialog" onClose={onClose} label={name ?? ""}>
      {item && (
        <ItemScreen
          item={item}
          priceTier={priceTier}
          onChangeTier={onChangeTier}
          basket={basket}
          orderCount={orderCount}
          onClose={onClose}
          onViewBasket={() => {
            onClose();
            onViewBasket();
          }}
          onViewOrders={() => {
            onClose();
            onViewOrders();
          }}
        />
      )}
    </ModalShell>
  );
}

export function SearchModal({
  open,
  onClose,
  items,
  branches,
  priceTier,
  onSelectItem,
}: ModalProps & {
  items: HomeMenuItem[];
  branches: BranchItem[];
  priceTier: PriceTier;
  onSelectItem: (item: HomeMenuItem) => void;
}) {
  const ar = useArabic();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const foundItems = q
    ? items.filter((item) =>
        [item.name, item.nameAr, item.category, item.description, item.descriptionAr].some((field) =>
          field.toLowerCase().includes(q),
        ),
      )
    : items.slice(0, 6);
  const foundBranches = branches.filter((branch) => (q ? matchesBranch(branch, q) : branch.isSignature));
  const label = ar ? "بحث في القائمة والفروع" : "Search menu and branches";

  return (
    <ModalShell open={open} onClose={onClose} label={label}>
      <div className="search-heading">
        <Search size={20} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={ar ? "صنف أو فرع" : "Dish or branch"}
          aria-label={label}
          autoFocus
        />
        <CloseButton onClose={onClose} label={ar ? "إغلاق البحث" : "Close search"} />
      </div>
      <div className="modal-body search-results">
        <h3>{ar ? "القائمة" : "Menu"}</h3>
        {!foundItems.length && <p>{ar ? "لم نجد أصنافاً مطابقة." : "No matching dishes."}</p>}
        {foundItems.map((item) => (
          <button
            type="button"
            key={item.id}
            className="search-item"
            onClick={() => {
              onClose();
              onSelectItem(item);
            }}
          >
            <img src={item.image} alt="" width={54} height={54} />
            <strong>{ar ? item.nameAr : item.name}</strong>
            <Price value={getDisplayPrice(item, priceTier)} />
          </button>
        ))}
        <details className="search-branches-quiet" open={Boolean(q && foundBranches.length > 0)}>
          <summary>{ar ? "الفروع" : "Branches"}</summary>
          {!foundBranches.length && <p>{ar ? "لم نجد فروعاً مطابقة." : "No matching branches."}</p>}
          {foundBranches.map((branch) => (
            <a key={branch.id} href={getMapsUrl(branch)} target="_blank" rel="noreferrer" className="modal-row branch-result">
              <span>
                <strong>{branchName(branch, ar)}</strong>
                <bdi dir="ltr">{branchHours(branch.hours, ar)}</bdi>
              </span>
              <span className="text-link">
                {ar ? "خريطة" : "Map"} <ArrowUpRight size={16} />
              </span>
            </a>
          ))}
        </details>
      </div>
    </ModalShell>
  );
}

const STATUS_STEPS: readonly OrderStatus[] = ["received", "preparing", "ready"];

function statusCopy(status: OrderStatus, ar: boolean): string {
  if (status === "received") return ar ? "تم الاستلام" : "Received";
  if (status === "preparing") return ar ? "قيد التحضير" : "Preparing";
  return ar ? "جاهز" : "Ready";
}

function statusNote(status: OrderStatus, ar: boolean): string {
  if (status === "received") {
    return ar ? "وصل طلبك إلى المطبخ." : "Your order has been sent to the kitchen.";
  }
  if (status === "preparing") {
    return ar ? "فريقنا يحضّر طلبك الآن طازجاً." : "Our team is preparing your items fresh.";
  }
  return ar ? "طلبك جاهز للاستلام الآن." : "Your order is ready at the counter.";
}

function StatusIcon({ status }: { status: OrderStatus }) {
  if (status === "ready") return <Check size={16} aria-hidden="true" />;
  if (status === "preparing") return <Flame size={16} aria-hidden="true" />;
  return <Clock size={16} aria-hidden="true" />;
}

export function OrderConciergeModal({
  open,
  tab,
  onTabChange,
  onClose,
  basket,
  orders,
  onPlaceOrder,
  onClearOrders,
  onBrowseMenu,
}: ModalProps & {
  tab: "basket" | "orders";
  onTabChange: (tab: "basket" | "orders") => void;
  basket: Basket;
  orders: OrderRecord[];
  onPlaceOrder: () => void;
  onClearOrders: () => void;
  onBrowseMenu: () => void;
}) {
  const ar = useArabic();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!open || tab !== "orders" || orders.length === 0) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [open, tab, orders.length]);

  const title = tab === "orders" ? (ar ? "الطلبات" : "Orders") : ar ? "السلة" : "Basket";

  return (
    <ModalShell open={open} className="km-modal order-full-screen" onClose={onClose} label={title}>
      <div className="order-screen">
        <header className="order-screen-header">
          <div className="order-screen-header-inner">
            <span className="wordmark">
              <img src="/brand/logos/logo-new-black.png" alt="Karak Mqanes كرك مقانيص" />
            </span>

            <div className="order-screen-tabs" role="tablist" aria-label={ar ? "السلة والطلبات" : "Basket and orders"}>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "basket"}
                onClick={() => onTabChange("basket")}
              >
                {basket.count ? (ar ? `السلة (${basket.count})` : `Basket (${basket.count})`) : ar ? "السلة" : "Basket"}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "orders"}
                onClick={() => onTabChange("orders")}
              >
                {orders.length ? (ar ? `الطلبات (${orders.length})` : `Orders (${orders.length})`) : ar ? "الطلبات" : "Orders"}
              </button>
            </div>

            <CloseButton label={ar ? "إغلاق" : "Back to menu"} onClose={onClose} />
          </div>
        </header>

        <main className="order-screen-main">
          {tab === "basket" ? (
            basket.count > 0 ? (
              <>
                <div className="order-screen-heading">
                  <h1>{ar ? "سلتك" : "Your basket"}</h1>
                  <span className="order-screen-subtitle">
                    {basket.count === 1
                      ? ar ? "صنف واحد" : "1 item"
                      : ar ? `${basket.count} أصناف` : `${basket.count} items`}
                  </span>
                </div>

                <div className="order-basket-grid">
                  <div className="order-items-card">
                    <div className="order-basket-list">
                      {basket.entries.map((entry) => (
                        <BasketLine key={entry.key} entry={entry} basket={basket} />
                      ))}
                    </div>
                  </div>

                  <aside className="order-summary-card" aria-label={ar ? "ملخص الطلب" : "Order summary"}>
                    <h2>{ar ? "ملخص الطلب" : "Summary"}</h2>
                    <div className="order-summary-rows">
                      <div className="order-summary-row">
                        <span>{ar ? "الأصناف" : "Items"}</span>
                        <span>{basket.count}</span>
                      </div>
                      <div className="order-summary-row">
                        <span>{ar ? "المجموع الفرعي" : "Subtotal"}</span>
                        <Price value={basket.subtotal} />
                      </div>
                    </div>
                    <div className="order-total-row">
                      <span>{ar ? "الإجمالي" : "Total"}</span>
                      <strong>
                        <Price value={basket.subtotal} />
                      </strong>
                    </div>
                    <button type="button" className="burger-add order-place-btn" onClick={onPlaceOrder}>
                      <span>
                        {ar ? "تأكيد الطلب" : "Place order"}
                        <span className="basket-price">
                          <Price value={basket.subtotal} />
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="text-link order-continue-link"
                      onClick={() => {
                        onClose();
                        onBrowseMenu();
                      }}
                    >
                      {ar ? "+ إضافة المزيد من القائمة" : "+ Add more items"}
                    </button>
                  </aside>
                </div>
              </>
            ) : (
              <div className="order-empty-state">
                <div className="order-empty-icon">
                  <ShoppingBag size={26} aria-hidden="true" />
                </div>
                <h1>{ar ? "سلتك فارغة" : "Your basket is empty"}</h1>
                <p>{ar ? "اختر أصنافك من القائمة لتبدأ الطلب." : "Add items from the menu to place an order."}</p>
                <div className="order-actions">
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => {
                      onClose();
                      onBrowseMenu();
                    }}
                  >
                    {ar ? "تصفّح القائمة" : "Browse menu"}
                  </button>
                  {orders.length > 0 && (
                    <button type="button" className="button button-outline" onClick={() => onTabChange("orders")}>
                      <ReceiptText size={16} aria-hidden="true" />
                      {ar ? `عرض الطلبات (${orders.length})` : `View orders (${orders.length})`}
                    </button>
                  )}
                </div>
              </div>
            )
          ) : orders.length > 0 ? (
            <>
              <div className="order-screen-heading">
                <h1>{ar ? "حالة الطلبات" : "Order status"}</h1>
                <span className="order-screen-subtitle">
                  {orders.length === 1
                    ? ar ? "طلب واحد" : "1 order"
                    : ar ? `${orders.length} طلبات` : `${orders.length} orders`}
                </span>
              </div>

              <div className="orders-list" aria-live="polite">
                {orders.map((order) => {
                  const status = getOrderStatus(order.createdAt, now);
                  const stepIndex = STATUS_STEPS.indexOf(status);
                  const timeText = new Date(order.createdAt).toLocaleTimeString(ar ? "ar-QA" : "en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                  });

                  return (
                    <article key={order.id} className="order-status-card">
                      <div className="order-ticket-head">
                        <div className="order-status-id">
                          <span className="order-ticket-eyebrow">{ar ? "رقم الطلب" : "Order"}</span>
                          <strong dir="ltr">#{order.id}</strong>
                          <span className="order-status-time">{timeText}</span>
                        </div>
                        <span className={`status-pill is-${status}`}>
                          {status === "ready" ? (
                            <CheckCircle2 size={15} aria-hidden="true" />
                          ) : (
                            <StatusIcon status={status} />
                          )}
                          {statusCopy(status, ar)}
                        </span>
                      </div>

                      <div className="order-ticket-body">
                        <ol className="order-stepper" aria-label={ar ? "مراحل الطلب" : "Order progress"}>
                          {STATUS_STEPS.map((step, index) => {
                            const stateClass =
                              index < stepIndex || status === "ready"
                                ? "is-done"
                                : index === stepIndex
                                  ? "is-active"
                                  : "";
                            return (
                              <li key={step} className={stateClass}>
                                <span className="stepper-dot" aria-hidden="true">
                                  <StatusIcon status={index < stepIndex || status === "ready" ? "ready" : step} />
                                </span>
                                <span>{statusCopy(step, ar)}</span>
                              </li>
                            );
                          })}
                        </ol>

                        <p className="order-status-note">{statusNote(status, ar)}</p>

                        <ul className="order-status-items">
                          {order.lines.map((line) => (
                            <li key={line.key}>
                              <img src={line.image} alt="" width={38} height={38} />
                              <span className="order-status-item-name">
                                <strong>{line.count}×</strong> {ar ? line.nameAr : line.name}
                                {line.sizeLabel && (
                                  <small> ({ar ? line.sizeLabelAr ?? line.sizeLabel : line.sizeLabel})</small>
                                )}
                              </span>
                              <Price value={formatPrice(line.lineTotal)} />
                            </li>
                          ))}
                        </ul>

                        <div className="order-status-total">
                          <span>{ar ? "الإجمالي" : "Total"}</span>
                          <Price value={formatPrice(order.total)} />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="orders-actions-row">
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => {
                    onClose();
                    onBrowseMenu();
                  }}
                >
                  {ar ? "اطلب المزيد" : "Order more"}
                </button>
                <button type="button" className="orders-clear-btn" onClick={onClearOrders}>
                  {ar ? "مسح السجل" : "Clear history"}
                </button>
              </div>
            </>
          ) : (
            <div className="order-empty-state">
              <div className="order-empty-icon">
                <ReceiptText size={26} aria-hidden="true" />
              </div>
              <h1>{ar ? "لا توجد طلبات بعد" : "No orders yet"}</h1>
              <p>{ar ? "أضف أصنافاً للسلة وأكّد الطلب لمتابعة حالته هنا." : "Add items to your basket and place an order to see its status here."}</p>
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  onClose();
                  onBrowseMenu();
                }}
              >
                {ar ? "تصفّح القائمة" : "Browse menu"}
              </button>
            </div>
          )}
        </main>
      </div>
    </ModalShell>
  );
}
