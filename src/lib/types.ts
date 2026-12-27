export type PriceTier = "takeaway" | "signature";

export interface OrderLine {
  key: string;
  name: string;
  nameAr: string;
  image: string;
  sizeLabel?: string;
  sizeLabelAr?: string;
  count: number;
  lineTotal: number;
}

export type OrderStatus = "received" | "preparing" | "ready";

export interface OrderRecord {
  id: string;
  lines: OrderLine[];
  total: number;
  createdAt: number;
}

export function getOrderStatus(createdAt: number, now = Date.now()): OrderStatus {
  const seconds = (now - createdAt) / 1000;
  if (seconds >= 18) return "ready";
  if (seconds >= 5) return "preparing";
  return "received";
}

export interface MenuSize {
  label: string;
  price: string;
  labelAr?: string;
}

export interface HomeMenuItem {
  id: string;
  name: string;
  nameAr: string;
  category: string;
  price: string;
  signaturePrice: string | null;
  description: string;
  descriptionAr: string;
  time: string;
  tag: string;
  image: string;
  sizes: MenuSize[];
}

export interface BranchItem {
  id: string;
  name: string;
  nameAr: string;
  location: string;
  locationAr: string;
  area: string;
  areaAr: string;
  phone: string;
  hours: string;
  isSignature?: boolean;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export function parsePrice(value: string): number {
  const numeric = Number(value.replace(/[^\d.]/g, ""));
  return Number.isFinite(numeric) ? numeric : 0;
}

export function formatPrice(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return `QAR ${Number.isInteger(rounded) ? rounded : rounded.toFixed(2)}`;
}

export function getDisplayPrice(
  item: Pick<HomeMenuItem, "price" | "signaturePrice">,
  tier: PriceTier
): string {
  if (tier === "signature" && item.signaturePrice) {
    return item.signaturePrice;
  }
  return item.price;
}

export function isBranchOpenNow(hours: string, now = new Date()): boolean {
  if (hours.toLowerCase().includes("24")) return true;
  // Simple Qatar time (UTC+3) check for known hour ranges
  const qatarHour = (now.getUTCHours() + 3) % 24;
  const qatarMin = now.getUTCMinutes();
  const mins = qatarHour * 60 + qatarMin;

  if (hours.includes("6:00 AM - 1:00 AM")) {
    return mins >= 360 || mins < 60;
  }
  if (hours.includes("6:00 AM - 12:00 AM")) {
    return mins >= 360;
  }
  if (hours.includes("6:30 AM - 11:30 PM")) {
    return mins >= 390 && mins < 1410;
  }
  return true;
}

export function formatPhoneHref(phone: string): string {
  const first = phone.split("/")[0].trim();
  const digits = first.replace(/[^\d+]/g, "");
  return digits.startsWith("+") ? `tel:${digits}` : `tel:+974${digits}`;
}

export function getMapsUrl(branch: BranchItem): string {
  return `https://www.google.com/maps/search/?api=1&query=${branch.coordinates.lat},${branch.coordinates.lng}`;
}

export function matchesBranch(branch: BranchItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  return [branch.name, branch.nameAr, branch.area, branch.areaAr, branch.location, branch.locationAr]
    .some((field) => field.toLowerCase().includes(q));
}
