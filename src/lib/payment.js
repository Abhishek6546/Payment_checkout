import { months, years } from "../constants/paymentOptions.js";
import { digitsOnly, maskCardNumber, passesLuhn } from "./security.js";
import { getOrderId } from "./transactions.js";

const STORAGE_KEY = "axipays:lastPayment";

export function getStoredPayment() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

export function setStoredPayment(payment) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payment));
}

export function clearStoredPayment() {
  sessionStorage.removeItem(STORAGE_KEY);
}

export function validatePaymentForm(form) {
  const errors = {};
  const cardDigits = digitsOnly(form.cardNumber);
  const cvcDigits = digitsOnly(form.cvc);
  const amount = Number(form.amount);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!form.cardHolderName.trim()) errors.cardHolderName = "Card holder name is required.";
  if (!emailPattern.test(form.email.trim())) errors.email = "Enter a valid email address.";
  if (!passesLuhn(cardDigits)) errors.cardNumber = "Card number failed Luhn validation.";
  if (!months.includes(form.expiryMonth)) errors.expiryMonth = "Select a valid month.";
  if (!years.includes(form.expiryYear)) errors.expiryYear = "Select a valid year.";

  if (form.expiryMonth && form.expiryYear) {
    const expiryDate = new Date(Number(form.expiryYear), Number(form.expiryMonth), 0);
    if (expiryDate < new Date()) errors.expiryYear = "Card expiry must be in the future.";
  }

  if (cvcDigits.length < 3 || cvcDigits.length > 4) errors.cvc = "CVC must be 3 or 4 digits.";
  if (!Number.isFinite(amount) || amount <= 0) errors.amount = "Enter a valid payment amount.";
  if (!form.currency) errors.currency = "Select a currency.";
  if (!form.country) errors.country = "Select a country.";
  if (!form.address.trim()) errors.address = "Billing address is required.";
  if (digitsOnly(form.phone).length < 7) errors.phone = "Enter a valid phone number.";

  return errors;
}

export function buildPaymentPayload(form) {
  return {
    orderId: `AXI-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    cardHolderName: form.cardHolderName.trim(),
    email: form.email.trim(),
    cardNumber: digitsOnly(form.cardNumber),
    expiryMonth: form.expiryMonth,
    expiryYear: form.expiryYear,
    cardCvc: digitsOnly(form.cvc),
    amount: Number(form.amount),
    currency: form.currency,
    country: form.country,
    address: form.address.trim(),
    phone: form.phone.trim(),
  };
}

export function getPaymentSummary(form, response = {}, fallbackOrderId = "") {
  return {
    orderId: getOrderId(response) || fallbackOrderId,
    email: form.email.trim(),
    amount: Number(form.amount),
    currency: form.currency,
    maskedCard: maskCardNumber(form.cardNumber),
    createdAt: new Date().toISOString(),
  };
}
