import CheckoutForm from "./CheckoutForm.jsx";
import PaymentSummary from "./PaymentSummary.jsx";

export default function CheckoutPage({
  checkoutMessage,
  errors,
  form,
  isSubmitting,
  onSubmit,
  updateField,
}) {
  return (
    <section className="checkout-layout">
      <div className="checkout-panel">
        <div className="section-heading">
          <p className="eyebrow">Secure checkout</p>
          <h2>Card and billing details</h2>
        </div>

        <CheckoutForm
          checkoutMessage={checkoutMessage}
          errors={errors}
          form={form}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          updateField={updateField}
        />
      </div>

      <PaymentSummary form={form} />
    </section>
  );
}
