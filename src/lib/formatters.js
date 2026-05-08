export function formatMoney(value, currency = "USD") {
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value || 0);
  } catch {
    return `${currency} ${(value || 0).toFixed(2)}`;
  }
}

export function formatNumber(value) {
  return new Intl.NumberFormat("en", {
    maximumFractionDigits: 2,
  }).format(value || 0);
}
