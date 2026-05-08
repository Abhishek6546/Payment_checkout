import { formatMoney } from "../../lib/formatters.js";
import { STATUS_META } from "../../lib/transactions.js";

export default function StatusModal({ modal, onClose }) {
  const meta = STATUS_META[modal.status] || STATUS_META.Pending;

  return (
    <div className="modal-backdrop" role="presentation">
      <div className="status-modal" role="dialog" aria-modal="true" aria-labelledby="status-title">
        <div className="status-icon" style={{ color: meta.color, background: meta.soft }}>
          {modal.status === "Success" ? "OK" : modal.status === "Failed" ? "!" : "..."}
        </div>
        <h2 id="status-title">{modal.title}</h2>
        <p>{modal.message}</p>
        {modal.payment ? (
          <dl>
            {modal.payment.orderId ? (
              <div>
                <dt>Order ID</dt>
                <dd>{modal.payment.orderId}</dd>
              </div>
            ) : null}
            <div>
              <dt>Card</dt>
              <dd>{modal.payment.maskedCard || "****** **** ****"}</dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>{formatMoney(modal.payment.amount, modal.payment.currency)}</dd>
            </div>
          </dl>
        ) : null}
        <button className="primary-button" type="button" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
}
