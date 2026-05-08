import { formatMoney } from "../../lib/formatters.js";
import { digitsOnly, maskCardNumber } from "../../lib/security.js";

export default function PaymentSummary({ form }) {
  const cardDigits = digitsOnly(form.cardNumber);
  const maskedPreview = cardDigits ? maskCardNumber(cardDigits) : "****** **** ****";
  const cvcPreview = form.cvc ? "***" : "---";

  return (
    <aside className="trust-panel">
      <div className="card-visual" aria-label="Masked card preview">
        <div className="chip" />
        <p>{maskedPreview}</p>
        <div className="card-meta">
          <span>{form.cardHolderName || "CARD HOLDER"}</span>
          <span>
            {form.expiryMonth || "MM"} / {form.expiryYear || "YYYY"}
          </span>
        </div>
      </div>

      <dl className="payment-summary">
        <div>
          <dt>Amount</dt>
          <dd>{formatMoney(Number(form.amount), form.currency)}</dd>
        </div>
        <div>
          <dt>Currency</dt>
          <dd>{form.currency}</dd>
        </div>
        <div>
          <dt>CVC</dt>
          <dd>{cvcPreview}</dd>
        </div>
      </dl>
    </aside>
  );
}
