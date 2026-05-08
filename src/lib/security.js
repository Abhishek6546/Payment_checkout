const encoder = new TextEncoder();

export function digitsOnly(value) {
  return String(value ?? "").replace(/\D/g, "");
}

export function reverseString(value) {
  return String(value ?? "").split("").reverse().join("");
}

export function formatCardNumber(value) {
  return digitsOnly(value)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

export function maskCardNumber(value) {
  const digits = digitsOnly(value);

  if (digits.length >= 10) {
    const firstSix = digits.slice(0, 6);
    const lastFour = digits.slice(-4);
    const hiddenLength = Math.max(4, digits.length - 10);
    return `${firstSix} ${"*".repeat(hiddenLength)} ${lastFour}`;
  }

  if (digits.length >= 4) {
    return `****** **** ${digits.slice(-4)}`;
  }

  return "****** **** ****";
}

export function maskCvc() {
  return "***";
}

export function passesLuhn(value) {
  const digits = digitsOnly(value);

  if (digits.length < 12 || digits.length > 19) {
    return false;
  }

  let total = 0;
  let shouldDouble = false;

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    total += digit;
    shouldDouble = !shouldDouble;
  }

  return total % 10 === 0;
}

export async function createAxiHash({ cardNumber, email }) {
  const digits = digitsOnly(cardNumber);
  const firstSix = digits.slice(0, 6);
  const lastFour = digits.slice(-4);
  const reversedCardFragment = reverseString(`${firstSix}${lastFour}`);
  const reversedEmail = reverseString(String(email).trim());
  const message = `${reversedEmail}AXIPAYS${reversedCardFragment}`.toUpperCase();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode("AXI2026"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}
