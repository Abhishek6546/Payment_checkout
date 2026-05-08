import { useEffect } from "react";
import { formatMoney } from "../../lib/formatters.js";
import StatusBadge from "../ui/StatusBadge.jsx";

export default function TransactionTable({
  dashboardLoading,
  tablePage,
  setTablePage,
  transactions,
}) {
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(transactions.length / pageSize));
  const safePage = Math.min(tablePage, totalPages);
  const start = (safePage - 1) * pageSize;
  const rows = transactions.slice(start, start + pageSize);

  useEffect(() => {
    if (tablePage > totalPages) {
      setTablePage(totalPages);
    }
  }, [setTablePage, tablePage, totalPages]);

  return (
    <article className="history-panel">
      <div className="history-header">
        <h3>Transaction History</h3>
        <span>{transactions.length} records</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Card Number</th>
              <th>Email</th>
              <th>Expiry Month & Year</th>
              <th>Card CVC</th>
              <th>Amount</th>
              <th>Currency</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((transaction) => (
              <tr key={`${transaction.orderId}-${transaction.email}`}>
                <td>{transaction.orderId}</td>
                <td>{transaction.cardNumber}</td>
                <td>{transaction.email}</td>
                <td>{transaction.expiry}</td>
                <td>{transaction.cvc}</td>
                <td>{formatMoney(transaction.amount, transaction.currency)}</td>
                <td>{transaction.currency}</td>
                <td>
                  <StatusBadge status={transaction.status} />
                </td>
              </tr>
            ))}
            {!rows.length ? (
              <tr>
                <td colSpan="8" className="empty-cell">
                  {dashboardLoading ? "Loading transactions" : "No transactions found"}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button type="button" disabled={safePage === 1} onClick={() => setTablePage(safePage - 1)}>
          Previous
        </button>
        <span>
          Page {safePage} of {totalPages}
        </span>
        <button
          type="button"
          disabled={safePage === totalPages}
          onClick={() => setTablePage(safePage + 1)}
        >
          Next
        </button>
      </div>
    </article>
  );
}
