export const initialPaymentForm = {
  cardHolderName: "",
  email: "",
  cardNumber: "",
  expiryMonth: "",
  expiryYear: "",
  cvc: "",
  amount: "",
  currency: "USD",
  country: "United States",
  address: "",
  phone: "",
};

export const currencies = ["USD", "EUR", "GBP", "INR", "AED", "SGD"];

export const countries = [
  "United States",
  "India",
  "United Arab Emirates",
  "United Kingdom",
  "Singapore",
  "Germany",
  "France",
  "Canada",
  "Australia",
];

export const months = Array.from({ length: 12 }, (_, index) =>
  String(index + 1).padStart(2, "0"),
);

const currentYear = new Date().getFullYear();

export const years = Array.from({ length: 14 }, (_, index) => String(currentYear + index));
