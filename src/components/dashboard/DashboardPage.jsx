import { useMemo } from "react";
import { formatNumber } from "../../lib/formatters.js";
import { groupVolumeByDate, STATUS_META } from "../../lib/transactions.js";
import { ChartPanel, DonutChart, StatusBreakdown, VolumeChart } from "./TransactionCharts.jsx";
import MetricCard from "./MetricCard.jsx";
import TransactionTable from "./TransactionTable.jsx";

export default function DashboardPage({
  dashboardError,
  dashboardLoading,
  fetchTransactions,
  tablePage,
  setTablePage,
  transactions,
}) {
  const summary = useMemo(() => {
    const success = transactions.filter((transaction) => transaction.status === "Success");
    const failedOrPending = transactions.filter((transaction) => transaction.status !== "Success");

    return {
      total: transactions.length,
      successVolume: success.reduce((sum, transaction) => sum + transaction.amount, 0),
      successCount: success.length,
      failedCount: failedOrPending.length,
    };
  }, [transactions]);

  const statusItems = useMemo(() => {
    return ["Success", "Failed", "Pending"].map((status) => ({
      label: status,
      value: transactions.filter((transaction) => transaction.status === status).length,
      color: STATUS_META[status].color,
    }));
  }, [transactions]);

  const currencyItems = useMemo(() => {
    const groups = new Map();
    transactions.forEach((transaction) => {
      groups.set(transaction.currency, (groups.get(transaction.currency) || 0) + 1);
    });

    return Array.from(groups.entries()).map(([label, value], index) => ({
      label,
      value,
      color: ["#165dff", "#16a085", "#f59e0b", "#dc2626", "#7c3aed", "#0f766e"][index % 6],
    }));
  }, [transactions]);

  const volumeItems = useMemo(() => groupVolumeByDate(transactions), [transactions]);

  return (
    <section className="dashboard-layout">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">Transaction dashboard</p>
          <h2>Live payment metrics</h2>
        </div>
        <button className="secondary-button" type="button" onClick={fetchTransactions}>
          {dashboardLoading ? "Refreshing" : "Refresh"}
        </button>
      </div>

      {dashboardError ? <div className="alert">{dashboardError}</div> : null}

      <div className="summary-grid">
        <MetricCard label="Total Transactions" value={summary.total} />
        <MetricCard label="Total Success Volume" value={formatNumber(summary.successVolume)} />
        <MetricCard label="Total Success Count" value={summary.successCount} tone="success" />
        <MetricCard label="Failed + Pending Count" value={summary.failedCount} tone="danger" />
      </div>

      <div className="charts-grid">
        <ChartPanel title="Transaction Status">
          <StatusBreakdown items={statusItems} total={transactions.length} />
        </ChartPanel>
        <ChartPanel title="Volume Over Time" wide>
          <VolumeChart items={volumeItems} />
        </ChartPanel>
        <ChartPanel title="Currency Distribution">
          <DonutChart items={currencyItems} />
        </ChartPanel>
      </div>

      <TransactionTable
        dashboardLoading={dashboardLoading}
        tablePage={tablePage}
        setTablePage={setTablePage}
        transactions={transactions}
      />
    </section>
  );
}
