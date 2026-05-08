import { countries, currencies, months, years } from "../../constants/paymentOptions.js";
import { digitsOnly, formatCardNumber } from "../../lib/security.js";
import Field from "../ui/Field.jsx";

export default function CheckoutForm({
  checkoutMessage,
  errors,
  form,
  isSubmitting,
  onSubmit,
  updateField,
}) {
  return (
    <form className="payment-form" onSubmit={onSubmit}>
      <Field label="Card Holder Name" error={errors.cardHolderName}>
        <input
          autoComplete="cc-name"
          value={form.cardHolderName}
          onChange={(event) => updateField("cardHolderName", event.target.value)}
          placeholder="Name on card"
        />
      </Field>

      <Field label="Email Address" error={errors.email}>
        <input
          autoComplete="email"
          inputMode="email"
          type="email"
          value={form.email}
          onChange={(event) => updateField("email", event.target.value)}
          placeholder="billing@example.com"
        />
      </Field>

      <Field label="Card Number" error={errors.cardNumber}>
        <input
          autoComplete="cc-number"
          inputMode="numeric"
          maxLength={23}
          type="password"
          value={formatCardNumber(form.cardNumber)}
          onChange={(event) => updateField("cardNumber", digitsOnly(event.target.value).slice(0, 19))}
          placeholder="**** **** **** ****"
        />
      </Field>

      <div className="split-fields">
        <Field label="Expiry Month" error={errors.expiryMonth}>
          <select
            autoComplete="cc-exp-month"
            value={form.expiryMonth}
            onChange={(event) => updateField("expiryMonth", event.target.value)}
          >
            <option value="">MM</option>
            {months.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Expiry Year" error={errors.expiryYear}>
          <select
            autoComplete="cc-exp-year"
            value={form.expiryYear}
            onChange={(event) => updateField("expiryYear", event.target.value)}
          >
            <option value="">YYYY</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Card CVV / CVC" error={errors.cvc}>
        <input
          autoComplete="cc-csc"
          inputMode="numeric"
          maxLength={4}
          type="password"
          value={form.cvc}
          onChange={(event) => updateField("cvc", digitsOnly(event.target.value).slice(0, 4))}
          placeholder="***"
        />
      </Field>

      <div className="split-fields">
        <Field label="Payment Amount" error={errors.amount}>
          <input
            inputMode="decimal"
            min="0"
            step="0.01"
            type="number"
            value={form.amount}
            onChange={(event) => updateField("amount", event.target.value)}
            placeholder="100.00"
          />
        </Field>

        <Field label="Currency" error={errors.currency}>
          <select value={form.currency} onChange={(event) => updateField("currency", event.target.value)}>
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Country" error={errors.country}>
        <select value={form.country} onChange={(event) => updateField("country", event.target.value)}>
          {countries.map((country) => (
            <option key={country} value={country}>
              {country}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Address" error={errors.address} full>
        <textarea
          value={form.address}
          onChange={(event) => updateField("address", event.target.value)}
          placeholder="Billing address"
          rows={3}
        />
      </Field>

      <Field label="Phone" error={errors.phone}>
        <input
          autoComplete="tel"
          inputMode="tel"
          value={form.phone}
          onChange={(event) => updateField("phone", event.target.value)}
          placeholder="+1 555 0100"
        />
      </Field>

      <div className="form-footer">
        <button className="primary-button" disabled={isSubmitting} type="submit">
          {isSubmitting ? <span className="spinner" aria-hidden="true" /> : null}
          {isSubmitting ? "Processing" : "Initiate Payment"}
        </button>
      </div>

      {checkoutMessage ? <p className="form-message">{checkoutMessage}</p> : null}
    </form>
  );
}
