export function formatEUR(value: number): string {
  return new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}
