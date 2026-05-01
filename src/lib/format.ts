import type { HomeownerStatus } from "../types";

export function formatCurrency(value: number, maximumFractionDigits = 0) {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    maximumFractionDigits,
  }).format(Math.round(value));
}

export function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function homeLabel(status: HomeownerStatus) {
  if (status === "owner_outright") return "I own outright";
  if (status === "owner_mortgage") return "I'm paying a mortgage";
  return "I rent";
}

export function maskAccount(accountNumber: string) {
  const lastFour = accountNumber.slice(-4);
  return lastFour ? `Account ending ${lastFour}` : "Account not entered";
}
