import { useEffect, useState } from "react";
import CheckoutPage from "./components/checkout/CheckoutPage.jsx";
import DashboardPage from "./components/dashboard/DashboardPage.jsx";
import AppHeader from "./components/layout/AppHeader.jsx";
import StatusModal from "./components/ui/StatusModal.jsx";
import { initialPaymentForm } from "./constants/paymentOptions.js";
import { useTransactions } from "./hooks/useTransactions.js";
import { createAxiHash } from "./lib/security.js";
import { getRedirectUrl, INITIATE_PAYMENT_URL, normalizeStatus, parseStatusFromUrl } from "./lib/transactions.js";
import {
  buildPaymentPayload,
  clearStoredPayment,
  getPaymentSummary,
  getStoredPayment,
  setStoredPayment,
  validatePaymentForm,
} from "./lib/payment.js";

export default function App() {
  const [activePage, setActivePage] = useState("checkout");
  const [form, setForm] = useState(initialPaymentForm);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState("");
  const [statusModal, setStatusModal] = useState(null);
  const [tablePage, setTablePage] = useState(1);
  const { dashboardError, dashboardLoading, fetchTransactions, transactions } = useTransactions();

  useEffect(() => {
    const returnedStatus = parseStatusFromUrl();

    if (!returnedStatus) {
      return;
    }

    const payment = getStoredPayment();
    setStatusModal({
      status: returnedStatus,
      title: `${returnedStatus} payment`,
      message:
        returnedStatus === "Success"
          ? "The payment was completed successfully."
          : returnedStatus === "Failed"
            ? "The payment was not completed."
            : "The payment is still pending.",
      payment,
    });
    clearStoredPayment();
    window.history.replaceState({}, document.title, window.location.pathname);
    fetchTransactions();
  }, [fetchTransactions]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
    setCheckoutMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validatePaymentForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      setCheckoutMessage("Please fix the highlighted fields before continuing.");
      return;
    }

    setIsSubmitting(true);
    setCheckoutMessage("");

    try {
      const payload = buildPaymentPayload(form);
      const hash = await createAxiHash({
        cardNumber: payload.cardNumber,
        email: payload.email,
      });

      const response = await fetch(INITIATE_PAYMENT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Hash: hash,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.message || "Payment initiation failed.");
      }

      const directStatus = data?.status ? normalizeStatus(data.status) : "";
      const redirectionUrl = getRedirectUrl(data);
      const paymentSummary = getPaymentSummary(form, data, payload.orderId);
      setStoredPayment(paymentSummary);

      if (redirectionUrl) {
        window.location.assign(redirectionUrl);
        return;
      }

      if (directStatus) {
        setStatusModal({
          status: directStatus,
          title: `${directStatus} payment`,
          message: "The payment provider returned a final response.",
          payment: paymentSummary,
        });
        clearStoredPayment();
        fetchTransactions();
        return;
      }

      setStatusModal({
        status: "Pending",
        title: "Pending payment",
        message: "Payment was initiated, but the provider did not return a redirect URL.",
        payment: paymentSummary,
      });
    } catch (error) {
      setCheckoutMessage(error.message || "Something went wrong while initiating payment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <AppHeader activePage={activePage} onPageChange={setActivePage} />

      <main>
        {activePage === "checkout" ? (
          <CheckoutPage
            checkoutMessage={checkoutMessage}
            errors={errors}
            form={form}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
            updateField={updateField}
          />
        ) : (
          <DashboardPage
            dashboardError={dashboardError}
            dashboardLoading={dashboardLoading}
            fetchTransactions={fetchTransactions}
            tablePage={tablePage}
            setTablePage={setTablePage}
            transactions={transactions}
          />
        )}
      </main>

      {statusModal ? (
        <StatusModal
          modal={statusModal}
          onClose={() => {
            setStatusModal(null);
            fetchTransactions();
          }}
        />
      ) : null}
    </div>
  );
}
