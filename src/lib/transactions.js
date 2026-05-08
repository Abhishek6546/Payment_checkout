import { digitsOnly, maskCardNumber } from "./security.js";

export const API_BASE_URL = "https://payment-assignment.onrender.com";
export const INITIATE_PAYMENT_URL = `${API_BASE_URL}/initiate-payment`;
export const TRANSACTIONS_PAGE_SIZE = 100;

export function getTransactionsUrl(page = 1, limit = TRANSACTIONS_PAGE_SIZE) {
  return `${API_BASE_URL}/transactions?page=${page}&limit=${limit}`;
}

export const STATUS_META = {
  Success: {
    label: "Success",
    color: "#10b981",
    soft: "rgba(16, 185, 129, 0.15)",
  },
  Failed: {
    label: "Failed",
    color: "#ef4444",
    soft: "rgba(239, 68, 68, 0.15)",
  },
  Pending: {
    label: "Pending",
    color: "#f59e0b",
    soft: "rgba(245, 158, 11, 0.15)",
  },
};

export function normalizeStatus(value) {
  const status = String(value ?? "").trim().toLowerCase();

  if (status.includes("success") || status === "paid" || status === "completed") {
    return "Success";
  }

  if (status.includes("fail") || status.includes("declin") || status === "error") {
    return "Failed";
  }

  return "Pending";
}

export function parseStatusFromUrl(urlLike = window.location.href) {
  const url = new URL(urlLike, window.location.origin);
  const candidates = [
    url.searchParams.get("status"),
    url.searchParams.get("payment_status"),
    url.searchParams.get("transaction_status"),
    url.searchParams.get("result"),
    url.hash.includes("=")
      ? new URLSearchParams(url.hash.replace(/^#\/?\??/, "")).get("status")
      : "",
    url.pathname,
  ];

  const found = candidates.find((candidate) => {
    const normalized = String(candidate ?? "").toLowerCase();
    return ["success", "failed", "pending", "paid", "completed"].some((token) =>
      normalized.includes(token),
    );
  });

  return found ? normalizeStatus(found) : "";
}

export function extractTransactions(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.transactions)) {
    return payload.transactions;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.data?.transactions)) {
    return payload.data.transactions;
  }

  if (Array.isArray(payload?.results)) {
    return payload.results;
  }

  return [];
}

export function getRedirectUrl(payload) {
  return (
    payload?.redirection_url ||
    payload?.redirectionUrl ||
    payload?.redirect_url ||
    payload?.redirectUrl ||
    payload?.url ||
    ""
  );
}

export function getOrderId(payload) {
  return (
    payload?.order_id ||
    payload?.orderId ||
    payload?.transaction_id ||
    payload?.transactionId ||
    payload?.id ||
    ""
  );
}

function readFirst(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== "") ?? "";
}

function toNumber(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

function formatExpiry(month, year) {
  const safeMonth = String(month || "").padStart(2, "0").slice(-2);
  const safeYear = String(year || "");

  if (!safeMonth && !safeYear) {
    return "N/A";
  }

  return `${safeMonth || "--"} / ${safeYear || "----"}`;
}

export function normalizeTransaction(row, index = 0) {
  const cardValue = readFirst(
    row.card_number,
    row.cardNumber,
    row.card,
    row.masked_card_number,
    row.maskedCardNumber,
  );
  const email = readFirst(row.email, row.email_address, row.emailAddress, row.cardholder_email);
  const expiryMonth = readFirst(row.expiry_month, row.expiryMonth, row.month, row.card_expiry_month);
  const expiryYear = readFirst(row.expiry_year, row.expiryYear, row.year, row.card_expiry_year);
  const rawStatus = readFirst(row.status, row.payment_status, row.transaction_status, row.result);
  const amount = toNumber(readFirst(row.amount, row.payment_amount, row.value, row.total));
  const currency = String(readFirst(row.currency, row.currency_code, row.currencyCode, "USD")).toUpperCase();
  const createdAt = readFirst(
    row.created_at,
    row.createdAt,
    row.transaction_date,
    row.date,
    row.timestamp,
    row.updated_at,
    row.updatedAt,
  );

  return {
    orderId: String(
      readFirst(row.order_id, row.orderId, row.transaction_id, row.transactionId, row.id, `TX-${index + 1}`),
    ),
    rawCardDigits: digitsOnly(cardValue),
    cardNumber: maskCardNumber(cardValue),
    email: String(email || "N/A"),
    expiry: formatExpiry(expiryMonth, expiryYear),
    cvc: "***",
    amount,
    currency,
    status: normalizeStatus(rawStatus),
    createdAt: createdAt ? String(createdAt) : "",
  };
}

export function groupVolumeByDate(transactions) {
  const groups = new Map();

  transactions.forEach((transaction, index) => {
    const date = transaction.createdAt ? new Date(transaction.createdAt) : null;
    const key = date && !Number.isNaN(date.valueOf()) ? date.toISOString().slice(0, 10) : `Batch ${index + 1}`;
    groups.set(key, (groups.get(key) || 0) + transaction.amount);
  });

  return Array.from(groups.entries())
    .slice(-8)
    .map(([label, value]) => ({ label, value }));
}
