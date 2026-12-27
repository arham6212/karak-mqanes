"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Clock, ReceiptText, ShoppingBag, X } from "lucide-react";
import { formatPrice, parsePrice, type HomeMenuItem, type PriceTier } from "@/lib/types";
import { Price, useArabic } from "./Language";
import { TierToggle } from "./HomeSections";
import { Quantity, getSizePrice, type Basket } from "./burger/Basket";
import "./burger/story.css";
import "./item-screen.css";

interface ItemScreenProps {
  item: HomeMenuItem;
  priceTier: PriceTier;
  onChangeTier: (tier: PriceTier) => void;
  basket: Basket;
  orderCount: number;
  onClose: () => void;
  onViewBasket: () => void;
  onViewOrders: () => void;
}

export default function ItemScreen({
  item,
  priceTier,
  onChangeTier,
  basket,
  orderCount,
  onClose,
  onViewBasket,
  onViewOrders,
}: ItemScreenProps) {
  const ar = useArabic();
  const [selectedSize, setSelectedSize] = useState(item.sizes[0]?.label ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const flight = useRef<HTMLSpanElement>(null);
  const bag = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setSelectedSize(item.sizes[0]?.label ?? "");
    setQuantity(1);
    setAdded(false);
  }, [item]);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1200);
    return () => window.clearTimeout(timer);
  }, [added]);

  const showSizes = item.sizes.length > 0 && !(priceTier === "signature" && item.signaturePrice);
  const activeSize = showSizes
    ? item.sizes.find((size) => size.label === selectedSize) ?? item.sizes[0]
    : undefined;
  const unitPrice = getSizePrice(item, activeSize, priceTier);
  const actionTotal = formatPrice(parsePrice(unitPrice) * quantity);

  const name = ar ? item.nameAr : item.name;
  const secondary = ar ? item.name : item.nameAr;
  const prepTime = ar
    ? item.time === "Ready"
      ? "جاهز"
      : item.time.replace(/mins?/, parseInt(item.time) > 10 ? "دقيقة" : "دقائق")
    : item.time;
  const viewLabel = ar ? "عرض السلة" : "View basket";

  function addToBasket(event: React.MouseEvent<HTMLButtonElement>) {
    basket.add(item.id, quantity, showSizes ? activeSize?.label : undefined);
    setAdded(true);
    setQuantity(1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const token = flight.current;
    const destination = bag.current?.getBoundingClientRect();
    if (!token || !destination) return;
    const start = event.currentTarget.getBoundingClientRect();
    const x = start.left + start.width / 2;
    const y = start.top + start.height / 2;
    token.style.left = x + "px";
    token.style.top = y + "px";
    const dx = destination.left + destination.width / 2 - x;
    const dy = destination.top + destination.height / 2 - y;
    token.animate(
      [
        { transform: "scale(.6)", opacity: 0 },
        { transform: "translateY(-40px) scale(1.06)", opacity: 1, offset: 0.17 },
        {
          transform: "translate(" + dx * 0.32 + "px," + dy * 0.7 + "px) scale(.88)",
          opacity: 1,
          offset: 0.57,
        },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.38)", opacity: 0 },
      ],
      { duration: 660, easing: "cubic-bezier(.4,0,.25,1)" },
    );
  }

  return (
    <div className="product-page">
      <header className="product-topbar">
        <button
          type="button"
          className="product-back-btn"
          onClick={onClose}
          aria-label={ar ? "العودة للقائمة" : "Back to menu"}
        >
          <ArrowLeft size={19} aria-hidden="true" />
          <span>{ar ? "القائمة" : "Menu"}</span>
        </button>

        <div className="product-topbar-actions">
          {orderCount > 0 && (
            <button
              type="button"
              className="product-orders-chip"
              onClick={onViewOrders}
              aria-label={ar ? `الطلبات (${orderCount})` : `Orders (${orderCount})`}
            >
              <ReceiptText size={16} aria-hidden="true" />
              <span>{ar ? `الطلبات (${orderCount})` : `Orders (${orderCount})`}</span>
            </button>
          )}
          <button
            ref={bag}
            type="button"
            className="burger-bag product-bag-btn"
            disabled={!basket.count}
            aria-label={viewLabel + " (" + basket.count + ")"}
            onClick={onViewBasket}
          >
            <ShoppingBag size={20} aria-hidden="true" />
            <strong key={basket.count}>{basket.count}</strong>
          </button>
          <button
            type="button"
            className="product-close-btn"
            onClick={onClose}
            aria-label={ar ? "إغلاق" : "Close product page"}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="product-layout">
        <div className="product-hero-media">
          <img src={item.image} alt={name} />
        </div>

        <div className="product-details-pane">
          <div className="product-details-scroll">
            <div className="product-tag-row">
              <span className="product-tag">{ar ? "مختارات مقانيص" : item.tag}</span>
              <span className="product-prep">
                <Clock size={14} aria-hidden="true" />
                {prepTime}
              </span>
            </div>

            <div className="product-title-block">
              <div className="product-title-row">
                <h1>{name}</h1>
                <strong className="product-price">
                  <Price value={unitPrice} />
                </strong>
              </div>
              <p className="product-secondary-name" lang={ar ? "en" : "ar"}>
                {secondary}
              </p>
            </div>

            <p className="product-description">{ar ? item.descriptionAr : item.description}</p>

            {item.signaturePrice && (
              <div className="product-tier-row">
                <TierToggle priceTier={priceTier} onChangeTier={onChangeTier} />
              </div>
            )}

            {showSizes && (
              <fieldset className="product-sizes-group">
                <legend>{ar ? "الحجم" : "Size"}</legend>
                <div className="product-sizes-grid">
                  {item.sizes.map((size) => {
                    const checked = activeSize?.label === size.label;
                    return (
                      <label key={size.label} className={checked ? "product-size-card is-selected" : "product-size-card"}>
                        <input
                          type="radio"
                          name={`size-${item.id}`}
                          value={size.label}
                          checked={checked}
                          onChange={() => setSelectedSize(size.label)}
                        />
                        <span className="product-size-label">{ar ? size.labelAr ?? size.label : size.label}</span>
                        <span className="product-size-price">
                          <Price value={size.price} />
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </div>

          <div className="product-action-bar">
            <Quantity value={quantity} change={setQuantity} />
            <button
              type="button"
              className="burger-add product-add-btn"
              data-added={added}
              disabled={added}
              onClick={addToBasket}
            >
              <span aria-live="polite">
                {added ? (
                  <>
                    <Check size={20} aria-hidden="true" />
                    {ar ? "تمت الإضافة" : "Added to basket"}
                  </>
                ) : (
                  <>
                    <ShoppingBag size={18} aria-hidden="true" />
                    {ar ? "أضف إلى السلة" : "Add to basket"}
                    <span className="basket-price">
                      <Price value={actionTotal} />
                    </span>
                  </>
                )}
              </span>
            </button>
          </div>
        </div>
      </div>

      <span ref={flight} aria-hidden="true" className="bag-flight">
        <ShoppingBag size={17} />
      </span>
    </div>
  );
}
