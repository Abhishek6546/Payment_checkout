import { useCallback, useEffect, useState } from "react";
import {
  extractTransactions,
  getTransactionsUrl,
  normalizeTransaction,
  TRANSACTIONS_PAGE_SIZE,
} from "../lib/transactions.js";

export function useTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState("");

  const fetchTransactions = useCallback(async () => {
    setDashboardLoading(true);
    setDashboardError("");

    try {
      const response = await fetch(getTransactionsUrl(1, TRANSACTIONS_PAGE_SIZE));
      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(payload?.message || "Unable to load transactions.");
      }

      let rows = extractTransactions(payload);
      const total = Number(payload?.total || payload?.data?.total || rows.length);
      const totalPages = Math.max(1, Math.ceil(total / TRANSACTIONS_PAGE_SIZE));

      if (totalPages > 1) {
        const rest = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, index) =>
            fetch(getTransactionsUrl(index + 2, TRANSACTIONS_PAGE_SIZE))
              .then((pageResponse) => pageResponse.json())
              .then(extractTransactions)
              .catch(() => []),
          ),
        );
        rows = rows.concat(...rest);
      }

      const normalized = rows.map(normalizeTransaction);
      setTransactions(normalized);
      return normalized;
    } catch (error) {
      setDashboardError(error.message || "Unable to load transactions.");
      return [];
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  return {
    dashboardError,
    dashboardLoading,
    fetchTransactions,
    transactions,
  };
}
