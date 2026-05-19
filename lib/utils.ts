import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrencyLakhs(value: number) {
  if (value >= 100) {
    return `₹${(value / 100).toFixed(value % 100 === 0 ? 0 : 1)} Cr`;
  }

  return `₹${value}L`;
}

export function clampPercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}
