import { STATUS_META } from "../../lib/transactions.js";

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Pending;

  return (
    <span className="status-badge" style={{ color: meta.color, background: meta.soft }}>
      {meta.label}
    </span>
  );
}
