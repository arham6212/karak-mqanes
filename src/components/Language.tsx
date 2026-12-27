"use client";

import { createContext, useContext } from "react";
import type { BranchItem } from "@/lib/types";

export const ArabicContext = createContext(false);
export const useArabic = () => useContext(ArabicContext);

export function branchName(branch: BranchItem, ar: boolean) {
  return ar ? branch.nameAr.replace("كرك مقانيص - ", "") : branch.name.replace("Karak Mqanes - ", "");
}

export function branchHours(hours: string, ar: boolean) {
  const range = hours.replace("Daily, ", "").replace(" - ", " – ");
  return ar ? range.replace("24 Hours", "٢٤ ساعة").replaceAll("AM", "ص").replaceAll("PM", "م") : range;
}

export function Price({ value }: { value: string }) {
  const ar = useArabic();
  return <bdi>{ar ? value.replace("QAR ", "") + " ر.ق" : value}</bdi>;
}
